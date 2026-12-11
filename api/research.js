const clean = (s = "") => String(s).replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { product, category } = req.body || {};
  if (typeof product !== "string" || product.trim().length < 2 || product.length > 160 || typeof category !== "string" || category.length > 100) return res.status(400).json({ error: "Enter a valid product name and category." });
  const q = encodeURIComponent(product.trim() + " " + category.trim() + " Amazon UK product");
  try {
    const response = await fetch("https://html.duckduckgo.com/html/?q=" + q, { headers: { "User-Agent": "Mozilla/5.0 (compatible; ProductResearchBot/1.0)" } });
    if (!response.ok) throw new Error("Search provider unavailable");
    const html = await response.text();
    const results = [];
    const pattern = /<div class="result[^"]*"[\s\S]*?<a class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<a class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;
    for (const match of html.matchAll(pattern)) {
      let url = match[1];
      try { const parsed = new URL(url, "https://duckduckgo.com"); url = parsed.searchParams.get("uddg") || url; } catch {}
      if (!/^https?:\/\//i.test(url)) continue;
      let domain = ""; try { domain = new URL(url).hostname.replace(/^www\./, ""); } catch {}
      const asinMatch = url.match(/\/(?:dp|gp\/product|product)\/([A-Z0-9]{10})(?:[/?]|$)/i);
      results.push({ title: clean(match[2]), url, snippet: clean(match[3]), domain, asin: domain.endsWith("amazon.co.uk") && asinMatch ? asinMatch[1].toUpperCase() : null, asinStatus: domain.endsWith("amazon.co.uk") && asinMatch ? "candidate" : null });
      if (results.length >= 8) break;
    }
    return res.status(200).json({ product: product.trim(), category, provider: "DuckDuckGo public web search", searchedAt: new Date().toISOString(), results, limitations: ["Search snippets are research leads, not verified sales, demand, rank or supplier quotations.", "Packaged dimensions and weight must be confirmed before the exact FBA fulfilment tier can be calculated.", "Seller Central-only fees and seller-specific tax treatment are not available from public search."] });
  } catch {
    return res.status(200).json({ product: product.trim(), category, provider: "Public search unavailable", searchedAt: new Date().toISOString(), results: [], limitations: ["Live search provider did not respond. Use direct Amazon and public research links in the app.", "No product, fee, tax or profit figures have been invented."] });
  }
}