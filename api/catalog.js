const MARKETPLACE_ID = "A1F83G8C2ARO7P";
const SP_API = "https://sellingpartnerapi-eu.amazon.com";

async function getAccessToken() {
  const { AMAZON_LWA_CLIENT_ID, AMAZON_LWA_CLIENT_SECRET, AMAZON_LWA_REFRESH_TOKEN } = process.env;
  if (!AMAZON_LWA_CLIENT_ID || !AMAZON_LWA_CLIENT_SECRET || !AMAZON_LWA_REFRESH_TOKEN) {
    const error = new Error("Amazon SP-API is not connected yet. Add the three Amazon LWA environment variables in Vercel.");
    error.status = 503;
    throw error;
  }
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: AMAZON_LWA_REFRESH_TOKEN,
    client_id: AMAZON_LWA_CLIENT_ID,
    client_secret: AMAZON_LWA_CLIENT_SECRET
  });
  const response = await fetch("https://api.amazon.com/auth/o2/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    const error = new Error("Amazon authorization failed. Check the LWA credentials and refresh token in Vercel.");
    error.status = 502;
    throw error;
  }
  return data.access_token;
}

function numberIn(value, unit, kind) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  const u = String(unit || "").toLowerCase();
  if (kind === "weight") {
    if (u.includes("kilogram") || u === "kg") return n;
    if (u.includes("gram") || u === "g") return n / 1000;
    if (u.includes("pound") || u === "lb") return n * 0.45359237;
    if (u.includes("ounce") || u === "oz") return n * 0.0283495231;
    return null;
  }
  if (u.includes("centimeter") || u === "cm") return n;
  if (u.includes("millimeter") || u === "mm") return n / 10;
  if (u.includes("meter") || u === "m") return n * 100;
  if (u.includes("inch") || u === "in") return n * 2.54;
  return null;
}

function dimensionValue(source, key) {
  if (!source?.[key]) return null;
  return numberIn(source[key].value, source[key].unit, "length");
}
function weightValue(source) {
  if (!source) return null;
  return numberIn(source.value, source.unit, "weight");
}
function normalize(item) {
  const summary = item.summaries?.[0] || {};
  const dimensions = item.dimensions?.find(x => x.marketplaceId === MARKETPLACE_ID) || item.dimensions?.[0] || {};
  const attrs = item.attributes || {};
  const attrDimensions = attrs.item_package_dimensions?.[0] || {};
  const attrWeight = attrs.item_package_weight?.[0] || {};
  const pkg = dimensions.package || {};
  const packageDimensions = {
    length: dimensionValue(pkg, "length") ?? dimensionValue(attrDimensions, "length"),
    width: dimensionValue(pkg, "width") ?? dimensionValue(attrDimensions, "width"),
    height: dimensionValue(pkg, "height") ?? dimensionValue(attrDimensions, "height"),
    weight: weightValue(pkg.weight) ?? weightValue(attrWeight)
  };
  const identifiers = (item.identifiers || []).flatMap(group => group.identifiers || []);
  return {
    asin: item.asin,
    title: summary.itemName || summary.title || "Amazon catalogue item",
    brand: summary.brand || null,
    manufacturer: summary.manufacturer || null,
    productType: item.productTypes?.[0]?.productType || null,
    image: item.images?.[0]?.images?.[0]?.link || null,
    packageDimensions,
    packageDataComplete: Object.values(packageDimensions).every(v => Number.isFinite(v) && v > 0),
    dimensionSource: "Amazon SP-API Catalog Items",
    identifiers: identifiers.slice(0, 8),
    detailUrl: "https://www.amazon.co.uk/dp/" + encodeURIComponent(item.asin)
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const product = typeof req.body?.product === "string" ? req.body.product.trim() : "";
  if (product.length < 2 || product.length > 160) return res.status(400).json({ error: "Enter a product name between 2 and 160 characters." });
  try {
    const token = await getAccessToken();
    const params = new URLSearchParams({
      marketplaceIds: MARKETPLACE_ID,
      keywords: product,
      includedData: "attributes,dimensions,identifiers,images,productTypes,summaries",
      pageSize: "10"
    });
    const response = await fetch(SP_API + "/catalog/2022-04-01/items?" + params.toString(), {
      headers: { "x-amz-access-token": token, "accept": "application/json" }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const status = response.status === 403 ? 403 : response.status === 429 ? 429 : 502;
      const message = response.status === 403
        ? "Amazon denied Catalog Items access. Check app authorization and the required SP-API role."
        : response.status === 429
          ? "Amazon catalogue rate limit reached. Wait briefly and try again."
          : "Amazon catalogue lookup failed. Check the SP-API app configuration.";
      return res.status(status).json({ error: message, amazonStatus: response.status });
    }
    const items = (data.items || []).map(normalize);
    return res.status(200).json({
      provider: "Amazon Selling Partner API · UK marketplace",
      marketplaceId: MARKETPLACE_ID,
      searchedAt: new Date().toISOString(),
      results: items,
      limitations: [
        "Dimensions and weight are Amazon catalogue-reported values, not a guarantee of the final FBA-measured package.",
        "Confirm the exact variation and packaging before purchasing inventory or relying on a fee tier.",
        "No matching result or missing package attributes are left blank; the app does not invent measurements."
      ]
    });
  } catch (error) {
    return res.status(error.status || 500).json({ error: error.status ? error.message : "Amazon catalogue service is temporarily unavailable." });
  }
}
