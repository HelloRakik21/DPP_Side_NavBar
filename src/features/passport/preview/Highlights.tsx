import { MoreVerticalIcon } from '@hugeicons/core-free-icons'
import { motion } from 'framer-motion'
import { Icon } from '../../../components/ui'

const card = 'flex flex-col gap-3 rounded-[8px] border border-[var(--border-default)] p-4'

function Head({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between">
      <div className="flex flex-col">
        <span className="text-[14px] leading-[20px] text-[#475569]">{label}</span>
        <span className="text-[16px] font-bold leading-[24px] text-[#181818]">{value}</span>
      </div>
      <span className="text-[#64748b]"><Icon icon={MoreVerticalIcon} size={18} /></span>
    </div>
  )
}

function Bars({ color }: { color: string }) {
  const rows = [
    { name: 'Aluminium', pct: 59.66, kg: '0.931KG' },
    { name: 'Steel', pct: 24.4, kg: '0.381KG' },
    { name: 'Plastic', pct: 15.94, kg: '0.249KG' },
  ]
  return (
    <div className="flex h-[260px] items-end justify-center gap-3 pt-6">
      {rows.map((r, i) => (
        <div key={r.name} className="flex w-[96px] flex-col items-center gap-1">
          <span className="text-[11px] text-[#334155]">{r.pct}%</span>
          <motion.div initial={{ height: 0 }} animate={{ height: r.pct * 3.4 }} transition={{ delay: i * 0.08, type: 'spring', stiffness: 120, damping: 18 }}
            className="flex w-full items-end justify-center rounded-t-[3px] pb-1 text-[11px] text-[#0f182a]" style={{ background: color }}>
            {r.name}
          </motion.div>
          <span className="text-[11px] font-medium text-[#0f182a]">{r.kg}</span>
        </div>
      ))}
    </div>
  )
}

function Pie({ colors }: { colors: string[] }) {
  const parts = [
    { label: 'Raw material extraction: 4.30kg CO₂', v: 53, c: colors[2] },
    { label: 'Manufacturing: 2.70kg CO₂', v: 33, c: colors[0] },
    { label: 'Transport to warehouse: 0.40kg CO₂', v: 5, c: `${colors[0]}99` },
    { label: 'Packaging: 0.20kg CO₂', v: 3, c: '#cbd5e1' },
    { label: 'End-of-life treatment: 0.50kg CO₂', v: 6, c: '#e2e8f0' },
  ]
  let acc = 0
  const stops = parts.map((p) => { const s = `${p.c} ${acc}% ${acc + p.v}%`; acc += p.v; return s }).join(',')
  return (
    <div className="flex flex-col items-center gap-3 py-4">
      <div className="flex items-center gap-5">
        <motion.div initial={{ rotate: -90, scale: 0.8, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          className="size-[150px] rounded-full" style={{ background: `conic-gradient(${stops})` }} />
        <ul className="flex flex-col gap-1">
          {parts.map((p) => (
            <li key={p.label} className="flex items-center gap-1.5 text-[11px] text-[#334155]"><span className="size-2.5 rounded-[2px]" style={{ background: p.c }} />{p.label}</li>
          ))}
        </ul>
      </div>
      <span className="text-[12px] font-bold text-[#181818]">Carbon reduction by 33% from last year</span>
    </div>
  )
}

function Line({ color }: { color: string }) {
  const pts = [40, 62, 55, 78, 70, 92, 85]
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${i * 50 + 10},${120 - p}`).join(' ')
  return (
    <svg viewBox="0 0 320 130" className="h-[200px] w-full">
      <motion.path d={d} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9 }} />
      {pts.map((p, i) => <circle key={i} cx={i * 50 + 10} cy={120 - p} r={4} fill={color} />)}
    </svg>
  )
}

function Stack({ colors }: { colors: string[] }) {
  const parts = [{ n: 'Solar', v: 45 }, { n: 'Wind', v: 30 }, { n: 'Grid', v: 25 }]
  return (
    <div className="flex flex-col gap-3 py-6">
      <div className="flex h-8 w-full overflow-hidden rounded-[4px]">
        {parts.map((p, i) => (
          <motion.div key={p.n} initial={{ width: 0 }} animate={{ width: `${p.v}%` }} transition={{ delay: i * 0.1 }} style={{ background: [colors[0], colors[1], '#cbd5e1'][i] }} />
        ))}
      </div>
      <div className="flex gap-4 text-[11px] text-[#334155]">{parts.map((p) => <span key={p.n}>{p.n} {p.v}%</span>)}</div>
    </div>
  )
}

const config: Record<string, { label: string; value: string }> = {
  rawMaterial: { label: 'Raw material', value: '1.56KG' },
  carbonFootprint: { label: 'Carbon footprint', value: '8.10kg CO₂e/FU' },
  waterUsage: { label: 'Water usage', value: '12.4 L per unit' },
  energyMix: { label: 'Energy mix', value: '75% renewable' },
}

export function Highlights({ keys, colors, mobile }: { keys: string[]; colors: string[]; mobile: boolean }) {
  return (
    <section className="flex flex-col gap-3 px-4">
      <h3 className="text-[16px] font-medium leading-[24px] text-[#181818]">Highlights</h3>
      <div className={mobile ? 'flex flex-col gap-3' : 'grid grid-cols-2 gap-3'}>
        {keys.map((k) => (
          <motion.div key={k} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={card}>
            <Head {...config[k]} />
            {k === 'rawMaterial' && <Bars color={`${colors[0]}cc`} />}
            {k === 'carbonFootprint' && <Pie colors={colors} />}
            {k === 'waterUsage' && <Line color={colors[0]} />}
            {k === 'energyMix' && <Stack colors={colors} />}
          </motion.div>
        ))}
      </div>
    </section>
  )
}
