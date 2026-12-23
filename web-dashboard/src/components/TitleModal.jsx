import { useEffect, useState } from 'react'
import { X, Calendar, Clock, Globe2, Tag, User, Users } from 'lucide-react'

let cachedDetails = null

export default function TitleModal({ row, data, onClose }) {
  const [detail, setDetail] = useState(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!cachedDetails) {
        const res = await fetch('/data/netflix_details.json')
        cachedDetails = await res.json()
      }
      if (active) setDetail(cachedDetails[row[0]] || null)
    }
    load()
    return () => { active = false }
  }, [row])

  const isMovie = row[1] === 0
  const countries = row[4].map((i) => data.countries[i]).join(', ') || 'Unknown'
  const genres = row[5].map((i) => data.genres[i])
  const rating = data.ratings[row[10]]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#121218] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                isMovie ? 'bg-[#E50914]/20 text-[#FF6B73]' : 'bg-[#38BDF8]/20 text-[#7DD3FC]'
              }`}>
                {isMovie ? 'Movie' : 'TV Show'}
              </span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-zinc-200">{rating}</span>
              <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-zinc-400">{data.ratingGroups[row[11]]}</span>
              <span className="text-[11px] text-zinc-500 font-mono">{row[0]}</span>
            </div>
            <h2 className="text-xl font-bold text-white leading-snug">{row[2]}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-zinc-300">
          {detail ? detail[4] : 'Loading synopsis…'}
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-start gap-2 rounded-xl bg-white/[0.03] border border-white/5 p-3">
            <Calendar className="h-4 w-4 text-[#E50914] shrink-0 mt-0.5" />
            <div>
              <div className="text-zinc-500">Release / Added</div>
              <div className="text-zinc-200 font-medium">{row[8]} · Added {detail?.[2] || 'Unknown'}</div>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-white/[0.03] border border-white/5 p-3">
            <Clock className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
            <div>
              <div className="text-zinc-500">Duration</div>
              <div className="text-zinc-200 font-medium">{detail?.[3] || '—'}</div>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-white/[0.03] border border-white/5 p-3">
            <Globe2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-zinc-500">Countries</div>
              <div className="text-zinc-200 font-medium">{countries}</div>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-white/[0.03] border border-white/5 p-3">
            <User className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-zinc-500">Director(s)</div>
              <div className="text-zinc-200 font-medium">{detail?.[0] || 'Unknown'}</div>
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-white/[0.03] border border-white/5 p-3 text-xs">
          <div className="flex items-center gap-1.5 text-zinc-500 mb-1"><Users className="h-3.5 w-3.5" /> Cast</div>
          <div className="text-zinc-300 leading-relaxed">{detail?.[1] || 'Unknown / Not listed'}</div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <Tag className="h-3.5 w-3.5 text-zinc-500 mr-1" />
          {genres.map((g) => (
            <span key={g} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-300">
              {g}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
