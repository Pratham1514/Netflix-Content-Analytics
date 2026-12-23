import { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { ArrowUpDown, ChevronLeft, ChevronRight, Globe2 } from 'lucide-react'

const RED = '#E50914'
const CYAN = '#38BDF8'
const SPOTLIGHT_COUNTRIES = ['Global', 'United States', 'India', 'United Kingdom', 'Japan', 'South Korea']

function DarkTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-white/15 bg-[#0E0E14]/95 px-3.5 py-2.5 shadow-2xl">
      <div className="mb-1 text-xs font-semibold text-white">{label}</div>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 text-xs py-0.5">
          <span className="text-zinc-300">{entry.name}</span>
          <span className="font-semibold text-white tabular-nums">{Number(entry.value).toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

export default function ExplorerTab({ data, rows, stats, activeCountryIdx, onSpotlight, onOpenTitle }) {
  const [page, setPage] = useState(0)
  const [sortKey, setSortKey] = useState('yearAdded')
  const [sortDir, setSortDir] = useState('desc')
  const pageSize = 15

  const sorted = useMemo(() => {
    const arr = [...rows]
    arr.sort((a, b) => {
      let va, vb
      if (sortKey === 'title') { va = a[2]; vb = b[2] }
      else if (sortKey === 'releaseYear') { va = a[8]; vb = b[8] }
      else if (sortKey === 'yearAdded') { va = a[6] ?? 0; vb = b[6] ?? 0 }
      else if (sortKey === 'type') { va = a[1]; vb = b[1] }
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return arr
  }, [rows, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const safePage = Math.min(page, totalPages - 1)
  const pageRows = sorted.slice(safePage * pageSize, safePage * pageSize + pageSize)

  const toggleSort = (key) => {
    setPage(0)
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir(key === 'title' ? 'asc' : 'desc') }
  }

  return (
    <div className="space-y-5">
      {/* Regional Spotlight Strip */}
      <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          <Globe2 className="h-4 w-4 text-[#E50914]" />
          Quick Regional Spotlight
        </div>
        <div className="flex flex-wrap gap-2">
          {SPOTLIGHT_COUNTRIES.map((name) => {
            const idx = name === 'Global' ? -1 : data.countries.indexOf(name)
            const active = activeCountryIdx === idx
            return (
              <button
                key={name}
                onClick={() => { setPage(0); onSpotlight(idx) }}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                    : 'bg-white/5 text-zinc-300 border border-white/10 hover:bg-white/10 hover:text-white'
                }`}
              >
                {name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Top Directors + Release Era */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm sm:text-base font-semibold text-white">Top 10 Most Prolific Directors</h3>
          <p className="mb-4 text-xs text-zinc-400">Primary director credits (Unknown excluded)</p>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.topDirectors} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242430" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={128} tick={{ fontSize: 11, fill: '#E4E4E7' }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar isAnimationActive={false} dataKey="Movie" name="Movies" stackId="d" fill={RED} />
                <Bar isAnimationActive={false} dataKey="TV" name="TV Shows" stackId="d" fill={CYAN} radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm sm:text-base font-semibold text-white">Release Era Breakdown</h3>
          <p className="mb-4 text-xs text-zinc-400">Original theatrical / broadcast release era across filtered catalog</p>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.eras} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242430" vertical={false} />
                <XAxis dataKey="era" tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar isAnimationActive={false} dataKey="Movie" name="Movies" stackId="e" fill={RED} />
                <Bar isAnimationActive={false} dataKey="TV" name="TV Shows" stackId="e" fill={CYAN} radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Interactive Paginated Titles Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-5 py-4">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-white">Catalog Title Explorer</h3>
            <p className="text-xs text-zinc-400">
              Showing {sorted.length.toLocaleString()} matching titles · Click any row for full cast & synopsis
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-300 tabular-nums">
            <button
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span>Page {safePage + 1} / {totalPages}</span>
            <button
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-[13px]">
            <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-5 py-3 font-semibold">
                  <button onClick={() => toggleSort('title')} className="inline-flex items-center gap-1 hover:text-white cursor-pointer">
                    Title <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 font-semibold">
                  <button onClick={() => toggleSort('type')} className="inline-flex items-center gap-1 hover:text-white cursor-pointer">
                    Type <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 font-semibold">Country</th>
                <th className="px-3 py-3 font-semibold">Primary Genre</th>
                <th className="px-3 py-3 font-semibold">Rating</th>
                <th className="px-3 py-3 font-semibold">Duration</th>
                <th className="px-3 py-3 font-semibold text-right">
                  <button onClick={() => toggleSort('releaseYear')} className="inline-flex items-center gap-1 hover:text-white cursor-pointer">
                    Release <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-5 py-3 font-semibold text-right">
                  <button onClick={() => toggleSort('yearAdded')} className="inline-flex items-center gap-1 hover:text-white cursor-pointer">
                    Added <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {pageRows.map((r) => {
                const isMovie = r[1] === 0
                const primaryCountry = r[4].length ? data.countries[r[4][0]] : 'Unknown'
                const primaryGenre = r[5].length ? data.genres[r[5][0]] : 'Unknown'
                const rating = data.ratings[r[10]]
                const dur = isMovie ? (r[13] != null ? `${r[13]} min` : '—') : (r[14] != null ? `${r[14]} Season${r[14] > 1 ? 's' : ''}` : '—')
                return (
                  <tr
                    key={r[0]}
                    onClick={() => onOpenTitle(r)}
                    className="transition-colors hover:bg-white/[0.04] cursor-pointer"
                  >
                    <td className="px-5 py-3 font-medium text-white max-w-[260px] truncate">{r[2]}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        isMovie
                          ? 'bg-[#E50914]/15 text-[#FF6B73] border border-[#E50914]/25'
                          : 'bg-[#38BDF8]/15 text-[#7DD3FC] border border-[#38BDF8]/25'
                      }`}>
                        {isMovie ? 'Movie' : 'TV Show'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-zinc-300 max-w-[140px] truncate">{primaryCountry}</td>
                    <td className="px-3 py-3 text-zinc-300 max-w-[180px] truncate">{primaryGenre}</td>
                    <td className="px-3 py-3">
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] font-medium text-zinc-200">{rating}</span>
                    </td>
                    <td className="px-3 py-3 text-zinc-300 tabular-nums whitespace-nowrap">{dur}</td>
                    <td className="px-3 py-3 text-right text-zinc-300 tabular-nums">{r[8]}</td>
                    <td className="px-5 py-3 text-right text-zinc-400 tabular-nums">{r[6] ?? '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
