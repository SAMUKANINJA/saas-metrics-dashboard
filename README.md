# SaaS metrics dashboard

**Live demo:** https://samukaninja.github.io/saas-metrics-dashboard/

A revenue analytics dashboard for **Orbitly**, a fictional B2B SaaS company. It shows the numbers a founder or a finance team checks every month: MRR, ARR, churn, net revenue retention, ARPU, LTV, MRR movements and cohort retention, plus a searchable customer list.

Everything runs in the browser. The data is generated from a fixed seed, so it is fictional but the same on every build, and every metric is computed from raw customer events rather than hard-coded.

## Features

- **KPI cards** for MRR, ARR, active customers, net new MRR, customer churn, net revenue retention, ARPU and LTV, each with the change from the previous month and a sparkline.
- **MRR growth** area chart with a 6 month, 12 month or all-time range.
- **MRR movements**: new, expansion, contraction and churned revenue per month, with net new MRR as a line. Losses are drawn below the axis.
- **Revenue by plan** donut and table.
- **Cohort retention heatmap**: share of each signup month still paying N months later.
- **Customer table** with search, plan and status filters, sortable columns and pagination.
- Light and dark theme that follows the system setting and remembers your choice.
- Keyboard and screen reader friendly: real buttons and tables, `aria-sort`, labelled controls, tooltips that also open on focus.
- Static export, deployed to GitHub Pages by GitHub Actions on every push.

## Tech

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, static export), React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4 |
| Charts | Recharts 3 |
| Icons | Lucide |
| Tests | Vitest |
| CI/CD | GitHub Actions + GitHub Pages |

## How the metrics are calculated

All values are in cents and computed in [`src/lib/metrics.ts`](src/lib/metrics.ts).

| Metric | Definition |
| --- | --- |
| MRR | Sum of every customer's monthly recurring revenue at the end of the month |
| ARR | MRR × 12 |
| New / expansion / contraction / churned MRR | Each customer's change from the previous month, classified by direction. The bridge always balances: `MRR(n) = MRR(n−1) + new + expansion − contraction − churned` |
| Customer churn | Customers lost in the month ÷ customers active at the start of the month |
| Net revenue retention (NRR) | Today's MRR from customers who were paying 12 months ago ÷ their MRR back then |
| ARPU | MRR ÷ active customers |
| LTV | ARPU ÷ six-month average customer churn |
| Cohort retention | Share of a signup month's customers with MRR above zero N months later |

The tests in [`src/lib/metrics.test.ts`](src/lib/metrics.test.ts) check these rules on a small hand-made fixture and check that the MRR bridge balances for every month of the generated data.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests
npm run lint     # type check
npm run build    # static site in ./out
```

## Project structure

```
src/
  app/            layout, global styles and the page
  components/     dashboard, KPI cards, charts, cohort heatmap, customer table
  lib/
    data.ts       seeded demo data generator
    metrics.ts    pure functions for every metric
    months.ts     month arithmetic and labels
    format.ts     currency and percent formatting
```

## About

Built by [Samuel Vieira](https://github.com/SAMUKANINJA), full stack developer focused on front-end. Most of my production work is private, so this repository is a public sample of how I structure a front-end project. Orbitly and its customers are fictional.

## License

MIT
