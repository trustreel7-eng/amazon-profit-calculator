const clean = (s="") => String(s).replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&#x27;/g,"'").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/\\s+/g," ").trim();
export default async function handler(req,res){
 if(req.method!=="POST") return res.status(405).json({error:"Method not allowed"});
 const {product,category}=req.body||{};
 if(typeof product!=="string"||product.trim().length<2||product.length>160||typeof category!=="string"||category.length>100) return res.status(400).json({error:"Enter a valid product name and category."});
 const q=encodeURIComponent(product.trim()+" "+category.trim()+" Amazon UK product");
 try{
  const response=await fetch("https://html.duckduckgo.com/html/?q="+q,{headers:{"User-Agent":"Mozilla/5.0 (compatible; ProductResearchBot/1.0)"}});
  if(!response.ok) throw new Error("Search provider unavailable");
  const html=await response.text();
  const blocks=[...html.matchAll(/<div class="result[^"]*"([\\s\\S]*?)<\\/div>\\s*<\\/div>/g)].map(m=>m[1]);
  const results=[];
  for(const block of blocks){
   const href=block.match(/class="result__a"[^>]*href="([^"]+)"/i)?.[1];
   const title=block.match(/class="result__a"[^>]*>([\\s\\S]*?)<\\/a>/i)?.[1];
   const snippet=block.match(/class="result__snippet"[^>]*>([\\s\\S]*?)<\\/a>/i)?.[1]||block.match(/class="result__snippet"[^>]*>([\\s\\S]*?)<\\/div>/i)?.[1];
   if(!href||!title) continue;
   let url=href;
   try{const u=new URL(href,"https://duckduckgo.com");url=u.searchParams.get("uddg")||href;}catch{}
   if(!/^https?:\\/\\//i.test(url)) continue;
   let domain="";try{domain=new URL(url).hostname.replace(/^www\\./,"");}catch{}
   results.push({title:clean(title),url,snippet:clean(snippet||""),domain});
   if(results.length>=8) break;
  }
  return res.status(200).json({product:product.trim(),category,provider:"DuckDuckGo HTML search",searchedAt:new Date().toISOString(),results,limitations:["Search snippets are leads, not verified Amazon sales, demand, rank or supplier quotations.","Product dimensions and packaged weight must be confirmed from a reliable product/ASIN source before FBA fees can be finalised.","Seller Central-only fees and seller-specific tax treatment are not available from public search."]});
 }catch(error){
  return res.status(200).json({product:product.trim(),category,provider:"Public search unavailable",searchedAt:new Date().toISOString(),results:[],limitations:["Live search provider did not respond. Use the direct Amazon and public research links in the app.","No product, fee, tax or profit figures have been invented."]});
 }
}
