import { motion } from 'framer-motion'
import { Badge, Card } from '../components/ui'
import { useAppStore, type Status } from '../store/useAppStore'

const tone: Record<Status, 'success' | 'warning' | 'neutral'> = { active: 'success', pending: 'warning', archived: 'neutral' }

export function Dashboard() {
  const items = useAppStore((s) => s.items)
  const stats = [
    { label: 'Total products', value: items.length },
    { label: 'Active', value: items.filter((i) => i.status === 'active').length },
    { label: 'Pending', value: items.filter((i) => i.status === 'pending').length },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <p className="text-sm text-muted">{s.label}</p>
              <motion.p key={s.value} initial={{ scale: 1.15, opacity: 0.5 }} animate={{ scale: 1, opacity: 1 }} className="mt-1 text-3xl font-semibold">{s.value}</motion.p>
            </Card>
          </motion.div>
        ))}
      </div>
      <Card>
        <h2 className="mb-4 font-semibold">Recently added</h2>
        <ul className="divide-y divide-border">
          {items.slice(0, 5).map((i) => (
            <li key={i.id} className="flex items-center justify-between py-3 text-sm">
              <span>{i.name}</span>
              <Badge tone={tone[i.status]}>{i.status}</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
