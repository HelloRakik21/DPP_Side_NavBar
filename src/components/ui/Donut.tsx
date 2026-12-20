import { motion } from 'framer-motion'

export interface DonutSlice { label: string; value: number; color: string }

// Dashboard donut: animated arcs, percentage chips outside each arc, legend below.
export function Donut({ slices, size = 170, thickness = 42 }: { slices: DonutSlice[]; size?: number; thickness?: number }) {
  const total = slices.reduce((a, s) => a + s.value, 0) || 1
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  let acc = 0
  return (
    <div className="flex flex-col items-center gap-14">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" role="img" aria-label={slices.map((s) => `${s.label} ${Math.round((s.value / total) * 100)}%`).join(', ')}>
          {slices.map((s, i) => {
            const len = (s.value / total) * c
            const off = acc
            acc += len
            return (
              <motion.circle key={s.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={thickness}
                strokeDasharray={`${len} ${c - len}`} initial={{ strokeDashoffset: -off + len }} animate={{ strokeDashoffset: -off }} transition={{ duration: 0.7, delay: i * 0.1, ease: 'easeOut' }} />
            )
          })}
        </svg>
        {(() => {
          let a = 0
          return slices.filter((s) => s.value > 0).map((s) => {
            const mid = (a + s.value / 2) / total
            a += s.value
            const ang = mid * 2 * Math.PI - Math.PI / 2
            const R = size / 2 + 22
            return (
              <span key={s.label} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-line bg-surface px-1.5 py-0.5 text-xs text-ink shadow-sm"
                style={{ left: size / 2 + Math.cos(ang) * R, top: size / 2 + Math.sin(ang) * R }}>
                {Math.round((s.value / total) * 100)}%
              </span>
            )
          })
        })()}
      </div>
      <div className="flex items-center gap-8">
        {slices.map((s) => (
          <span key={s.label} className="flex items-center gap-2 text-xs font-medium text-ink"><span className="size-4 rounded-full" style={{ background: s.color }} />{s.label}</span>
        ))}
      </div>
    </div>
  )
}
