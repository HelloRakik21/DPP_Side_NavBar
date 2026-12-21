import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { FieldLabel } from './Field'

// Figma "Radio core": 16px circle, primary ring + dot when selected.
export function RadioDot({ checked }: { checked: boolean }) {
  return (
    <span className={cn('relative grid size-4 shrink-0 place-items-center rounded-full border transition-colors', checked ? 'border-primary' : 'border-neutral-400')}>
      {checked && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 30 }} className="size-2 rounded-full bg-primary" />}
    </span>
  )
}

interface Option<T extends string> { value: T; label: string }

// Radio option inside a bordered box (Choose layout, Logo alignment).
export function RadioBoxGroup<T extends string>({ name, value, options, onChange }: { name: string; value: T; options: Option<T>[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-4">
      {options.map((o) => (
        <label key={o.value} className={cn('flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 transition-colors',
          value === o.value ? 'border-line bg-surface' : 'border-line hover:bg-neutral-1')}>
          <input type="radio" name={name} className="sr-only peer" checked={value === o.value} onChange={() => onChange(o.value)} />
          <span className="peer-focus-visible:outline-2 peer-focus-visible:outline-primary rounded-full"><RadioDot checked={value === o.value} /></span>
          <span className="text-sm font-medium leading-6 text-ink">{o.label}</span>
        </label>
      ))}
    </div>
  )
}

// Plain radio with a label and optional content under it (theme colour swatches).
export function RadioOption({ name, checked, label, onSelect, children }: { name: string; checked: boolean; label: string; onSelect: () => void; children?: React.ReactNode }) {
  return (
    <label className="flex w-32 cursor-pointer flex-col gap-2">
      <span className="flex items-center gap-2">
        <input type="radio" name={name} className="sr-only peer" checked={checked} onChange={onSelect} />
        <span className="rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-primary"><RadioDot checked={checked} /></span>
        <span className="text-sm font-medium leading-6 text-ink">{label}</span>
      </span>
      {children}
    </label>
  )
}

// Selectable bordered card with a radio dot (choose a schema, choose a credential).
export function RadioCard({ checked, onSelect, children }: { checked: boolean; onSelect: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={checked} onClick={onSelect}
      className={cn('flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors', checked ? 'border-primary bg-[#f2f9ff]' : 'border-line hover:bg-neutral-1')}>
      <span className="mt-0.5"><RadioDot checked={checked} /></span>
      {children}
    </button>
  )
}

// Inline radio group with a label above (For DPP, Access control level, Granularity level).
export function RadioRow<T extends string>({ name, label, value, options, onChange, required }: {
  name: string; label: string; value: T; options: readonly T[]; onChange: (v: T) => void; required?: boolean
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <FieldLabel required={required}>{label}</FieldLabel>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-x-5 gap-y-3">
        {options.map((o) => (
          <label key={o} className="flex cursor-pointer items-center gap-2">
            <input type="radio" name={name} className="peer sr-only" checked={value === o} onChange={() => onChange(o)} />
            <span className="rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-primary"><RadioDot checked={value === o} /></span>
            <span className="text-sm leading-6 text-ink">{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
