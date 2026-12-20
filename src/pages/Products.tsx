import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge, Button, Card, Input, Modal, Select, useToast } from '../components/ui'
import { useAppStore, type Status } from '../store/useAppStore'

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'archived', label: 'Archived' },
]
const tone: Record<Status, 'success' | 'warning' | 'neutral'> = { active: 'success', pending: 'warning', archived: 'neutral' }

export function Products() {
  const { items, addItem, removeItem } = useAppStore()
  const toast = useToast((s) => s.push)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', category: '', status: 'active' as Status })
  const [error, setError] = useState('')

  const submit = () => {
    if (!form.name.trim()) return setError('Name is required')
    addItem({ ...form, name: form.name.trim() })
    toast('Product added')
    setForm({ name: '', category: '', status: 'active' })
    setError('')
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button icon={<Plus size={16} />} onClick={() => setOpen(true)}>Add product</Button>
      </div>

      <Card className="p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-border text-left text-muted">
            <tr><th className="px-5 py-3 font-medium">Name</th><th className="px-5 py-3 font-medium">Category</th><th className="px-5 py-3 font-medium">Status</th><th className="w-12" /></tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {items.map((i) => (
                <motion.tr key={i.id} layout initial={{ opacity: 0, backgroundColor: 'var(--color-primary-soft)' }}
                  animate={{ opacity: 1, backgroundColor: 'rgba(0,0,0,0)' }} exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.4 }} className="group border-b border-border last:border-0 hover:bg-bg">
                  <td className="px-5 py-3 font-medium">{i.name}</td>
                  <td className="px-5 py-3 text-muted">{i.category || '—'}</td>
                  <td className="px-5 py-3"><Badge tone={tone[i.status]}>{i.status}</Badge></td>
                  <td className="px-3">
                    <button aria-label={`Delete ${i.name}`} onClick={() => { removeItem(i.id); toast('Product deleted') }}
                      className="rounded-md p-1.5 text-muted opacity-0 transition-opacity hover:bg-danger/10 hover:text-danger group-hover:opacity-100 focus:opacity-100">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Add product"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Save</Button></>}>
        <div className="flex flex-col gap-4">
          <Input label="Name" autoFocus value={form.name} error={error} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <Select label="Status" options={statusOptions} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })} />
        </div>
      </Modal>
    </div>
  )
}
