# Interactive Web Dashboard User Guide

## Live Local Run
```bash
cd web-dashboard
npm install
npm run dev
```
Open `http://localhost:5173`.

## Deploying FREE to Vercel (2 Minutes)
1. Push this repository to GitHub (`https://github.com/Pratham1514/Netflix-Content-Analytics`).
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → select the repo.
3. Set **Root Directory** to `web-dashboard` (Framework Preset: `Vite`).
4. Click **Deploy** — Vercel builds `dist/` automatically and gives you a permanent HTTPS URL (e.g., `https://netflix-content-analytics.vercel.app`) to embed in LinkedIn Featured, Resume, and Portfolio!

## Features
- **Instant Cross-Filtering (`8,807` titles, 0 backend latency):** Filter by Type, Year Added range, Country (`122`), Genre (`42`), Rating Tier, or live search. Click any bar in **Top 10 Countries** or **Top Genres** to cross-filter every visual on the page.
- **3 Analytical Views:**
  1. **Executive Overview:** 6 live KPI cards, auto-updating executive insight banner, Annual Additions stacked bar (`2021*` partial-year note), Catalog Format Donut, **interactive Global Content Production Choropleth Map** (with `Map | Bars` toggle and Top-5 market pills), and Top Genres.
  2. **Strategy & Trends:** Post-2018 Movie vs TV Share Shift line chart, Monthly Seasonality, Audience Rating Tiers, Catalog Freshness Lag, Movie Runtime Distribution, TV Season Longevity.
  3. **Catalog Explorer:** One-click Regional Spotlight (`Global`, `US`, `India`, `UK`, `Japan`, `South Korea`), Top 10 Directors, Release Era breakdown, sortable paginated table, and **click-to-open Title Detail Modal** (lazy-loads full cast, director, date added, and synopsis).
