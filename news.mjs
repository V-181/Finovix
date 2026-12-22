const scams = {
  "Investment apps":"investment app|fake app", "Ponzi or pyramid":"ponzi|pyramid",
  "Crypto fraud":"crypto|bitcoin", "Trading platforms":"trading|broker|forex",
  "Banking or phishing":"phishing|bank|smishing", "Loan apps":"loan|lending",
  "Card fraud":"credit card|debit card", "Identity theft":"identity|stolen data",
  "Recruitment":"job|recruit", "AI impersonation":"deepfake|impersonat|voice clon|AI scam",
  "Fake IPO":"fake ipo|ipo scam","WhatsApp stock tips":"whatsapp","Fake support":"customer care|helpline","Payment fraud":"payment|upi|transfer", "Fraudulent ads":"advert|fake ad"
};
const industries = {
  "AI and software":"\\bAI\\b|software|artificial intelligence", Healthcare:"health|medical|pharma|biotech",
  Finance:"fintech|finance|bank|insurance|payment", "E-commerce":"e-commerce|ecommerce|retail",
  Manufacturing:"manufactur|factory|industrial|automotive", Technology:"tech|chip|semiconductor|digital|cloud"
};
const locations = {
  India:"India|Indian|Mumbai|Delhi|Bengaluru|Bangalore", "United States":"United States|US|USA|U\\.S|American|California|New York",
  "United Kingdom":"Britain|British|UK|United Kingdom|London|England", Canada:"Canada|Canadian", Mexico:"Mexico",
  Germany:"Germany|German", France:"France|French", Spain:"Spain", Italy:"Italy", Europe:"Europe|European|EU",
  Singapore:"Singapore", Malaysia:"Malaysia", Thailand:"Thailand", Indonesia:"Indonesia", Philippines:"Philippines", Vietnam:"Vietnam",
  "Southeast Asia":"Southeast Asia", UAE:"Dubai|UAE|United Arab Emirates", "Saudi Arabia":"Saudi Arabia", Israel:"Israel",
  "Middle East":"Middle East", China:"China|Chinese", Japan:"Japan|Japanese", Korea:"Korea", Asia:"Asia|Asian",
  Australia:"Australia|Australian", Brazil:"Brazil", Nigeria:"Nigeria", "South Africa":"South Africa"
};
const regions = {
  "North America":["United States","Canada","Mexico"], Europe:["United Kingdom","Germany","France","Spain","Italy","Europe"],
  "Southeast Asia":["Singapore","Malaysia","Thailand","Indonesia","Philippines","Vietnam","Southeast Asia"],
  "Middle East":["UAE","Saudi Arabia","Israel","Middle East"]
};
regions.Asia = ["China","Japan","Korea","India","Asia",...regions["Southeast Asia"],...regions["Middle East"]];
const events = {
  Funding:"raises?|funding|seed round|series [a-z]\\b", Acquisition:"acquir|acquisition|takeover", Merger:"merg",
  IPO:"IPO|public offering", Expansion:"expand|expansion|opens", Partnership:"partner|alliance",
  Launch:"launch|unveil|debuts|new product", Investment:"invest", Startup:"startup|start-up"
};
export function filters(kind) {
  return kind==="scams" ? {region:["India","United States","United Kingdom","Europe","Southeast Asia","Middle East","Other"],topic:Object.keys(scams)}
    : {region:["India","North America","Europe","Asia"],topic:[...Object.keys(industries),"Other industries"]};
}
const matches = (dict,body) => Object.keys(dict).filter(k=>new RegExp(dict[k],"i").test(body));
const official = ["gov.uk","rbi.org.in","sebi.gov.in","npci.org.in","cert-in.org.in","cybercrime.gov.in","ftc.gov","sec.gov","fbi.gov","fca.org.uk","asic.gov.au","scamwatch.gov.au","mas.gov.sg"];
const press = ["reuters.com","bbc.com","bbc.co.uk","apnews.com","cnbc.com","theguardian.com","indiatimes.com","thehindu.com","indianexpress.com","techcrunch.com","yourstory.com","channelnewsasia.com","thenationalnews.com","gulfnews.com","aljazeera.com","abc.net.au","bloomberg.com","business-standard.com"];
export function normalize(a,kind,region="",topic="") {
  let url;
  try { url=new URL(a.url); } catch { return; }
  if(url.protocol!=="https:" || url.username || url.password || !a.title || !Number.isFinite(Date.parse(a.publishedAt))) return;
  const host=url.hostname, from=list=>list.some(d=>host===d||host.endsWith("."+d));
  const gov=from(official), fraud=kind==="scams";
  if(!gov && !from(press)) return;
  const body=a.title+" "+(a.description||"");
  if(fraud && !/scam|fraud|phish|ponzi|identity theft|pyramid scheme/i.test(gov?a.title:body)) return;
  const countries=Object.keys(locations).filter(k=>new RegExp("\\b(?:"+locations[k]+")\\b","i").test(body));
  if(host.endsWith(".gov.uk")) countries.push("United Kingdom");
  const within=r=>countries.some(c=>(regions[r]||[r]).includes(c));
  if(region && (region==="Other" ? !countries.length || filters(kind).region.slice(0,-1).some(within) : !within(region))) return;
  const tags=matches(fraud?scams:industries,body);
  if(!tags.length) tags.push(fraud?"Other fraud":"Other industries");
  if(topic && !tags.includes(topic)) return;
  const category=fraud?tags.join(", "):matches(events,body)[0]||"Corporate development";
  const allegation=/alleg|accused|suspect|investigat|reportedly|charged with/i.test(body);
  const warning=gov && /warn|alert|beware|avoid|watch out/i.test(body);
  const urgent=/password|otp|stolen|losses|lost money|ongoing|active scam/i.test(body);
  const company=a.title.match(/^(.{2,65}?)\s+(?:has |is |to )?(?:raises?|secures?|launches?|acquires?|announces?|merges?|expands?|partners?|unveils?|invests?|files? for)\b/i)?.[1];
  const event=body.match(/\b(?:occurred|took place|launched|announced|happened|closed|began|completed) on ((?:\d{1,2} [A-Z][a-z]+ \d{4}|[A-Z][a-z]+ \d{1,2}, \d{4}|\d{4}-\d{2}-\d{2}))\b/i)?.[1];
  const funding=body.match(/(?:raises?|raised|secures?|secured|funding of)\s+((?:[$£€₹]|US\$|USD |Rs\.? |INR )\s*[\d,.]+(?:\s*(?:million|billion|crore|lakh|mn|bn|[mbk]))?\b)/i)?.[1];
  return {title:a.title,summary:a.description?.slice(0,340)||"See original for details.",url:url.href,source:host,
    published:a.publishedAt,event,country:[...new Set(countries)].join(", ")||"Location unspecified",category,
    ...(fraud?{status:allegation?"Allegation · unverified":warning?"Official warning":gov?"Official publication":"Reported incident",
      signs:/upi|phish|bank|card/i.test(body)?"Look for requests for PINs, OTPs or remote access.":"Watch for pressure to pay quickly, guaranteed profits or impersonation.",
      severity:urgent?"High":"Caution",protect:/payment|bank|card|phish/i.test(body)?"Contact your bank using its official app. Never share verification codes.":"Verify the sender independently before paying or sharing documents."}
    :{industry:tags.join(", "),company,funding})};
}
export async function news(get,kind,region,topic,key) {
  const fraud=kind==="scams", jobs=[];
  if(fraud && (!region||["Europe","United Kingdom"].includes(region))) jobs.push(
    get("https://www.gov.uk/api/search.json",{q:"scam",fields:"title,link,description,public_timestamp",order:"-public_timestamp",count:100})
    .then(d=>d.results.map(x=>({...x,url:new URL(x.link,"https://www.gov.uk").href,publishedAt:x.public_timestamp}))));
  if(key) {
    const terms=fraud?["scam","fraud","phishing","Ponzi","identity theft"]:["startup","funding","merger","acquisition","IPO","expansion","launches","partnership","investment","corporate","banking","economy","earnings","interest rates"];
    const group=arr=>"("+arr.map(t=>'"'+t+'"').join(" OR ")+")";
    const query=[group(terms)];
    if(region) query.push(group(region==="Other"?["Australia","Brazil","Nigeria","South Africa","Canada"]:(regions[region]||[region]).slice(0,10)));
    if(topic && topic!=="Other industries") query.push(group((fraud?scams:industries)[topic].replaceAll("\\b","").split("|")));
    jobs.push(get("https://newsapi.org/v2/everything",{q:query.join(" AND "),domains:(fraud?[...official,...press]:press).join(","),language:"en",sortBy:"publishedAt",pageSize:100},{"X-Api-Key":key}).then(x=>x.articles));
  }
  const sources=await Promise.allSettled(jobs);
  const articles=sources.filter(s=>Array.isArray(s.value)).flatMap(s=>s.value);
  if(!sources.some(s=>Array.isArray(s.value))) throw Error("Unavailable");
  const seen=new Set(), items=[];
  for(const a of articles) {
    const item=normalize(a,kind,region,topic);
    if(!item) continue;
    const id=item.title.toLowerCase().replace(/[^\p{L}\p{N}]/gu,""), path=item.url.split(/[?#]/)[0];
    if(seen.has(id)||seen.has(path)) continue;
    seen.add(id); seen.add(path); items.push(item);
  }
  return {items:items.sort((a,b)=>Number(b.status==="Official warning")-Number(a.status==="Official warning")||Date.parse(b.published)-Date.parse(a.published)).slice(0,12),
    partial:!key||sources.some(s=>s.status==="rejected")};
}
