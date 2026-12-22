// Read-only analysis of the authenticated ledger. Compare equal month-to-date windows.
export function actionPlan(state, summary, today, label = name => name) {
  const actions = [];
  if (!state) return { actions };
  const { cashBalance, months, budgets, investments, currency } = summary;
  const { income, spent, net, expensesByCategory } = months[0];
  const fmt = n => new Intl.NumberFormat("en-IN", { style:"currency", currency }).format(n);
  const add = (priority, action, reason, impact, next, confidence="Medium") =>
    actions.push({ priority, action, reason, impact, next, confidence });
  const signed = t => t.type === "Expense" ? -t.amount : t.amount;
  const daily = new Map();
  const end = new Date(Date.parse(today) + 29*86400000).toISOString().slice(0,10);
  for (const p of state.plan || []) if (p.date >= today && p.date <= end)
    daily.set(p.date, (daily.get(p.date)||0) + signed(p));
  let balance = cashBalance, low = balance, date = today;
  for (const day of [...daily.keys()].sort()) {
    balance += daily.get(day);
    if (balance < low) { low = balance; date = day; }
  }
  if (low < -0.005) add(0,"Check cash coverage", `Ledger net ${fmt(cashBalance)} could reach ${fmt(low)} on ${date} using planned payments only.`,
    fmt(-low)+" potential gap", "Verify your bank balance and due dates before deferring optional purchases.");
  if (spent > income) add(1,"Review monthly outflows",`Recorded spending ${fmt(spent)} exceeds income logged so far (${fmt(income)}).`,
    fmt(-net)+" monthly deficit","Confirm missing income entries and review non-essential purchases.");
  for (const { category, used, limit } of budgets) if (used >= limit*.8)
    add(used>=limit?1:2,"Review "+label(category),`${fmt(used)} of ${fmt(limit)} used (${Math.round(100*used/limit)}%).`,
      fmt(Math.abs(limit-used))+(used>limit?" over limit":" remaining"),"Check pending charges before further optional spending.","High");
  const history = months.slice(1,4).filter(m=>m.spent>0);
  const totals = new Map();
  for (const t of state.tx) if(t.type==="Expense" && t.date.slice(8)<=today.slice(8)
    && history.some(m=>m.period===t.date.slice(0,7))) totals.set(t.category,(totals.get(t.category)||0)+t.amount);
  for (const {name, amount} of expensesByCategory) {
    const avg = history.length ? (totals.get(name)||0)/history.length : 0;
    if (avg>0 && amount>avg*1.1) add(2,"Check "+label(name)+" purchases",
      `${fmt(amount)} is ${Math.round((amount/avg-1)*100)}% above the comparable ${history.length}-month average of ${fmt(avg)}.`,
      fmt(amount-avg)+" above average","Check for one-off costs before trimming discretionary items.",history.length<2?"Low":"Medium");
  }
  const recurring = state.tx.filter(t=>t.repeat && t.type==="Expense" && t.date.startsWith(today.slice(0,7)));
  if (recurring.length) add(2,"Audit recurring payments",recurring.length+" recurring expense entries this month.",
    fmt(recurring.reduce((s,t)=>s+t.amount,0))+" under review","Check renewal dates and identify unused services.","High");
  const goals = state.goal.filter(g=>g.saved<g.amount);
  const pace = goals.reduce((s,g)=>s+Math.min(g.pace,g.amount-g.saved),0);
  if (goals.length) {
    const known = state.period===today.slice(0,7) && goals.every(g=>Number.isFinite(g.prior));
    const gap = goals.reduce((s,g)=>s+Math.min(g.amount-g.saved,Math.max(0,g.pace-(known?Math.max(0,g.saved-g.prior):0))),0);
    if (gap>0) add(2,"Review goal contributions",`${goals.length} open goals · monthly net ${fmt(net)} · ${known?"remaining pace":"pace (prior savings unavailable)"} ${fmt(gap)}.`,
      fmt(Math.max(0,Math.min(net,low,gap)))+" ceiling before unplanned costs","Reserve essentials and emergency funds first. Confirm contributions already made.","Low");
  }
  const allocation = new Map();
  for (const a of state.asset) allocation.set(a.category,(allocation.get(a.category)||0)+a.value);
  for (const [category,value] of allocation) if (value>investments.estimatedValue*.5)
    add(3,"Review concentration",label(category)+" accounts for "+Math.round(value/investments.estimatedValue*100)+"% of recorded value.",
      fmt(value)+" exposed","Check underlying holdings for overlap and compare with your chosen risk preference.");
  if (expensesByCategory.length && !budgets.length) add(3,"Set a spending limit",label(expensesByCategory[0].name)+" is the largest recorded expense category.",
    fmt(expensesByCategory[0].amount)+" this month","Compare recent months before setting a realistic limit in My Plans.");
  if (net>0 && low>0 && !pace) add(3,"Review your savings buffer","Monthly net is "+fmt(net)+".",
    fmt(Math.min(net,low))+" before unrecorded costs","Verify essentials and upcoming bills before choosing a savings target.","Low");
  return { income, spent, net, low, balance, days:daily.size, actions:actions.sort((a,b)=>a.priority-b.priority) };
}
