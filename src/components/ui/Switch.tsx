import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'

// Figma "Switch Base" md: 44x24, primary when on, Neutral/300 when off, white knob with shadow.
export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={cn('relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-primary justify-end' : 'bg-neutral-300 justify-start')}>
      <motion.span layout transition={{ type: 'spring', stiffness: 700, damping: 35 }}
        className="block size-5 rounded-full bg-white shadow-[0_1px_3px_#0000001a,0_1px_2px_#0000000f]" />
    </button>
  )
}

// Row used across the form: semibold 16px title on the left, switch on the right.
export function SwitchRow({ title, checked, onChange, size = 'lg' }: { title: string; checked: boolean; onChange: (v: boolean) => void; size?: 'lg' | 'sm' }) {
  return (
    <div className="flex w-full items-center gap-6">
      <span className={cn('flex-1 text-ink', size === 'lg' ? 'text-base font-semibold leading-[27px]' : 'text-sm font-medium leading-6')}>{title}</span>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  )
}
