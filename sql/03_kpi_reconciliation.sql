-- ============================================================================
-- Netflix Content Analysis | 03_kpi_reconciliation.sql
-- Purpose: 18-KPI audit reconciling SQL output vs Python pipeline (0.0000 diff)
-- ============================================================================

SELECT 'total_titles' AS kpi_name, COUNT(*) AS sql_value FROM dim_titles
UNION ALL SELECT 'total_movies', COUNT(*) FROM dim_titles WHERE type = 'Movie'
UNION ALL SELECT 'total_tv_shows', COUNT(*) FROM dim_titles WHERE type = 'TV Show'
UNION ALL SELECT 'distinct_countries', COUNT(DISTINCT country) FROM bridge_title_country
UNION ALL SELECT 'distinct_genres', COUNT(DISTINCT genre) FROM bridge_title_genre
UNION ALL SELECT 'avg_movie_minutes', ROUND(AVG(duration_minutes), 2) FROM dim_titles WHERE type = 'Movie'
UNION ALL SELECT 'avg_tv_seasons', ROUND(AVG(duration_seasons), 2) FROM dim_titles WHERE type = 'TV Show'
UNION ALL SELECT 'single_season_tv_shows', COUNT(*) FROM dim_titles WHERE type = 'TV Show' AND duration_seasons = 1
UNION ALL SELECT 'missing_date_added', COUNT(*) FROM dim_titles WHERE date_added IS NULL
UNION ALL SELECT 'missing_duration', COUNT(*) FROM dim_titles WHERE duration IS NULL
UNION ALL SELECT 'titles_added_2019', COUNT(*) FROM dim_titles WHERE year_added = 2019
UNION ALL SELECT 'titles_added_2020', COUNT(*) FROM dim_titles WHERE year_added = 2020
UNION ALL SELECT 'titles_added_2021_partial', COUNT(*) FROM dim_titles WHERE year_added = 2021
UNION ALL SELECT 'india_total_titles', COUNT(DISTINCT show_id) FROM bridge_title_country WHERE country = 'India'
UNION ALL SELECT 'us_total_titles', COUNT(DISTINCT show_id) FROM bridge_title_country WHERE country = 'United States'
UNION ALL SELECT 'multi_country_titles', COUNT(*) FROM dim_titles WHERE is_multi_country = 1
UNION ALL SELECT 'adults_18_plus_titles', COUNT(*) FROM dim_titles WHERE rating_group = 'Adults (18+)'
UNION ALL SELECT 'same_year_additions', COUNT(*) FROM dim_titles WHERE lag_years = 0;
