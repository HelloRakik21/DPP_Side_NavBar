import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { cn } from '../../lib/cn'

// Figma "Tooltip": white card, shadow-lg, xs text, arrow below. Wraps any trigger.
export function Tooltip({ text, children, side = 'top', className }: { text: React.ReactNode; children: React.ReactNode; side?: 'top' | 'bottom'; className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <span className={cn('relative inline-flex', className)} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
      {children}
      <AnimatePresence>
        {open && (
          <motion.span role="tooltip" initial={{ opacity: 0, y: side === 'top' ? 4 : -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
            className={cn('absolute left-1/2 z-40 w-max max-w-[216px] -translate-x-1/2 rounded-md border border-line bg-surface px-3 py-1.5 text-center text-xs leading-4 text-ink shadow-lg',
              side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2')}>
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
