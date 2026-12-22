import {loanTerms,profileFor,validateSurvey} from "./financial-profile.mjs";
import survey from "./js/finance-survey.js";
import test from "node:test";
import assert from "node:assert/strict";
import {createFinovixServer} from "./server.mjs";
import {intelligence,paths} from "./intelligence.mjs";
import {normalize} from "./news.mjs";

const today=new Date().toISOString().slice(0,10);
const response=data=>Response.json(data);
function memoryDB(){
  const tables=new Map();
  return {collection(name){
    if(!tables.has(name)) tables.set(name,[]);
    const rows=tables.get(name);
    const find=q=>rows.find(row=>Object.entries(q).every(([k,v])=>{
      const field=k.split(".").reduce((obj,key)=>obj?.[key],row);
      if(v?.$exists===false) return field===undefined;
      return v?.$gt?field>v.$gt:v?.$ne!==undefined?field!==v.$ne:field===v;
    }));
    return {
      findOne:find,
      insertOne(row){rows.push({...row,_id:rows.length+1});return {insertedId:rows.length};},
      updateOne(q,patch,options){const row=find(q); if(row) Object.assign(row,patch.$set); else if(options?.upsert)rows.push({...q,...patch.$set});return {matchedCount:row?1:0};}
    };
  }};
}

test("Native signup, login, ledger isolation, plan and FinoChat consent",async t=>{
  let payload;
  const server=createFinovixServer({database:memoryDB(),providers:{newsKey:"",marketKey:"",candles:async()=>({candles:[{time:1000,close:100},{time:2000,close:105}]})},apiKey:"fixture",requestGemini:async (_,init)=>{
    payload=JSON.parse(init.body);
    return response({candidates:[{content:{parts:[{text:"Check spending."}]}}]});
  }});
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  t.after(()=>server.close());
  const call=(path,cookie="",body,method=body?"POST":"GET")=>fetch("http://127.0.0.1:"+server.address().port+"/api/"+path,{
    method,headers:{cookie,"content-type":"application/json"},body:JSON.stringify(body)
  });
  const path="insights/action-plan?today="+today;
  assert.equal((await call(path)).status,401);
  const user={name:"Sample",phone:"9876543210",password:"test-value"};
  assert.equal((await call("auth/signup","",user)).status,201);
  const login=await call("auth/signin","",user);
  assert.equal(login.status,200);
  const a=login.headers.get("set-cookie").split(";")[0];
  const b=(await call("auth/signup","",{...user,phone:"9123456789"})).headers.get("set-cookie").split(";")[0];
  const data={name:"Sample",currency:"INR",theme:"Dark",period:today.slice(0,7),
    tx:[{title:"Private title",date:today,type:"Expense",category:"Food",amount:120,repeat:true}],
    budget:[{category:"Food",amount:100}],goal:[{title:"Private goal",amount:200,saved:10,pace:20}],
    asset:[{title:"Private stock",category:"Equity",date:today,amount:100,value:120}],
    plan:[{title:"Bill",date:today,amount:10,type:"Expense"}]};
  assert.equal((await call("data",a,{data},"PUT")).status,200);
  assert.deepEqual((await (await call("data",a)).json()).data,data);
  assert.equal((await (await call("data",b)).json()).data,null);
  const plan=await (await call(path,a)).json();
  assert.equal(plan.low,-130);
  assert.equal(plan.actions[0].priority,0);
  assert.ok(plan.actions.length>=6);
  assert.deepEqual((await (await call(path,b)).json()).actions,[]);
  assert.equal((await call(path+"&userId=1",b)).status,400);
  const market=await call("market/overview",a);
  assert.equal((await market.json()).indices[0].change,5);
  assert.equal((await call("copilot/gemini",a,{today,question:"Explain today's market movements"})).status,200);
  assert.match(JSON.stringify(payload),/NIFTY 50/);
  const endpoint="financial-profile?today="+today;
  assert.equal((await call(endpoint)).status,401);
  const draft={revision:0,answers:{goals:[0]},step:1,complete:false};
  assert.equal((await call(endpoint,a,draft,"PUT")).status,200);
  assert.equal((await call(endpoint,a,draft,"PUT")).status,409);
  assert.equal((await (await call(endpoint,a)).json()).step,1);
  assert.equal((await (await call(endpoint,b)).json()).draft,undefined);
  const finish={revision:1,step:1,complete:true,answers:sample()};
  assert.equal((await call(endpoint,a,finish,"PUT")).status,200);
  assert.equal((await (await call(endpoint,a)).json()).profile.risk,"Moderate");
  assert.equal((await (await call(endpoint,b)).json()).profile,null);
  assert.equal((await call(endpoint,a,{revision:2,share:true})).status,200);
  assert.doesNotMatch(JSON.stringify(payload),/Secret income/);
  assert.deepEqual((await (await call("data",a)).json()).data,data);
  for(const summary of [false,true]){
    const result=await call("copilot/gemini",a,{summary,question:"What can I improve?",today});
    assert.equal(result.status,200);
    const text=payload.contents.at(-1).parts[0].text;
    assert.equal(text.includes("Food"),summary);
    assert.equal(text.includes("Smartphone"),summary);
    assert.doesNotMatch(text,/Secret income/);
    assert.doesNotMatch(text,/Private|9876543210|test-value/);
  }
  assert.equal((await call("copilot/gemini",a,{question:user.phone,today})).status,400);
});
test("Verified domains, allegation labels, geography and duplicate removal",async()=>{
  const a={url:"https://www.bbc.com/a",title:"Alleged crypto scam in India",publishedAt:today};
  assert.equal(normalize({...a,url:"https://bbc.com.example.org"},"scams"),undefined);
  assert.equal(normalize(a,"scams","Europe"),undefined);
  const service=intelligence({newsKey:"fixture",request:async()=>response({articles:[a,a]})});
  const result=await service.read(paths[2],{region:"India",topic:"Crypto fraud"});
  assert.equal(result.items.length,1);
  assert.match(result.items[0].status,/unverified/);
  assert.equal(result.items[0].published,today);
  await assert.rejects(service.read(paths[2],{topic:"bad"}));
});
test("Funding extraction, original links and grounded explanations",async()=>{
  const a={url:"https://techcrunch.com/a",title:"Example raises $2 million for software",publishedAt:today};
  const service=intelligence({newsKey:"fixture",request:async()=>response({articles:[a]}),explain:async()=>'[{"why":"Possible competition","company":"Invented"}]'});
  const {items}=await service.read(paths[3],{topic:"AI and software"});
  assert.equal(items[0].company,"Example");
  assert.equal(items[0].funding,"$2 million");
  assert.equal(items[0].url,a.url);
  assert.equal(items[0].why,"Possible competition");
});
test("Stock validation, caching, partial evidence, comparisons and no-key behavior",async()=>{
  let n=0;
  const service=intelligence({marketKey:"fixture",request:async url=>{
    n++;
    if(url.includes("/search/")) return response([{Code:"EX",Exchange:"NSE",Name:"Example"}]);
    if(url.includes("/real-time/")) return response({close:50,timestamp:Date.now()/1000});
    if(url.includes("/eod/")) return response(Array.from({length:130},(_,i)=>({date:today,close:160-i})));
    if(url.includes("/fundamentals/")) return response({Highlights:{PERatio:20,EarningsShare:2}});
    return response([]);
  }});
  assert.equal((await service.read(paths[0],{q:"Example",market:"NSE"})).items[0].symbol,"EX.NSE");
  const pair=await Promise.all([1,2].map(()=>service.read(paths[1],{symbol:"EX.NSE"})));
  assert.equal(n,5);
  assert.equal(pair[0].stock.score,100);
  assert.equal(pair[0].stock.metrics.Volume,null);
  await assert.rejects(service.read(paths[1],{symbol:"../bad"}));
  await assert.rejects(intelligence({marketKey:""}).read(paths[1],{symbol:"EX.US"}));
});
function sample(){
  const answers={goals:[0],g0_target:80000,g0_saved:20000,g0_date:"2028-01-01",g0_method:0,
    band:0,income:50000,sources:"Secret income",fixed:20000,variable:10000,debt:2000,savings:22000,reserve:2000};
  for(let i=0;i<4;i++) answers["risk"+i]=1;
  return answers;
}
test("Savings and loan calculations, optional rates, invalid data and risk",()=>{
  const answers=sample();
  const profile=profileFor(validateSurvey(answers,true),"2027-01-01");
  assert.equal(profile.plans[0].monthly,5000);
  assert.equal(profile.free,18000);
  assert.equal(profile.risk,"Moderate");
  assert.ok(!("knowledge" in profile) && !("score" in profile));
  const questions=survey.questions(answers);
  assert.ok(!questions.some(q=>q.id.startsWith("quiz")));
  const firstRisk=questions.findIndex(q=>q.id==="risk0");
  const legacy={...answers,quiz0:1};
  assert.equal(survey.resumeStep(legacy,firstRisk+4),firstRisk);
  assert.equal(survey.resumeStep(legacy,firstRisk+12),firstRisk+2);
  assert.deepEqual(validateSurvey(legacy,true),answers);
  assert.equal(loanTerms(12000,12,0,1000).cost,13000);
  assert.equal(loanTerms(100000,12,12,0).emi,8884.88);
  Object.assign(answers,{g0_method:2,g0_principal:60000,g0_down:20000,g0_term:12,g0_cap:6000});
  assert.equal(profileFor(validateSurvey(answers,true),"2027-01-01").plans[0].loan.assumed,true);
  assert.throws(()=>validateSurvey({...answers,g0_term:0},true));
  assert.throws(()=>validateSurvey({...answers,g0_down:100},true));
  assert.throws(()=>validateSurvey({...answers,g0_saved:-100},true));
});
