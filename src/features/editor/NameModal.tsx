import { AlertCircleIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Button, Icon, Input, Modal } from '../../components/ui'

/*
 * One-field name modal (add / rename a section or sub-section). Figma "Add Sub-section" style:
 * stacked full-width buttons, max length help text, and an orange callout when the name is already used.
 */
export function NameModal({ open, title, label, description, initial = '', submitLabel = 'Save', maxLength, taken = [], onClose, onSubmit }: {
  open: boolean; title: string; label: string; description?: string; initial?: string; submitLabel?: string
  maxLength?: number; taken?: string[]; onClose: () => void; onSubmit: (v: string) => void
}) {
  const [v, setV] = useState(initial)
  const [dupe, setDupe] = useState(false)
  useEffect(() => { if (open) { setV(initial); setDupe(false) } }, [open, initial])
  const ok = v.trim().length > 0
  const submit = () => {
    if (!ok) return
    const name = v.trim()
    if (name.toLowerCase() !== initial.trim().toLowerCase() && taken.some((t) => t.toLowerCase() === name.toLowerCase())) { setDupe(true); return }
    onSubmit(name); onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title={title} description={description} variant="stacked"
      footer={<><Button variant="primary" disabled={!ok} onClick={submit}>{submitLabel}</Button><Button variant="outline" onClick={onClose}>Cancel</Button></>}>
      <div className="flex flex-col gap-6">
        <AnimatePresence initial={false}>
          {dupe && (
            <motion.div role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="flex items-center gap-3 rounded-md bg-[#fff7eb] px-4 py-4 text-sm font-medium text-[#b42318]">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#f97316] text-white"><Icon icon={AlertCircleIcon} size={14} /></span>
                You must provide new name to move forward.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <Input label={label} required autoFocus value={v} maxLength={maxLength} help={maxLength ? `Max. ${maxLength} character` : undefined}
          onChange={(e) => { setV(e.target.value); setDupe(false) }} onKeyDown={(e) => e.key === 'Enter' && submit()} />
      </div>
    </Modal>
  )
}
