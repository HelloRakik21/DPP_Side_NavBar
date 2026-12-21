import { AnimatePresence, motion } from 'framer-motion'
import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/cn'

const GAP = 8
const EDGE = 8

/*
 * Figma "Tooltip": white card, shadow-lg, xs text. Wraps any trigger.
 * Rendered in a portal at the trigger's position, so a table cell's nowrap or overflow can't affect it.
 * Text always wraps inside the card (max 240px) and the card is kept inside the window.
 */
export function Tooltip({ text, children, side = 'top', className, tone = 'light', width = 240 }: {
  text: React.ReactNode; children: React.ReactNode; side?: 'top' | 'bottom'; className?: string
  tone?: 'light' | 'dark'; width?: number
}) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ left: number; top: number; place: 'top' | 'bottom' } | null>(null)
  const trigger = useRef<HTMLSpanElement>(null)
  const tip = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    if (!open || !trigger.current || !tip.current) return
    const t = trigger.current.getBoundingClientRect()
    const w = tip.current.offsetWidth
    const h = tip.current.offsetHeight
    let place = side
    if (place === 'top' && t.top - h - GAP < EDGE) place = 'bottom'
    else if (place === 'bottom' && t.bottom + h + GAP > window.innerHeight - EDGE) place = 'top'
    const left = Math.min(Math.max(t.left + t.width / 2 - w / 2, EDGE), window.innerWidth - w - EDGE)
    const top = place === 'top' ? t.top - h - GAP : t.bottom + GAP
    setPos({ left, top, place })
  }, [open, side, text])
  const show = () => setOpen(true)
  const hide = () => { setOpen(false); setPos(null) }
  return (
    <span ref={trigger} className={cn('relative inline-flex', className)} onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {children}
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.span ref={tip} role="tooltip" style={{ left: pos?.left ?? -9999, top: pos?.top ?? 0, maxWidth: width }}
              initial={{ opacity: 0, y: (pos?.place ?? side) === 'top' ? 4 : -4 }} animate={{ opacity: pos ? 1 : 0, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
              className={cn('pointer-events-none fixed z-[70] block w-max whitespace-normal break-words rounded-md px-3 py-1.5 text-left text-xs font-normal leading-4 shadow-lg',
                tone === 'light' ? 'border border-line bg-surface text-ink' : 'bg-core-dark py-2 text-white')}>
              {text}
            </motion.span>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </span>
  )
}
