const investmentComparison = (() => {
  const funds = "https://www.sbimf.com/docs/default-source/scheme-factsheets/sbi-mf-passives-%28index-etf-fof%29-factsheet-september-2026.pdf";
  const retail = "https://www.rbi.org.in/scripts/FS_FAQs.aspx?Id=145";
  const products = [
    {name:"SBI Nifty Index Fund",provider:"SBI Mutual Fund",type:"Index mutual fund · SIP or lump sum",date:"Sep 2026",url:funds+"#page=49",ratio:"Direct 0.23% · Regular 0.43%",
      risk:"Equity market and tracking risk · Nifty 50",liquidity:"Fund redemption; check exit load",cost:"Management expenses reduce NAV"},
    {name:"SBI Nifty Next 50 Index Fund",provider:"SBI Mutual Fund",type:"Index mutual fund · SIP or lump sum",date:"Sep 2026",url:funds+"#page=51",ratio:"Direct 0.37% · Regular 0.76%",
      risk:"Equity volatility · a different set of 50 companies",liquidity:"Fund redemption; check exit load",cost:"Fund expenses and tracking differences"},
    {name:"SBI Gold ETF",provider:"SBI Mutual Fund",type:"Gold · exchange-traded fund",date:"31 May 2026",
      url:"https://www.sbimf.com/docs/default-source/scheme-factsheets/sbi-gold-etf-factsheet-may-2026.pdf",
      minimum:"1 unit on exchange",risk:"Gold prices and tracking error",liquidity:"Exchange trading depends on buyers",cost:"Fund expenses, spread and brokerage",returns:"35.83% three-year CAGR through May 2026"},
    {name:"Treasury bills",provider:"Government of India via RBI Retail Direct",type:"Short-term government security",url:retail,
      risk:"Sovereign credit; sale price may vary",liquidity:"Hold to maturity or sell if a bid is available",cost:"Check payment charges and spreads"},
    {name:"Dated government bonds",provider:"Government of India via RBI Retail Direct",type:"Government bond",url:retail,
      risk:"Sovereign credit; longer maturities can be sensitive to rates",liquidity:"Secondary market price varies before maturity",cost:"Check payment charges and spreads"},
    {name:"Corporate bond",provider:"Varies by issuer",type:"Corporate debt · category guide",url:"https://investor.sebi.gov.in/understanding_bonds.html",
      risk:"Issuer default and downgrade risk; review the credit rating",liquidity:"A buyer may be hard to find",cost:"Check issue terms, trading spreads and fees"},
    {name:"SBI term deposit",provider:"State Bank of India",type:"Fixed deposit",date:"14 Jul 2025",
      url:"https://sbi.co.in/documents/53471/263971/SBI%2B-%2BCPCR%2BBooklet%2B%28English%29_14.07.2025.pdf#page=10",
      minimum:"₹1,000",risk:"Bank credit and inflation risk",liquidity:"Contractual maturity; check premature withdrawal terms",cost:"Early withdrawal may reduce interest"},
    {name:"Embassy Office Parks REIT",provider:"Embassy Office Parks REIT",type:"Listed real estate trust",url:"https://www.embassyofficeparks.com/how-to-invest-in-reit/",
      risk:"Property prices, interest rates and occupancy",liquidity:"Listed units trade at market prices",cost:"Trust costs and trading charges"}
  ];
  function panel() {
    return card("Investment comparison",
      '<p>Compare up to four products. SIP is a recurring investment method. The underlying fund determines risk and returns.</p>'+
      '<div class="actions">'+products.map((p,i)=>'<label class="survey-choice"><input type="checkbox" value="'+i+'" '+(i<2?"checked":"")+'>'+window.finovixLiteral(esc(p.name))+'</label>').join("")+
      '</div><div class="product-grid" tabindex="0"></div><small>Dated reference information. Live yields and tax treatment are unavailable. Check current terms with each provider. Past performance cannot predict returns.</small>');
  }
  function mount(root) {
    const grid=root.querySelector(".product-grid");
    const fields=[["provider","Provider"],["type","Category"],["minimum","Minimum"],["risk","Risk"],["liquidity","Liquidity"],["lock","Lock-in"],["cost","Costs"],["ratio","Expense ratio"],["returns","Past return"],["yield","Current yield"]];
    function update(){
      const checked=[...root.querySelectorAll("input:checked")];
      root.querySelectorAll("input").forEach(el=>el.disabled=!el.checked&&checked.length>=4);
      grid.innerHTML=checked.map(input=>{
        const p=products[Number(input.value)];
        return '<section><h3 translate="no">'+esc(p.name)+'</h3>'+fields.map(([key,label])=>line(label,esc(p[key]||"Unavailable"))).join("")+
          '<a class="link" target="_blank" rel="noopener noreferrer" href="'+esc(p.url)+'">Official source ↗</a><small>Source date · '+(p.date||"Undated guidance")+'</small></section>';
      }).join("")||"<p>Select products to compare.</p>";
    }
    root.onchange=update;
    update();
  }
  return {panel,mount};
})();

