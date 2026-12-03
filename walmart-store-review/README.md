# Ten-Store Revenue Review

An interactive review of weekly revenue for 10 stores over 52 weeks (520 rows), answering five questions from a practice dataset (`Walmart_store_data`): weekly trends, the top store, what correlates with revenue, whether weather matters, and inventory turnover.

**Live page:** https://christian-lin.github.io/automated-dashboards/walmart-store-review/

## What's here

- `index.html`: the whole dashboard in one self-contained file. Charts are drawn as plain SVG with no chart library; the computed figures are embedded in the page, so it needs no server or build step.

## Features

- Summary answers up top, then one section per question
- Weekly revenue for every store, with a store picker, the other stores' average and a hover read-out
- Annual revenue ranking
- Correlation heatmap across revenue, visits, stock, turnover, overstock, stockouts, temperature and week
- Weather effect measured against each store's own average, next to the misleading raw averages
- Average inventory turnover by store, with the highest and lowest marked
- Light and dark mode follow the system setting

## Data notes

- This is a practice dataset, not real company data. Revenue shows no seasonality or holiday lift, which suggests it was generated.
- Only one store ever records "Foggy" weather, so raw averages by weather mostly compare stores. The page compares each week with its own store's average instead.
- The weather labels are inconsistent with the temperatures (for example, "Cold" weeks up to 21°C), which weakens any weather conclusion.

To run locally, open `index.html` in a browser (an internet connection is needed only for the web fonts).
