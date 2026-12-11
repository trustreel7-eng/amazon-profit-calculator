import { useMemo, useState } from "react";
import { Search, Calculator, ExternalLink, Download, RotateCcw, Package, PoundSterling, ShieldCheck, AlertTriangle, CheckCircle2, Clock3, ArrowUpRight, Sparkles, Ruler } from "lucide-react";
const categories=["Amazon Device Accessories","Automotive and Powersports","Baby Products","Baby Pushchairs and Safety Equipment","Rucksacks and Handbags","Beauty, Health and Personal Care","Personal care appliances","Reusable Work and Safety Gloves","Beer, Wine and Spirits","Books","Business, Industrial and Scientific Supplies","Compact Appliances","Clothing and Accessories","Commercial Electrical and Energy Supplies","Computers","Consumer Electronics","Cycling","Cycling Accessories","Electronic Accessories; Computer Accessories","Printer and Scanner Accessories","Eyewear","Eyewear Protection","Footwear","Full-Size Appliances","Furniture","Furniture Accessories","Grocery and Gourmet","Handmade","Home Products","Kitchen","Home Linen and Rugs","Jewellery","Lawn and Garden","Luggage","Luggage Accessories","Mattresses","Music, Video and DVD","Musical Instruments and AV Production","Office Products","Packing Materials","Pet Supplies","Pet Clothing and Food","Software","Sports and Outdoors","Tyres","Tools and Home Improvement","Door, Window and Shower Accessories","Home Adhesives and Cable Ties","Toys and Games","Video Games and Gaming Accessories","Video Game Consoles","Vitamins, Minerals & Supplements","Watches","Everything else"];
const rules={
"Amazon Device Accessories":{bands:[[Infinity,.45]],note:"45% flat"},
"Automotive and Powersports":{bands:[[45,.15],[Infinity,.09]],note:"15% to £45, then 9%"},
"Baby Products":{bands:[[10,.08],[Infinity,.15]],note:"8% to £10, then 15%"},
"Baby Pushchairs and Safety Equipment":{bands:[[10,.08],[Infinity,.15]],note:"8% to £10, then 15%"},
"Rucksacks and Handbags":{bands:[[Infinity,.15]],note:"15% flat"},
"Beauty, Health and Personal Care":{bands:[[10,.08],[Infinity,.15]],note:"8% to £10, then 15%"},
"Personal care appliances":{bands:[[10,.08],[Infinity,.15]],note:"8% to £10, then 15%"},
"Reusable Work and Safety Gloves":{bands:[[10,.08],[Infinity,.15]],note:"8% to £10, then 15%"},
"Beer, Wine and Spirits":{bands:[[Infinity,.10]],note:"10% flat"},
"Books":{bands:[[Infinity,.15]],note:"15% + £0.50 media closing fee"},
"Business, Industrial and Scientific Supplies":{bands:[[Infinity,.15]],note:"15% flat"},
"Compact Appliances":{bands:[[Infinity,.15]],note:"15% flat"},
"Clothing and Accessories":{bands:[[15,.05],[20,.10],[Infinity,.15]],note:"5% to £15; 10% £15–£20; 15% above; FBA/Prime over £40 has a special rate"},
"Commercial Electrical and Energy Supplies":{bands:[[Infinity,.12]],note:"12% flat"},
"Computers":{bands:[[Infinity,.07]],note:"7% flat"},
"Consumer Electronics":{bands:[[Infinity,.07]],note:"7% flat"},
"Cycling":null,
"Cycling Accessories":{bands:[[Infinity,.15]],note:"15% flat"},
"Electronic Accessories; Computer Accessories":{bands:[[100,.15],[Infinity,.08]],note:"15% to £100, then 8%"},
"Printer and Scanner Accessories":{bands:[[100,.15],[Infinity,.08]],note:"15% to £100, then 8%"},
"Eyewear":{bands:[[Infinity,.15]],note:"15% flat"},
"Eyewear Protection":{bands:[[Infinity,.15]],note:"15% flat"},
"Footwear":{bands:[[Infinity,.15]],note:"15% flat"},
"Full-Size Appliances":{bands:[[Infinity,.07]],note:"7% flat"},
"Furniture":{bands:[[175,.15],[Infinity,.10]],note:"15% to £175, then 10%"},
"Furniture Accessories":{bands:[[Infinity,.13]],note:"13% flat"},
"Grocery and Gourmet":{bands:[[10,.05],[Infinity,.15]],note:"5% to £10, then 15%"},
"Handmade":{bands:[[Infinity,.12]],note:"12% flat"},
"Home Products":{bands:[[20,.08],[Infinity,.15]],note:"8% to £20, then 15%"},
"Kitchen":{bands:[[Infinity,.15]],note:"15% flat"},
"Home Linen and Rugs":{bands:[[Infinity,.15]],note:"15% flat"},
"Jewellery":{bands:[[225,.20],[Infinity,.05]],note:"20% to £225, then 5%"},
"Lawn and Garden":{bands:[[Infinity,.15]],note:"15% flat"},
"Luggage":{bands:[[Infinity,.15]],note:"15% flat"},
"Luggage Accessories":{bands:[[Infinity,.15]],note:"15% flat"},
"Mattresses":{bands:[[Infinity,.15]],note:"15% flat"},
"Music, Video and DVD":{bands:[[Infinity,.15]],note:"15% + £0.50 media closing fee"},
"Musical Instruments and AV Production":{bands:[[Infinity,.12]],note:"12% flat"},
"Office Products":{bands:[[Infinity,.15]],note:"15% flat"},
"Packing Materials":{bands:[[Infinity,.15]],note:"15% flat"},
"Pet Supplies":{bands:[[Infinity,.15]],note:"15% flat"},
"Pet Clothing and Food":{bands:[[10,.05],[Infinity,.15]],note:"5% to £10, then 15%"},
"Software":{bands:[[Infinity,.15]],note:"15% + £0.50 media closing fee"},
"Sports and Outdoors":{bands:[[Infinity,.15]],note:"15% flat"},
"Tyres":{bands:[[Infinity,.07]],note:"7% flat"},
"Tools and Home Improvement":{bands:[[Infinity,.13]],note:"13% flat"},
"Door, Window and Shower Accessories":{bands:[[Infinity,.13]],note:"13% flat"},
"Home Adhesives and Cable Ties":{bands:[[Infinity,.13]],note:"13% flat"},
"Toys and Games":{bands:[[Infinity,.15]],note:"15% flat"},
"Video Games and Gaming Accessories":{bands:[[Infinity,.15]],note:"15% + £0.50 media closing fee"},
"Video Game Consoles":{bands:[[Infinity,.08]],note:"8% flat"},
"Vitamins, Minerals & Supplements":{bands:[[10,.05],[Infinity,.15]],note:"5% to £10, then 15%"},
"Watches":{bands:[[225,.15],[Infinity,.05]],note:"15% to £225, then 5%"},
"Everything else":{bands:[[Infinity,.15]],note:"15% flat"}
};
const media=new Set(["Books","Music, Video and DVD","Software","Video Games and Gaming Accessories"]);
function referralFee(cat,price,weight,dim){
 const r=rules[cat];if(!r)return {fee:null,status:"missing",note:"No UK category rate shown in supplied rate card"};
 let amount=0,prev=0;const bands=r.bands;
 if(cat==="Clothing and Accessories"&&price>40){amount=40*.15+(price-40)*.07;}else{for(const [limit,rate] of bands){const part=limit===Infinity?Math.max(0,price-prev):Math.max(0,Math.min(price,limit)-prev);amount+=part*rate;if(limit!==Infinity)prev=limit;}}
 const longest=Math.max(...dim),girth=2*(dim.reduce((a,b)=>a+b,0)-longest)+longest,bulky=weight>31.5||longest>175||girth>360,heavy=!bulky&&weight>23&&weight<=31.5,min=bulky?25:heavy?20:.25;
 const base=Math.max(amount,min),closing=media.has(cat)?0.5:0;
 return {fee:base+closing,status:"verified",note:r.note+(cat==="Clothing and Accessories"&&price>40?" · FBA/Prime >£40 special rate":"")+(min>0.25?" · special heavy-item minimum":"")+(closing?" · £0.50 media closing fee":"")};
}
const small={name:"Small parcel",max:[35,25,12],unit:3.9,dim:2.1,weights:[.15,.4,.9,1.4,1.9,3.9],base:[2.91,3,3.04,3.05,3.25,3.27],peak:[3.02,3.11,3.15,3.16,3.37,3.39]};
const standard={name:"Standard parcel",max:[45,34,26],unit:11.9,dim:7.96,weights:[.15,.4,.9,1.4,1.9,2.9,3.9,5.9,8.9,11.9],base:[2.94,3.01,3.06,3.26,3.48,3.49,3.54,3.56,3.57,3.58],peak:[3.05,3.12,3.18,3.38,3.61,3.62,3.67,3.69,3.70,3.71]};
const oversize=[
{name:"Small oversize",max:[61,46,46],unit:1.76,dim:25.82,base:3.49,limit:.76,inc:.25},
{name:"Standard oversize light",max:[101,60,60],unit:15,dim:72.72,base:4.35,limit:.76,inc:.15},
{name:"Standard oversize heavy",max:[101,60,60],min:15,unit:23,dim:72.72,base:6.58,limit:15.76,inc:.08},
{name:"Standard oversize large",max:[120,60,60],unit:23,dim:86.4,base:5.67,limit:.76,inc:.07},
{name:"Bulky oversize",max:null,unit:23,dim:126,base:10.20,limit:.76,inc:.24,always:true}
];
const selectedCats=new Set(["Baby Pushchairs and Safety Equipment","Door, Window and Shower Accessories","Eyewear Protection","Footwear","Furniture Accessories","Grocery and Gourmet","Home Adhesives and Cable Ties","Home Linen and Rugs","Luggage Accessories","Mattresses","Packing Materials","Pet Clothing and Food","Reusable Work and Safety Gloves","Clothing and Accessories","Rucksacks and Handbags"]);
const inside=(d,m)=>d[0]<=m[0]&&d[1]<=m[1]&&d[2]<=m[2];
const bracket=(t,w,peak)=>{const i=t.weights.findIndex(x=>w<=x),arr=peak?t.peak:t.base;return arr[i<0?arr.length-1:i];};
function fbaFee(l,w,h,kg,cat,battery,hazmat){
 const v=[l,w,h,kg].map(Number);if(v.some(x=>!Number.isFinite(x)||x<=0))return {fee:null,status:"missing",tier:"Enter packed dimensions + weight",note:"Use the packed unit measurements, not product-only dimensions."};
 const d=v.slice(0,3).sort((a,b)=>b-a),unit=v[3],dim=d[0]*d[1]*d[2]/5000,selected=selectedCats.has(cat),peak=new Date()>=new Date("2026-10-15T00:00:00")&&new Date()<=new Date("2027-01-14T23:59:59");
 let tier="",base=null,charge=unit,note="";
 if(d[0]<=33&&d[1]<=23&&d[2]<=6){
  if(d[2]<=2.5&&unit<=.1){tier="Light envelope";const weights=[.02,.04,.06,.08,.1],fees=[1.83,1.87,1.89,2.07,2.08];base=fees[Math.max(0,weights.findIndex(x=>unit<=x))];}
  else if(d[2]<=2.5&&unit<=.46){tier="Standard envelope";base=unit<=.21?2.10:2.16;}
  else if(d[2]<=4&&unit<=.96){tier="Large envelope";base=peak?2.79:2.72;}
  else if(d[2]<=6&&unit<=.96){tier="Extra-large envelope";base=peak?3.01:2.94;}
 }
 if(base===null){
  charge=selected?unit:Math.max(unit,dim);
  if(inside(d,small.max)&&unit<=small.unit&&(selected||dim<=small.dim)){tier=small.name;base=bracket(small,charge,peak);}
  else if(inside(d,standard.max)&&unit<=standard.unit&&(selected||dim<=standard.dim)){tier=standard.name;base=bracket(standard,charge,peak);}
  else{
   const os=oversize.find(t=>(!t.max||inside(d,t.max))&&unit<=t.unit&&(!t.min||unit>t.min)&&dim<=t.dim);
   if(os){tier=os.name;base=os.base+Math.max(0,charge-os.limit)*os.inc;}
   else if(unit>31.5||d[0]>175||2*(d[1]+d[2])+d[0]>360){tier="Special oversize";const bands=[30,40,50,60],fees=[16.22,17.24,34.38,42.04],i=bands.findIndex(x=>unit<=x);base=i<0?42.04+(unit-60)*.35:fees[i];}
   else if(unit>23&&unit<=31.5&&dim<=126){tier="Heavy oversize";base=13.04+Math.max(0,charge-31.5)*.09;}
  }
 }
 if(base===null)return {fee:null,status:"missing",tier:tier||"No published size band match",note:"Check package dimensions/weight and Amazon's assigned tier."};
 const surcharge=base*.02,extra=(battery||hazmat)?0.10:0;
 return {fee:base+surcharge+extra,base,surcharge,extra,tier,charge,dim,unit,status:"verified",peak,note:(selected?"Selected category uses unit weight. ":"")+(!selected&&tier!=="Light envelope"&&tier!=="Standard envelope"&&tier!=="Large envelope"&&tier!=="Extra-large envelope"?"Greater of unit and dimensional weight used. ":"")+(peak?"Peak-season rate applied.":"Non-peak rate applied.")};
}
const gbp=n=>new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(Number.isFinite(n)?n:0);
function monthlyStorageEstimate(l,w,h,cat,hazmat,tier){const d=[l,w,h].map(Number);if(d.some(x=>!Number.isFinite(x)||x<=0)||!tier||tier.includes("Enter")||tier.includes("No published"))return null;const volume=d[0]*d[1]*d[2]/28316.8466,oversize=/(oversize|bulky|heavy|special)/i.test(tier),clothing=["Clothing and Accessories","Eyewear","Footwear","Rucksacks and Handbags"].includes(cat),peak=[9,10,11].includes(new Date().getMonth()),rate=hazmat?(oversize?(peak?1.11:.70):(peak?1.30:.74)):(oversize?(peak?.87:.55):(clothing?(peak?.82:.62):(peak?1.51:.76)));return {cost:volume*rate,volume,rate,season:peak?"Oct–Dec":"Jan–Sep"};}
function Status({kind="missing",children}){const I=kind==="verified"?CheckCircle2:kind==="estimated"?Clock3:AlertTriangle;return <span className={"status "+kind}><I size={12}/>{children}</span>;}
function App(){
 const [product,setProduct]=useState(""),[category,setCategory]=useState("Consumer Electronics"),[price,setPrice]=useState("24.99"),[cost,setCost]=useState("7"),[length,setLength]=useState(""),[width,setWidth]=useState(""),[height,setHeight]=useState(""),[weight,setWeight]=useState(""),[battery,setBattery]=useState(false),[hazmat,setHazmat]=useState(false);
 const [research,setResearch]=useState(null),[loading,setLoading]=useState(false),[error,setError]=useState(""),[quantity,setQuantity]=useState("1"),[vat,setVat]=useState("unknown"),[saved,setSaved]=useState([]);
 const [storage,setStorage]=useState(""),[storageMonths,setStorageMonths]=useState("1"),[inbound,setInbound]=useState("0"),[prep,setPrep]=useState("0"),[returns,setReturns]=useState("0"),[other,setOther]=useState("0"),[importFreight,setImportFreight]=useState("0"),[dutyRate,setDutyRate]=useState("0");
 const p=Math.max(0,Number(price)||0),c=Math.max(0,Number(cost)||0),qty=Math.max(1,Math.floor(Number(quantity)||1));
 const ref=useMemo(()=>referralFee(category,p,Number(weight)||0,[Number(length)||0,Number(width)||0,Number(height)||0]),[category,p,weight,length,width,height]);
 const fba=useMemo(()=>fbaFee(length,width,height,weight,category,battery,hazmat),[length,width,height,weight,category,battery,hazmat]);
 const complete=ref.fee!==null&&fba.fee!==null;
 const storageEstimate=monthlyStorageEstimate(length,width,height,category,hazmat,fba.tier),storageMonthly=storage.trim()===""?(storageEstimate?.cost||0):Math.max(0,Number(storage)||0),storageCost=storageMonthly*Math.max(0,Number(storageMonths)||0),inboundCost=Math.max(0,Number(inbound)||0),prepCost=Math.max(0,Number(prep)||0),returnCost=Math.max(0,Number(returns)||0),otherCost=Math.max(0,Number(other)||0),freightCost=Math.max(0,Number(importFreight)||0),dutyCost=(c+freightCost)*Math.max(0,Number(dutyRate)||0)/100;
 const vatRegistered=vat==="yes",netRevenue=vatRegistered?p/1.2:p,vatReserve=vatRegistered?p-netRevenue:0,landedProductCost=c+freightCost+dutyCost;
 const knownCosts=landedProductCost+(ref.fee||0)+(fba.fee||0)+storageCost+inboundCost+prepCost+returnCost+otherCost;
 const profit=netRevenue-knownCosts,partial=netRevenue-landedProductCost-(ref.fee||0)-storageCost-inboundCost-prepCost-returnCost-otherCost;
 async function researchProduct(){if(!product.trim()){setError("Product name enter karo.");return;}setLoading(true);setError("");try{const r=await fetch("/api/research",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({product,category})});const d=await r.json();if(!r.ok)throw Error(d.error||"Research failed");setResearch(d);}catch(e){setError(e.message);}finally{setLoading(false);}}
 function saveProduct(){const item={product:product||"Untitled product",category,price,cost:c,profit:complete?profit:null,createdAt:new Date().toISOString()};setSaved(prev=>[item,...prev].slice(0,10));}
 function exportCsv(){const rows=[["Metric","GBP","Status"],["Selling price",p,"User input"],["Revenue after estimated output VAT",netRevenue,vatRegistered?"20% VAT-inclusive sale price assumption":"VAT not applied"],["Product cost",c,"User input"],["Import freight",freightCost,"User input"],["Import duty",dutyCost,"User-entered HS duty rate"],["Referral fee",ref.fee??"","Rate card"],["FBA size tier",fba.tier,"Rate card"],["FBA base fee",fba.base??"","Rate card"],["2% surcharge",fba.surcharge??"","Rate card"],["Storage",storageCost,"User estimate"],["Inbound shipping",inboundCost,"User estimate"],["Prep",prepCost,"User estimate"],["Returns reserve",returnCost,"User estimate"],["Other costs",otherCost,"User estimate"],["Battery/Hazmat",fba.extra??"","If applicable"],["Profit after entered costs",complete?profit:"","Missing if dimensions unavailable"]];const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="amazon-uk-product-analysis.csv";a.click();URL.revokeObjectURL(a.href);}
 return <main className="shell"><header className="topbar"><a className="brand" href="#"><span className="brandicon"><Calculator size={19}/></span><span>FBA <b>Product Intel</b></span></a><span className="market"><i/> AMAZON UK · GBP</span></header>
 <section className="hero"><div className="eyebrow"><Sparkles size={13}/> PRODUCT RESEARCH & PROFIT INTELLIGENCE</div><h1>Find the profit<br/><em>before you buy.</em></h1><p>UK referral and FBA size-tier calculations from the supplied 2 November 2026 Amazon rate card.</p></section>
 <section className="layout"><div className="leftcol">
 <section className="panel"><div className="section-head"><div><span className="kicker">01 / PRODUCT DISCOVERY</span><h2>What are you selling?</h2></div></div><label className="field"><span>Product name</span><input value={product} onChange={e=>setProduct(e.target.value)} placeholder="e.g. Wireless Bluetooth Headphones"/></label><label className="field"><span>Amazon fee category</span><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select></label><button className="primary" onClick={researchProduct} disabled={loading}>{loading?<><span className="spinner"/> Researching…</>:<><Search size={17}/> Research product <ArrowUpRight size={16}/></>}</button>{error&&<p className="error">{error}</p>}<p className="helper">Public web research only; account-only Seller Central information is not assumed.</p></section>
 <section className="panel"><div className="section-head"><div><span className="kicker">02 / YOUR NUMBERS</span><h2>Buying & selling price</h2></div><PoundSterling size={19}/></div><div className="two"><label className="field"><span>Selling price (£)</span><input type="number" min="0" step=".01" value={price} onChange={e=>setPrice(e.target.value)}/></label><label className="field"><span>Product cost (£)</span><input type="number" min="0" step=".01" value={cost} onChange={e=>setCost(e.target.value)}/></label></div><div className="two"><label className="field"><span>Units</span><input type="number" min="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label><label className="field"><span>VAT registration</span><select value={vat} onChange={e=>setVat(e.target.value)}><option value="unknown">Not set / unsure</option><option value="yes">VAT registered</option><option value="no">Not VAT registered</option></select></label></div></section>
 <section className="panel"><div className="section-head"><div><span className="kicker">03 / PACKAGED UNIT</span><h2>Dimensions & weight</h2></div><Ruler size={19}/></div><p className="helper">Enter packed-unit dimensions in cm and total packaged weight in kg. The engine will select the Amazon size tier and fee automatically. Product-only measurements may be different.</p><div className="three"><label className="field"><span>Length (cm)</span><input type="number" min="0" step=".1" value={length} onChange={e=>setLength(e.target.value)} placeholder="25"/></label><label className="field"><span>Width (cm)</span><input type="number" min="0" step=".1" value={width} onChange={e=>setWidth(e.target.value)} placeholder="18"/></label><label className="field"><span>Height (cm)</span><input type="number" min="0" step=".1" value={height} onChange={e=>setHeight(e.target.value)} placeholder="6"/></label></div><label className="field"><span>Packaged weight (kg)</span><input type="number" min="0" step=".001" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="0.45"/></label><div className="two toggles"><label><input type="checkbox" checked={battery} onChange={e=>setBattery(e.target.checked)}/> Lithium battery</label><label><input type="checkbox" checked={hazmat} onChange={e=>setHazmat(e.target.checked)}/> Dangerous goods / Hazmat</label></div></section>
 <section className="panel"><div className="section-head"><div><span className="kicker">04 / LANDED & OPERATING COSTS</span><h2>True cost per unit</h2></div><PoundSterling size={19}/></div><p className="helper">Enter per-unit estimates. Import duty is calculated only from the rate you enter for the product's correct HS commodity code; the app does not guess a tariff code or duty rate.</p><div className="two"><label className="field"><span>Import freight / shipping (£)</span><input type="number" min="0" step=".01" value={importFreight} onChange={e=>setImportFreight(e.target.value)}/></label><label className="field"><span>Import duty rate (%)</span><input type="number" min="0" max="100" step=".1" value={dutyRate} onChange={e=>setDutyRate(e.target.value)}/></label></div><div className="two"><label className="field"><span>Storage override / month (£)</span><input type="number" min="0" step=".001" value={storage} onChange={e=>setStorage(e.target.value)} placeholder={storageEstimate?gbp(storageEstimate.cost):"Auto when dimensions entered"}/></label><label className="field"><span>Months stored</span><input type="number" min="0" step=".5" value={storageMonths} onChange={e=>setStorageMonths(e.target.value)}/></label></div><div className="two"><label className="field"><span>Inbound shipping (£)</span><input type="number" min="0" step=".01" value={inbound} onChange={e=>setInbound(e.target.value)}/></label><label className="field"><span>Prep / labelling (£)</span><input type="number" min="0" step=".01" value={prep} onChange={e=>setPrep(e.target.value)}/></label></div><div className="two"><label className="field"><span>Returns reserve (£)</span><input type="number" min="0" step=".01" value={returns} onChange={e=>setReturns(e.target.value)}/></label><label className="field"><span>Other costs (£)</span><input type="number" min="0" step=".01" value={other} onChange={e=>setOther(e.target.value)}/></label></div><p className="helper">VAT registered mode treats the selling price as VAT-inclusive and reserves the output VAT at 20%. It does not estimate input VAT recovery, import VAT, VAT on Amazon fees or VAT-return liability. Non-registered mode does not add output VAT.</p></section>
 <section className="panel"><div className="section-head"><div><span className="kicker">05 / MARKET RESEARCH</span><h2>Public research results</h2></div><ShieldCheck size={19}/></div>{research?<>{(research.results||[]).slice(0,6).map((r,i)=><a className="result-link" key={i} href={r.url} target="_blank" rel="noreferrer"><span><b>{r.title}</b><small>{r.snippet}</small><em>{r.domain}{r.asin?" · ASIN candidate "+r.asin:""}</em></span><ExternalLink size={15}/></a>)}</>:<div className="empty-research"><Search size={22}/><b>Research results appear here</b><span>Public search snippets are leads, not verified sales, demand or package measurements.</span></div>}<div className="quicklinks"><a target="_blank" rel="noreferrer" href={"https://www.amazon.co.uk/s?k="+encodeURIComponent(product)}>Amazon UK <ExternalLink size={13}/></a><a target="_blank" rel="noreferrer" href={"https://www.google.com/search?tbm=shop&q="+encodeURIComponent(product+" "+category)}>Shopping search <ExternalLink size={13}/></a></div></section>
 </div><aside className="rightcol"><section className="profit-card"><div className="cardtop"><span>{complete?"ESTIMATED NET PROFIT AFTER ENTERED COSTS":"PARTIAL PROFIT — FBA DATA MISSING"}</span><span className="trend">↗</span></div><div className={"profit "+((complete?profit:partial)<0?"negative":"")}>{gbp(complete?profit:partial)}</div><p>Per unit · {complete?"after the costs entered below; excludes unentered fees and tax liabilities":"currently excludes FBA because packaged measurements are missing"}</p><div className="mini-stats"><div><span>Known-cost margin</span><b>{netRevenue?(((complete?profit:partial)/netRevenue)*100).toFixed(1):"0.0"}%</b></div><div><span>For {qty} units</span><b>{gbp((complete?profit:partial)*qty)}</b></div></div>{!complete&&<div className="incomplete"><AlertTriangle size={15}/> Add packaged measurements to calculate FBA fee and updated profit.</div>}</section>
 <section className="panel fee-panel"><div className="section-head"><div><span className="kicker">05 / FEE ENGINE</span><h2>Automatic fee breakdown</h2></div></div><div className="fee-row"><span>Revenue after output VAT reserve <small>{vatRegistered?"VAT-inclusive selling price divided by 1.2; no input VAT credits assumed": "VAT not applied in this estimate"}</small></span><b>{gbp(netRevenue)}</b></div>{vatRegistered&&<div className="fee-row"><span>Estimated output VAT reserve</span><b>{gbp(vatReserve)}</b></div>}<div className="fee-row"><span>Landed product cost <small>Product cost + import freight + entered import duty</small></span><b>{gbp(landedProductCost)}</b></div><div className="fee-row"><span>Storage estimate <small>{storage.trim()===""&&storageEstimate?gbp(storageEstimate.rate)+"/ft³/month · "+storageEstimate.season+" · "+storageEstimate.volume.toFixed(4)+" ft³":(storage.trim()===""?"No package dimensions — £0 until entered":"Manual override")} × {Number(storageMonths)||0} month(s)</small></span><b>{gbp(storageCost)}</b></div><div className="fee-row"><span>Inbound shipping / prep / returns / other</span><b>{gbp(inboundCost+prepCost+returnCost+otherCost)}</b></div><div className="fee-row"><span>Referral fee <small>{ref.note}</small></span><b>{ref.fee===null?"—":gbp(ref.fee)}</b><Status kind={ref.status}>{ref.status==="verified"?"Rate card":"Missing"}</Status></div><div className="fee-row"><span>FBA fulfilment fee <small>{fba.tier}</small></span><b>{fba.fee===null?"—":gbp(fba.fee)}</b><Status kind={fba.status}>{fba.status==="verified"?"Rate card":"Missing"}</Status></div>{fba.fee!==null&&<><div className="fee-row"><span>Base fulfilment</span><b>{gbp(fba.base)}</b></div><div className="fee-row"><span>2% fuel/logistics surcharge</span><b>{gbp(fba.surcharge)}</b></div>{fba.extra>0&&<div className="fee-row"><span>Battery / Hazmat surcharge</span><b>{gbp(fba.extra)}</b></div>}<p className="helper">{fba.note} Chargeable weight: {fba.charge?.toFixed(3)} kg.</p></>}<div className="fee-foot">UK domestic/local FBA rate card. Peak-season period automatically applied for 15 Oct 2026–14 Jan 2027. Selected-category unit-weight rules are applied where identified.</div></section>
 <section className="panel action-panel"><button className="secondary-btn" onClick={exportCsv}><Download size={16}/> Export analysis CSV</button><button className="secondary-btn" onClick={saveProduct}><ShieldCheck size={16}/> Save product snapshot</button></section>{saved.length>0&&<section className="panel"><div className="section-head"><div><span className="kicker">SAVED SHORTLIST</span><h2>Recent product snapshots</h2></div></div>{saved.map((item,i)=><div className="savedrow" key={item.createdAt+i}><b>{item.product}</b><span>{item.category} · {item.profit===null?"FBA incomplete":gbp(item.profit)+" / unit"}</span></div>)}</section>}</aside></section>
 <footer><span>FBA Product Intel</span><span>Independent research tool · Not affiliated with Amazon</span></footer></main>;
}
export default App;