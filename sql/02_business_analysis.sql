-- ============================================================================
-- Netflix Content Analysis | 02_business_analysis.sql
-- Dialect: MySQL 8.0+ (CTEs & Window Functions)
-- Author: Prathamesh Gite
-- ============================================================================

-- 1. Catalog Headline Split (Movies vs. TV Shows)
SELECT
    type,
    COUNT(*) AS title_count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS share_pct
FROM dim_titles
GROUP BY type
ORDER BY title_count DESC;

-- 2. Annual Additions, Mix Shift & YoY Growth (LAG window function)
WITH yearly AS (
    SELECT
        year_added,
        SUM(CASE WHEN type = 'Movie' THEN 1 ELSE 0 END) AS movies,
        SUM(CASE WHEN type = 'TV Show' THEN 1 ELSE 0 END) AS tv_shows,
        COUNT(*) AS total_titles,
        MAX(is_partial_year_2021) AS is_partial_year
    FROM dim_titles
    WHERE year_added IS NOT NULL
    GROUP BY year_added
)
SELECT
    year_added,
    movies,
    tv_shows,
    total_titles,
    ROUND(movies * 100.0 / total_titles, 2) AS movie_share_pct,
    ROUND(tv_shows * 100.0 / total_titles, 2) AS tv_share_pct,
    ROUND(
        (total_titles - LAG(total_titles) OVER (ORDER BY year_added)) * 100.0
        / NULLIF(LAG(total_titles) OVER (ORDER BY year_added), 0),
        2
    ) AS yoy_growth_pct,
    CASE WHEN is_partial_year = 1 THEN 'Partial Year (thru Sep 25)' ELSE 'Full Year' END AS period_note
FROM yearly
ORDER BY year_added;

-- 3. Top 15 Content-Producing Countries (Normalized Bridge Table)
SELECT
    b.country,
    SUM(CASE WHEN t.type = 'Movie' THEN 1 ELSE 0 END) AS movies,
    SUM(CASE WHEN t.type = 'TV Show' THEN 1 ELSE 0 END) AS tv_shows,
    COUNT(DISTINCT b.show_id) AS total_titles,
    ROUND(SUM(CASE WHEN t.type = 'TV Show' THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT b.show_id), 2) AS tv_share_pct
FROM bridge_title_country b
JOIN dim_titles t ON b.show_id = t.show_id
GROUP BY b.country
ORDER BY total_titles DESC
LIMIT 15;

-- 4. Top 15 Genres (Normalized Category Credits)
SELECT
    b.genre,
    SUM(CASE WHEN t.type = 'Movie' THEN 1 ELSE 0 END) AS movies,
    SUM(CASE WHEN t.type = 'TV Show' THEN 1 ELSE 0 END) AS tv_shows,
    COUNT(DISTINCT b.show_id) AS total_credits
FROM bridge_title_genre b
JOIN dim_titles t ON b.show_id = t.show_id
GROUP BY b.genre
ORDER BY total_credits DESC
LIMIT 15;

-- 5. Audience Rating Tier Distribution
SELECT
    rating_group,
    SUM(CASE WHEN type = 'Movie' THEN 1 ELSE 0 END) AS movies,
    SUM(CASE WHEN type = 'TV Show' THEN 1 ELSE 0 END) AS tv_shows,
    COUNT(*) AS total_titles,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS share_pct
FROM dim_titles
GROUP BY rating_group
ORDER BY total_titles DESC;

-- 6. Movie Runtime Distribution & Average Length
SELECT
    runtime_bucket,
    COUNT(*) AS movie_count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS share_pct,
    ROUND(AVG(duration_minutes), 1) AS avg_minutes
FROM dim_titles
WHERE type = 'Movie' AND runtime_bucket IS NOT NULL
GROUP BY runtime_bucket
ORDER BY MIN(duration_minutes);

-- 7. TV Show Season Longevity Breakdown
SELECT
    season_bucket,
    COUNT(*) AS show_count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS share_pct
FROM dim_titles
WHERE type = 'TV Show' AND season_bucket IS NOT NULL
GROUP BY season_bucket
ORDER BY MIN(duration_seasons);

-- 8. Catalog Freshness (Release Year -> Date Added Lag)
SELECT
    freshness_bucket,
    SUM(CASE WHEN type = 'Movie' THEN 1 ELSE 0 END) AS movies,
    SUM(CASE WHEN type = 'TV Show' THEN 1 ELSE 0 END) AS tv_shows,
    COUNT(*) AS total_titles,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS share_pct
FROM dim_titles
GROUP BY freshness_bucket
ORDER BY total_titles DESC;

-- 9. Monthly Release Seasonality
SELECT
    month_added,
    month_name,
    SUM(CASE WHEN type = 'Movie' THEN 1 ELSE 0 END) AS movies,
    SUM(CASE WHEN type = 'TV Show' THEN 1 ELSE 0 END) AS tv_shows,
    COUNT(*) AS total_titles
FROM dim_titles
WHERE month_added IS NOT NULL
GROUP BY month_added, month_name
ORDER BY month_added;

-- 10. Top 10 Most Prolific Directors
SELECT
    b.director,
    SUM(CASE WHEN t.type = 'Movie' THEN 1 ELSE 0 END) AS movies,
    SUM(CASE WHEN t.type = 'TV Show' THEN 1 ELSE 0 END) AS tv_shows,
    COUNT(DISTINCT b.show_id) AS total_titles
FROM bridge_title_director b
JOIN dim_titles t ON b.show_id = t.show_id
GROUP BY b.director
ORDER BY total_titles DESC
LIMIT 10;

-- 11. India Content Deep Dive — Top Genres
SELECT
    g.genre,
    COUNT(DISTINCT g.show_id) AS india_titles,
    SUM(CASE WHEN t.type = 'Movie' THEN 1 ELSE 0 END) AS movies,
    SUM(CASE WHEN t.type = 'TV Show' THEN 1 ELSE 0 END) AS tv_shows
FROM bridge_title_country c
JOIN bridge_title_genre g ON c.show_id = g.show_id
JOIN dim_titles t ON c.show_id = t.show_id
WHERE c.country = 'India'
GROUP BY g.genre
ORDER BY india_titles DESC
LIMIT 10;

-- 12. Co-Production (Multi-Country) Share by Type
SELECT
    type,
    COUNT(*) AS total_titles,
    SUM(is_multi_country) AS multi_country_titles,
    ROUND(SUM(is_multi_country) * 100.0 / COUNT(*), 2) AS multi_country_pct
FROM dim_titles
GROUP BY type;
