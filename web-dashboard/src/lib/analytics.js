// Fast client-side aggregation helpers over all 8,807 Netflix titles
// Tuple schema from /data/netflix_data.json:
// [0:id, 1:type(0=Movie,1=TV), 2:title, 3:primaryDirector, 4:countryIdx[], 5:genreIdx[],
//  6:yearAdded, 7:monthAdded, 8:releaseYear, 9:lagYears, 10:ratingIdx, 11:ratingGroupIdx,
//  12:freshnessIdx, 13:durationMin, 14:durationSeasons, 15:isMultiCountry]

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const RUNTIME_ORDER = ['< 60 min', '60–89 min', '90–119 min', '120–149 min', '150+ min']
export const SEASON_ORDER = ['1 Season', '2 Seasons', '3 Seasons', '4–5 Seasons', '6+ Seasons']
export const ERA_ORDER = ['Pre-1990', '1990s', '2000s', '2010–2015', '2016–2018', '2019–2021']

export function getRuntimeBucket(m) {
  if (m == null) return null
  if (m < 60) return '< 60 min'
  if (m < 90) return '60–89 min'
  if (m < 120) return '90–119 min'
  if (m < 150) return '120–149 min'
  return '150+ min'
}

export function getSeasonBucket(s) {
  if (s == null) return null
  if (s === 1) return '1 Season'
  if (s === 2) return '2 Seasons'
  if (s === 3) return '3 Seasons'
  if (s <= 5) return '4–5 Seasons'
  return '6+ Seasons'
}

export function getEra(y) {
  if (y < 1990) return 'Pre-1990'
  if (y < 2000) return '1990s'
  if (y < 2010) return '2000s'
  if (y < 2016) return '2010–2015'
  if (y < 2019) return '2016–2018'
  return '2019–2021'
}

export function filterRows(data, filters) {
  const { type, yearMin, yearMax, countryIdx, genreIdx, ratingGroupIdx, search } = filters
  const q = search.trim().toLowerCase()
  return data.rows.filter((r) => {
    if (type !== 'all' && r[1] !== (type === 'Movie' ? 0 : 1)) return false
    if (yearMin !== null || yearMax !== null) {
      const ya = r[6]
      if (ya == null) return false
      if (yearMin !== null && ya < yearMin) return false
      if (yearMax !== null && ya > yearMax) return false
    }
    if (countryIdx !== -1 && !r[4].includes(countryIdx)) return false
    if (genreIdx !== -1 && !r[5].includes(genreIdx)) return false
    if (ratingGroupIdx !== -1 && r[11] !== ratingGroupIdx) return false
    if (q) {
      const titleHit = r[2].toLowerCase().includes(q)
      const dirHit = r[3] && r[3].toLowerCase().includes(q)
      if (!titleHit && !dirHit) return false
    }
    return true
  })
}

export function computeAnalytics(rows, data) {
  let movies = 0
  let tvShows = 0
  let runtimeSum = 0
  let runtimeCnt = 0
  let seasonSum = 0
  let seasonCnt = 0
  let oneSeasonCnt = 0
  let multiCountryCnt = 0
  let sameYearCnt = 0
  let lagValidCnt = 0
  let partial2021 = 0
  const countrySet = new Set()
  const genreSet = new Set()

  const yearMap = new Map()
  const monthArr = Array.from({ length: 12 }, (_, i) => ({ month: MONTHS[i], Movie: 0, TV: 0, Total: 0 }))
  const countryMap = new Map()
  const genreMap = new Map()
  const directorMap = new Map()
  const ratingGrpArr = data.ratingGroups.map((label) => ({ label, Movie: 0, TV: 0, Total: 0 }))
  const freshnessArr = data.freshnessBuckets.map((label) => ({ label, Movie: 0, TV: 0, Total: 0 }))
  const runtimeObj = Object.fromEntries(RUNTIME_ORDER.map((k) => [k, 0]))
  const seasonObj = Object.fromEntries(SEASON_ORDER.map((k) => [k, 0]))
  const eraObj = Object.fromEntries(ERA_ORDER.map((k) => [k, { era: k, Movie: 0, TV: 0, Total: 0 }]))

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]
    const isMovie = r[1] === 0
    if (isMovie) {
      movies++
      if (r[13] != null) {
        runtimeSum += r[13]
        runtimeCnt++
        runtimeObj[getRuntimeBucket(r[13])]++
      }
    } else {
      tvShows++
      if (r[14] != null) {
        seasonSum += r[14]
        seasonCnt++
        if (r[14] === 1) oneSeasonCnt++
        seasonObj[getSeasonBucket(r[14])]++
      }
    }

    if (r[15] === 1) multiCountryCnt++
    if (r[9] != null) {
      lagValidCnt++
      if (r[9] === 0) sameYearCnt++
    }
    if (r[6] === 2021) partial2021++

    // Yearly
    if (r[6] != null) {
      const y = r[6]
      let yRec = yearMap.get(y)
      if (!yRec) {
        yRec = { year: y, Movie: 0, TV: 0, Total: 0 }
        yearMap.set(y, yRec)
      }
      if (isMovie) yRec.Movie++
      else yRec.TV++
      yRec.Total++
    }

    // Monthly
    if (r[7] != null && r[7] >= 1 && r[7] <= 12) {
      const mRec = monthArr[r[7] - 1]
      if (isMovie) mRec.Movie++
      else mRec.TV++
      mRec.Total++
    }

    // Countries (normalized bridge credits)
    const cs = r[4]
    for (let j = 0; j < cs.length; j++) {
      const idx = cs[j]
      countrySet.add(idx)
      let cRec = countryMap.get(idx)
      if (!cRec) {
        cRec = { idx, name: data.countries[idx], Movie: 0, TV: 0, Total: 0 }
        countryMap.set(idx, cRec)
      }
      if (isMovie) cRec.Movie++
      else cRec.TV++
      cRec.Total++
    }

    // Genres (normalized bridge credits)
    const gs = r[5]
    for (let j = 0; j < gs.length; j++) {
      const idx = gs[j]
      genreSet.add(idx)
      let gRec = genreMap.get(idx)
      if (!gRec) {
        gRec = { idx, name: data.genres[idx], Movie: 0, TV: 0, Total: 0 }
        genreMap.set(idx, gRec)
      }
      if (isMovie) gRec.Movie++
      else gRec.TV++
      gRec.Total++
    }

    // Primary Director
    if (r[3]) {
      const d = r[3]
      let dRec = directorMap.get(d)
      if (!dRec) {
        dRec = { name: d, Movie: 0, TV: 0, Total: 0 }
        directorMap.set(d, dRec)
      }
      if (isMovie) dRec.Movie++
      else dRec.TV++
      dRec.Total++
    }

    // Rating Group
    const rg = ratingGrpArr[r[11]]
    if (rg) {
      if (isMovie) rg.Movie++
      else rg.TV++
      rg.Total++
    }

    // Freshness
    const fb = freshnessArr[r[12]]
    if (fb) {
      if (isMovie) fb.Movie++
      else fb.TV++
      fb.Total++
    }

    // Era
    const er = eraObj[getEra(r[8])]
    if (isMovie) er.Movie++
    else er.TV++
    er.Total++
  }

  const total = rows.length
  const yearly = Array.from(yearMap.values())
    .sort((a, b) => a.year - b.year)
    .map((y) => ({
      ...y,
      moviePct: y.Total ? Number(((y.Movie / y.Total) * 100).toFixed(1)) : 0,
      tvPct: y.Total ? Number(((y.TV / y.Total) * 100).toFixed(1)) : 0,
      label: y.year === 2021 ? '2021*' : String(y.year),
    }))

  const allCountries = Array.from(countryMap.values()).sort((a, b) => b.Total - a.Total)
  const topCountries = allCountries.slice(0, 10)
  const topGenres = Array.from(genreMap.values()).sort((a, b) => b.Total - a.Total).slice(0, 12)
  const topDirectors = Array.from(directorMap.values()).sort((a, b) => b.Total - a.Total).slice(0, 10)
  const runtimeDist = RUNTIME_ORDER.map((bucket) => ({ bucket, count: runtimeObj[bucket] }))
  const seasonDist = SEASON_ORDER.map((bucket) => ({ bucket, count: seasonObj[bucket] }))
  const freshnessClean = freshnessArr.filter((f) => !['Pre-Release / Date Quirk', 'Unknown'].includes(f.label))
  const eras = ERA_ORDER.map((k) => eraObj[k])

  let peakYear = null
  for (const y of yearly) {
    if (!peakYear || y.Total > peakYear.Total) peakYear = y
  }
  let peakMonth = null
  for (const m of monthArr) {
    if (!peakMonth || m.Total > peakMonth.Total) peakMonth = m
  }

  return {
    kpis: {
      total,
      movies,
      tvShows,
      moviePct: total ? (movies / total) * 100 : 0,
      tvPct: total ? (tvShows / total) * 100 : 0,
      countries: countrySet.size,
      genres: genreSet.size,
      avgRuntime: runtimeCnt ? runtimeSum / runtimeCnt : 0,
      avgSeasons: seasonCnt ? seasonSum / seasonCnt : 0,
      oneSeasonPct: seasonCnt ? (oneSeasonCnt / seasonCnt) * 100 : 0,
      oneSeasonCnt,
      multiCountryCnt,
      multiCountryPct: total ? (multiCountryCnt / total) * 100 : 0,
      sameYearCnt,
      sameYearPct: lagValidCnt ? (sameYearCnt / lagValidCnt) * 100 : 0,
      partial2021,
      peakYear,
      peakMonth,
    },
    yearly,
    monthly: monthArr,
    allCountries,
    topCountries,
    topGenres,
    topDirectors,
    ratingGroups: ratingGrpArr,
    runtimeDist,
    seasonDist,
    freshness: freshnessClean,
    eras,
    topCountry: topCountries[0] || null,
    topGenre: topGenres[0] || null,
  }
}
