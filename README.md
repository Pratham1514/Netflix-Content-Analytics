# Netflix Content Strategy & Analytics Dashboard

![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)
![SQL](https://img.shields.io/badge/SQL-MySQL%208.0-4479A1?logo=mysql&logoColor=white)
![Power BI](https://img.shields.io/badge/Power%20BI-DAX%20%26%20Theme-F2C811?logo=powerbi&logoColor=black)
![Excel](https://img.shields.io/badge/Excel-Formulas%20%26%20Charts-217346?logo=microsoftexcel&logoColor=white)
![React](https://img.shields.io/badge/Web%20Dashboard-React%20%2B%20Vite%20%2B%20Recharts-E50914?logo=react&logoColor=white)

An end-to-end **Data Analytics & Interactive Web Dashboard** project analyzing **8,807 Netflix Movies and TV Shows** (`2008–2021`). Upgraded from an initial exploratory notebook into a production-structured analytics repository featuring a **normalized star schema**, **18/18 SQL-vs-Python reconciliation checks (`0.0000` diff)**, a **formula-driven Excel workbook**, **Power BI dark cinematic theme & DAX guide**, **6 publication-grade EDA charts**, and a **custom React + Recharts interactive web dashboard** deployable free on Vercel.

> **Dataset Disclosure:** Uses the public Kaggle **Netflix Movies and TV Shows** dataset (`8,807` titles). `date_added` runs from **January 1, 2008 to September 25, 2021** — therefore **`2021*` is a partial year (9 months)**. This dataset reflects catalog supply metadata, not viewership or revenue.

---

## Live Interactive Web Dashboard Previews

> Deploy `web-dashboard/` on Vercel (2 min setup in [`documentation/DASHBOARD_USER_GUIDE.md`](documentation/DASHBOARD_USER_GUIDE.md)) to add your live URL badge here.

| Executive Overview (Global Map) | Strategy & Trends | Catalog Explorer |
|---|---|---|
| ![Executive Overview](screenshots/web_01_executive_overview.png) | ![Strategy & Trends](screenshots/web_02_strategy_trends.png) | ![Catalog Explorer](screenshots/web_03_catalog_explorer.png) |

**Interactive Geographic Map:** Explore normalized production volume across **122 countries** using a log-scaled choropleth map (built with `d3-geo` + `world-atlas` TopoJSON, zero external CDN dependencies) featuring click-to-cross-filter, hover tooltips, Top-5 quick market pills, and a `Map | Bars` toggle.

![Global Production Map](screenshots/web_04_global_map.png)

---

## Headline KPIs (Reconciled Python = SQL, `0.0000` Diff)

| KPI | Value | Analytical Context |
|---|---|---|
| **Total Titles** | **8,807** | Unique `show_id`, 0 duplicates |
| **Movies** | **6,131 (69.6%)** | Avg runtime: **99.6 min** (median **98.0 min**) |
| **TV Shows** | **2,676 (30.4%)** | Avg **1.76 seasons** · **67.0%** are 1-season runs |
| **Countries Covered** | **122** | Normalized via bridge table (no blank tokens) |
| **Unique Genres** | **42** | Normalized category credits |
| **Peak Addition Year** | **2019 (2,016)** | Post-2018 TV share rose **25.0% → 33.7%*** |
| **Top Markets** | **US (3,690) · India (1,046)** | India is **92.0% Movies** (`962` M / `84` TV) |
| **Same-Year Freshness** | **3,241 (36.8%)** | **51.5%** of TV Shows vs. **30.4%** of Movies |
| **Adults (18+) Share** | **4,009 (45.5%)** | `TV-MA`, `R`, and `NC-17` combined |

---

## Data Quality Fixes Performed
- **Shifted duration-in-rating anomaly (`3` rows):** Fixed `s5542`, `s5795`, and `s5814` (Louis C.K. specials where `74 min`, `84 min`, `66 min` appeared inside `rating`).
- **Dirty comma strings (`7` rows):** Cleaned leading/trailing/empty comma tokens in `country` before exploding `bridge_title_country.csv`.
- **Negative release-to-add lag (`14` rows):** Flagged explicitly as `Pre-Release / Date Quirk` instead of silently distorting freshness averages.
- **Star-schema normalization:** Separated `country`, `listed_in`, `director`, and `cast` into bridge tables to prevent double-counting and multi-value distortion.

---

## EDA Highlights (`screenshots/eda/`)

| Annual Content Growth | Post-2018 Mix Shift |
|---|---|
| ![Growth](screenshots/eda/01_content_growth_by_year.png) | ![Share Shift](screenshots/eda/02_movies_vs_tv_share_shift.png) |

| Top 10 Countries | Top 12 Genres |
|---|---|
| ![Countries](screenshots/eda/03_top_10_countries.png) | ![Genres](screenshots/eda/04_top_12_genres.png) |

| Ratings & TV Seasons | Movie Runtime & Freshness |
|---|---|
| ![Ratings](screenshots/eda/05_ratings_and_seasons.png) | ![Freshness](screenshots/eda/06_runtime_and_freshness.png) |

---

## Repository Structure

```text
Netflix-Content-Analytics/
├── data/
│   ├── raw/                  # Untouched Kaggle netflix_titles.csv
│   └── cleaned/              # Star-schema CSVs (dim_titles, dim_date, bridge_* tables)
├── python/                   # Data cleaning & EDA notebooks
├── sql/                      # MySQL 8.0 DDL, 12 business queries, 18-KPI reconciliation
├── excel/                    # Formula-driven 7-sheet workbook + 4 native charts (.xlsx)
├── powerbi/                  # Dark cinematic theme JSON + 3-page DAX build guide
├── web-dashboard/            # React + Vite + Tailwind + Recharts live interactive app
├── screenshots/              # Web dashboard + 6 dark-themed EDA PNG exports
├── documentation/            # Data dictionary, validation report, insights & deploy guide
└── notebooks/                # Original starter notebook (preserved for history)
```

---

## Quick Start

### 1. Run the Interactive Web Dashboard
```bash
cd web-dashboard
npm install
npm run dev
```

### 2. Explore Excel, SQL, Python & Power BI
- Open `excel/Netflix_Content_Analysis.xlsx` for live `COUNTIFS` / `SUM` / `AVERAGE` formulas and charts.
- Load `data/cleaned/*.csv` into MySQL 8.0 and run `sql/01_schema_and_validation.sql` → `02_business_analysis.sql` → `03_kpi_reconciliation.sql`.
- Import `powerbi/netflix_theme.json` and follow `powerbi/POWERBI_BUILD_GUIDE.md` to build the matching `.pbix`.

---

## Author
**Prathamesh Gite** — Data Analyst | Software Engineer @ Lionbridge Technologies  
Portfolio: [prathameshgite-da.vercel.app](https://prathameshgite-da.vercel.app) · GitHub: [@Pratham1514](https://github.com/Pratham1514) · LinkedIn: [Prathamesh Gite](https://www.linkedin.com/in/prathamesh-gite-927949383/)
