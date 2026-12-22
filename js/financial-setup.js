const financialSetup = (() => {
  let state, pending, timer, currentForm;
  let queue=Promise.resolve();
  async function request(body) {
    const res=await fetch("/api/financial-profile?today="+iso(new Date()),{
      method:body?.share?"POST":body?"PUT":"GET",headers:{"Content-Type":"application/json"},
      body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(18000)
    });
    const result=await res.json();
    if(!res.ok) throw Error(result.error||"Unable to save. Try again.");
    return result;
  }
  function load() {
    if(state) return Promise.resolve(state);
    return pending??=request().then(result=>state=result).finally(()=>pending=null);
  }
  function present(p) {
    if(!p) return "<p>Set goals and explore your savings potential.</p>";
    if(state.currency!==db.currency) return "<p>Profile currency has changed. Review and re-enter amounts in your current currency.</p>";
    return "<p>Welcome, "+esc(db.name)+". "+(p.plans.length?"Your first goal is "+esc(p.plans[0].title)+" by "+p.plans[0].due+".":"Your financial profile is ready.")+"</p>"+
      line("Indicative risk profile",p.risk)+
      "<small>This profile is educational. It cannot establish investment suitability.</small>"+
      line(p.range?"Monthly income · range minimum":"Monthly income",money(p.income))+
      line("Reported monthly costs",money(p.expenses))+line("Monthly savings potential",money(p.free))+
      line("Fixed / variable",money(state.answers.fixed)+" / "+money(state.answers.variable))+
      line("Existing EMIs",money(state.answers.debt))+
      line("Current savings",money(state.answers.savings))+
      line("Suggested savings",money(p.target))+
      "<p>"+(p.free<0?"Expenses exceed your reported income by "+money(-p.free)+".":p.reserveMonths!==null&&p.reserveMonths<1?"Your reserve covers less than one month of fixed costs and loan payments.":"Review irregular expenses before committing your surplus.")+"</p>"+
      "<small>"+(p.needed?"Limited to the lower of goal needs and available surplus.":"Starting point of 10% of income, capped by available surplus.")+"</small>"+
      line("Emergency coverage",p.reserveMonths===null?"Unknown":p.reserveMonths+" months of fixed costs and EMIs")+
      "<p>"+esc(p.strength)+" "+esc(p.habit)+"</p><p>Interests · "+esc(p.interests.join(", ")||"Unspecified")+"</p>"+
      (state?.commentary?"<p><b>Gemini · profile review</b> "+esc(state.commentary)+"</p>":"");
  }
  function planner(p) {
    if(p && state.currency!==db.currency) return "";
    if(!p?.plans.length) return "<p>Choose a purchase or savings goal in your financial profile.</p>";
    return p.plans.map(g=>{
      const l=g.loan;
      return '<details class="item"><summary>'+esc(g.title)+" · "+money(g.saved)+" / "+money(g.target)+"</summary>"+
        progress(g.saved,g.target)+line("Remaining",money(g.remaining))+line("Deadline",g.due+" · "+(g.months?g.months+" months":"due now"))+
        (g.months?line("Save per month",money(g.monthly))+line("Per week / day",money(g.weekly)+" / "+money(g.daily)):
          line("Due immediately",money(g.remaining)))+
        line("Cash after monthly saving",money(g.cashAfter))+
        (l?line("Down payment / principal",money(l.down)+" / "+money(l.principal))+
        line("Save for down payment",money(g.required)+"/month")+
        line("Annual rate",l.rate+"%"+(l.assumed?" assumed · edit profile to change":""))+
        line("EMI × months",money(l.emi)+" × "+l.term)+line("Interest / extra cost",money(l.interest))+
        line("Loan repayment",money(l.repayment))+line("Cash price / financed cost",money(g.target)+" / "+money(l.cost))+
        line("Cash after EMI",money(g.afterEMI))+
        (l.emi>l.cap||g.afterEMI<0?'<p class="bad">EMI exceeds your budget or cash available after expenses.</p>':"")+
        "<small>Fixed rate, monthly payments, fees excluded. Check essential costs and lender terms.</small>":"")+
        "</details>";
    }).join("")+line("Combined monthly saving needed",money(p.needed))+
      (p.gap?'<p class="bad">Monthly gap '+money(p.gap)+". Review up to "+money(Math.min(p.gap,state.answers.variable))+" in variable expenses or extend your timeline.</p>":"")+
      (p.newEMI>p.free&&p.newEMI>0?'<p class="bad">Overlapping proposed EMIs could leave too little for essentials.</p>':"");
  }
  async function open(onReady) {
    let loading;
    if (onReady) {
      popup("Financial profile", '<p role="status">Loading…</p>');
      loading = modal.querySelector("[role=status]");
    }
    try {
      await queue.catch(()=>{});
      await load();
    } catch {
      if (!onReady) return toast("Profile unavailable. Please retry.");
      if (!modal.open || !modal.contains(loading)) return;
      popup("Financial profile", '<p>Profile unavailable. Please retry.</p><button class="primary" type="button">Retry</button>');
      modal.querySelector(".primary").onclick = () => open(onReady);
      return;
    }
    if (onReady && (!modal.open || !modal.contains(loading))) return;
    const a=structuredClone(state.draft||state.answers||{});
    let step=state.draft?financeSurvey.resumeStep(a,state.step):0;
    for(const key of Object.keys(a)) if(/^quiz\d+$/.test(key)) delete a[key];

    function save(complete=false) {
      const payload={answers:structuredClone(a),step,complete};
      queue=queue.catch(()=>{}).then(async()=>{
        const result=await request({...payload,revision:state.revision});
        state=result;
        return result;
      });
      return queue;
    }
    function show() {
      clearTimeout(timer);
      const list=financeSurvey.questions(a);
      step=Math.min(step,list.length-1);
      const q=list[step],value=a[q.id],last=step===list.length-1;
      const choices=["multi","choice"].includes(q.type);
      const controls=choices?q.options.map((name,i)=>
        '<label class="survey-choice"><input name="answer" type="'+(q.type==="multi"?"checkbox":"radio")+'" value="'+i+'" '+
        ((Array.isArray(value)?value.includes(i):value===i)?"checked":"")+">"+esc(name)+"</label>").join(""):
        '<input aria-label="'+esc(q.title)+'" name="answer" '+(q.type==="text"?'type="text" maxlength="80"':q.type==="date"?'type="date" max="2099-12-31"':
        q.type==="months"?'type="range" min="1" max="480" step="1"':'type="number" min="0" step="0.01" max="'+(q.type==="rate"?100:1e12)+'"')+
        ' value="'+esc(value??(q.type==="months"?12:""))+'">'+(q.type==="months"?"<output>"+(value??12)+" months</output>":"");
      popup("Financial profile",progress(step+1,list.length)+
        '<form class="survey"><small>Question '+(step+1)+" of "+list.length+" · "+esc(db.currency)+(q.optional?" · Optional":"")+"</small><h3>"+esc(q.title)+"</h3>"+
        controls+'<p aria-live="polite">'+esc(q.help)+'</p><div class="actions">'+
        (step?'<button type="button" name="back">Back</button>':"")+
        (q.optional?'<button type="button" name="skip">Skip</button>':"")+
        '<button class="primary">'+(last?"Create profile":"Continue")+'</button></div><small role="status"></small></form>');
      const form=currentForm=modal.querySelector("form");
      modal.scrollTop=0;
      const status=form.querySelector("[role=status]");
      function collect(){
        const values=new FormData(form).getAll("answer");
        const raw=values[0];
        if(q.type==="multi") a[q.id]=values.map(Number);
        else if(!raw?.trim()) delete a[q.id];
        else a[q.id]=["date","text"].includes(q.type)?raw.trim():Number(raw);
        if(q.type==="months") form.querySelector("output").textContent=raw+" months";

      }
      form.oninput=()=>{
        collect();
        clearTimeout(timer);
        status.textContent="Saving…";
        timer=setTimeout(()=>{
          timer=null;
          save().then(()=>status.textContent="Saved").catch(e=>status.textContent=e.message);
        },400);
      };
      async function move(direction,skip=false) {
        clearTimeout(timer);
        timer=null;
        collect();
        if(skip) delete a[q.id];
        if(direction>0&&!q.optional&&a[q.id]===undefined){status.textContent="Choose an answer to continue.";return;}
        if(direction>0 && q.id.endsWith("_saved") && a[q.id]>a[q.id.replace("_saved","_target")]){
          status.textContent="Enter only savings allocated to this goal, up to the target amount.";return;
        }
        if(direction>0 && q.id.endsWith("_down")){
          const prefix=q.id.slice(0,-4);
          if(Math.round((a[prefix+"principal"]+a[q.id])*100)!==Math.round(a[prefix+"target"]*100)){
            status.textContent="Down payment and principal must add up to the target price.";return;
          }
        }
        const complete=last&&direction>0;
        if(!complete) step+=direction;
        form.querySelectorAll("button,input").forEach(el=>el.disabled=true);
        try{
          await save(complete);
          if(!modal.open||currentForm!==form)return;
          if(!complete) return show();
          modal.close();
          render();
          popup("Your financial profile",present(state.profile)+planner(state.profile)+
            (includeFinovixSummary?btn("Gemini profile review","survey-review"):btn("Enable summary sharing in FinoChat","go4","link")));
        }catch(e){
          if(!complete)step-=direction;
          status.textContent=e.message;
          form.querySelectorAll("button,input").forEach(el=>el.disabled=false);
        }
      }
      form.onsubmit=e=>{e.preventDefault();move(1);};
      if(form.elements.back)form.elements.back.onclick=()=>move(-1);
      if(form.elements.skip)form.elements.skip.onclick=()=>move(1,true);
    }
    modal.addEventListener("close",()=>{
      if(timer && currentForm?.querySelector("[role=status]")?.textContent==="Saving…"){
        clearTimeout(timer);
        save().catch(()=>toast("Draft could not be saved. Reopen your profile to retry."));
      }
    },{once:true});
    show();
    onReady?.();
  }
  function settingsPanel(){
    return card("Financial profile",'<div id="profile-summary"></div>'+btn("Gemini profile review","survey-review"),btn("Update profile","survey-open","link"));
  }
  document.addEventListener("click",async e=>{
    if(e.target.closest('[data-act="survey-open"]'))open();
    if(e.target.closest('[data-act="survey-review"]')){
      if(!includeFinovixSummary) return toast("Enable summary sharing in FinoChat first.");
      const button=e.target.closest("button");
      button.disabled=true;
      try {
        const current=await load();
        if(!current.profile) return toast("Complete your profile first.");
        state=await request({share:true,revision:current.revision});
        render();
        if(modal.open)popup("Your financial profile",present(state.profile)+planner(state.profile));
      } catch(error){toast(error.message);}
      finally{button.disabled=false;}
    }
  });
  return {load,open,present,planner,settingsPanel};
})();

