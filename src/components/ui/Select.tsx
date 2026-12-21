import { ArrowDown01Icon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { Badge } from './Badge'
import { FieldLabel, fieldBox } from './Field'
import { Icon } from './Icon'

export interface SelectOption { value: string; label: string; tag?: string }

function useOutside(ref: React.RefObject<HTMLElement | null>, onOut: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onOut() }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [ref, onOut])
}

const panel = 'absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-md border border-line bg-surface shadow-lg'

// Figma single select ("Font"): field with arrow-down-01. `searchable` adds the live REO search row
// ("Search variant..."); option rows are inset with a rounded grey hover, as in the live app.
export function Select({ label, value, options, onChange, placeholder = 'Select', required, disabled, searchable, searchPlaceholder = 'Search...' }: {
  label?: string; value: string; options: SelectOption[]; onChange: (v: string) => void; placeholder?: string; required?: boolean; disabled?: boolean
  searchable?: boolean; searchPlaceholder?: string
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  useOutside(ref, () => setOpen(false))
  const current = options.find((o) => o.value === value)
  const shown = searchable ? options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase())) : options
  const pick = (v: string) => { onChange(v); setOpen(false) }
  return (
    <div ref={ref} className="relative flex w-full flex-col gap-2">
      {label && <FieldLabel htmlFor={id} required={required}>{label}</FieldLabel>}
      <button id={id} type="button" aria-haspopup="listbox" aria-expanded={open} disabled={disabled} onClick={() => { setOpen((o) => !o); setQ('') }}
        className={cn(fieldBox, 'cursor-pointer text-left disabled:cursor-not-allowed disabled:opacity-60', open && 'ring-2 ring-[#259afb] ring-offset-2 ring-offset-white')}>
        <span className={cn('flex-1 truncate', !current && 'text-muted')}>{current?.label ?? placeholder}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="text-ink"><Icon icon={ArrowDown01Icon} /></motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }} className={panel}>
            {searchable && (
              <div className="flex items-center gap-2 border-b border-line px-3 py-2">
                <Icon icon={Search01Icon} className="text-muted-light" />
                <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder}
                  onKeyDown={(e) => { if (e.key === 'Enter' && shown[0]) pick(shown[0].value) }}
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted-light" />
              </div>
            )}
            <ul role="listbox" className="max-h-64 overflow-auto p-1">
              {shown.map((o) => (
                <li key={o.value} role="option" aria-selected={o.value === value}>
                  <button type="button" onClick={() => pick(o.value)}
                    className={cn('flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm leading-6 text-ink hover:bg-[#f1f5f9]', o.value === value && 'bg-[#f1f5f9]')}>
                    <span className="flex-1">{o.label}</span>
                    {o.value === value && !searchable && <Icon icon={Tick02Icon} className="text-primary" />}
                  </button>
                </li>
              ))}
              {!shown.length && <li className="px-2 py-2 text-sm text-muted">No results</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Figma multi select ("Select chart or graph fields"): counter n/max, search, checkbox rows with a type badge.
export function MultiSelect({ label, values, options, onChange, placeholder, max, searchable = true }: {
  label: string; values: string[]; options: SelectOption[]; onChange: (v: string[]) => void; placeholder: string; max?: number; searchable?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  useOutside(ref, () => setOpen(false))
  const shown = options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase()))
  const toggle = (v: string) => {
    if (values.includes(v)) onChange(values.filter((x) => x !== v))
    else if (!max || values.length < max) onChange([...values, v])
  }
  return (
    <div ref={ref} className="relative flex w-full flex-col gap-2">
      <FieldLabel htmlFor={id} counter={max ? `${values.length}/${max}` : undefined}>{label}</FieldLabel>
      <button id={id} type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className={cn(fieldBox, 'cursor-pointer text-left', open && 'ring-2 ring-[#259afb] ring-offset-2 ring-offset-white')}>
        <span className="flex-1 truncate text-muted">{placeholder}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="text-ink"><Icon icon={ArrowDown01Icon} /></motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }} className={panel}>
            {searchable && (
              <div className="flex items-center gap-2 border-b border-line px-3 py-2">
                <Icon icon={Search01Icon} className="text-icon" />
                <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" className="w-full text-sm outline-none" />
              </div>
            )}
            <ul role="listbox" aria-multiselectable className="max-h-60 overflow-auto py-1">
              {shown.map((o) => {
                const on = values.includes(o.value)
                const blocked = !on && !!max && values.length >= max
                return (
                  <li key={o.value} role="option" aria-selected={on}>
                    <button type="button" disabled={blocked} onClick={() => toggle(o.value)}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm leading-6 text-ink hover:bg-neutral-1 disabled:cursor-not-allowed disabled:opacity-50">
                      <Checkbox checked={on} />
                      <span>{o.label}</span>
                      {o.tag && <Badge tone="neutral" className="font-medium">{o.tag}</Badge>}
                    </button>
                  </li>
                )
              })}
              {!shown.length && <li className="px-3 py-2 text-sm text-muted">No results</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Figma "Checkbox Base".
export function Checkbox({ checked }: { checked: boolean }) {
  return (
    <span className={cn('grid size-4 shrink-0 place-items-center rounded-[4px] border transition-colors', checked ? 'border-primary bg-primary text-white' : 'border-neutral-400 bg-surface')}>
      {checked && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><Icon icon={Tick02Icon} size={12} strokeWidth={2.5} /></motion.span>}
    </span>
  )
}
