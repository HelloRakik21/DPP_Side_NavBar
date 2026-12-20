import { useEffect, useState } from 'react'
import { Button, Input, Modal } from '../../components/ui'

// One-field modal (add / rename a section or sub-section).
export function NameModal({ open, title, label, initial = '', submitLabel = 'Save', onClose, onSubmit }: {
  open: boolean; title: string; label: string; initial?: string; submitLabel?: string; onClose: () => void; onSubmit: (v: string) => void
}) {
  const [v, setV] = useState(initial)
  useEffect(() => { if (open) setV(initial) }, [open, initial])
  const ok = v.trim().length > 0
  const submit = () => { if (ok) { onSubmit(v.trim()); onClose() } }
  return (
    <Modal open={open} onClose={onClose} title={title}
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!ok} onClick={submit}>{submitLabel}</Button></>}>
      <Input label={label} autoFocus value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
    </Modal>
  )
}
