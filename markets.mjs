const number = x => (typeof x==="number" || typeof x==="string" && x.trim()) && Number.isFinite(+x) ? +x : null;
const mean = a => a.reduce((s,x)=>s+x,0)/a.length;
export const ticker = /^[A-Z0-9&.-]{1,24}\.[A-Z0-9]{1,10}$/;
export function marketProvider(get,key) {
  const api = async (path,params={},ttl=300000) => {
    if (!key) throw Error("Unavailable");
    return get("https://eodhd.com/api/"+path,{...params,fmt:"json",api_token:key},{},ttl);
  };
  async function screen(market,sector) {
    const filters=[];
    if(market) filters.push(["exchange","=",market.toLowerCase()]);
    if(sector) filters.push(["sector","=",sector]);
    const result=await api("screener",{filters:JSON.stringify(filters),limit:20,sort:"market_capitalization.desc"});
    return result.data;
  }
  async function search(q,market,sector) {
    const rows=q? await api("search/"+encodeURIComponent(q),{type:"stock",limit:30,...(market?{exchange:market}:{})})
      :await screen(market,sector);
    const options=rows.map(r=>({symbol:((r.Code||r.code)+"."+(r.Exchange||r.exchange)).toUpperCase(),name:r.Name||r.name,sector:r.sector||r.Sector}))
      .filter(r=>r.name && ticker.test(r.symbol) && (!market||r.symbol.endsWith("."+market))).slice(0,10);
    if(q && sector) await Promise.all(options.map(async r=>{
      r.sector??=await api("fundamentals/"+r.symbol,{filter:"General::Sector"},86400000).catch(()=>null);
    }));
    return options.filter(r=>!sector||r.sector===sector);
  }
  async function research(symbol) {
    const [quote,history,f,articles]=await Promise.all([
      api("real-time/"+symbol).catch(()=>null),
      api("eod/"+symbol,{order:"d",from:new Date(Date.now()-370*86400000).toISOString().slice(0,10)},3600000).catch(()=>[]),
      api("fundamentals/"+symbol,{},21600000).catch(()=>null),
      api("news",{s:symbol,limit:4},1800000).catch(()=>[])
    ]);
    const h=f?.Highlights||{}, g=f?.General||{}, t=f?.Technicals||{};
    const rows=Array.isArray(history)?history.filter(r=>number(r.close)>0):[];
    const prices=rows.map(r=>number(r.adjusted_close)??+r.close);
    const live=number(quote?.close)>0 && number(quote.timestamp)>0;
    if(!live&&!prices.length&&!g.Name) throw Error("Unavailable");
    const stamp=live?new Date(quote.timestamp*1000).toISOString():rows[0]?.date;
    const change=n=>prices[n]>0 ? 100*(prices[0]/prices[n]-1):null;
    const returns=prices.slice(1,31).map((p,i)=>100*(prices[i]/p-1));
    const volatility=returns.length>=20?Math.sqrt(mean(returns.map(x=>(x-mean(returns))**2))):null;
    const peers=g.Sector?await screen(symbol.split(".").at(-1),g.Sector).catch(()=>[]):[];
    const moves=peers.filter(r=>r.code!==symbol.split(".")[0]).map(r=>number(r.refund_1d_p)).filter(Number.isFinite);
    const news=(Array.isArray(articles)?articles:[]).filter(a=>a.title&&/^https:\/\//i.test(a.link)&&Number.isFinite(Date.parse(a.date)))
      .map(a=>({title:a.title,url:a.link,published:a.date}));
    const metrics={
      Price:live?+quote.close:number(rows[0]?.close), "Day %":live?number(quote.change_p):change(1),
      Volume:number(live?quote.volume:rows[0]?.volume),"Market cap":number(h.MarketCapitalization),
      "P/E":number(h.PERatio),"EPS":number(h.EarningsShare),"52w high":number(t["52WeekHigh"]),"52w low":number(t["52WeekLow"]),
      "20 sessions %":change(20),"120 sessions %":change(120),"Daily volatility %":volatility,
      "Revenue growth YoY %":number(h.QuarterlyRevenueGrowthYOY)===null?null:h.QuarterlyRevenueGrowthYOY*100,
      "Earnings growth YoY %":number(h.QuarterlyEarningsGrowthYOY)===null?null:h.QuarterlyEarningsGrowthYOY*100,
      "Sector sample day %":moves.length>=3?mean(moves):null
    };
    const positive=[],negative=[];
    function factor(label,test=x=>x>0) {
      const x=metrics[label];
      if(x!==null) (test(x)?positive:negative).push(label+" "+x.toFixed(2));
    }
    for(const k of ["20 sessions %","120 sessions %","Revenue growth YoY %","Earnings growth YoY %","Sector sample day %","EPS"]) factor(k);
    factor("Daily volatility %",x=>x<3);
    factor("P/E",x=>x>0&&x<=30);
    const n=positive.length+negative.length;
    const stale=!stamp||Date.now()-Date.parse(stamp)>5*86400000;
    const score=n<3||stale?null:Math.round(100*positive.length/n);
    const rating=score===null?"Insufficient data":score<40||volatility>=4?"High risk / caution":
      score>=75&&n>=6?"Strong research candidate":"Watchlist candidate";
    return {symbol,name:g.Name,currency:g.CurrencyCode,sector:g.Sector,stamp,delay:live?"Delayed":"End of day",
      fundamentals:g.UpdatedAt,historyDate:rows[0]?.date,metrics,positive,negative,score,rating,news,
      quality:stale||n<4?"Low":n>=7?"High":"Medium",source:"https://eodhd.com/financial-summary/"+encodeURIComponent(symbol)};
  }
  return {search,research};
}
