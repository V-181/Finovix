const financeSurvey = (() => {
  const goals = ["Smartphone","Laptop or electronics","Car","House","Land","Higher education","Business","Wedding","Emergency fund","Retirement","Travel","Financial independence","Other"];
  const interests = ["Indian stocks","US stocks","Mutual funds","SIP","Index funds","ETFs","Government bonds","Corporate bonds","Fixed deposits","Gold","REITs","Cryptocurrency (education only)"];
  const risks = [
    ["How comfortable are you with fluctuations?",["Low","Some","Very comfortable"]],
    ["How long can you stay invested?",["Under 2 years","2–5 years","Over 5 years"]],
    ["What might you do after a temporary decline?",["Exit","Review and hold","Consider investing more"]],
    ["What trade-off do you prefer?",["More stability","A balance","Higher potential with more risk"]]
  ];
  function questions(a) {
    const list = [];
    function add(id,title,type="amount",options=[],optional=false,help="") {
      list.push({id,title,type,options,optional,help});
    }
    add("goals","What are your biggest financial goals?","multi",goals,true);
    for (const choice of a.goals || []) {
      const prefix = "g"+choice+"_";
      const field = (key,title,...args) => add(prefix+key,goals[choice]+" · "+title,...args);
      if (choice===12) field("title","Name your goal","text");
      field("target","What is the target price?");
      field("date","When do you want to reach it?","date");
      field("saved","How much have you saved towards it?");
      field("method","How will you fund it?","choice",["Savings","Loan","EMI"]);
      if (a[prefix+"method"]>0) {
        field("principal","How much will you borrow?");
        field("down","Expected down payment");
        field("term","Repayment period in months","months");
        field("rate","Annual interest rate (%)","rate",[],true,"Skip to model an illustrative 10% annual rate.");
        field("cap","Monthly EMI budget");
      }
    }
    add("band","How would you like to report monthly income?","choice",["Enter exact income","0–25,000","25,000–50,000","50,000–100,000","100,000 or more"]);
    if (a.band===0) add("income","Monthly take-home income");
    add("sources","Other income sources","text",[],true);
    add("extra","Additional monthly income", "amount",[],true);
    add("fixed","Fixed monthly expenses excluding EMIs");
    add("variable","Variable monthly expenses");
    add("debt","Existing monthly loan and EMI payments");
    add("savings","Current savings");
    add("reserve","How much is set aside for emergencies?");
    add("interests","Which investments interest you?","multi",interests,true);
    add("experience","Have you invested before?","choice",["No","Yes"],true);
    risks.forEach(([title,options],i)=>add("risk"+i,title,"choice",options));
    return list;
  }
  return {goals,interests,questions, resumeStep(draft,step) {
    const firstRisk = questions(draft).findIndex(q => q.id === "risk0");
    if (step < firstRisk || !Object.keys(draft).some(key => /^quiz\d+$/.test(key))) return step;
    // Legacy drafts had ten quiz items immediately before the risk preferences.
    return Math.max(firstRisk, step - 10);
  }};
})();
if (typeof module === "object") module.exports = financeSurvey;

