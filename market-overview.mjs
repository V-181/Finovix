const indices = {
  "^NSEI":"NIFTY 50","^BSESN":"SENSEX","^NSEBANK":"NIFTY BANK",
  "^IXIC":"NASDAQ Composite","^GSPC":"S&P 500","^DJI":"Dow Jones"
};
const equities = {
  RELIANCE:"Reliance Industries",TCS:"Tata Consultancy Services",HDFCBANK:"HDFC Bank",
  INFY:"Infosys",ICICIBANK:"ICICI Bank",ITC:"ITC",SBIN:"State Bank of India",BHARTIARTL:"Bharti Airtel"
};
export function marketOverview(candles) {
  let cached,expires=0;
  async function quote([symbol,name]){
    try {
      const data=await candles(symbol,"1M");
      const series=data.candles.filter(x=>Number.isFinite(x.close)&&x.close>0);
      const latest=series.at(-1);
      if (!latest) throw Error();
      const previous=series.at(-2);
      return {symbol,name,price:latest.close,time:latest.time,volume:latest.volume||null,
        change:previous?Number((100*(latest.close-previous.close)/previous.close).toFixed(4)):null,
        history:series.map(x=>[x.time,x.close])};
    } catch { return {symbol,name}; }
  }
  async function snapshot(){
    const rows=Object.entries({...indices,...equities});
    const result=[];
    for(let i=0;i<rows.length;i+=5) result.push(...await Promise.all(rows.slice(i,i+5).map(quote)));
    if(!result.some(x=>x.price))expires=Date.now()+30000;
    return {indices:result.slice(0,6),stocks:result.slice(6),source:"Yahoo Finance"};
  }
  return ()=>{
    if(!cached||Date.now()>expires){
      expires=Date.now()+600000;
      cached=snapshot();
    }
    return cached;
  };
}

