const financeDashboard = (() => {
  const box = id=>'<div data-panel="'+id+'" aria-live="polite"><p>Loading…</p></div>';
  function content(){
    const assets=db.asset;
    const scheduled=db.plan.filter(x=>x.type==="Expense"&&x.date>=today&&/\b(emi|loan|mortgage|instalments?|installments?)\b/i.test(x.title));
    const forecast=forecastComparison(null).baseline;
    const overview=assets.length ? line("Invested",money(sum(assets)))+line("Portfolio value",money(sum(assets,"value")))+
      line("Gain / loss",money(sum(assets,"value")-sum(assets))) : "<p>No saved holdings. Add investments in Investment Insights.</p>";
    const payments=scheduled.sort((a,b)=>a.date.localeCompare(b.date)).map(x=>line(window.finovixLiteral(esc(x.title))+" · "+forecastLabel(x.date),money(x.amount))).join("");
    return '<section id="financial-dashboard" class="split"><div>'+
      card("Your financial profile",box("profile"),btn("Set up / edit","survey-open","link"))+
      card("Financial goal progress",db.goal.map(g=>line(window.finovixLiteral(esc(g.title)),money(g.saved)+" / "+money(g.amount))+progress(g.saved,g.amount)).join("")+box("goals"),btn("Goals","go5","link"))+
      card("Monthly financial forecast",line("Lowest balance · "+forecastLabel(forecast.lowest.date),money(forecast.lowest.balance))+
        line("Day 30 balance",money(forecast.ending.balance))+box("potential"),btn("Open forecast","go10","link"))+
      card("Stock market overview",'<small>Yahoo Finance · latest available daily bars · may be delayed. Select an index for its one-month history.</small>'+box("indices"),btn("Explain movements","market-explain","link"))+
      '<small>Rankings cover the available daily bars in an eight-stock NSE sample. Volume is shares traded. Watch candidates are ranked by absolute daily movement.</small>'+
      '<div class="pair">'+["Top gainers","Top losers","Highest trading volume","Stocks to watch"].map((name,i)=>card(name,box("list"+i))).join("")+"</div>"+
      '<div id="product-comparison">'+investmentComparison.panel()+"</div></div><div>"+
      scoreCard()+card("Upcoming EMI payments",(payments||"<p>No upcoming loan or EMI payments identified.</p>")+
        "<small>Based on expected expenses labeled EMI, loan, mortgage or instalment. Proposed loans stay in the planner.</small>",btn("Schedule","plan","link"))+
      card("Investment portfolio overview",overview,btn("Holdings","go6","link"))+
      card("AI financial recommendations",box("actions"),btn("Review plan","go6","link"))+
      card("Financial news",box("business"),btn("Business News","go12","link"))+
      card("Scam and fraud alerts",box("scams"),btn("Scam Alerts","go11","link"))+
      "</div></section>";
  }

  const delta=x=>Number.isFinite(x.change)?(x.change>0?"↑ ":x.change<0?"↓ ":"")+x.change.toFixed(2)+"%":"Unavailable";
  const stamp=x=>esc(new Date(x.time).toLocaleString(window.finovixLocale));
  function chart(canvas,x,small=false){
    if(!canvas||!x?.history?.length) return;
    const color=getComputedStyle(canvas).getPropertyValue("--p").trim();
    const existing=Chart.getChart(canvas);
    if(existing){existing.destroy();plots=plots.filter(item=>item!==existing);}
    const graph=new Chart(canvas,{
      type:"line",data:{labels:x.history.map(([t])=>new Date(t).toLocaleDateString(window.finovixLocale)),
        datasets:[{label:x.name,data:x.history.map(pair=>pair[1]),borderColor:color,pointRadius:0,borderWidth:2}]},
      options:{animation:false,responsive:true,maintainAspectRatio:false,
        interaction:{intersect:false,mode:"index"},plugins:{legend:{display:false}},
        scales:{x:{display:!small,ticks:{maxTicksLimit:5}},y:{display:!small}}}
    });
    plots.push(graph);
  }
  async function mount(root){
    const part=id=>root.querySelector('[data-panel="'+id+'"]');
    investmentComparison.mount(root.querySelector("#product-comparison"));
    async function fill(id,task) {
      const target=part(id);
      try {await task(target);}
      catch {
        target.innerHTML="<p>Data currently unavailable.</p><button>Retry</button>";
        target.querySelector("button").onclick=()=>fill(id,task);
      }
    }
    fill("profile",async el=>{
      try {
        const state=await financialSetup.load();
        if(!root.isConnected)return;
        const p=state.currency===db.currency?state.profile:null;
        el.innerHTML=financialSetup.present(state.profile)+(state.draft?"<small>Saved assessment in progress. Select edit to resume.</small>":"");
        part("goals").innerHTML=financialSetup.planner(p);
        part("potential").innerHTML=line("Monthly savings potential",p?money(p.free):stats(current).income?money(stats(current).net):"Add income or complete the survey")+
          "<small>"+(p?"Based on your survey.":"Based on recorded month-to-date cash flow.")+"</small>";
      }catch(error){
        part("goals").textContent=part("potential").textContent="Profile unavailable";
        throw error;
      }
    });
    for(const kind of ["business","scams"]) fill(kind,async el=>{
      const data=await finovixInsights.get("news/"+kind,{region:"",topic:""});
      el.innerHTML=data.items.slice(0,2).map(finovixInsights.story).join("")||"<p>No recent items available.</p>";
    });
    fill("actions",async el=>{
      await cloudSaveQueue;
      const d=await finovixInsights.get("insights/action-plan",{today:iso(new Date())});
      el.innerHTML=finovixInsights.plan({...d,actions:d.actions.slice(0,2)})+
        (db.plan.some(isMovableForecastPayment)?btn("Try a scenario","forecast-from-plan","link"):"");
    });
    fill("indices",async el=>{
      const ranks=[0,1,2,3].map(i=>part("list"+i));
      ranks.forEach(node=>node.textContent="Data currently unavailable");
      const {indices,stocks}=await finovixInsights.get("market/overview");
      if(!root.isConnected)return;
      el.innerHTML=indices.map((x,i)=>x.time?
        line('<button class="link" data-index="'+i+'">'+esc(x.name)+'</button>',x.price.toLocaleString()+" · "+delta(x)+"<small>"+stamp(x)+"</small>"):
        line(esc(x.name),"Unavailable")).join("")+'<div style="height:175px"><canvas aria-label="Index history"></canvas></div>';
      const canvas=el.querySelector("canvas");
      function drawIndex(x){
        if(!x){canvas.parentElement.hidden=true;return;}
        canvas.setAttribute("aria-label",x.name+" history");
        chart(canvas,x);
      }
      drawIndex(indices.find(x=>x.time));
      el.onclick=event=>{
        const button=event.target.closest("[data-index]");
        if(button)drawIndex(indices[Number(button.dataset.index)]);
      };
      const available=stocks.filter(x=>Number.isFinite(x.change));
      const lists=[available.filter(x=>x.change>0).sort((a,b)=>b.change-a.change),
        available.filter(x=>x.change<0).sort((a,b)=>a.change-b.change),
        available.filter(x=>x.volume).sort((a,b)=>b.volume-a.volume),
        [...available].sort((a,b)=>Math.abs(b.change)-Math.abs(a.change))];
      lists.forEach((rows,i)=>{
        const panel=ranks[i];
        panel.innerHTML=rows.slice(0,3).map(x=>'<div class="item"><b>'+esc(x.name)+'</b><small>'+esc(x.symbol)+" · "+stamp(x)+"</small>"+
          line("INR "+x.price,delta(x))+(i===2?"<small>Volume "+x.volume.toLocaleString()+"</small>":"")+
          '<div style="height:44px"><canvas aria-label="'+esc(x.name)+' trend"></canvas></div></div>').join("")||
          (available.length?"No qualifying movements":"Data currently unavailable");
        panel.querySelectorAll("canvas").forEach((canvas,j)=>chart(canvas,rows[j],true));
      });
    });
  }
  return {content,mount};
})();

