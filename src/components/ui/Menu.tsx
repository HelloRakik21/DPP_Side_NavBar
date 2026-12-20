import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { Icon, type IconSvg } from './Icon'

export interface MenuItem {
  label: string
  icon?: IconSvg
  danger?: boolean
  disabled?: boolean
  onSelect?: () => void
  items?: MenuItem[] // sub menu
}

export function useOutside(ref: React.RefObject<HTMLElement | null>, onOut: () => void, active = true) {
  useEffect(() => {
    if (!active) return
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onOut() }
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onOut()
    document.addEventListener('mousedown', h)
    document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k) }
  }, [ref, onOut, active])
}

function MenuList({ items, close, subLeft }: { items: MenuItem[]; close: () => void; subLeft?: boolean }) {
  const [sub, setSub] = useState<number | null>(null)
  return (
    <ul role="menu" className="min-w-[128px] rounded-md border border-line bg-surface p-1 shadow-lg">
      {items.map((it, i) => (
        <li key={it.label} className="relative" onMouseEnter={() => setSub(it.items ? i : null)}>
          <button type="button" role="menuitem" disabled={it.disabled}
            onClick={() => { if (it.items) { setSub(sub === i ? null : i); return } it.onSelect?.(); close() }}
            className={cn('flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm leading-5 whitespace-nowrap transition-colors hover:bg-neutral-1 disabled:opacity-50',
              it.danger ? 'text-[#ef4444]' : 'text-ink')}>
            {it.icon && <Icon icon={it.icon} size={16} />}
            <span className="flex-1">{it.label}</span>
            {it.items && <Icon icon={ArrowRight01Icon} size={16} />}
          </button>
          <AnimatePresence>
            {it.items && sub === i && (
              <motion.div initial={{ opacity: 0, x: subLeft ? 4 : -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className={cn('absolute top-0 z-50', subLeft ? 'right-full pr-1' : 'left-full pl-1')}>
                <MenuList items={it.items} close={close} subLeft={subLeft} />
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  )
}

// shadcn "Dropdown menu": any trigger, items with icon, danger tone and one level of sub menu.
export function Menu({ trigger, items, align = 'end', side = 'bottom', className }: {
  trigger: (props: { open: boolean; toggle: () => void }) => React.ReactNode; items: MenuItem[]; align?: 'start' | 'end'; side?: 'top' | 'bottom'; className?: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useOutside(ref, () => setOpen(false), open)
  return (
    <div ref={ref} className={cn('relative inline-flex', className)}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }}
            className={cn('absolute z-50', side === 'bottom' ? 'top-full mt-1' : 'bottom-full mb-1', align === 'end' ? 'right-0' : 'left-0')}>
            <MenuList items={items} close={() => setOpen(false)} subLeft={align === 'end'} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
