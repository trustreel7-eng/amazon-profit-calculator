import { useMemo, useState } from "react";
import { Search, Calculator, ExternalLink, Download, RotateCcw, Package, PoundSterling, ShieldCheck, AlertTriangle, CheckCircle2, Clock3, ArrowUpRight, Sparkles } from "lucide-react";

const categories = ["Automotive and Powersports","Baby Products","Baby Pushchairs and Safety Equipment","Beauty, Health and Personal Care","Books","Business, Industrial and Scientific Supplies","Clothing and Accessories","Electronics","Home and Kitchen","Home Products","Kitchen","Office Products","Pet Supplies","Sports and Outdoors","Toys and Games","Tools and Home Improvement","Video Games","Other"];
const categoryRate = (category, price) => {
 const c=(category||"").toLowerCase();
 if(c.includes("automotive")) return price<=45 ? {rate:15, note:"15% up to £45; 9% above £45", verified:true, calc:price<=45?price*.15:45*.15+(price-45)*.09} : {rate:15,note:"15% up to £45; 9% above £45",verified:true,calc:45*.15+(price-45)*.09};
 if(c.includes("baby")) return {rate:price<=10?8:15,note:"8% up to £10; 15% above £10",verified:true,calc:price<=10?price*.08:price*.15};
 if(c.includes("beauty")||c.includes("health and personal")) return {rate:price<=10?8:15,note:"8% up to £10; 15% above £10",verified:true,calc:price<=10?price*.08:price*.15};
 if(c==="books"||c.includes("business, industrial")||c.includes("rucksacks")) return {rate:15,note:"15% flat",verified:true,calc:price*.15};
 if(c==="other") return {rate:null,note:"Choose the exact Amazon fee category",verified:false,calc:null};
 return {rate:15,note:"15% working estimate — confirm exact Amazon sub-category",verified:false,calc:price*.15};
};
const gbp = n => new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(Number.isFinite(n)?n:0);
const fmt = n => Number(n||0).toFixed(2);
function Status({kind="missing",children}) { const Icon=kind==="verified"?CheckCircle2:kind==="estimated"?Clock3:AlertTriangle; return <span className={"status "+kind}><Icon size={12}/>{children}</span>; }
function App(){
 const [product,setProduct]=useState("");
 const [category,setCategory]=useState("Electronics");
 const [price,setPrice]=useState("24.99");
 const [cost,setCost]=useState("7");
 const [research,setResearch]=useState(null);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 const [vat,setVat]=useState("unknown");
 const [quantity,setQuantity]=useState("1");
 const [saved,setSaved]=useState([]);
 const fees=useMemo(()=>categoryRate(category,Math.max(0,Number(price)||0)),[category,price]);
 const priceNum=Math.max(0,Number(price)||0), costNum=Math.max(0,Number(cost)||0), qty=Math.max(1,Math.floor(Number(quantity)||1));
 const referral=fees.calc===null?null:Math.max(.25,fees.calc);
 const knownProfit=priceNum-costNum-(referral??0);
 const doResearch=async()=>{
  if(!product.trim()||!category){setError("Product name aur category enter karo.");return;}
  setLoading(true);setError("");setResearch(null);
  try{
   const res=await fetch("/api/research",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({product:product.trim(),category})});
   const data=await res.json(); if(!res.ok) throw new Error(data.error||"Research request failed.");
   setResearch(data);
  }catch(e){setError(e.message||"Research abhi complete nahi ho saki.");}
  finally{setLoading(false);}
 };
 const exportCsv=()=>{
  const rows=[["Metric","Per unit GBP","Status"],["Selling price",priceNum,"User input"],["Purchase cost",costNum,"User input"],["Referral fee",referral??"","Rate card / estimated"],["FBA fulfilment fee","","Missing packaged size and weight"],["Storage fee","","Missing packaged dimensions and storage duration"],["VAT and import duty","","Seller and sourcing details required"],["Profit before unknown costs",knownProfit,"Partial only"]];
  const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="amazon-uk-product-analysis.csv";a.click();URL.revokeObjectURL(a.href);
 };
 const addSaved=()=>setSaved(s=>[{product,category,price,cost,at:new Date().toLocaleString("en-GB")},...s].slice(0,8));
 return <main className="shell">
  <header className="topbar"><a className="brand" href="#"><span className="brandicon"><Calculator size={19}/></span><span>FBA <b>Product Intel</b></span></a><span className="market"><i/> AMAZON UK · GBP</span></header>
  <section className="hero"><div className="eyebrow"><Sparkles size={13}/> PRODUCT RESEARCH & PROFIT INTELLIGENCE</div><h1>Find the profit<br/><em>before you buy.</em></h1><p>Research a product, apply the Amazon UK fee rules and see what is known, estimated or still needs checking.</p></section>
  <section className="layout">
   <div className="leftcol">
    <section className="panel research-panel">
     <div className="section-head"><div><span className="kicker">01 / PRODUCT DISCOVERY</span><h2>What are you selling?</h2></div><span className="pill">2 fields to research</span></div>
     <label className="field"><span>Product name</span><input value={product} onChange={e=>setProduct(e.target.value)} placeholder="e.g. Wireless Bluetooth Headphones"/></label>
     <label className="field"><span>Amazon product category</span><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
     <button className="primary" onClick={doResearch} disabled={loading}>{loading?<><span className="spinner"/> Researching product…</>:<><Search size={17}/> Research this product <ArrowUpRight size={16}/></>}</button>
     {error&&<p className="error">{error}</p>}
     <p className="helper">Research uses public web search results. Amazon Seller Central account-only data is not assumed.</p>
    </section>
    <section className="panel input-panel">
     <div className="section-head"><div><span className="kicker">02 / YOUR NUMBERS</span><h2>Your buying & selling price</h2></div><PoundSterling size={19}/></div>
     <div className="two">
      <label className="field"><span>Selling price</span><div className="moneyinput"><b>£</b><input type="number" min="0" step=".01" value={price} onChange={e=>setPrice(e.target.value)}/></div></label>
      <label className="field"><span>Product cost</span><div className="moneyinput"><b>£</b><input type="number" min="0" step=".01" value={cost} onChange={e=>setCost(e.target.value)}/></div></label>
     </div>
     <div className="two secondary-inputs">
      <label className="field"><span>Units to analyse</span><input type="number" min="1" step="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>
      <label className="field"><span>VAT registration</span><select value={vat} onChange={e=>setVat(e.target.value)}><option value="unknown">Not set / unsure</option><option value="yes">VAT registered</option><option value="no">Not VAT registered</option></select></label>
     </div>
     <p className="helper">Selling price aur purchase cost tum edit kar sakte ho. VAT status ko tax engine mein use karne ke liye set karo.</p>
    </section>
    <section className="panel sources-panel">
     <div className="section-head"><div><span className="kicker">03 / RESEARCH SOURCES</span><h2>Market checks</h2></div><ShieldCheck size={19}/></div>
     {research? <><div className="research-summary"><Status kind="estimated">Public research returned</Status><span>{research.results?.length||0} search results found</span></div>
      {(research.results||[]).slice(0,6).map((r,i)=><a className="result-link" key={i} href={r.url} target="_blank" rel="noreferrer"><span><b>{r.title}</b><small>{r.snippet}</small><em>{r.domain}</em></span><ExternalLink size={15}/></a>)}
      {research.results?.length===0&&<p className="helper">Search provider did not return results. Use the direct Amazon search below.</p>}
     </>:<div className="empty-research"><Search size={22}/><b>Product research will appear here</b><span>Enter a product and press Research. Results are public-source leads, not verified sales or demand data.</span></div>}
     <div className="quicklinks">
      <a target="_blank" rel="noreferrer" href={"https://www.amazon.co.uk/s?k="+encodeURIComponent(product||"")}>Search Amazon UK <ExternalLink size={13}/></a>
      <a target="_blank" rel="noreferrer" href={"https://www.google.com/search?tbm=shop&q="+encodeURIComponent((product||"")+" "+category)}>Compare public offers <ExternalLink size={13}/></a>
      <a target="_blank" rel="noreferrer" href="https://www.gov.uk/guidance/vat-rates">UK VAT guidance <ExternalLink size={13}/></a>
     </div>
    </section>
   </div>
   <aside className="rightcol">
    <section className="profit-card"><div className="cardtop"><span>KNOWN PROFIT BEFORE UNKNOWN FEES</span><TrendingIcon/></div><div className={"profit "+(knownProfit<0?"negative":"")}>{gbp(knownProfit)}</div><p>Per unit · excludes FBA, storage, inbound, tax and any missing costs</p><div className="mini-stats"><div><span>Margin before missing fees</span><b>{priceNum?((knownProfit/priceNum)*100).toFixed(1):"0.0"}%</b></div><div><span>For {qty} units</span><b>{gbp(knownProfit*qty)}</b></div></div><div className="incomplete"><AlertTriangle size={15}/> This is NOT your final net profit until missing Amazon and tax costs are resolved.</div></section>
    <section className="panel fee-panel"><div className="section-head"><div><span className="kicker">04 / FEE ENGINE</span><h2>Estimated cost breakdown</h2></div></div>
     <div className="fee-row"><span>Amazon referral fee <small>{fees.note}</small></span><b>{referral===null?"—":gbp(referral)}</b><Status kind={fees.verified?"verified":"estimated"}>{fees.verified?"Rate card":"Estimate"}</Status></div>
     <div className="fee-row"><span>FBA fulfilment <small>Needs packed size tier + weight</small></span><b>—</b><Status>Missing</Status></div>
     <div className="fee-row"><span>Monthly storage <small>Needs packaged dimensions + storage time</small></span><b>—</b><Status>Missing</Status></div>
     <div className="fee-row"><span>Inbound shipping <small>Depends on supplier and shipping plan</small></span><b>—</b><Status>Missing</Status></div>
     <div className="fee-row"><span>VAT / import duty <small>Depends on VAT status, origin and commodity code</small></span><b>—</b><Status>Missing</Status></div>
     <div className="fee-row"><span>Prep, returns & other fees <small>Only when applicable</small></span><b>—</b><Status>Missing</Status></div>
     <div className="fee-foot">Referral fee uses the uploaded Amazon Europe Rate Card effective 2 November 2026. Other fee components are not fabricated when required product/account inputs are unavailable.</div>
    </section>
    <section className="panel action-panel"><button className="secondary-btn" onClick={exportCsv}><Download size={16}/> Export analysis CSV</button><button className="secondary-btn" onClick={addSaved}><Package size={16}/> Save to product shortlist</button></section>
   </aside>
  </section>
  {saved.length>0&&<section className="panel saved"><div className="section-head"><div><span className="kicker">SAVED LOCALLY</span><h2>Product shortlist</h2></div><button className="textbutton" onClick={()=>setSaved([])}><RotateCcw size={13}/> Clear</button></div>{saved.map((s,i)=><div className="savedrow" key={i}><b>{s.product||"Untitled product"}</b><span>{s.category} · {gbp(Number(s.price))} sale · {gbp(Number(s.cost))} cost</span></div>)}</section>}
  <footer><span>FBA Product Intel</span><span>Independent research tool · Not affiliated with Amazon</span></footer>
 </main>;
}
function TrendingIcon(){return <span className="trend">↗</span>}
export default App;
