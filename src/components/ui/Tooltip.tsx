import { AnimatePresence, motion } from 'framer-motion'
import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/cn'

const GAP = 4 // space between trigger and arrow tip
const ARROW = 6
const EDGE = 8

/*
 * Figma "Tooltip" (node 99:63802): white card, 1px #e2e8f0 border, 8px radius, 12/14.5 medium centred text,
 * Shadow/xl, and a 16x6 arrow pointing at the trigger. Wraps any trigger.
 * Rendered in a portal at the trigger's position, so a table cell's nowrap or overflow can't affect it.
 * Text always wraps inside the card (max 240px) and the card is kept inside the window.
 */
export function Tooltip({ text, children, side = 'top', className, tone = 'light', width = 240 }: {
  text: React.ReactNode; children: React.ReactNode; side?: 'top' | 'bottom'; className?: string
  tone?: 'light' | 'dark'; width?: number
}) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ left: number; top: number; place: 'top' | 'bottom'; arrow: number } | null>(null)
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
    // arrow points at the trigger's centre even when the card is pushed in from a window edge
    const arrow = Math.min(Math.max(t.left + t.width / 2 - left, 14), w - 14)
    setPos({ left, top, place, arrow })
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
              className={cn('pointer-events-none fixed z-[70] flex w-max flex-col items-center drop-shadow-[0_10px_15px_rgb(0_0_0/0.10)]', (pos?.place ?? side) === 'top' ? 'pb-[6px]' : 'pt-[6px]')}>
              <span className={cn('block whitespace-normal break-words rounded-lg px-3 py-2 text-center text-xs font-medium leading-[14.5px]',
                tone === 'light' ? 'border border-[#e2e8f0] bg-white text-[#1e2a3b]' : 'bg-core-dark text-white')}>
                {text}
              </span>
              <svg width="16" height={ARROW + 1} viewBox="0 0 16 7" aria-hidden className={cn('absolute -translate-x-1/2', (pos?.place ?? side) === 'top' ? 'bottom-0' : 'top-0 rotate-180')}
                style={{ left: pos?.arrow ?? '50%' }}>
                <path d="M0 0.5 L8 6.5 L16 0.5" className={tone === 'light' ? 'fill-white stroke-[#e2e8f0]' : 'fill-core-dark stroke-none'} strokeWidth="1" />
                <rect x="1" y="0" width="14" height="1" className={tone === 'light' ? 'fill-white' : 'fill-core-dark'} />
              </svg>
            </motion.span>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </span>
  )
}
