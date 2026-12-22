import survey from "./js/finance-survey.js";

const round = value => Math.round(value*100)/100;
const invalid = message => { throw Object.assign(new Error(message),{status:400}); };

export function validateSurvey(raw,complete=false) {
  if (!raw || typeof raw!=="object" || Array.isArray(raw)) invalid("Invalid responses");
  const a={};
  function check(q) {
    const v=raw[q.id];
    if (v===undefined) {
      if (complete && !q.optional) invalid("Complete the required questions.");
      return;
    }
    const index = n=>Number.isInteger(n)&&n>=0&&n<q.options.length;
    let ok;
    switch(q.type) {
      case "multi": ok=Array.isArray(v)&&v.every(index)&&new Set(v).size===v.length; break;
      case "choice": ok=index(v); break;
      case "text": ok=typeof v==="string"&&v.trim()&&v.length<=80&&!/[<>\x00-\x1f]/.test(v); break;
      case "date": ok=typeof v==="string"&&/^20\d\d-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().startsWith(v); break;
      case "months": ok=Number.isInteger(v)&&v>=1&&v<=480; break;
      default: ok=Number.isFinite(v)&&v>=0&&v<=(q.type==="rate"?100:1e12)&&round(v)===v&&(!/_(target|principal)$/.test(q.id)||v>0);
    }
    if(!ok) invalid("Check the value for "+q.title);
    a[q.id]=v;
  }
  check(survey.questions({})[0]);
  for(const q of survey.questions({goals:a.goals})) if(q.id==="band"||q.id.endsWith("_method")) check(q);
  for(const q of survey.questions(a)) check(q);
  if (complete) for(const id of a.goals||[]) {
    const k="g"+id+"_";
    if(a[k+"saved"]>a[k+"target"]) invalid("Goal savings exceed the target. Go back and check the amounts.");
    if(a[k+"method"] && round(a[k+"principal"]+a[k+"down"])!==a[k+"target"])
      invalid(survey.goals[id]+": principal plus down payment must equal the target.");
  }
  return a;
}

export function loanTerms(principal,term,rate,down) {
  const r=rate/1200;
  const payment=r ? principal*r/(-Math.expm1(-term*Math.log1p(r))) : principal/term;
  return {principal,term,rate,down,emi:round(payment),interest:round(payment*term-principal),
    repayment:round(payment*term),cost:round(down+payment*term)};
}

export function profileFor(a,date) {
  const income=(a.income??[0,0,25000,50000,100000][a.band])+(a.extra||0);
  const expenses=round(a.fixed+a.variable+a.debt);
  const free=round(income-expenses);
  const riskScore=[0,1,2,3].reduce((v,i)=>v+a["risk"+i],0);
  const plans=(a.goals||[]).map(id=>{
    const field=name=>a["g"+id+"_"+name];
    const target=field("target"),saved=field("saved"),due=field("date");
    const days=Math.max(0,(Date.parse(due)-Date.parse(date))/86400000);
    const start=new Date(date),end=new Date(due);
    const months=Math.max(1,(end.getUTCFullYear()-start.getUTCFullYear())*12+end.getUTCMonth()-start.getUTCMonth()+(end.getUTCDate()>start.getUTCDate()?1:0));
    const remaining=round(target-saved);
    const loan=field("method")?{...loanTerms(field("principal"),field("term"),field("rate")??10,field("down")),
      assumed:field("rate")===undefined,cap:field("cap")}:null;
    const monthly=round(remaining/months);
    const required=loan?round(Math.max(0,loan.down-saved)/months):monthly;
    return {id,title:field("title")||survey.goals[id],target,saved,due,remaining,months:days?months:0,
      monthly,weekly:round(remaining/Math.max(1,days/7)),daily:round(remaining/Math.max(1,days)),
      loan,required,cashAfter:round(free-monthly),afterEMI:loan?round(free-loan.emi):null};
  });
  const needed=round(plans.reduce((s,p)=>s+p.required,0));
  const newEMI=round(plans.reduce((s,p)=>s+(p.loan?.emi||0),0));
  const gap=round(Math.max(0,needed-free));
  const reserveMonths=a.fixed+a.debt?round(a.reserve/(a.fixed+a.debt)):null;
  return {date,income,range:a.band!==0,expenses,free,
    risk:riskScore>=6?"Aggressive":riskScore>=3?"Moderate":"Conservative",
    interests:(a.interests||[]).map(i=>survey.interests[i]),plans,needed,newEMI,gap,reserveMonths,
    target:round(Math.max(0,Math.min(free,needed||income*.1))),
    strength:free>0?"Your reported income covers planned expenses.":a.reserve>0?"You have an emergency reserve.":"You have mapped your recurring costs.",
    habit:gap>0?"Review optional spending first. Extend deadlines if cuts would affect essentials.":free>0?"Set aside the target after payday and review actual spending weekly.":"Review recurring costs before taking on new payments."};
}

export function safeProfile(a,p) {
  return {...p,plans:p.plans.map(({title,...plan})=>({...plan,category:survey.goals[plan.id]})),
    fixed:a.fixed,variable:a.variable,debt:a.debt,savings:a.savings,reserve:a.reserve,experienced:a.experience===undefined?null:a.experience===1};
}

