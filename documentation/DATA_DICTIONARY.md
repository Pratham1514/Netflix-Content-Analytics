# Data Dictionary — Netflix Content Analysis

## Raw Dataset (`data/raw/netflix_titles.csv`)
Public Kaggle **Netflix Movies and TV Shows** catalog (`8,807` rows × `12` columns; `date_added` cutoff: `2021-09-25`).

## Cleaned & Normalized Star Schema (`data/cleaned/`)

### 1. `dim_titles.csv` (`8,807` rows — grain: 1 row per `show_id`)
| Column | Type | Description |
|---|---|---|
| `show_id` | VARCHAR(16) PK | Unique catalog identifier (`s1`–`s8807`) |
| `type` | VARCHAR(20) | `Movie` or `TV Show` |
| `title` | VARCHAR(300) | Official title name |
| `date_added` | DATE (nullable) | Date added to Netflix (`YYYY-MM-DD`; 10 TV shows null) |
| `year_added`, `month_added`, `quarter_added` | INT | Extracted calendar attributes from `date_added` |
| `month_name`, `day_of_week_added` | VARCHAR | Month and weekday names |
| `is_partial_year_2021` | TINYINT(1) | `1` when `year_added = 2021` (Jan 1 – Sep 25 partial year) |
| `release_year` | INT | Original theatrical / broadcast release year (`1925`–`2021`) |
| `release_era` | VARCHAR(20) | Era bucket (`Pre-1990` through `2019–2021`) |
| `lag_years` | INT (nullable) | `year_added - release_year` (`14` rows negative due to source date quirks) |
| `freshness_bucket` | VARCHAR(30) | Grouped lag (`Same Year (0 yrs)`, `Recent (1–2 yrs)`, `Catalog (3–5 yrs)`, `Back Catalog (6–10 yrs)`, `Classic (10+ yrs)`) |
| `rating` | VARCHAR(20) | Original MPAA / TV rating (`Unknown` for 7 missing/fixed rows) |
| `rating_group` | VARCHAR(30) | Consolidated tier: `Adults (18+)`, `Teens (13–17)`, `Older Kids (7–12)`, `Little Kids (All Ages)`, `Unrated / Unknown` |
| `duration` | VARCHAR(30) | Cleaned duration string (e.g., `90 min`, `2 Seasons`) |
| `duration_minutes` | INT (nullable) | Parsed runtime for Movies only |
| `duration_seasons` | INT (nullable) | Parsed season count for TV Shows only |
| `runtime_bucket` / `season_bucket` | VARCHAR(20) | Analytical histogram buckets |
| `primary_country` / `primary_genre` / `primary_director` | VARCHAR | First credited value after trimming empty tokens |
| `country_count` / `genre_count` | INT | Number of credited countries / genres |
| `is_multi_country` | TINYINT(1) | `1` when `country_count > 1` (co-production flag) |

### 2. Normalized Bridge Tables
- `bridge_title_country.csv`: `show_id, country, is_primary_country` (`122` distinct countries; eliminates comma-string double counting and empty tokens).
- `bridge_title_genre.csv`: `show_id, genre, is_primary_genre` (`42` distinct genres).
- `bridge_title_director.csv`: `show_id, director, is_primary_director` (`4,993` distinct directors; `Unknown` excluded).
- `bridge_title_cast.csv`: `show_id, actor` (exploded cast credits).
- `dim_date.csv`: Continuous daily calendar (`2008-01-01` to `2021-09-30`).
