import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'

const RED = '#E50914'
const CYAN = '#38BDF8'
const AMBER = '#F59E0B'

function DarkTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-white/15 bg-[#0E0E14]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-md">
      <div className="mb-1.5 text-xs font-semibold text-white">{label}</div>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 text-xs py-0.5">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-semibold text-white tabular-nums">
            {Number(entry.value).toLocaleString()}{suffix}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function StrategyTab({ stats }) {
  const { yearly, monthly, ratingGroups, runtimeDist, seasonDist, freshness, kpis } = stats
  const shareYears = yearly.filter((y) => y.year >= 2015)

  return (
    <div className="space-y-5">
      {/* Row 1: Share Shift Line + Monthly Seasonality */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-sm sm:text-base font-semibold text-white">Catalog Mix Shift (2015–2021*)</h3>
            <p className="text-xs text-zinc-400">TV Show share rose from 25.0% in 2018 to 33.7% in 2021* (global baseline)</p>
          </div>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={shareYears} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242430" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTooltip suffix="%" />} />
                <ReferenceLine x="2018" stroke={AMBER} strokeDasharray="4 4" label={{ value: '2018 Shift', fill: AMBER, fontSize: 10, position: 'insideTopRight' }} />
                <Line isAnimationActive={false} type="monotone" dataKey="moviePct" name="Movies Share" stroke={RED} strokeWidth={3} dot={{ r: 4, fill: RED }} />
                <Line isAnimationActive={false} type="monotone" dataKey="tvPct" name="TV Shows Share" stroke={CYAN} strokeWidth={3} dot={{ r: 4, fill: CYAN }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-sm sm:text-base font-semibold text-white">Monthly Additions Seasonality</h3>
            <p className="text-xs text-zinc-400">
              {kpis.peakMonth ? `Peak month: ${kpis.peakMonth.month} (${kpis.peakMonth.Total.toLocaleString()} titles)` : 'No dated titles'}
            </p>
          </div>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242430" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar isAnimationActive={false} dataKey="Movie" name="Movies" stackId="m" fill={RED} />
                <Bar isAnimationActive={false} dataKey="TV" name="TV Shows" stackId="m" fill={CYAN} radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Audience Rating Tiers + Catalog Freshness */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-sm sm:text-base font-semibold text-white">Audience Rating Tiers</h3>
            <p className="text-xs text-zinc-400">TV-MA / R / NC-17 grouped as Adults (18+) for executive clarity</p>
          </div>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingGroups} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242430" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="label" width={132} tick={{ fontSize: 11, fill: '#E4E4E7' }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar isAnimationActive={false} dataKey="Movie" name="Movies" stackId="r" fill={RED} />
                <Bar isAnimationActive={false} dataKey="TV" name="TV Shows" stackId="r" fill={CYAN} radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-sm sm:text-base font-semibold text-white">Catalog Freshness (Release → Added Lag)</h3>
            <p className="text-xs text-zinc-400">{kpis.sameYearPct.toFixed(1)}% of dated titles joined Netflix in their release year</p>
          </div>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={freshness} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242430" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="label" width={140} tick={{ fontSize: 11, fill: '#E4E4E7' }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar isAnimationActive={false} dataKey="Movie" name="Movies" stackId="f" fill={RED} />
                <Bar isAnimationActive={false} dataKey="TV" name="TV Shows" stackId="f" fill={CYAN} radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Movie Runtime Distribution + TV Season Longevity */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-sm sm:text-base font-semibold text-white">Movie Runtime Distribution</h3>
            <p className="text-xs text-zinc-400">Average: {kpis.movies ? `${kpis.avgRuntime.toFixed(1)} min` : '—'} · Sweet spot is 90–119 min feature films</p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={runtimeDist} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242430" vertical={false} />
                <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar isAnimationActive={false} dataKey="count" name="Movies" fill={RED} radius={[6, 6, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-sm sm:text-base font-semibold text-white">TV Show Season Longevity</h3>
            <p className="text-xs text-zinc-400">Average: {kpis.tvShows ? `${kpis.avgSeasons.toFixed(2)} seasons` : '—'} · {kpis.oneSeasonPct.toFixed(1)}% are single-season runs</p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={seasonDist} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242430" vertical={false} />
                <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar isAnimationActive={false} dataKey="count" name="TV Shows" fill={CYAN} radius={[6, 6, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
