import { motion } from 'framer-motion'
import { useId } from 'react'
import { cn } from '../../lib/cn'

export interface TabItem<T extends string> { id: T; label: string; disabled?: boolean }

// shadcn "Tabs": Neutral/100 track, white active pill with shadow-sm. Active pill slides between tabs.
export function Tabs<T extends string>({ tabs, value, onChange, className, size = 'md' }: {
  tabs: TabItem<T>[]; value: T; onChange: (v: T) => void; className?: string; size?: 'sm' | 'md'
}) {
  const group = useId()
  return (
    <div role="tablist" className={cn('inline-flex w-fit items-center rounded-md bg-neutral-1 p-1', className)}>
      {tabs.map((t) => {
        const on = t.id === value
        return (
          <button key={t.id} type="button" role="tab" aria-selected={on} disabled={t.disabled} onClick={() => onChange(t.id)}
            className={cn('relative rounded-sm px-3 font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:text-[#cbd5e1]',
              size === 'md' ? 'py-1.5 text-sm leading-5' : 'py-1 text-xs leading-4',
              on ? 'text-ink' : 'text-muted hover:text-ink')}>
            {on && <motion.span layoutId={`tab-${group}`} className="absolute inset-0 rounded-sm bg-surface shadow-sm" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="relative">{t.label}</span>
          </button>
        )
      })}
    </div>
  )
}
