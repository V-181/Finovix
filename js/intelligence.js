const finovixInsights = (() => {
  const topics = {stocks:"AI Stock Intelligence",scams:"Global Scam &amp; Fraud Intelligence",business:"Business News",plan:"Your AI Financial Action Plan"};
  const selected = new Map(), requests = new Map(), preferences = {};
  const priorities=["Urgent","High priority","Medium priority","Optional improvement"];
  const unavailable="Data currently unavailable";
  const loading='<p class="intel-loading">Loading…</p>';
  const date=x=>x?new Date(x).toLocaleString(window.finovixLocale):"Unavailable";
  const stamp=x=>'<small>Updated '+esc(date(x))+'</small>';
  const source=(url,label)=>'<a class="link" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>';
  const select=(name,label,values,value)=>'<select aria-label="'+label+'" name="'+name+'"><option value="">'+label+'</option>'+
    values.map(v=>'<option '+(v===value?'selected':'')+'>'+esc(v)+'</option>').join("")+'</select>';
  let options, interval;
  async function get(path,params={}) {
    const url="/api/"+path+"?"+new URLSearchParams(params);
    if(!requests.has(url)) requests.set(url,fetch(url,{signal:AbortSignal.timeout(32000)}).then(async r=>{
      if(!r.ok) throw Error(unavailable);
      return r.json();
    }).finally(()=>requests.delete(url)));
    return requests.get(url);
  }
  function story(a) {
    return '<section><small>'+esc([a.status,a.severity&&("Estimated severity · "+a.severity),a.industry,a.category,a.country].filter(Boolean).join(" · "))+
      '</small><h3 translate="no">'+esc(a.title)+'</h3><p translate="no">'+esc(a.summary)+'</p>'+
      (a.protect?'<p>Warning signs · '+esc(a.signs||"Check for impersonation.")+'</p><p><b>Protect yourself</b> '+esc(a.protect)+'</p>':
      '<p>'+esc(a.company||"Company unspecified")+(a.funding?" · "+esc(a.funding):"")+'</p><b>Why does this matter?</b><p>'+esc(a.why||"AI explanation currently unavailable")+'</p>')+
      '<small>Published '+esc(date(a.published))+(a.event?" · Event "+esc(a.event):"")+'</small>'+source(a.url,a.source)+'</section>';
  }
  function plan(d) {
    if(d.net===undefined) return "<p>Insufficient information. Add financial records first.</p>";
    return '<p>'+esc(`Month to date · Income ${money(d.income)} · Spending ${money(d.spent)} · Net ${money(d.net)}`)+
      '</p><small>30-day projected ledger net '+esc(money(d.balance))+' · '+d.days+' days with planned payments. Estimates exclude unrecorded expenses. Impacts may overlap.</small>'+
      (d.actions.map(a=>'<section><small>'+priorities[a.priority]+' · '+a.confidence+' confidence</small><h3>'+esc(a.action)+'</h3><p>'+esc(a.reason)+'</p><b>'+esc(a.impact)+'</b><p>Next · '+esc(a.next)+'</p></section>').join("")||
      "<p>Insufficient evidence for specific changes. Check that income, budgets and payment dates are complete.</p>");
  }
  function stock(s,risk) {
    const focus={Conservative:"Check volatility and earnings declines first. Review downside scenarios.",Moderate:"Compare earnings growth with valuation and volatility.",Aggressive:"Test momentum against earnings and the risk of a sharp reversal."};
    return '<section><h3>'+esc([s.name,s.symbol,s.sector,s.currency].filter(Boolean).join(" · "))+'</h3><small>'+
      esc(s.delay+" · "+(s.stamp||"Quote unavailable")+" · "+s.quality+" data quality")+'</small><b>'+esc(s.rating)+" · "+(s.score??"—")+'/100</b>'+
      '<p>Selected from search or the market-cap screen. '+esc(focus[risk]||"Review price swings and business risks.")+'</p>'+
      Object.entries(s.metrics).map(([k,v])=>line(esc(k),v===null?"—":v.toLocaleString(undefined,{maximumFractionDigits:2}))).join("")+
      '<small>History through '+esc(s.historyDate||"—")+' · Fundamentals updated '+esc(s.fundamentals||"—")+'</small>'+
      '<p>Positive · '+esc(s.positive.join(", ")||"None observed")+'</p><p>Negative · '+esc(s.negative.join(", ")||"None observed")+'</p>'+
      '<details><summary>Score and risks</summary><p>Equal share of available tests passed. Growth, EPS, returns and sector sample must be positive, P/E above 0 through 30 and daily volatility below 3% over up to 30 sessions. Sector sample uses up to 20 large peers. At least three tests and a quote within five days required. Volatility of 4% triggers caution. Valuation thresholds vary by industry. Missing or delayed data can distort comparisons.</p></details>'+
      '<p><b>AI interpretation</b> '+esc(s.analysis||"AI commentary currently unavailable")+'</p>'+source(s.source,"EODHD")+
      (s.news.map(a=>source(a.url,a.title)+'<small>'+esc(date(a.published))+'</small>').join("")||"<small>Company news unavailable</small>")+'</section>';
  }
  function compare(root) {
    root.innerHTML=Array.from(selected,([symbol,data])=>'<div><button type="button" data-remove="'+esc(symbol)+'">Remove '+esc(symbol)+'</button>'+
      (data?stock(data,preferences.risk):loading)+'</div>').join("");
  }
  async function research(root,symbol) {
    if(!selected.has(symbol)&&selected.size>=2) return toast("Remove one company before comparing another.");
    selected.set(symbol,null);
    compare(root);
    try {
      const d=await get("intelligence/stocks/research",{symbol});
      if(selected.has(symbol)) selected.set(symbol,d.stock);
    } catch { selected.delete(symbol); toast(unavailable); }
    compare(root);
  }
  async function load(kind,box) {
    const out=box.querySelector(".intel-results");
    if(out.getAttribute("aria-busy")==="true") return;
    out.setAttribute("aria-busy","true");
    out.innerHTML=loading;
    try {
      const params=Object.fromEntries(new FormData(box.querySelector("form")));
      delete params.risk;
      if(kind==="plan") await cloudSaveQueue;
      const d=await (kind==="plan"?get("insights/action-plan",{today:iso(new Date())}):
        get(kind==="stocks"?"intelligence/stocks":"news/"+kind,params));
      let html;
      if(kind==="plan") html=plan(d);
      else if(kind==="stocks") html='<div class="actions">'+d.items.map(x=>'<button type="button" data-symbol="'+esc(x.symbol)+'">'+esc(x.name+" · "+x.symbol)+'</button>').join("")+'</div>';
      else html=d.items.map(story).join("");
      out.innerHTML=stamp(d.updated)+(d.partial?"<small>Limited coverage. Some sources unavailable.</small>":"")+
        (d.items?.length===0?"<p>No matches from available sources.</p>":html);
      out.classList.remove("expanded");
      if((kind!=="stocks") && (d.items||d.actions).length>3) {
        const toggle=document.createElement("button");
        toggle.textContent="Show all";
        toggle.onclick=()=>{toggle.textContent=out.classList.toggle("expanded")?"Show less":"Show all";};
        out.append(toggle);
      }
      if(kind==="plan" && d.net!==undefined && db.plan.some(isMovableForecastPayment)) {
        out.insertAdjacentHTML("beforeend",btn("Try a scenario","forecast-from-plan"));
      }
      if(kind==="plan" && d.actions.length) {
        const ask=document.createElement("button");
        ask.textContent=includeFinovixSummary?"Review my plan with FinoChat":"Enable summary sharing in FinoChat for AI review";
        ask.onclick=()=>{
          if(includeFinovixSummary) pendingQuestion="Review my financial action plan. Prioritize up to five improvements, explain the supporting numbers, impact, confidence and next step for each. Flag missing information.";
          location.hash="4";
        };
        out.append(ask);
      }
    } catch { out.innerHTML='<p>'+unavailable+'. Use Refresh to retry.</p>'; }
    finally {out.setAttribute("aria-busy","false");}
  }
  async function mount(topic) {
    clearInterval(interval);
    const root=document.createElement("div");
    root.className="intel";
    const sections=(topic ? [topic] : ["stocks","plan"]).map(key=>[key,topics[key]]);
    root.innerHTML=sections.map(([k,title])=>card(title,'<div data-intel="'+k+'">'+loading+'</div>')).join("");
    $("#view").append(root);
    try { options??=await get("intelligence/options"); }
    catch {
      root.innerHTML=card(sections[0][1],'<p>'+unavailable+'</p><button>Retry</button>');
      root.querySelector("button").onclick=()=>{root.remove();mount(topic);};
      return;
    }
    if(!root.isConnected) return;
    for(const box of root.querySelectorAll("[data-intel]")) {
      const k=box.dataset.intel, stocks=k==="stocks", feed=options[k], p=preferences[k]||{};
      const fields=stocks?'<input name="q" aria-label="Company or ticker" placeholder="Company or ticker" maxlength="60" value="'+esc(p.q||"")+'">'+
        select("market","All markets",options.markets,p.market)+select("sector","All sectors",options.sectors,p.sector)+
        select("risk","Risk preference",["Conservative","Moderate","Aggressive"],preferences.risk):
        feed?select("region","Global",feed.region,p.region)+select("topic",k==="scams"?"All categories":"All industries",feed.topic,p.topic):"";
      box.innerHTML='<form class="actions">'+fields+'<button>'+(stocks?"Search / Refresh":"Refresh")+'</button></form>'+
        (stocks?'<small>Choose up to two results to compare. Selected symbols provide context in FinoChat. Educational research only. Consult a qualified adviser for personal advice.</small><div class="intel-compare"></div>':"")+
        '<div class="intel-results" aria-live="polite"></div>';
      const form=box.querySelector("form"), comparison=box.querySelector(".intel-compare");
      if(stocks) compare(comparison);
      form.onsubmit=e=>{
        e.preventDefault();
        preferences[k]=Object.fromEntries(new FormData(form));
        load(k,box);
        if(stocks) for(const symbol of selected.keys()) research(comparison,symbol);
      };
      form.onchange=e=>{
        if(e.target.name==="risk") {preferences.risk=e.target.value;compare(comparison);}
        else if(e.target.tagName==="SELECT") form.requestSubmit();
      };
      box.onclick=e=>{
        const {symbol,remove}=e.target.dataset;
        if(symbol) research(comparison,symbol);
        if(remove) {selected.delete(remove);compare(comparison);}
      };
      if(!stocks||preferences[k]) load(k,box);
      else box.querySelector(".intel-results").innerHTML="<p>Search by name or leave blank for large companies by market cap.</p>";
    }
    if(!options[topic]) return;
    interval=setInterval(()=>{
      if(!root.isConnected) return clearInterval(interval);
      if(!document.hidden) for(const box of root.querySelectorAll('[data-intel="scams"],[data-intel="business"]')) load(box.dataset.intel,box);
    },900000);
  }
  return {mount,get,story,plan,tracked:()=>[...selected.keys()]};
})();
