-- ============================================================================
-- Netflix Content Analysis | 01_schema_and_validation.sql
-- Dialect: MySQL 8.0+ (schema & queries reconciled against Python/SQLite)
-- Author: Prathamesh Gite
-- ============================================================================

CREATE DATABASE IF NOT EXISTS netflix_analytics;
USE netflix_analytics;

-- Core Title Dimension (1 row per unique show_id = 8,807 rows)
CREATE TABLE IF NOT EXISTS dim_titles (
    show_id               VARCHAR(16)  PRIMARY KEY,
    type                  VARCHAR(20)  NOT NULL,
    title                 VARCHAR(300) NOT NULL,
    date_added            DATE         NULL,
    year_added            INT          NULL,
    month_added           INT          NULL,
    month_name            VARCHAR(15)  NULL,
    quarter_added         INT          NULL,
    day_of_week_added     VARCHAR(15)  NULL,
    is_partial_year_2021  TINYINT(1)   NOT NULL DEFAULT 0,
    release_year          INT          NOT NULL,
    release_era           VARCHAR(20)  NOT NULL,
    lag_years             INT          NULL,
    freshness_bucket      VARCHAR(30)  NOT NULL,
    rating                VARCHAR(20)  NOT NULL,
    rating_group          VARCHAR(30)  NOT NULL,
    duration              VARCHAR(30)  NOT NULL,
    duration_minutes      INT          NULL,
    duration_seasons      INT          NULL,
    runtime_bucket        VARCHAR(20)  NULL,
    season_bucket         VARCHAR(20)  NULL,
    primary_country       VARCHAR(100) NOT NULL,
    country_count         INT          NOT NULL,
    is_multi_country      TINYINT(1)   NOT NULL DEFAULT 0,
    primary_genre         VARCHAR(100) NOT NULL,
    genre_count           INT          NOT NULL,
    primary_director      VARCHAR(150) NOT NULL,
    description           TEXT         NULL
);

-- Calendar Dimension (2008-01-01 to 2021-09-30)
CREATE TABLE IF NOT EXISTS dim_date (
    date_key         DATE         PRIMARY KEY,
    year             INT          NOT NULL,
    quarter          INT          NOT NULL,
    month            INT          NOT NULL,
    month_name       VARCHAR(15)  NOT NULL,
    month_short      VARCHAR(5)   NOT NULL,
    year_month       CHAR(7)      NOT NULL,
    day_of_week      VARCHAR(15)  NOT NULL,
    is_weekend       TINYINT(1)   NOT NULL,
    is_partial_year  TINYINT(1)   NOT NULL
);

-- Bridge Tables (eliminate multi-value string distortion & double counting)
CREATE TABLE IF NOT EXISTS bridge_title_country (
    show_id            VARCHAR(16)  NOT NULL,
    country            VARCHAR(100) NOT NULL,
    is_primary_country TINYINT(1)   NOT NULL,
    PRIMARY KEY (show_id, country),
    FOREIGN KEY (show_id) REFERENCES dim_titles(show_id)
);

CREATE TABLE IF NOT EXISTS bridge_title_genre (
    show_id          VARCHAR(16)  NOT NULL,
    genre            VARCHAR(100) NOT NULL,
    is_primary_genre TINYINT(1)   NOT NULL,
    PRIMARY KEY (show_id, genre),
    FOREIGN KEY (show_id) REFERENCES dim_titles(show_id)
);

CREATE TABLE IF NOT EXISTS bridge_title_director (
    show_id             VARCHAR(16)  NOT NULL,
    director            VARCHAR(150) NOT NULL,
    is_primary_director TINYINT(1)   NOT NULL,
    PRIMARY KEY (show_id, director),
    FOREIGN KEY (show_id) REFERENCES dim_titles(show_id)
);

-- ============================================================================
-- Data Quality & Integrity Validation Checks
-- ============================================================================

-- 1. Row count & primary key uniqueness
SELECT
    COUNT(*) AS total_rows,
    COUNT(DISTINCT show_id) AS distinct_show_ids,
    COUNT(*) - COUNT(DISTINCT show_id) AS duplicate_ids
FROM dim_titles;

-- 2. Null / completeness audit
SELECT
    SUM(CASE WHEN date_added IS NULL THEN 1 ELSE 0 END) AS null_date_added,
    SUM(CASE WHEN duration IS NULL THEN 1 ELSE 0 END) AS null_duration,
    SUM(CASE WHEN rating = 'Unknown' THEN 1 ELSE 0 END) AS unknown_rating,
    SUM(CASE WHEN primary_country = 'Unknown' THEN 1 ELSE 0 END) AS unknown_country,
    SUM(CASE WHEN primary_director = 'Unknown' THEN 1 ELSE 0 END) AS unknown_director
FROM dim_titles;

-- 3. Confirm shifted Louis C.K. duration rows (s5542, s5795, s5814) are fixed
SELECT show_id, title, rating, duration, duration_minutes
FROM dim_titles
WHERE show_id IN ('s5542', 's5795', 's5814');

-- 4. Referential integrity across bridge tables (expected: 0 orphans)
SELECT 'orphan_country' AS check_name, COUNT(*) AS orphan_count
FROM bridge_title_country b
LEFT JOIN dim_titles t ON b.show_id = t.show_id
WHERE t.show_id IS NULL
UNION ALL
SELECT 'orphan_genre', COUNT(*)
FROM bridge_title_genre b
LEFT JOIN dim_titles t ON b.show_id = t.show_id
WHERE t.show_id IS NULL;

-- 5. Negative lag audit (titles added before recorded release_year)
SELECT show_id, type, title, release_year, date_added, lag_years
FROM dim_titles
WHERE lag_years < 0
ORDER BY lag_years ASC;
