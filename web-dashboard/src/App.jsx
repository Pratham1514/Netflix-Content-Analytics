import { useEffect, useMemo, useState } from 'react'
import { BarChart3, Compass, Database, RotateCcw, Search, TrendingUp, Github, ExternalLink } from 'lucide-react'
import { computeAnalytics, filterRows } from './lib/analytics'
import OverviewTab from './components/OverviewTab'
import StrategyTab from './components/StrategyTab'
import ExplorerTab from './components/ExplorerTab'
import TitleModal from './components/TitleModal'

const DEFAULT_FILTERS = {
  type: 'all',
  yearMin: null,
  yearMax: null,
  countryIdx: -1,
  genreIdx: -1,
  ratingGroupIdx: -1,
  search: '',
}

const TABS = [
  { id: 'overview', label: 'Executive Overview', icon: BarChart3 },
  { id: 'strategy', label: 'Strategy & Trends', icon: TrendingUp },
  { id: 'explorer', label: 'Catalog Explorer', icon: Compass },
]

export default function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [tab, setTab] = useState('overview')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [selectedRow, setSelectedRow] = useState(null)

  useEffect(() => {
    fetch('/data/netflix_data.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then(setData)
      .catch((e) => setError(e.message))
  }, [])

  const years = useMemo(() => {
    if (!data) return []
    const s = new Set()
    data.rows.forEach((r) => { if (r[6] != null) s.add(r[6]) })
    return Array.from(s).sort((a, b) => a - b)
  }, [data])

  const filtered = useMemo(() => (data ? filterRows(data, filters) : []), [data, filters])
  const stats = useMemo(() => (data ? computeAnalytics(filtered, data) : null), [filtered, data])

  const activeFilterCount = useMemo(() => {
    let n = 0
    if (filters.type !== 'all') n++
    if (filters.yearMin !== null || filters.yearMax !== null) n++
    if (filters.countryIdx !== -1) n++
    if (filters.genreIdx !== -1) n++
    if (filters.ratingGroupIdx !== -1) n++
    if (filters.search.trim()) n++
    return n
  }, [filters])

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <div className="glass-card rounded-2xl p-8 max-w-md">
          <div className="text-lg font-bold text-[#E50914]">Failed to load dashboard data</div>
          <p className="mt-2 text-sm text-zinc-400">{error}</p>
        </div>
      </div>
    )
  }

  if (!data || !stats) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#09090D]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#E50914]" />
        <p className="text-xs uppercase tracking-widest text-zinc-400">Loading 8,807 Netflix titles…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#09090D] relative overflow-x-clip">
      {/* Subtle Ambient Red Glow */}
      <div className="ambient-glow pointer-events-none absolute inset-x-0 top-0 h-[420px]" />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-12">
        {/* Top Header */}
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pt-6 pb-5 border-b border-white/[0.07]">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E50914] to-[#99060E] shadow-lg shadow-[#E50914]/30">
              <svg viewBox="0 0 24 24" className="h-6 w-6 text-white fill-current" aria-hidden="true">
                <path d="M5 3h3.5l5 12.2V3H17v18h-3.4l-5.1-12.5V21H5V3z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-white">
                Netflix Content Strategy <span className="text-[#E50914]">Analytics</span>
              </h1>
              <p className="text-xs text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="inline-flex items-center gap-1"><Database className="h-3 w-3 text-[#38BDF8]" /> {data.meta.total.toLocaleString()} Titles</span>
                <span>•</span>
                <span>Jan 2008 – Sep 25, 2021</span>
                <span>•</span>
                <span>By Prathamesh Gite</span>
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#121218]/90 p-1">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#E50914] text-white shadow-md shadow-[#E50914]/30'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              )
            })}
          </nav>
        </header>

        {/* Global Cross-Filter Control Bar */}
        <section className="sticky top-0 z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-[#09090D]/88 backdrop-blur-xl border-b border-white/[0.06] mb-5">
          <div className="mx-auto max-w-[1440px] flex flex-wrap items-center gap-2.5">
            {/* Format Toggle */}
            <div className="inline-flex rounded-xl border border-white/10 bg-[#14141C] p-0.5 text-xs">
              {['all', 'Movie', 'TV Show'].map((val) => (
                <button
                  key={val}
                  onClick={() => setFilters((f) => ({ ...f, type: val }))}
                  className={`rounded-[9px] px-3 py-1.5 font-medium transition-all cursor-pointer ${
                    filters.type === val ? 'bg-white text-[#09090D] font-semibold' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {val === 'all' ? 'All' : val === 'Movie' ? 'Movies' : 'TV Shows'}
                </button>
              ))}
            </div>

            {/* Year Range */}
            <select
              value={filters.yearMin ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, yearMin: e.target.value ? Number(e.target.value) : null }))}
              className="rounded-xl border border-white/10 bg-[#14141C] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-[#E50914] focus:outline-none"
            >
              <option value="">From Year (All)</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>

            <select
              value={filters.yearMax ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, yearMax: e.target.value ? Number(e.target.value) : null }))}
              className="rounded-xl border border-white/10 bg-[#14141C] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-[#E50914] focus:outline-none"
            >
              <option value="">To Year (All)</option>
              {years.map((y) => <option key={y} value={y}>{y === 2021 ? '2021*' : y}</option>)}
            </select>

            {/* Country */}
            <select
              value={filters.countryIdx}
              onChange={(e) => setFilters((f) => ({ ...f, countryIdx: Number(e.target.value) }))}
              className="rounded-xl border border-white/10 bg-[#14141C] px-2.5 py-1.5 text-xs text-zinc-200 max-w-[165px] focus:border-[#E50914] focus:outline-none"
            >
              <option value={-1}>All Countries (122)</option>
              {data.countries.map((c, idx) => <option key={c} value={idx}>{c}</option>)}
            </select>

            {/* Genre */}
            <select
              value={filters.genreIdx}
              onChange={(e) => setFilters((f) => ({ ...f, genreIdx: Number(e.target.value) }))}
              className="rounded-xl border border-white/10 bg-[#14141C] px-2.5 py-1.5 text-xs text-zinc-200 max-w-[175px] focus:border-[#E50914] focus:outline-none"
            >
              <option value={-1}>All Genres (42)</option>
              {data.genres.map((g, idx) => <option key={g} value={idx}>{g}</option>)}
            </select>

            {/* Rating Tier */}
            <select
              value={filters.ratingGroupIdx}
              onChange={(e) => setFilters((f) => ({ ...f, ratingGroupIdx: Number(e.target.value) }))}
              className="rounded-xl border border-white/10 bg-[#14141C] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-[#E50914] focus:outline-none"
            >
              <option value={-1}>All Rating Tiers</option>
              {data.ratingGroups.map((rg, idx) => <option key={rg} value={idx}>{rg}</option>)}
            </select>

            {/* Search */}
            <div className="relative flex-1 min-w-[170px] max-w-[260px]">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                placeholder="Search title or director…"
                className="w-full rounded-xl border border-white/10 bg-[#14141C] pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>

            {activeFilterCount > 0 && (
              <button
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E50914]/35 bg-[#E50914]/15 px-3 py-1.5 text-xs font-semibold text-[#FF6B73] hover:bg-[#E50914]/25 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset ({activeFilterCount})
              </button>
            )}
          </div>
        </section>

        {/* Active View */}
        <main>
          {tab === 'overview' && (
            <OverviewTab
              stats={stats}
              filters={filters}
              onSelectCountry={(idx) => setFilters((f) => ({ ...f, countryIdx: f.countryIdx === idx ? -1 : idx }))}
              onSelectGenre={(idx) => setFilters((f) => ({ ...f, genreIdx: f.genreIdx === idx ? -1 : idx }))}
            />
          )}
          {tab === 'strategy' && <StrategyTab stats={stats} />}
          {tab === 'explorer' && (
            <ExplorerTab
              data={data}
              rows={filtered}
              stats={stats}
              activeCountryIdx={filters.countryIdx}
              onSpotlight={(idx) => setFilters((f) => ({ ...f, countryIdx: idx }))}
              onOpenTitle={setSelectedRow}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/[0.07] pt-5 text-xs text-zinc-500">
          <div>
            Source: Public Kaggle Netflix Movies &amp; TV Shows dataset (8,807 titles; cutoff Sep 25, 2021). Built with Python, SQL, Excel, Power BI &amp; React.
          </div>
          <div className="flex items-center gap-4">
            <a href="https://github.com/Pratham1514" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white transition-colors">
              <Github className="h-3.5 w-3.5" /> GitHub
            </a>
            <a href="https://prathameshgite-da.vercel.app" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white transition-colors">
              <ExternalLink className="h-3.5 w-3.5" /> Portfolio
            </a>
          </div>
        </footer>
      </div>

      {selectedRow && (
        <TitleModal row={selectedRow} data={data} onClose={() => setSelectedRow(null)} />
      )}
    </div>
  )
}
