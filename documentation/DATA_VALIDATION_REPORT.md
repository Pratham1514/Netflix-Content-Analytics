# Data Validation & Reconciliation Report

## 1. Raw Data Quality Issues Found & Remediated

| Issue | Count | Action Taken |
|---|---|---|
| Duration shifted into `rating` column (`s5542`, `s5795`, `s5814` — Louis C.K. specials: `74 min`, `84 min`, `66 min`) | `3` rows | Moved runtime back to `duration`; set `rating = 'Unknown'` |
| Leading / trailing / empty comma tokens in `country` | `7` rows | Stripped blank tokens before exploding `bridge_title_country.csv` |
| Missing `date_added` (older TV series such as *Friends*, *Frasier*) | `10` rows | Retained as `NULL` (excluded from time-series trends only; preserved in catalog totals) |
| Missing `rating` (`4` null + `3` shifted specials) | `7` rows | Standardized as `Unknown` (`Unrated / Unknown` tier) |
| Missing `director` / `cast` / `country` | `2,634` / `825` / `831` | Standardized as `Unknown` in `dim_titles`; excluded from director/country bridge ranking |
| Negative `lag_years` (`date_added` year earlier than `release_year`) | `14` rows | Preserved verbatim and flagged as `Pre-Release / Date Quirk` |
| Duplicate `show_id` or duplicate `(type, title, release_year)` | `0` | Primary key integrity verified |

## 2. Dataset Limitations
- **Partial Year 2021:** `date_added` stops at **`2021-09-25`**. Lower 2021 totals (`1,498` vs `1,879` in 2020) reflect 9 months of data, not a confirmed annual decline.
- **No Viewership / Revenue Data:** This catalog dataset measures **supply volume and metadata**, not subscriber engagement, watch hours, or revenue.

## 3. SQL vs. Python KPI Reconciliation (`18 / 18` PASS — `0.0000` Difference)

| KPI | Python | SQL (SQLite-verified MySQL 8.0) | Diff | Status |
|---|---|---|---|---|
| `total_titles` | `8,807` | `8,807` | `0.0000` | PASS |
| `total_movies` | `6,131` | `6,131` | `0.0000` | PASS |
| `total_tv_shows` | `2,676` | `2,676` | `0.0000` | PASS |
| `distinct_countries` | `122` | `122` | `0.0000` | PASS |
| `distinct_genres` | `42` | `42` | `0.0000` | PASS |
| `avg_movie_minutes` | `99.57` | `99.57` | `0.0000` | PASS |
| `avg_tv_seasons` | `1.76` | `1.76` | `0.0000` | PASS |
| `single_season_tv_shows` | `1,793` | `1,793` | `0.0000` | PASS |
| `missing_date_added` | `10` | `10` | `0.0000` | PASS |
| `missing_duration` | `0` | `0` | `0.0000` | PASS |
| `titles_added_2019` | `2,016` | `2,016` | `0.0000` | PASS |
| `titles_added_2020` | `1,879` | `1,879` | `0.0000` | PASS |
| `titles_added_2021_partial` | `1,498` | `1,498` | `0.0000` | PASS |
| `india_total_titles` | `1,046` | `1,046` | `0.0000` | PASS |
| `us_total_titles` | `3,690` | `3,690` | `0.0000` | PASS |
| `multi_country_titles` | `1,315` | `1,315` | `0.0000` | PASS |
| `adults_18_plus_titles` | `4,009` | `4,009` | `0.0000` | PASS |
| `same_year_additions` | `3,241` | `3,241` | `0.0000` | PASS |
