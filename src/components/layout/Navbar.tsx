import { Edit02Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Badge, Icon, IconButton } from '../ui'
import { DppLogo } from './DppLogo'

interface Props {
  badge?: string
  title: string
  onRename?: (name: string) => void
  actions: React.ReactNode
}

// Figma "Navbar" (72px): logo | divider | template badge + name + edit, action buttons on the right.
export function Navbar({ badge, title, onRename, actions }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(title)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => { if (editing) ref.current?.select() }, [editing])
  const commit = () => { const v = draft.trim(); if (v) onRename?.(v); else setDraft(title); setEditing(false) }

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center gap-4 bg-surface p-4 shadow-[0_1px_1px_#0206180d]">
      <div className="flex flex-1 items-center gap-4">
        <DppLogo />
        <span className="h-12 w-px bg-line" />
        <div className="flex flex-1 items-center gap-2">
          <div className="flex flex-col gap-1">
            {badge && <div className="flex"><Badge>{badge}</Badge></div>}
            <AnimatePresence mode="wait" initial={false}>
              {editing ? (
                <motion.input key="edit" ref={ref} value={draft} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onChange={(e) => setDraft(e.target.value)} onBlur={commit}
                  onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setDraft(title); setEditing(false) } }}
                  aria-label="Passport name" className="h-6 rounded-sm border-b border-primary text-sm leading-6 text-ink outline-none" />
              ) : (
                <motion.span key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm leading-6 text-ink">{title}</motion.span>
              )}
            </AnimatePresence>
          </div>
          {onRename && <IconButton label="Rename" onClick={() => { setDraft(title); setEditing(true) }}><Icon icon={Edit02Icon} /></IconButton>}
        </div>
      </div>
      <div className="flex items-center gap-2">{actions}</div>
    </header>
  )
}
