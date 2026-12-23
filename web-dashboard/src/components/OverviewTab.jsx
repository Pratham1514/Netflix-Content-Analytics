import { useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { Film, Tv, Globe2, Clock, Repeat2, Sparkles, Layers, Map as MapIcon, BarChart2 } from 'lucide-react'
import KpiCard from './KpiCard'
import WorldMapChart from './WorldMapChart'

const RED = '#E50914'
const CYAN = '#38BDF8'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const total = payload.reduce((s, p) => s + (Number(p.value) || 0), 0)
  return (
    <div className="rounded-xl border border-white/15 bg-[#0E0E14]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-md">
      <div className="mb-1.5 text-xs font-semibold text-white">{label}</div>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 text-xs py-0.5">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-semibold text-white tabular-nums">{Number(entry.value).toLocaleString()}</span>
        </div>
      ))}
      {payload.length > 1 && (
        <div className="mt-1.5 flex items-center justify-between gap-4 border-t border-white/10 pt-1 text-xs">
          <span className="text-zinc-400">Total</span>
          <span className="font-bold text-white tabular-nums">{total.toLocaleString()}</span>
        </div>
      )}
    </div>
  )
}

export default function OverviewTab({ stats, filters, onSelectCountry, onSelectGenre }) {
  const [countryView, setCountryView] = useState('map')
  const { kpis, yearly, allCountries, topCountries, topGenres } = stats
  const yearlyDisplay = yearly.length > 10 ? yearly.filter((y) => y.year >= 2012) : yearly
  const pieData = [
    { name: 'Movies', value: kpis.movies, color: RED },
    { name: 'TV Shows', value: kpis.tvShows, color: CYAN },
  ]

  // Dynamic narrative takeaway
  const activeCountryName = filters.countryIdx !== -1 ? stats.topCountry?.name : null
  const insightText =
    kpis.total === 0
      ? 'No titles match the current filter combination. Reset filters to restore the full 8,807-title catalog.'
      : activeCountryName
      ? `${activeCountryName} has ${kpis.total.toLocaleString()} filtered titles — ${kpis.moviePct.toFixed(1)}% Movies and ${kpis.tvPct.toFixed(1)}% TV Shows. Top genre credit: ${stats.topGenre?.name ?? 'N/A'} (${stats.topGenre?.Total.toLocaleString() ?? 0}).`
      : `Filtered view covers ${kpis.total.toLocaleString()} titles across ${kpis.countries} countries (${kpis.moviePct.toFixed(1)}% Movies / ${kpis.tvPct.toFixed(1)}% TV Shows). Peak addition year: ${kpis.peakYear?.year ?? '—'} (${kpis.peakYear?.Total.toLocaleString() ?? 0} titles). Note: 2021* ends Sep 25, 2021.`

  return (
    <div className="space-y-5">
      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <KpiCard
          label="Total Titles"
          value={kpis.total.toLocaleString()}
          sub={`${kpis.genres} active genres`}
          icon={Layers}
          accent="slate"
        />
        <KpiCard
          label="Movies"
          value={kpis.movies.toLocaleString()}
          sub={`${kpis.moviePct.toFixed(1)}% of catalog`}
          icon={Film}
          accent="red"
        />
        <KpiCard
          label="TV Shows"
          value={kpis.tvShows.toLocaleString()}
          sub={`${kpis.tvPct.toFixed(1)}% of catalog`}
          icon={Tv}
          accent="cyan"
        />
        <KpiCard
          label="Countries"
          value={kpis.countries.toLocaleString()}
          sub={`${kpis.multiCountryPct.toFixed(1)}% co-productions`}
          icon={Globe2}
          accent="emerald"
        />
        <KpiCard
          label="Avg Movie Runtime"
          value={kpis.movies ? `${kpis.avgRuntime.toFixed(1)} min` : '—'}
          sub={kpis.peakMonth ? `Peak month: ${kpis.peakMonth.month}` : 'No data'}
          icon={Clock}
          accent="amber"
        />
        <KpiCard
          label="1-Season TV %"
          value={kpis.tvShows ? `${kpis.oneSeasonPct.toFixed(1)}%` : '—'}
          sub={`${kpis.oneSeasonCnt.toLocaleString()} single-season shows`}
          icon={Repeat2}
          accent="cyan"
        />
      </div>

      {/* Live Executive Insight Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E50914]/25 bg-gradient-to-r from-[#E50914]/10 via-[#15151E] to-[#38BDF8]/8 px-4 py-3.5">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E50914]/20 text-[#FF4D57]">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="text-xs sm:text-sm leading-relaxed text-zinc-200">
          <span className="font-semibold text-white">Live Executive Insight: </span>
          {insightText}
        </div>
      </div>

      {/* Charts Row 1: Growth Over Time + Catalog Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">Annual Content Additions by Type</h3>
              <p className="text-xs text-zinc-400">Movies vs. TV Shows added per year · <span className="text-amber-400">2021* covers Jan 1 – Sep 25 only</span></p>
            </div>
            <div className="flex items-center gap-4 text-xs text-zinc-300">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#E50914]" /> Movies</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#38BDF8]" /> TV Shows</span>
            </div>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyDisplay} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242430" vertical={false} />
                <XAxis dataKey="label" stroke="#71717A" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#71717A" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar isAnimationActive={false} dataKey="Movie" name="Movies" stackId="a" fill={RED} radius={[0, 0, 0, 0]} maxBarSize={44} />
                <Bar isAnimationActive={false} dataKey="TV" name="TV Shows" stackId="a" fill={CYAN} radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 flex flex-col">
          <div className="mb-2">
            <h3 className="text-sm sm:text-base font-semibold text-white">Catalog Format Split</h3>
            <p className="text-xs text-zinc-400">Share of Movies vs. TV Series</p>
          </div>
          <div className="relative h-[225px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  isAnimationActive={false}
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="62%"
                  outerRadius="86%"
                  paddingAngle={3}
                  stroke="none"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11px] uppercase tracking-wider text-zinc-400">Total</span>
              <span className="text-2xl font-bold text-white tabular-nums">{kpis.total.toLocaleString()}</span>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400"><span className="h-2 w-2 rounded-full bg-[#E50914]" />Movies</div>
              <div className="mt-0.5 text-sm font-bold text-white tabular-nums">{kpis.moviePct.toFixed(1)}%</div>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400"><span className="h-2 w-2 rounded-full bg-[#38BDF8]" />TV Shows</div>
              <div className="mt-0.5 text-sm font-bold text-white tabular-nums">{kpis.tvPct.toFixed(1)}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Global Production Map (with Map|Bars toggle) + Top Genres */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="glass-card rounded-2xl p-5 xl:col-span-7 flex flex-col">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">Global Content Production Map</h3>
              <p className="text-xs text-zinc-400">
                {countryView === 'map'
                  ? 'Log-scaled intensity across normalized countries · Click any market to filter'
                  : 'Top 10 normalized country credits · Click any bar to cross-filter'}
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-white/10 bg-[#14141C] p-0.5 text-[11px]">
              <button
                onClick={() => setCountryView('map')}
                className={`inline-flex items-center gap-1 rounded-[9px] px-2.5 py-1 font-medium transition-all cursor-pointer ${
                  countryView === 'map' ? 'bg-[#E50914] text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <MapIcon className="h-3 w-3" /> Map
              </button>
              <button
                onClick={() => setCountryView('bars')}
                className={`inline-flex items-center gap-1 rounded-[9px] px-2.5 py-1 font-medium transition-all cursor-pointer ${
                  countryView === 'bars' ? 'bg-[#E50914] text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <BarChart2 className="h-3 w-3" /> Bars
              </button>
            </div>
          </div>

          {countryView === 'map' ? (
            <WorldMapChart
              allCountries={allCountries}
              selectedCountryIdx={filters.countryIdx}
              onSelectCountry={onSelectCountry}
            />
          ) : (
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topCountries}
                  layout="vertical"
                  margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
                  onClick={(state) => {
                    const rec = state?.activePayload?.[0]?.payload
                    if (rec) onSelectCountry(rec.idx)
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#242430" horizontal={false} />
                  <XAxis type="number" stroke="#71717A" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={104} stroke="#71717A" tick={{ fontSize: 11, fill: '#E4E4E7' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                  <Bar isAnimationActive={false} dataKey="Movie" name="Movies" stackId="c" fill={RED} className="cursor-pointer" />
                  <Bar isAnimationActive={false} dataKey="TV" name="TV Shows" stackId="c" fill={CYAN} radius={[0, 5, 5, 0]} className="cursor-pointer" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5 xl:col-span-5 flex flex-col">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">Top Genres on Netflix</h3>
              <p className="text-xs text-zinc-400">Normalized category tags · Click any bar to cross-filter</p>
            </div>
          </div>
          <div className="h-[322px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topGenres.slice(0, 10)}
                layout="vertical"
                margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
                onClick={(state) => {
                  const rec = state?.activePayload?.[0]?.payload
                  if (rec) onSelectGenre(rec.idx)
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#242430" horizontal={false} />
                <XAxis type="number" stroke="#71717A" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={145} stroke="#71717A" tick={{ fontSize: 10.5, fill: '#E4E4E7' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Bar isAnimationActive={false} dataKey="Movie" name="Movies" stackId="g" fill={RED} className="cursor-pointer" />
                <Bar isAnimationActive={false} dataKey="TV" name="TV Shows" stackId="g" fill={CYAN} radius={[0, 5, 5, 0]} className="cursor-pointer" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
