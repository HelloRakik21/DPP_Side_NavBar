import { ArrowUpDownIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

export interface Column<T> {
  key: string
  header: string
  cell: (row: T, index: number) => React.ReactNode
  className?: string // width / alignment for header and cells
  sortable?: boolean
}

export type SortDir = 'asc' | 'desc'

/*
 * Figma "Table Base": header row Blue/200 (#e1f1fe) with Blue/950 semibold labels,
 * 56px body rows with a bottom separator. Columns are fully configurable.
 */
export function DataTable<T>({ columns, rows, rowKey, sort, onSort, empty = 'No results found', onRowClick, className }: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  sort?: { key: string; dir: SortDir }
  onSort?: (key: string) => void
  empty?: React.ReactNode
  onRowClick?: (row: T) => void
  className?: string
}) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="bg-[#e1f1fe]">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn('h-11 px-4 font-semibold leading-5 whitespace-nowrap text-[#012d50]', c.className)}>
                {c.sortable ? (
                  <button type="button" onClick={() => onSort?.(c.key)} className="inline-flex items-center gap-2 hover:text-primary"
                    aria-label={`Sort by ${c.header}${sort?.key === c.key ? (sort.dir === 'asc' ? ', ascending' : ', descending') : ''}`}>
                    {c.header}
                    <motion.span animate={{ rotate: sort?.key === c.key && sort.dir === 'desc' ? 180 : 0 }} className="inline-flex"><Icon icon={ArrowUpDownIcon} /></motion.span>
                  </button>
                ) : c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {rows.map((r, i) => (
              <motion.tr key={rowKey(r)} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
                onClick={onRowClick ? () => onRowClick(r) : undefined}
                className={cn('h-14 border-b border-line text-[#020617] transition-colors hover:bg-[#f8fafc]', onRowClick && 'cursor-pointer')}>
                {columns.map((c) => <td key={c.key} className={cn('px-4 leading-5 whitespace-nowrap', c.className)}>{c.cell(r, i)}</td>)}
              </motion.tr>
            ))}
          </AnimatePresence>
          {!rows.length && (
            <tr><td colSpan={columns.length} className="h-28 px-4 text-center text-muted">{empty}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

// Two-digit serial numbers ("01", "02"…) as in every DPP table.
export const serial = (n: number) => String(n).padStart(2, '0')
