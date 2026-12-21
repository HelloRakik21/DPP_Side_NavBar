import { FilterHorizontalIcon, PlusSignCircleIcon, Search01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'
import { useOutside } from './Menu'
import { Checkbox } from './Select'

// Figma "Table Base / Header Controls": search, facet filters ("+ Status"), View (column toggle).
export function SearchInput({ value, onChange, placeholder = 'Search here', className, icon }: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string
  icon?: boolean // magnifier on the left (Localisation "Search field name")
}) {
  return (
    <label className={cn('flex h-9 w-[262px] items-center gap-2 rounded-md border border-line bg-surface px-3 shadow-sm focus-within:ring-2 focus-within:ring-[#259afb] focus-within:ring-offset-2 focus-within:ring-offset-white', className)}>
      <span className="sr-only">Search</span>
      {icon && <Icon icon={Search01Icon} size={16} className="shrink-0 text-muted" />}
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-transparent text-sm outline-none placeholder:text-muted" />
    </label>
  )
}

function Popover({ open, children, align = 'start' }: { open: boolean; children: React.ReactNode; align?: 'start' | 'end' }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }}
          className={cn('absolute top-full z-40 mt-1 min-w-[200px] rounded-md border border-line bg-surface p-1 shadow-lg', align === 'end' ? 'right-0' : 'left-0')}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Facet filter: dashed-free outline button with plus-circle, checkbox list, selected count badge.
export function FilterButton({ label, options, values, onChange }: { label: string; options: string[]; values: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useOutside(ref, () => setOpen(false), open)
  const toggle = (o: string) => onChange(values.includes(o) ? values.filter((v) => v !== o) : [...values, o])
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className={cn('flex h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink shadow-sm hover:bg-neutral-1', values.length > 0 && 'border-primary/40')}>
        <Icon icon={PlusSignCircleIcon} /> {label}
        {values.length > 0 && <span className="rounded-sm bg-[#e1f1fe] px-1.5 text-[11px] text-primary">{values.length}</span>}
      </button>
      <Popover open={open}>
        {options.map((o) => (
          <button key={o} type="button" onClick={() => toggle(o)} className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-ink hover:bg-neutral-1">
            <Checkbox checked={values.includes(o)} /> {o}
          </button>
        ))}
        {values.length > 0 && (
          <button type="button" onClick={() => onChange([])} className="mt-1 w-full border-t border-line px-2 py-1.5 text-center text-sm text-muted hover:text-ink">Clear filters</button>
        )}
      </Popover>
    </div>
  )
}

// "View": choose which columns are shown.
export function ViewButton({ columns, hidden, onChange }: { columns: { key: string; label: string }[]; hidden: string[]; onChange: (h: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useOutside(ref, () => setOpen(false), open)
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 text-sm font-medium text-ink shadow-sm hover:bg-neutral-1">
        <Icon icon={FilterHorizontalIcon} /> View
      </button>
      <Popover open={open} align="end">
        <p className="px-2 py-1.5 text-xs font-semibold text-muted">Toggle columns</p>
        {columns.map((c) => {
          const on = !hidden.includes(c.key)
          return (
            <button key={c.key} type="button" onClick={() => onChange(on ? [...hidden, c.key] : hidden.filter((h) => h !== c.key))} className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-ink hover:bg-neutral-1">
              <Checkbox checked={on} /> {c.label}
            </button>
          )
        })}
      </Popover>
    </div>
  )
}

export function TableToolbar({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 p-4">
      <div className="flex flex-1 flex-wrap items-center gap-2">{children}</div>
      {right}
    </div>
  )
}
