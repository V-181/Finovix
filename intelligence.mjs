import { marketProvider, ticker } from "./markets.mjs";
import { news, filters } from "./news.mjs";

const sectors=["Technology","Healthcare","Financial Services","Energy","Industrials","Basic Materials","Communication Services","Consumer Cyclical","Consumer Defensive","Real Estate","Utilities"];
const markets=["NSE","BSE","US","LSE","TO","AU","XETRA","HK"];
const invalid=()=>{throw Object.assign(Error("Invalid parameters"),{status:400});};
export const paths=["/api/intelligence/stocks","/api/intelligence/stocks/research","/api/news/scams","/api/news/business","/api/insights/action-plan"];
export function intelligence({request=fetch,marketKey=process.env.EODHD_API_KEY,newsKey=process.env.NEWSAPI_KEY,explain}={}) {
  const cache=new Map();
  async function cached(key,ttl,load) {
    if(cache.get(key)?.until>Date.now()) return cache.get(key).value;
    if(cache.size>=200) cache.delete(cache.keys().next().value);
    const entry={until:Date.now()+ttl,value:Promise.resolve().then(load)};
    cache.set(key,entry);
    try { return await entry.value; }
    catch(error) { entry.until=Date.now()+15000; throw error; }
  }
  async function get(url,params,headers={},ttl=900000) {
    const endpoint=url+"?"+new URLSearchParams(params);
    return cached(endpoint,ttl,async()=>{
      const res=await request(endpoint,{headers,redirect:"error",signal:AbortSignal.timeout(6000)});
      if(!res.ok) throw Error("Unavailable");
      const data=await res.json();
      if(url.includes("/fundamentals/") && !params.filter) {
        const {General,Highlights,Technicals}=data;
        return {General,Highlights,Technicals};
      }
      return data;
    });
  }
  const market=marketProvider(get,marketKey);
  async function read(path,p={}) {
    const kind=path.split("/").at(-1);
    const allowed={stocks:["market","sector","q"],research:["symbol"],scams:["region","topic"],business:["region","topic"]}[kind];
    if(!allowed||Object.keys(p).some(k=>!allowed.includes(k))) invalid();
    const {symbol,q="",market:exchange="",sector="",region="",topic=""}=p;
    if(kind==="stocks" && (q.length>60||!/^[\p{L}\d .&'-]*$/u.test(q)||/\d{7}|^\.+$|password|token|account/i.test(q)||exchange&&!markets.includes(exchange)||sector&&!sectors.includes(sector))) invalid();
    if(kind==="research" && (!ticker.test(symbol)||/\d{7}/.test(symbol))) invalid();
    if(region&&!filters(kind).region.includes(region)||topic&&!filters(kind).topic.includes(topic)) invalid();
    return cached(path+JSON.stringify(p),kind==="research"||kind==="stocks"?300000:900000,async()=>{
      const updated=new Date().toISOString();
      if(kind==="stocks") return {updated,items:await market.search(q,exchange,sector)};
      if(kind==="research") {
        const stock=await market.research(symbol);
        if(explain) stock.analysis=await explain("Explain the reported fundamentals, momentum, volatility and sector sample in two short sentences. Identify a possible business risk from supplied headlines. State missing evidence. No trading directions.",stock).catch(()=>null);
        return {updated,stock};
      }
      const result=await news(get,kind,region,topic,newsKey);
      if(kind==="business" && explain && result.items.length) {
        try {
          const rows=JSON.parse((await explain('Return only a JSON array in input order with fields company (exact company substring or null), event (exact event date substring or null), why (one short conditional sentence on possible industry implications, no figures). Never infer a date or company.',result.items.map(({title,summary})=>({title,summary})))).replace(/^```(?:json)?\s*|\s*```$/g,""));
          result.items.forEach((a,i)=>{
            const r=rows[i], body=a.title+" "+a.summary;
            if(typeof r?.why==="string") a.why=r.why.slice(0,300);
            for(const k of ["company","event"]) if(typeof r?.[k]==="string"&&body.includes(r[k])) a[k]=r[k];
          });
        } catch { /* Keep the source cards if model output is unavailable. */ }
      }
      return {updated,...result};
    });
  }
  async function context(question,tracked) {
    const jobs=[];
    if(/scam|fraud|phish|धोखा/i.test(question)) jobs.push(read(paths[2],{region:/india/i.test(question)?"India":""}));
    if(/business|news|startup|market|funding|ipo|merger|acquisition/i.test(question)) jobs.push(read(paths[3]));
    if(/stock|equity|research|tracking|watchlist|शेयर/i.test(question)) {
      const explicit=question.toUpperCase().match(/\b[A-Z0-9&-]{1,16}\.(?:NSE|BSE|US|LSE|AU|TO|HK|XETRA)\b/g);
      const symbols=explicit||tracked;
      if(symbols.length) for(const symbol of symbols.slice(0,2)) jobs.push(read(paths[1],{symbol}));
      else jobs.push(read(paths[0],{market:/india|nse/i.test(question)?"NSE":"US"}).then(async r=>({
        sample:"Largest companies by market cap, limited sample",stocks:await Promise.all(r.items.slice(0,2).map(({symbol})=>market.research(symbol)))
      })));
    }
    if(!jobs.length) return;
    return Promise.all(jobs.map(job=>job.then(x=>x.items?{...x,items:x.items.slice(0,5)}:x).catch(()=>"Data currently unavailable")));
  }
  return {read,context,options:{markets,sectors,scams:filters("scams"),business:filters("business")}};
}
