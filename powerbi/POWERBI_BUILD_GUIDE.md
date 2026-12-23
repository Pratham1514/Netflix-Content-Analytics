# Power BI Build Guide — Netflix Content Analysis Dashboard

This guide lets you assemble the matching **3-page dark cinematic `.pbix`** report in Power BI Desktop (~15 minutes) using the cleaned star-schema CSVs and the pre-built theme JSON.

---

## 1. Import Data (Get Data → Text/CSV)

Load these 6 tables from `data/cleaned/`:
- `dim_titles.csv` *(core table — 8,807 rows)*
- `dim_date.csv` *(calendar — 2008-01-01 to 2021-09-30)*
- `bridge_title_country.csv` *(many-to-one with `dim_titles`)*
- `bridge_title_genre.csv` *(many-to-one with `dim_titles`)*
- `bridge_title_director.csv` *(many-to-one with `dim_titles`)*

In **Power Query**:
- Verify `date_added` and `date_key` are typed as `Date`.
- Verify `duration_minutes`, `duration_seasons`, `year_added`, `release_year`, `lag_years` are typed as `Whole Number`.
- Mark `dim_date` as the **Date Table** (`dim_date[date_key]`).

## 2. Star-Schema Model Relationships

| From | To | Cardinality | Cross-filter Direction |
|---|---|---|---|
| `dim_titles[date_added]` | `dim_date[date_key]` | Many (`*`) → One (`1`) | Single |
| `bridge_title_country[show_id]` | `dim_titles[show_id]` | Many (`*`) → One (`1`) | **Both** *(or use `CROSSFILTER` inside DAX measures)* |
| `bridge_title_genre[show_id]` | `dim_titles[show_id]` | Many (`*`) → One (`1`) | **Both** *(or `CROSSFILTER` in DAX)* |
| `bridge_title_director[show_id]` | `dim_titles[show_id]` | Many (`*`) → One (`1`) | **Both** *(or `CROSSFILTER` in DAX)* |

> Best practice: keep bridge relationships **Single** if you prefer strict modeling hygiene, and apply `TREATAS`/`CROSSFILTER` inside your DAX measures (shown below).

## 3. Apply Theme

**View → Themes → Browse for themes →** select `powerbi/netflix_theme.json`.

## 4. Core DAX Measures (`_Measures` Table)

```dax
Total Titles = DISTINCTCOUNT(dim_titles[show_id])

Total Movies =
CALCULATE([Total Titles], dim_titles[type] = "Movie")

Total TV Shows =
CALCULATE([Total Titles], dim_titles[type] = "TV Show")

Movie Share % = DIVIDE([Total Movies], [Total Titles], 0)
TV Show Share % = DIVIDE([Total TV Shows], [Total Titles], 0)

Avg Movie Runtime (min) =
CALCULATE(AVERAGE(dim_titles[duration_minutes]), dim_titles[type] = "Movie")

Median Movie Runtime (min) =
CALCULATE(MEDIAN(dim_titles[duration_minutes]), dim_titles[type] = "Movie")

Avg TV Seasons =
CALCULATE(AVERAGE(dim_titles[duration_seasons]), dim_titles[type] = "TV Show")

Single Season TV Shows =
CALCULATE([Total TV Shows], dim_titles[duration_seasons] = 1)

Single Season TV % =
DIVIDE([Single Season TV Shows], [Total TV Shows], 0)

Distinct Countries = DISTINCTCOUNT(bridge_title_country[country])
Distinct Genres = DISTINCTCOUNT(bridge_title_genre[genre])

Multi-Country Titles =
CALCULATE([Total Titles], dim_titles[is_multi_country] = 1)

Multi-Country % = DIVIDE([Multi-Country Titles], [Total Titles], 0)

Same-Year Additions =
CALCULATE([Total Titles], dim_titles[lag_years] = 0)

Same-Year Freshness % = DIVIDE([Same-Year Additions], [Total Titles], 0)

Titles Added PY =
CALCULATE([Total Titles], SAMEPERIODLASTYEAR(dim_date[date_key]))

YoY Growth % =
DIVIDE([Total Titles] - [Titles Added PY], [Titles Added PY])

Country Credits =
CALCULATE(
    DISTINCTCOUNT(bridge_title_country[show_id]),
    CROSSFILTER(bridge_title_country[show_id], dim_titles[show_id], Both)
)

Genre Credits =
CALCULATE(
    DISTINCTCOUNT(bridge_title_genre[show_id]),
    CROSSFILTER(bridge_title_genre[show_id], dim_titles[show_id], Both)
)

Director Titles =
CALCULATE(
    DISTINCTCOUNT(bridge_title_director[show_id]),
    CROSSFILTER(bridge_title_director[show_id], dim_titles[show_id], Both)
)
```

## 5. Recommended 3-Page Layout (`1280 × 720` / `16:9`)

1. **Page 1 — Executive Overview**
   - Top bar: Slicers (`type`, `year_added` range, `rating_group`, `country`).
   - Row 1 (KPI Cards): `Total Titles (8,807)`, `Movies (6,131 · 69.6%)`, `TV Shows (2,676 · 30.4%)`, `Countries (122)`, `Avg Runtime (99.6 min)`, `1-Season TV % (67.0%)`.
   - Row 2: Stacked Column (`dim_date[year]` × `Total Movies`/`Total TV Shows`) + Donut (`type`).
   - Row 3: Horizontal Stacked Bar (`Top 10 Countries` via `Country Credits`) + Horizontal Bar (`Top 10 Genres` via `Genre Credits`).
2. **Page 2 — Content Strategy & Freshness**
   - Dual-Line chart (`Movie Share %` vs `TV Show Share %`, 2015–2021, callout at 2018).
   - Monthly Seasonality column chart (`dim_date[month_short]`, sorted by `month`).
   - Audience Rating Tiers stacked horizontal bar.
   - Movie Runtime Bucket column chart + TV Season Bucket column chart.
   - Freshness Lag horizontal bar (`freshness_bucket`).
3. **Page 3 — Regional Deep Dive & Catalog Explorer**
   - Spotlight slicer defaulted to `India` (`1,046` titles, `92%` Movies) vs global toggle.
   - Top 10 Directors horizontal bar.
   - Multi-country co-production KPI card (`1,315` · `14.9%`).
   - Searchable Matrix/Table: `title`, `type`, `primary_country`, `primary_genre`, `year_added`, `release_year`, `rating`, `duration`.
