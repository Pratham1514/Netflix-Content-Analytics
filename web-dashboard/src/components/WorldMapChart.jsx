import { useMemo, useState } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import worldData from 'world-atlas/countries-110m.json'

// Map world-atlas TopoJSON country names to Netflix dataset names
const WORLD_TO_NF = {
  'United States of America': 'United States',
  'Czechia': 'Czech Republic',
  'Dominican Rep.': 'Dominican Republic',
}

// Precompute Natural Earth projection & SVG paths once at module load
const WIDTH = 920
const HEIGHT = 430
const COUNTRIES_GEO = feature(worldData, worldData.objects.countries).features.filter(
  (f) => f.properties?.name !== 'Antarctica'
)
const PROJECTION = geoNaturalEarth1().fitExtent(
  [
    [8, 8],
    [WIDTH - 8, HEIGHT - 8],
  ],
  { type: 'FeatureCollection', features: COUNTRIES_GEO }
)
const PATH_GEN = geoPath(PROJECTION)
const PRECOMPUTED_PATHS = COUNTRIES_GEO.map((f) => ({
  id: f.id || f.properties?.name,
  worldName: f.properties?.name || '',
  nfName: WORLD_TO_NF[f.properties?.name] || f.properties?.name || '',
  d: PATH_GEN(f),
}))

// Log-scaled Netflix crimson palette so mid-tier markets glow clearly alongside the US
const SCALE_STOPS = [
  [0.0, '#2c0a0f'],
  [0.25, '#5b0e16'],
  [0.5, '#991119'],
  [0.75, '#d10d17'],
  [1.0, '#ff2e39'],
]

function lerpHex(hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16)
  const b = parseInt(hexB.slice(1), 16)
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255
  const rr = Math.round(ar + (br - ar) * t)
  const rg = Math.round(ag + (bg - ag) * t)
  const rb = Math.round(ab + (bb - ab) * t)
  return `rgb(${rr}, ${rg}, ${rb})`
}

function getHeatColor(value, maxVal) {
  if (!value || maxVal <= 0) return '#171720'
  const norm = Math.log1p(value) / Math.log1p(maxVal)
  for (let i = 0; i < SCALE_STOPS.length - 1; i++) {
    const [t0, c0] = SCALE_STOPS[i]
    const [t1, c1] = SCALE_STOPS[i + 1]
    if (norm >= t0 && norm <= t1) {
      return lerpHex(c0, c1, (norm - t0) / (t1 - t0))
    }
  }
  return SCALE_STOPS[SCALE_STOPS.length - 1][1]
}

export default function WorldMapChart({ allCountries, selectedCountryIdx, onSelectCountry }) {
  const [hovered, setHovered] = useState(null)
  const [pointer, setPointer] = useState({ x: 0, y: 0, w: 640 })

  const { byName, maxTotal, top5 } = useMemo(() => {
    const map = new Map()
    let max = 0
    for (const c of allCountries) {
      map.set(c.name, c)
      if (c.Total > max) max = c.Total
    }
    return { byName: map, maxTotal: max, top5: allCountries.slice(0, 5) }
  }, [allCountries])

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setPointer({ x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width })
  }

  return (
    <div className="flex flex-col h-full">
      <div
        className="relative w-full overflow-hidden rounded-xl border border-white/[0.06] bg-[#0B0B11]"
        onMouseMove={handleMove}
        onMouseLeave={() => setHovered(null)}
      >
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="block w-full h-[272px] sm:h-[285px] select-none"
          role="img"
          aria-label="Global choropleth map of Netflix content production by country"
        >
          <defs>
            <radialGradient id="nf-map-vignette" cx="50%" cy="48%" r="60%">
              <stop offset="0%" stopColor="rgba(229,9,20,0.06)" />
              <stop offset="100%" stopColor="rgba(11,11,17,0)" />
            </radialGradient>
            <filter id="nf-active-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#38BDF8" floodOpacity="0.65" />
            </filter>
          </defs>
          <rect width={WIDTH} height={HEIGHT} fill="url(#nf-map-vignette)" />

          <g>
            {PRECOMPUTED_PATHS.map((geo) => {
              const rec = byName.get(geo.nfName)
              const hasData = Boolean(rec && rec.Total > 0)
              const isSelected = hasData && rec.idx === selectedCountryIdx
              const isHover = hovered?.geoId === geo.id

              return (
                <path
                  key={geo.id}
                  d={geo.d}
                  fill={isSelected ? '#38BDF8' : getHeatColor(rec?.Total || 0, maxTotal)}
                  stroke={
                    isSelected
                      ? '#E0F2FE'
                      : isHover
                      ? '#FFFFFF'
                      : hasData
                      ? 'rgba(255,255,255,0.16)'
                      : 'rgba(255,255,255,0.06)'
                  }
                  strokeWidth={isSelected ? 1.4 : isHover ? 1.1 : 0.45}
                  filter={isSelected ? 'url(#nf-active-glow)' : undefined}
                  className={hasData ? 'cursor-pointer transition-colors duration-150' : 'transition-colors duration-150'}
                  onMouseEnter={() =>
                    setHovered({
                      geoId: geo.id,
                      name: geo.nfName,
                      rec: rec || null,
                    })
                  }
                  onClick={() => {
                    if (hasData) onSelectCountry(rec.idx)
                  }}
                />
              )
            })}
          </g>
        </svg>

        {/* Floating Glass Tooltip */}
        {hovered && (
          <div
            className="pointer-events-none absolute z-20 min-w-[168px] rounded-xl border border-white/15 bg-[#0E0E15]/96 px-3 py-2.5 shadow-2xl backdrop-blur-md"
            style={{
              left: pointer.x > pointer.w - 205 ? Math.max(8, pointer.x - 190) : pointer.x + 14,
              top: Math.max(8, Math.min(pointer.y - 12, 165)),
            }}
          >
            <div className="text-xs font-semibold text-white">{hovered.name}</div>
            {hovered.rec ? (
              <div className="mt-1 space-y-0.5 text-[11px]">
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-400">Total Titles</span>
                  <span className="font-bold text-white tabular-nums">{hovered.rec.Total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-zinc-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E50914]" /> Movies
                  </span>
                  <span className="font-medium text-white tabular-nums">{hovered.rec.Movie.toLocaleString()}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-zinc-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" /> TV Shows
                  </span>
                  <span className="font-medium text-white tabular-nums">{hovered.rec.TV.toLocaleString()}</span>
                </div>
                <div className="flex justify-between gap-4 border-t border-white/10 pt-1 mt-1">
                  <span className="text-zinc-400">TV Share</span>
                  <span className="font-semibold text-[#7DD3FC] tabular-nums">
                    {((hovered.rec.TV / hovered.rec.Total) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="pt-0.5 text-[10px] text-zinc-500">Click country to cross-filter</div>
              </div>
            ) : (
              <div className="mt-0.5 text-[11px] text-zinc-500">No credited titles in view</div>
            )}
          </div>
        )}

        {/* Log-Scale Legend Pill */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 flex items-center gap-2 rounded-lg border border-white/10 bg-[#0B0B11]/85 px-2.5 py-1 text-[10px] text-zinc-400 backdrop-blur-sm">
          <span>1</span>
          <span
            className="h-2 w-20 rounded-full"
            style={{
              background: 'linear-gradient(90deg, #2c0a0f 0%, #5b0e16 25%, #991119 50%, #d10d17 75%, #ff2e39 100%)',
            }}
          />
          <span className="tabular-nums text-zinc-200 font-medium">{maxTotal.toLocaleString()}</span>
          <span className="text-zinc-500">(log)</span>
        </div>
      </div>

      {/* Compact Top-5 Clickable Market Pills */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {top5.map((c, i) => {
          const active = c.idx === selectedCountryIdx
          return (
            <button
              key={c.idx}
              onClick={() => onSelectCountry(c.idx)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] transition-all cursor-pointer ${
                active
                  ? 'border-[#38BDF8]/60 bg-[#38BDF8]/15 text-white font-semibold'
                  : 'border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <span className="text-[10px] text-zinc-500">#{i + 1}</span>
              <span>{c.name === 'United States' ? 'USA' : c.name === 'United Kingdom' ? 'UK' : c.name}</span>
              <span className="tabular-nums font-semibold text-white">{c.Total.toLocaleString()}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
