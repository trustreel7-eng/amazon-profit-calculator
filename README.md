# Amazon Profit Calculator

A lightweight, responsive Amazon UK FBA profit estimator. Built with React and Vite, using a clean black, green and white interface.

## Features

- Live per-unit and total profit calculations
- Profit margin, ROI and break-even selling price
- Editable product cost, selling price, referral rate, FBA fee, storage, inbound shipping, prep and other costs
- Optional VAT-registered estimate (20% VAT-exclusive approximation)
- CSV export and copyable calculation summary
- Links to Amazon UK fee guidance and its Revenue Calculator
- Responsive layout for mobile, tablet and desktop
- No database, account or API key required

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

The production output is generated in `dist/`.

## Deploy to Vercel

Import this repository into Vercel. The project uses the Vite preset, `npm run build` as the build command and `dist` as the output directory. No environment variables are required.

## Calculation notes

This is an estimate, not an Amazon fee quote or tax calculation. Referral fee percentage, fulfilment fee and other charges are entered by the user and should be checked against the current product category and size tier in Seller Central.

When VAT-registered mode is enabled, the calculator estimates profit excluding 20% VAT by dividing the entered sale price and cost/fee amounts by 1.2. This is a simplified approximation: actual VAT recovery depends on valid VAT invoices, the nature of each charge and the seller's VAT accounting method. It does not calculate a VAT return.

## License

MIT


## Amazon UK catalogue integration (optional)

The `/api/catalog` serverless endpoint can search the UK Amazon catalogue through the Selling Partner API Catalog Items API. It returns ASIN candidates and package dimensions/weight when Amazon provides those attributes. The browser never receives LWA secrets or refresh tokens.

Configure these encrypted Vercel environment variables for Preview and Production:

- `AMAZON_LWA_CLIENT_ID`
- `AMAZON_LWA_CLIENT_SECRET`
- `AMAZON_LWA_REFRESH_TOKEN`

The Amazon developer application must be registered and authorized for the seller account, with the required Catalog Items access. UK marketplace ID: `A1F83G8C2ARO7P`; SP-API Europe endpoint: `https://sellingpartnerapi-eu.amazon.com`.

Catalogue dimensions are reported catalogue data, not a guarantee of Amazon's final FBA-measured package. Confirm the exact ASIN/variation and package before purchasing or using a size-tier estimate. If credentials are absent, the endpoint returns a setup message and the rest of the calculator remains usable.
