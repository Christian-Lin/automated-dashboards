# Automated Dashboards

Self-contained HTML dashboards. Each folder holds one dashboard as a single `index.html` (libraries from a CDN, data embedded), so it can be opened directly or served with GitHub Pages.

**Live:** https://christian-lin.github.io/automated-dashboards/

| Dashboard | What it shows | Built with |
|---|---|---|
| [Alexa Review Insights](alexa-review-insights/) ([live](https://christian-lin.github.io/automated-dashboards/alexa-review-insights/)) | Negative-review rates, rating mix and review text for 2,435 Amazon Echo and Fire TV Stick reviews (May–Jul 2025) | React, Tailwind CSS |
| [Sales Performance 2025](sales-performance-2025/) ([live](https://christian-lin.github.io/automated-dashboards/sales-performance-2025/)) | Completed revenue, margin, order outcomes and budget variance for 499 orders in 2025, filterable by category, region, stock status and month | d3.js |
| [Ten-Store Revenue Review](walmart-store-review/) ([live](https://christian-lin.github.io/automated-dashboards/walmart-store-review/)) | Weekly revenue trends, top store, revenue/visit correlation, weather impact and inventory turnover for 10 stores over 52 weeks (practice dataset) | Plain SVG |

Each folder has its own README with features and data notes.

## Previews

**Alexa Review Insights**

![Alexa Review Insights dashboard](images/alexa-review-insights.webp)

**Sales Performance 2025**

![Sales Performance 2025 dashboard](images/sales-performance-2025.webp)

**Ten-Store Revenue Review**

![Ten-Store Revenue Review dashboard](images/walmart-store-review.webp)

## Run locally

Open any `index.html` in a browser. An internet connection is needed for the CDN libraries and web fonts.

## Security

- Every CDN script is pinned to an exact version and carries a Subresource Integrity (`integrity`) hash, so the browser refuses it if the file on the CDN ever changes.
- The Alexa dashboard ships precompiled: its Tailwind CSS is inlined and its JSX is compiled ahead of time, so it no longer loads the Tailwind Play CDN or Babel in the browser. Only React comes from a CDN.
- No dashboard sends data anywhere; everything is embedded in the page.
- Every page sets a Content-Security-Policy (`<meta>` tag, since GitHub Pages can't send headers). It allows only the page itself, the pinned cdnjs libraries and Google Fonts, and blocks everything else: no other scripts, network requests, frames, plugins or form posts. Inline scripts are allowed by their SHA-256 hash, so **after editing any inline script, run `node tools/update-csp.js`** to refresh the hashes, or the browser will block the script. (The Alexa build runs it automatically.)

---

By [Christian Lin](https://christian-lin.github.io/).
