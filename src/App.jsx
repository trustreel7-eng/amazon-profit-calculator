import { useMemo, useState } from "react";
import { Calculator, Download, RotateCcw, TrendingUp, Package, PoundSterling, Copy, Check, ExternalLink } from "lucide-react";

const defaults = {
  product: "Example product",
  price: 9,
  cost: 2.7,
  quantity: 1,
  referral: 15,
  fba: 2,
  storage: 0.1,
  inbound: 0.2,
  prep: 0,
  other: 0,
  vatRegistered: false,
};
const money = (value) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(Number.isFinite(value) ? value : 0);
const num = (value) => Math.max(0, Number(value) || 0);

function Field({ label, value, onChange, suffix, prefix, step = "0.01", min = "0", hint }) {
  return <label className="field">
    <span className="field-label">{label}</span>
    <span className="input-wrap">
      {prefix && <span className="input-affix">{prefix}</span>}
      <input type="number" min={min} step={step} value={value} onChange={(e) => onChange(e.target.value)} />
      {suffix && <span className="input-affix">{suffix}</span>}
    </span>
    {hint && <small>{hint}</small>}
  </label>;
}

function App() {
  const [form, setForm] = useState(defaults);
  const [copied, setCopied] = useState(false);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const result = useMemo(() => {
    const divisor = form.vatRegistered ? 1.2 : 1;
    const price = num(form.price);
    const quantity = Math.max(1, Math.floor(num(form.quantity)));
    const revenue = price / divisor;
    const referral = price * num(form.referral) / 100 / divisor;
    const productCost = num(form.cost) / divisor;
    const fba = num(form.fba) / divisor;
    const storage = num(form.storage) / divisor;
    const inbound = num(form.inbound) / divisor;
    const prep = num(form.prep) / divisor;
    const other = num(form.other) / divisor;
    const totalCosts = referral + productCost + fba + storage + inbound + prep + other;
    const profit = revenue - totalCosts;
    const breakEven = (productCost + fba + storage + inbound + prep + other) / Math.max(0.0001, 1 - num(form.referral) / 100) * divisor;
    const investment = productCost + inbound + prep;
    return {
      quantity, revenue, referral, productCost, fba, storage, inbound, prep, other,
      totalCosts, profit, totalProfit: profit * quantity,
      margin: revenue > 0 ? profit / revenue * 100 : 0,
      roi: investment > 0 ? profit / investment * 100 : 0,
      breakEven,
    };
  }, [form]);

  const summary = [
    "Amazon Profit Calculator",
    `Product: ${form.product || "Untitled product"}`,
    `Selling price: ${money(num(form.price))}`,
    `Estimated profit per unit: ${money(result.profit)}`,
    `Profit margin: ${result.margin.toFixed(1)}%`,
    `ROI: ${result.roi.toFixed(1)}%`,
    `Break-even price: ${money(result.breakEven)}`,
    `VAT registered: ${form.vatRegistered ? "Yes (VAT-exclusive estimate)" : "No"}`,
  ].join("\n");

  const exportCsv = () => {
    const rows = [
      ["Metric", "Per unit (GBP)", "Total (GBP)"],
      ["Selling price", num(form.price), num(form.price) * result.quantity],
      ["Product cost", result.productCost, result.productCost * result.quantity],
      ["Amazon referral fee", result.referral, result.referral * result.quantity],
      ["FBA fulfilment fee", result.fba, result.fba * result.quantity],
      ["Storage", result.storage, result.storage * result.quantity],
      ["Inbound shipping", result.inbound, result.inbound * result.quantity],
      ["Prep", result.prep, result.prep * result.quantity],
      ["Other fees", result.other, result.other * result.quantity],
      ["Estimated profit", result.profit, result.totalProfit],
      ["Margin (%)", result.margin, result.margin],
      ["ROI (%)", result.roi, result.roi],
      ["Break-even price", result.breakEven, result.breakEven],
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "amazon-profit-estimate.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return <main className="page-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="Amazon Profit Calculator home">
        <span className="brand-mark"><Calculator size={19} strokeWidth={2.5} /></span>
        <span>Amazon <b>Profit Calculator</b></span>
      </a>
      <span className="market-tag"><span className="status-dot" /> UK marketplace</span>
    </header>

    <section className="intro">
      <div className="eyebrow">SELL SMARTER</div>
      <h1>Know your profit<br className="mobile-break" /> before you buy.</h1>
      <p>Estimate your Amazon FBA costs, fees and real profit in one clear view.</p>
    </section>

    <section className="workspace">
      <div className="form-panel panel">
        <div className="panel-heading">
          <div><span className="step-label">YOUR PRODUCT</span><h2>Enter your numbers</h2></div>
          <button className="icon-button" onClick={() => setForm(defaults)} title="Reset calculator" aria-label="Reset calculator"><RotateCcw size={17}/></button>
        </div>

        <label className="field product-field">
          <span className="field-label">Product name <span className="optional">OPTIONAL</span></span>
          <input type="text" value={form.product} onChange={(e) => update("product", e.target.value)} placeholder="e.g. Stainless steel bottle" />
        </label>

        <div className="section-title"><PoundSterling size={16}/> Selling & sourcing</div>
        <div className="field-grid">
          <Field label="Selling price" prefix="£" value={form.price} onChange={(v) => update("price", v)} hint="Customer-facing price" />
          <Field label="Product cost" prefix="£" value={form.cost} onChange={(v) => update("cost", v)} hint="Your purchase cost per unit" />
          <Field label="Units" value={form.quantity} onChange={(v) => update("quantity", v)} step="1" hint="How many units to evaluate" />
          <Field label="Referral fee" value={form.referral} onChange={(v) => update("referral", v)} suffix="%" hint="Check your product category" />
        </div>

        <div className="section-title"><Package size={16}/> Amazon & operating costs</div>
        <div className="field-grid">
          <Field label="FBA fulfilment fee" prefix="£" value={form.fba} onChange={(v) => update("fba", v)} />
          <Field label="Monthly storage / unit" prefix="£" value={form.storage} onChange={(v) => update("storage", v)} />
          <Field label="Inbound shipping / unit" prefix="£" value={form.inbound} onChange={(v) => update("inbound", v)} />
          <Field label="Prep / labelling / unit" prefix="£" value={form.prep} onChange={(v) => update("prep", v)} />
          <Field label="Other costs / unit" prefix="£" value={form.other} onChange={(v) => update("other", v)} />
        </div>

        <div className="vat-control">
          <div><strong>VAT registered business</strong><small>Estimate profit excluding recoverable 20% VAT on entered prices and costs.</small></div>
          <button type="button" role="switch" aria-checked={form.vatRegistered} className={`switch ${form.vatRegistered ? "on" : ""}`} onClick={() => update("vatRegistered", !form.vatRegistered)}><span /></button>
        </div>
        <p className="disclaimer">Estimates only. Confirm your actual fee tier, category rate, VAT treatment and charges in Amazon Seller Central.</p>
      </div>

      <aside className="results-column">
        <div className="result-card">
          <div className="result-topline"><span>ESTIMATED PROFIT / UNIT</span><TrendingUp size={18}/></div>
          <div className={`profit-number ${result.profit < 0 ? "negative" : ""}`}>{money(result.profit)}</div>
          <div className="profit-sub">Based on the numbers you entered</div>
          <div className="result-stats">
            <div><span>Profit margin</span><strong>{result.margin.toFixed(1)}%</strong></div>
            <div><span>ROI</span><strong>{result.roi.toFixed(1)}%</strong></div>
          </div>
          <div className="total-line"><span>Estimated profit for {result.quantity} {result.quantity === 1 ? "unit" : "units"}</span><strong>{money(result.totalProfit)}</strong></div>
        </div>

        <div className="panel breakdown">
          <div className="panel-heading compact"><div><span className="step-label">THE BREAKDOWN</span><h2>Where your money goes</h2></div></div>
          <div className="breakdown-row"><span>Revenue (ex VAT where selected)</span><strong>{money(result.revenue)}</strong></div>
          <div className="breakdown-row"><span>Product cost</span><strong>−{money(result.productCost)}</strong></div>
          <div className="breakdown-row"><span>Amazon referral fee</span><strong>−{money(result.referral)}</strong></div>
          <div className="breakdown-row"><span>FBA fulfilment</span><strong>−{money(result.fba)}</strong></div>
          <div className="breakdown-row"><span>Storage</span><strong>−{money(result.storage)}</strong></div>
          <div className="breakdown-row"><span>Inbound shipping</span><strong>−{money(result.inbound)}</strong></div>
          <div className="breakdown-row"><span>Prep & other costs</span><strong>−{money(result.prep + result.other)}</strong></div>
          <div className="breakdown-total"><span>All costs</span><strong>{money(result.totalCosts)}</strong></div>
          <div className="break-even"><span>Break-even selling price</span><strong>{money(result.breakEven)}</strong></div>
          <div className="actions">
            <button className="button button-primary" onClick={exportCsv}><Download size={16}/> Export CSV</button>
            <button className="button button-secondary" onClick={copySummary}>{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? "Copied" : "Copy summary"}</button>
          </div>
        </div>
      </aside>
    </section>

    <section className="help-strip">
      <div><strong>Need the official numbers?</strong><span>Always verify current charges with Amazon before sourcing stock.</span></div>
      <a href="https://sellercentral.amazon.co.uk/help/hub/reference/G200336920" target="_blank" rel="noreferrer">Amazon UK fee guidance <ExternalLink size={14}/></a>
      <a href="https://sellercentral.amazon.co.uk/hz/fba/profitabilitycalculator/index?lang=en_GB" target="_blank" rel="noreferrer">Revenue calculator <ExternalLink size={14}/></a>
    </section>
    <footer>Amazon Profit Calculator <span>Independent estimation tool. Not affiliated with Amazon.</span></footer>
  </main>;
}

export default App;
