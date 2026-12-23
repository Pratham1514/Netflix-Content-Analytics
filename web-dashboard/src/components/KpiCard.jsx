export default function KpiCard({ label, value, sub, icon: Icon, accent = 'red' }) {
  const accentMap = {
    red: 'text-[#E50914] bg-[#E50914]/10 border-[#E50914]/20',
    cyan: 'text-[#38BDF8] bg-[#38BDF8]/10 border-[#38BDF8]/20',
    amber: 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/20',
    emerald: 'text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/20',
    slate: 'text-zinc-300 bg-white/5 border-white/10',
  }

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          {label}
        </span>
        {Icon && (
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${accentMap[accent]}`}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      <div className="mt-2.5 text-2xl sm:text-[26px] font-bold tracking-tight text-white tabular-nums leading-none">
        {value}
      </div>
      {sub && (
        <div className="mt-2 text-xs text-zinc-400 truncate">
          {sub}
        </div>
      )}
    </div>
  )
}
