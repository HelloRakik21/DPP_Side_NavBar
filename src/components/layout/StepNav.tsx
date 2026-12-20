import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'

export interface Step<T extends string> { id: T; label: string }

// Left side navigation of the passport set-up flow: stacked 40px buttons, 10px apart, 174px wide.
export function StepNav<T extends string>({ steps, active, onSelect }: { steps: Step<T>[]; active: T; onSelect: (id: T) => void }) {
  return (
    <nav aria-label="Passport set-up" className="sticky top-[88px] flex w-[174px] shrink-0 flex-col gap-2.5 self-start">
      {steps.map((s) => {
        const on = s.id === active
        return (
          <motion.button key={s.id} type="button" whileTap={{ scale: 0.98 }} onClick={() => onSelect(s.id)} aria-current={on ? 'step' : undefined}
            className={cn('relative flex min-w-20 items-center overflow-hidden rounded-md border px-3 py-2 text-left text-sm font-medium leading-6 transition-colors cursor-pointer',
              on ? 'border-transparent text-white' : 'border-line bg-surface text-ink hover:bg-neutral-1')}>
            {on && <motion.span layoutId="step-active" className="absolute inset-0 bg-primary" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="relative whitespace-nowrap px-1">{s.label}</span>
          </motion.button>
        )
      })}
    </nav>
  )
}
