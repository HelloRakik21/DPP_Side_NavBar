import { ArrowLeft01Icon, ArrowRight01Icon, MoreHorizontalIcon, UnfoldMoreIcon } from '@hugeicons/core-free-icons'
import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

function pages(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  if (current <= 4) return [1, 2, 3, 4, 5, 6, '…', total]
  if (current >= total - 3) return [1, '…', total - 5, total - 4, total - 3, total - 2, total - 1, total]
  return [1, '…', current - 1, current, current + 1, '…', total]
}

// Figma "Pagination/base": Previous, numbered 40px pages (active Brand primary), ellipsis, Next.
export function Pagination({ page, total, onChange }: { page: number; total: number; onChange: (p: number) => void }) {
  const last = Math.max(1, total)
  return (
    <nav aria-label="Pagination" className="flex items-center gap-1">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className="flex h-10 items-center gap-1 rounded-md px-3 text-sm font-medium text-ink hover:bg-neutral-1 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:hover:bg-transparent">
        <Icon icon={ArrowLeft01Icon} /> Previous
      </button>
      {pages(page, last).map((p, i) => p === '…'
        ? <span key={`e${i}`} className="grid size-10 place-items-center text-ink"><Icon icon={MoreHorizontalIcon} /></span>
        : (
          <motion.button key={p} type="button" whileTap={{ scale: 0.94 }} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined}
            className={cn('relative grid size-10 place-items-center rounded-md text-sm font-medium transition-colors', p === page ? 'text-white' : 'text-ink hover:bg-neutral-1')}>
            {p === page && <motion.span layoutId="page-active" className="absolute inset-0 rounded-md bg-[#259afb]" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="relative">{p}</span>
          </motion.button>
        ))}
      <button type="button" disabled={page >= last} onClick={() => onChange(page + 1)} className="flex h-10 items-center gap-1 rounded-md px-3 text-sm font-medium text-ink hover:bg-neutral-1 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:hover:bg-transparent">
        Next <Icon icon={ArrowRight01Icon} />
      </button>
    </nav>
  )
}

// "Rows per page" select used under field tables.
export function RowsPerPage({ value, onChange, options = [5, 10, 20, 50] }: { value: number; onChange: (n: number) => void; options?: number[] }) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium text-ink">
      Rows per page
      <span className="relative flex h-9 items-center rounded-md border border-line bg-surface shadow-sm">
        <select value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-full appearance-none bg-transparent pl-3 pr-8 text-sm outline-none">
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <Icon icon={UnfoldMoreIcon} className="pointer-events-none absolute right-2 text-icon" />
      </span>
    </label>
  )
}
