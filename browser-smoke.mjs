// Run against a disposable local HTTP fixture. No database, external feeds or real user profiles.
import {createServer} from "node:http";
import {readFile,mkdtemp} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {createFinovixHandler} from "./server.mjs";
const fixture={_id:1,userId:1,data:{currency:"INR",tx:[],asset:[],budget:[],goal:[],plan:[]}};
const handler=createFinovixHandler({
  database:{collection:()=>({findOne:()=>fixture,updateOne:(_,patch)=>{
    Object.assign(fixture,patch.$set);
    return {matchedCount:1};
  }})},
  providers:{candles:async()=>({candles:[{time:Date.now()-86400000,close:1},{time:Date.now(),close:2,volume:1}]}),marketKey:"fixture",newsKey:"fixture",request:async url=>{
    if(url.includes("/search/")) return Response.json(["ONE","TWO"].map(Code=>({Code,Name:"Fixture "+Code,Exchange:"US"})));
    if(url.includes("/real-time/")) return Response.json({close:100,timestamp:Date.now()/1000});
    if(url.includes("newsapi.org")) return Response.json({articles:[{title:"Fixture launch",url:"https://techcrunch.com/test",publishedAt:new Date().toISOString()}]});
    if(url.includes("gov.uk")) return Response.json({results:[{title:"Fixture scam warning",link:"/test",public_timestamp:new Date().toISOString()}]});
    return Response.json([]);
  }}
});
const lang = process.env.UI_LANG || "en";
if (!["en","hi","ta","gu","mr"].includes(lang)) throw Error("Invalid UI_LANG");
const html=(await readFile(new URL("index.html",import.meta.url),"utf8")).replace(/<link[^>]*https:[^>]+>/g,"").replace("js/analytics.js","js/metrics-test.js").replace("<head>",'<head><script>localStorage.setItem("finovix.uiLanguage","'+lang+'");onerror=(m,u,l)=>document.title+=" "+m+" "+u+" "+l</script>').replace('</body>',`<script>
window.addEventListener('error',e=>document.title+=" ERROR "+e.message);
cloudStateReady.then(async()=>{
  if(document.documentElement.lang!=="${lang}" || ("${lang}"!=="en" && window.finovixText("Dashboard")==="Dashboard")) throw Error("Language mismatch");
  const check=[];
  for(const theme of ["Light","Dark"]) {
    db.theme=theme;
    for(let i=0;i<13;i++){
      page=i;render();
      const picker=document.querySelector("header .language-button select");
      const rect=picker.getBoundingClientRect(), themeRect=document.querySelector(".theme-control").getBoundingClientRect();
      if(picker.options.length!==5 || picker.value!==document.documentElement.lang || rect.width<30 ||
         rect.right>themeRect.left+1 || Math.abs(rect.y-themeRect.y)>10 || themeRect.right>innerWidth)
        throw Error("Language control layout on "+i);
      if(!document.querySelector("#view article")) throw Error("Empty route "+i);
      if(i===0){
        await new Promise(r=>setTimeout(r,500));
        const dashboard=document.querySelector("#financial-dashboard");
        if(!dashboard.querySelector('[data-panel="indices"] canvas')||!dashboard.querySelector('[data-panel="business"] a')) throw Error("Dashboard feeds");
        const choice=dashboard.querySelector("#product-comparison input");
        choice.click();
        if(dashboard.querySelectorAll(".product-grid section").length!==1) throw Error("Investment comparison");
        if(dashboard.getBoundingClientRect().right>innerWidth+1) throw Error("Dashboard overflow");
      }
      if(i===6){
        await Promise.all([fetch("/api/intelligence/options"),fetch("/api/stocks/candles")]);await new Promise(r=>setTimeout(r,1200));
        const root=document.querySelector(".intel");
        if([...root.querySelectorAll("[data-intel]")].map(box=>box.dataset.intel).join(",")!=="stocks,plan") throw Error("Investment cards");
        if(!Chart.getChart("stock-chart-canvas")) throw Error("Chart");
        const form=root.querySelector("form");
        form.elements.q.value="Fixture";
        form.requestSubmit();
        await new Promise(r=>setTimeout(r,250));
        for(const choice of root.querySelectorAll("[data-symbol]")) choice.click();
        await new Promise(r=>setTimeout(r,250));
        if(root.querySelectorAll(".intel-compare section").length!==2) throw Error("Comparison");
        if(root.getBoundingClientRect().right>innerWidth+1 || root.scrollWidth>root.clientWidth+1) throw Error("Overflow");
        if(document.documentElement.classList.contains("light")!==(theme==="Light")) throw Error("Theme");
      }
      if(i===11||i===12){
        await new Promise(r=>setTimeout(r,500));
        if(!document.querySelector(".intel .intel-results a")) throw Error("Missing feed link on page "+i);
      }
      if(i===11){
        const link=document.querySelector('nav a.active[href="#11"]');
        if(link?.textContent!==window.finovixText("Scam Alerts") || document.querySelectorAll(".intel article").length!==1 ||
          !document.querySelector('[data-intel="scams"] select[name="region"]')) throw Error("Scam Alerts navigation");
      }
      if(i===12){
        const link=document.querySelector('nav a.active[href="#12"]');
        if(link?.textContent!==window.finovixText("Business News") || document.querySelectorAll(".intel article").length!==1 ||
          !document.querySelector('[data-intel="business"] select[name="topic"]')) throw Error("Business News navigation");
      }
      check.push(i);
    }
  }
  page=8;render();
  document.querySelector('[data-act="survey-open"]').click();
  const answers={goals:[0],g0_target:80000,g0_date:forecastDate(365),g0_saved:20000,g0_method:2,
    g0_principal:60000,g0_down:20000,g0_term:12,g0_cap:5500,band:0,income:50000,
    fixed:20000,variable:10000,debt:2000,savings:22000,reserve:2000,interests:[0,1]};
  for(const q of financeSurvey.questions(answers)){
    await new Promise(r=>setTimeout(r,150));
    const form=document.querySelector("dialog .survey");
    if(!form||form.querySelector("h3").textContent!==window.finovixText(q.title))throw Error("Survey failed at "+q.id+" "+document.querySelector("dialog").textContent.slice(-160));
    const value=answers[q.id]??(q.optional?null:0);
    if(value===null){form.elements.skip.click();continue;}
    if(q.options.length){
      for(const index of [value].flat()) form.querySelectorAll("input")[index].click();
    }else{
      form.elements.answer.value=value;
      form.elements.answer.dispatchEvent(new Event("input",{bubbles:true}));
    }
    form.querySelector(".primary").click();
  }
  await new Promise(r=>setTimeout(r,400));
  if(!document.querySelector("dialog").textContent.includes("10%"))throw Error("Missing EMI estimate: "+document.querySelector("dialog").textContent.slice(-100));
  parent.document.body.textContent="PASS "+check.length+" routes at "+innerWidth;
}).catch(e=>parent.document.body.textContent="FAIL "+e.message);
</script></body>`);
const onboarding=process.env.TEST_SIGNUP==="1";
let signedIn=false, failProfile=false;
const login=await readFile(new URL("login.html",import.meta.url),"utf8");
const index=await readFile(new URL("index.html",import.meta.url),"utf8");
const server=createServer((req,res)=>{
  const reply=data=>{res.setHeader("Content-Type","application/json");res.end(JSON.stringify(data));};
  if(/^\/(390|1440)$/.test(req.url)) {
    res.setHeader("Content-Type","text/html");
    delete fixture.financialProfile;
    if(onboarding){
      signedIn=false;
      failProfile=req.url==="/390";
      return res.end(`<body><iframe src="/login.html" width="${req.url.slice(1)}" height="900"></iframe><script>
        const frame=document.querySelector("iframe");
        let phase=0;
        frame.onload=async()=>{
          const doc=frame.contentDocument;
          const wait=ms=>new Promise(r=>setTimeout(r,ms));
          await wait(400);
          if(phase===0){
            doc.querySelector("#tab-signup").click();
            doc.querySelector("#name").value="Fixture";
            doc.querySelector("#phone").value="9876543210";
            doc.querySelector("#password").value="FixtureOnly123";
            phase++;
            doc.querySelector("#form").requestSubmit();
          }else if(phase===1){
            if(${failProfile}){
              const retry=doc.querySelector("dialog[open] .primary");
              if(retry?.textContent!=="Retry")return document.body.textContent="FAIL retry";
              retry.click();
              await wait(500);
            }
            if(!doc.querySelector("dialog[open] .survey input"))return document.body.textContent="FAIL signup popup";
            doc.querySelector("dialog").close();
            phase++;
            frame.contentWindow.location.reload();
          }else{
            document.body.textContent=doc.querySelector("#view article")&&!doc.querySelector("dialog[open]")?"PASS signup once":"FAIL repeated popup";
          }
        };
      </script>`);
    }
    return res.end('<iframe width="'+req.url.slice(1)+'" height="900" src="/"></iframe>');
  }
  if(onboarding){
    if(req.url==="/login.html"||req.url==="/index.html"){
      res.setHeader("Content-Type","text/html");
      return res.end((req.url==="/login.html"?login:index.replace("js/analytics.js","js/metrics-test.js")).replace(/<link[^>]*https:[^>]+>/g,""));
    }
    const user={id:"fixture",name:"Fixture",guest:false};
    if(req.url==="/api/auth/signup"){signedIn=true;res.statusCode=201;return reply({user});}
    if(req.url==="/api/auth/me"){if(!signedIn)res.statusCode=401;return reply({user:signedIn?user:null});}
    if(req.url==="/api/data")return reply({user,data:null});
    if(failProfile&&req.url.startsWith("/api/financial-profile")){
      failProfile=false;res.statusCode=503;return reply({error:"Temporary failure"});
    }
  }
  if(req.url==="/") {res.setHeader("Content-Type","text/html");return res.end(html);}
  if(req.url==="/api/auth/me") return reply({user:{name:"Test",guest:true}});
  if(req.url==="/api/data") return reply({data:null,user:{name:"Test",guest:true}});
  if(req.url.startsWith("/api/stocks/candles")) return reply({symbol:"TEST",ticker:"TEST.NS",currentPrice:2,change:1,changePercent:100,candles:[{time:Date.now(),open:1,close:2,high:2,low:1}]});
  if(req.url==="/sw.js"){res.writeHead(404);return res.end();}
  if(req.url==="/js/metrics-test.js") req.url="/js/analytics.js";
  req.headers.cookie="finovix_session=fixture";
  handler(req,res);
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
try {
  for(const width of [390,1440]){
    const profile=await mkdtemp(join(tmpdir(),"finovix-smoke-"));
    const {stdout}=await promisify(execFile)(process.env.CHROME_BIN||"C:/Program Files/Google/Chrome/Application/chrome.exe",
      ["--headless","--disable-background-networking","--no-first-run","--disable-gpu","--user-data-dir="+profile,"--window-size="+width+",900","--virtual-time-budget=20000","--dump-dom","http://127.0.0.1:"+server.address().port+"/"+width],
      {windowsHide:true,timeout:30000,maxBuffer:4000000});
    console.log(stdout.match(/<body[^>]*>(PASS|FAIL)[^<]+/)?.[0]||stdout.match(/<title>[^<]+/)?.[0]);
    if(!stdout.includes(onboarding?">PASS signup once":">PASS 26 routes")) process.exitCode=1;
  }
} finally {server.close();}





