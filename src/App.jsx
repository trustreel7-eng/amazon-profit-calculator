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
function inferProduct(product,current){const q=product.toLowerCase();const checks=[[/headphone|earbud|speaker|bluetooth|charger|cable|phone case|screen protector|keyboard|mouse|webcam|computer|laptop|tablet/,"Consumer Electronics"],[/t.?shirt|shirt|hoodie|jacket|dress|trouser|jeans|clothing|sock/,"Clothing and Accessories"],[/book|novel|textbook/,"Books"],[/toy|lego|puzzle|board game/,"Toys and Games"],[/coffee|tea|snack|food|grocery/,"Grocery and Gourmet"],[/dog|cat|pet|lead|collar/,"Pet Supplies"],[/shampoo|skincare|cream|beauty|makeup|toothbrush/,"Beauty, Health and Personal Care"],[/drill|screwdriver|tool|hammer|saw/,"Tools and Home Improvement"],[/sofa|chair|table|desk|shelf|furniture/,"Furniture"],[/bottle|mug|pan|kitchen|cookware/,"Kitchen"],[/watch/,"Watches"],[/ring|necklace|bracelet|jewellery|jewelry/,"Jewellery"],[/shoe|trainer|boot|sandal/,"Footwear"],[/backpack|rucksack|handbag|suitcase/,"Rucksacks and Handbags"]];for(const [pattern,cat] of checks)if(pattern.test(q))return cat;return current||"Everything else";}
function estimatePackage(product){const q=product.toLowerCase();const checks=[[/headphone|earbud/,{length:22,width:18,height:8,weight:.35}],[/phone case|screen protector|cable|charger/,{length:18,width:12,height:4,weight:.18}],[/speaker/,{length:24,width:18,height:14,weight:.9}],[/book|novel/,{length:23,width:15,height:3,weight:.4}],[/t.?shirt|shirt|hoodie|clothing|sock/,{length:30,width:24,height:4,weight:.35}],[/shoe|trainer|boot/,{length:34,width:22,height:13,weight:1.1}],[/mug|bottle|pan|cookware/,{length:28,width:20,height:14,weight:.8}],[/toy|lego|puzzle/,{length:30,width:22,height:10,weight:.7}],[/backpack|rucksack|handbag/,{length:38,width:28,height:12,weight:.65}],[/laptop|tablet/,{length:38,width:27,height:5,weight:1.6}],[/drill|tool/,{length:32,width:25,height:12,weight:1.8}]];for(const [pattern,value] of checks)if(pattern.test(q))return value;return {length:20,width:15,height:8,weight:.45};}
function Status({kind="missing",children}){const I=kind==="verified"?CheckCircle2:kind==="estimated"?Clock3:AlertTriangle;return <span className={"status "+kind}><I size={12}/>{children}</span>;}
function App(){
 const [product,setProduct]=useState(""),[category,setCategory]=useState("Consumer Electronics");
 const [price,setPrice]=useState("24.99"),[cost,setCost]=useState("7"),[quantity,setQuantity]=useState("1");
 const [length,setLength]=useState(""),[width,setWidth]=useState(""),[height,setHeight]=useState(""),[weight,setWeight]=useState("");
 const [battery,setBattery]=useState(false),[hazmat,setHazmat]=useState(false),[storage,setStorage]=useState(""),[storageMonths,setStorageMonths]=useState("1"),[inbound,setInbound]=useState("0"),[prep,setPrep]=useState("0"),[returns,setReturns]=useState("0"),[other,setOther]=useState("0");
 const [analyzed,setAnalyzed]=useState(false),[isAnalyzing,setIsAnalyzing]=useState(false),[analysisStep,setAnalysisStep]=useState(-1),[error,setError]=useState(""),[notice,setNotice]=useState(""),[saved,setSaved]=useState([]);
 const stages=["Identifying likely Amazon fee category","Estimating packed dimensions and weight","Applying UK fee rules","Calculating profit and margin"];
 async function startAnalysis(){if(!product.trim()){setError("Enter a product name first.");return;}setError("");setNotice("");setIsAnalyzing(true);const cat=inferProduct(product,category),pack=estimatePackage(product);setCategory(cat);setLength(String(pack.length));setWidth(String(pack.width));setHeight(String(pack.height));setWeight(String(pack.weight));setNotice("Category and package measurements are keyword-based estimates. Review and edit before relying on the fee tier.");for(let i=0;i<stages.length;i++){setAnalysisStep(i);await new Promise(r=>setTimeout(r,450));}setAnalysisStep(stages.length);setIsAnalyzing(false);setAnalyzed(true);}
 const p=Math.max(0,Number(price)||0),c=Math.max(0,Number(cost)||0),qty=Math.max(1,Math.floor(Number(quantity)||1));
 const ref=useMemo(()=>referralFee(category,p,Number(weight)||0,[Number(length)||0,Number(width)||0,Number(height)||0]),[category,p,weight,length,width,height]);
 const fba=useMemo(()=>fbaFee(length,width,height,weight,category,battery,hazmat),[length,width,height,weight,category,battery,hazmat]);
 const storageEstimate=monthlyStorageEstimate(length,width,height,category,hazmat,fba.tier),storageMonthly=storage.trim()===""?(storageEstimate?.cost||0):Math.max(0,Number(storage)||0),storageCost=storageMonthly*Math.max(0,Number(storageMonths)||0),inboundCost=Math.max(0,Number(inbound)||0),prepCost=Math.max(0,Number(prep)||0),returnCost=Math.max(0,Number(returns)||0),otherCost=Math.max(0,Number(other)||0);
 const revenue=p,knownCosts=c+(ref.fee||0)+(fba.fee||0)+storageCost+inboundCost+prepCost+returnCost+otherCost,profit=revenue-knownCosts,complete=ref.fee!==null&&fba.fee!==null,margin=revenue?profit/revenue*100:0,roi=c?profit/c*100:0;
 function saveProduct(){setSaved(v=>[{product,category,price,cost,profit,createdAt:new Date().toISOString()},...v].slice(0,10));}
 function exportCsv(){const rows=[["Metric","GBP","Status"],["Selling price",p,"User input"],["Product cost",c,"UK domestic supplier assumption"],["Referral fee",ref.fee??"","Amazon UK fee table estimate"],["FBA tier",fba.tier,"Based on editable packed dimensions"],["FBA fulfilment fee",fba.fee??"","Rate-card estimate"],["Storage",storageCost,"Estimated or manual override"],["Inbound shipping",inboundCost,"User input"],["Prep",prepCost,"User input"],["Returns reserve",returnCost,"User input"],["Other costs",otherCost,"User input"],["Estimated profit",complete?profit:"","Excludes VAT and import costs"]];const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="amazon-uk-product-analysis.csv";a.click();URL.revokeObjectURL(a.href);}
 if(isAnalyzing)return <main className="analysis-shell"><section className="analysis-card"><div className="analysis-orbit"><Sparkles size={24}/></div><span className="kicker">AMAZON UK · PRODUCT ANALYSIS</span><h1>Analysing your product</h1><p className="analysis-product">{product}</p><div className="progress-track"><div className="progress-fill" style={{width:((analysisStep+1)/stages.length*100)+"%"}}/></div><div className="analysis-list">{stages.map((x,i)=><div className={"analysis-stage "+(i<analysisStep?"done":i===analysisStep?"active":"")} key={x}><span className="stage-icon">{i<analysisStep?<CheckCircle2 size={15}/>:i===analysisStep?<span className="spinner"/>:String(i+1).padStart(2,"0")}</span><span>{x}</span></div>)}</div><p className="analysis-foot">No Amazon API connection or VAT calculation is used.</p></section></main>;
 if(!analyzed)return <main className="start-shell"><section className="start-card"><span className="kicker">AMAZON UK · PRODUCT INTEL</span><h1>Know your profit before you buy.</h1><p className="helper">Enter a product name. We’ll suggest its fee category and an editable package estimate.</p><label className="start-field"><span>Product name</span><input autoFocus value={product} onChange={e=>setProduct(e.target.value)} onKeyDown={e=>e.key==="Enter"&&startAnalysis()} placeholder="e.g. Wireless Bluetooth Headphones"/></label><button className="start-button" onClick={startAnalysis} disabled={isAnalyzing}><Sparkles size={17}/> Analyse Product <ArrowUpRight size={16}/></button>{error&&<p className="error">{error}</p>}</section></main>;
 return <main className="shell"><header className="topbar"><a className="brand" href="#"><span className="brandicon"><Calculator size={19}/></span><span>FBA <b>Product Intel</b></span></a><span className="market"><i/> AMAZON UK · GBP</span></header>
 <section className="hero"><div className="eyebrow"><Sparkles size={13}/> PRODUCT RESEARCH & PROFIT INTELLIGENCE</div><h1>Find the profit<br/><em>before you buy.</em></h1><p>UK domestic supplier assumptions. Suggested category and package data are estimates; edit them before using the fee calculation.</p></section>
 <section className="layout"><div className="leftcol">
 <section className="panel"><div className="section-head"><div><span className="kicker">01 / PRODUCT DISCOVERY</span><h2>Product classification</h2></div></div><label className="field"><span>Product name</span><input value={product} onChange={e=>setProduct(e.target.value)} placeholder="Product name"/></label><label className="field"><span>Suggested Amazon fee category · editable</span><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select></label><p className="helper">Keyword-based suggestion only. Confirm the exact category in Seller Central.</p><button className="secondary-btn" onClick={()=>{setAnalyzed(false);setError("");}}>New analysis</button></section>
 <section className="panel"><div className="section-head"><div><span className="kicker">02 / PACKAGED UNIT</span><h2>Estimated dimensions & weight</h2></div><Ruler size={19}/></div><p className="helper">Auto-estimated from the product name. These are not verified catalogue measurements. Edit all values to match the final packed unit. Dimensions in cm; weight in kg.</p><div className="estimate-tag">AUTO-ESTIMATED · MANUAL EDITS ENABLED</div><div className="three"><label className="field"><span>Length (cm)</span><input type="number" min="0" step=".1" value={length} onChange={e=>setLength(e.target.value)}/></label><label className="field"><span>Width (cm)</span><input type="number" min="0" step=".1" value={width} onChange={e=>setWidth(e.target.value)}/></label><label className="field"><span>Height (cm)</span><input type="number" min="0" step=".1" value={height} onChange={e=>setHeight(e.target.value)}/></label></div><label className="field"><span>Packaged weight (kg)</span><input type="number" min="0" step=".001" value={weight} onChange={e=>setWeight(e.target.value)}/></label><div className="two toggles"><label><input type="checkbox" checked={battery} onChange={e=>setBattery(e.target.checked)}/> Lithium battery</label><label><input type="checkbox" checked={hazmat} onChange={e=>setHazmat(e.target.checked)}/> Dangerous goods / Hazmat</label></div></section>
 <section className="panel"><div className="section-head"><div><span className="kicker">03 / UK OPERATING COSTS</span><h2>Additional cost per unit</h2></div><PoundSterling size={19}/></div><p className="helper">Assumes UK-based supplier and domestic sourcing. VAT, import duty and international freight are excluded in this version.</p><div className="two"><label className="field"><span>Storage override / month (£)</span><input type="number" min="0" step=".001" value={storage} onChange={e=>setStorage(e.target.value)} placeholder={storageEstimate?gbp(storageEstimate.cost):"Auto when dimensions entered"}/></label><label className="field"><span>Months stored</span><input type="number" min="0" step=".5" value={storageMonths} onChange={e=>setStorageMonths(e.target.value)}/></label></div><div className="two"><label className="field"><span>Inbound shipping (£)</span><input type="number" min="0" step=".01" value={inbound} onChange={e=>setInbound(e.target.value)}/></label><label className="field"><span>Prep / labelling (£)</span><input type="number" min="0" step=".01" value={prep} onChange={e=>setPrep(e.target.value)}/></label></div><div className="two"><label className="field"><span>Returns reserve (£)</span><input type="number" min="0" step=".01" value={returns} onChange={e=>setReturns(e.target.value)}/></label><label className="field"><span>Other costs (£)</span><input type="number" min="0" step=".01" value={other} onChange={e=>setOther(e.target.value)}/></label></div></section>
 <section className="panel"><div className="section-head"><div><span className="kicker">04 / ESTIMATE NOTES</span><h2>Review before buying</h2></div><ShieldCheck size={19}/></div><div className="empty-research"><Ruler size={22}/><b>Measurements are editable estimates</b><span>Small changes to packed dimensions or weight can change the Amazon FBA size tier and fulfilment fee.</span></div><div className="quicklinks"><a target="_blank" rel="noreferrer" href={"https://www.amazon.co.uk/s?k="+encodeURIComponent(product)}>Check Amazon UK listings <ExternalLink size={13}/></a></div></section>
 </div><aside className="rightcol"><section className="panel"><div className="section-head"><div><span className="kicker">05 / YOUR NUMBERS</span><h2>Buying & selling price</h2></div><PoundSterling size={19}/></div><div className="two"><label className="field"><span>Selling price (£)</span><input type="number" min="0" step=".01" value={price} onChange={e=>setPrice(e.target.value)}/></label><label className="field"><span>Product cost (£)</span><input type="number" min="0" step=".01" value={cost} onChange={e=>setCost(e.target.value)}/></label></div><label className="field"><span>Units</span><input type="number" min="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label></section>
 <section className="profit-card"><div className="cardtop"><span>ESTIMATED PROFIT AFTER ENTERED COSTS</span><span className="trend">↗</span></div><div className={"profit "+(profit<0?"negative":"")}>{gbp(profit)}</div><p>Per unit · VAT excluded; profit updates instantly when you edit prices, dimensions, weight or costs.</p><div className="mini-stats"><div><span>Margin</span><b>{margin.toFixed(1)}%</b></div><div><span>ROI on product cost</span><b>{roi.toFixed(1)}%</b></div><div><span>For {qty} units</span><b>{gbp(profit*qty)}</b></div><div><span>Estimated cost total</span><b>{gbp(knownCosts)}</b></div></div>{!complete&&<div className="incomplete"><AlertTriangle size={15}/> Fee calculation incomplete. Check the category and packed measurements.</div>}</section>
 <section className="panel fee-panel"><div className="section-head"><div><span className="kicker">06 / FEE ENGINE</span><h2>Automatic fee breakdown</h2></div></div><div className="fee-row"><span>Revenue <small>VAT excluded from this version</small></span><b>{gbp(revenue)}</b></div><div className="fee-row"><span>Product cost <small>UK domestic supplier assumption</small></span><b>{gbp(c)}</b></div><div className="fee-row"><span>Storage estimate <small>{storage.trim()===""&&storageEstimate?gbp(storageEstimate.rate)+"/ft³/month · "+storageEstimate.season+" · "+storageEstimate.volume.toFixed(4)+" ft³":(storage.trim()===""?"No package dimensions — £0 until entered":"Manual override")} × {Number(storageMonths)||0} month(s)</small></span><b>{gbp(storageCost)}</b></div><div className="fee-row"><span>Inbound / prep / returns / other</span><b>{gbp(inboundCost+prepCost+returnCost+otherCost)}</b></div><div className="fee-row"><span>Referral fee <small>{ref.note}</small></span><b>{ref.fee===null?"—":gbp(ref.fee)}</b><Status kind={ref.status}>{ref.status==="verified"?"Rate card":"Missing"}</Status></div><div className="fee-row"><span>FBA fulfilment fee <small>{fba.tier}</small></span><b>{fba.fee===null?"—":gbp(fba.fee)}</b><Status kind={fba.status}>{fba.status==="verified"?"Rate card estimate":"Missing"}</Status></div>{fba.fee!==null&&<><div className="fee-row"><span>Base fulfilment</span><b>{gbp(fba.base)}</b></div><div className="fee-row"><span>2% fuel/logistics surcharge</span><b>{gbp(fba.surcharge)}</b></div>{fba.extra>0&&<div className="fee-row"><span>Battery / Hazmat surcharge</span><b>{gbp(fba.extra)}</b></div>}<p className="helper">{fba.note} Chargeable weight: {fba.charge?.toFixed(3)} kg.</p></>}<div className="fee-foot">UK domestic FBA fee estimates. VAT, import costs and taxes are excluded. Confirm current fees and final package measurements in Seller Central.</div></section>
 <section className="panel action-panel"><button className="secondary-btn" onClick={exportCsv}><Download size={16}/> Export analysis CSV</button><button className="secondary-btn" onClick={saveProduct}><ShieldCheck size={16}/> Save product snapshot</button></section>{saved.length>0&&<section className="panel"><div className="section-head"><div><span className="kicker">SAVED SHORTLIST</span><h2>Recent product snapshots</h2></div></div>{saved.map((item,i)=><div className="savedrow" key={item.createdAt+i}><b>{item.product}</b><span>{item.category} · {gbp(item.profit)+" / unit"}</span></div>)}</section>}</aside></section><footer><span>FBA Product Intel</span><span>Independent research tool · Not affiliated with Amazon</span></footer></main>;
}
export default App;