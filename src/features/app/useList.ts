import { useMemo, useState } from 'react'
import type { SortDir } from '../../components/ui'

/*
 * Search + facet filters + sort + pagination for any table. Pass the rows and how to read them;
 * get back the visible page and the controls' state.
 */
export function useList<T>(rows: T[], opts: {
  search: (r: T) => string
  facets?: Record<string, (r: T) => string>
  sorters?: Record<string, (r: T) => string | number>
  pageSize?: number
  initialSort?: { key: string; dir: SortDir }
}) {
  const [q, setQ] = useState('')
  const [filters, setFilters] = useState<Record<string, string[]>>({})
  const [sort, setSort] = useState(opts.initialSort)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(opts.pageSize ?? 10)

  const filtered = useMemo(() => {
    let out = rows.filter((r) => opts.search(r).toLowerCase().includes(q.trim().toLowerCase()))
    for (const [k, vals] of Object.entries(filters)) if (vals.length && opts.facets?.[k]) out = out.filter((r) => vals.includes(opts.facets![k](r)))
    if (sort && opts.sorters?.[sort.key]) {
      const get = opts.sorters[sort.key]
      out = [...out].sort((a, b) => (get(a) > get(b) ? 1 : get(a) < get(b) ? -1 : 0) * (sort.dir === 'asc' ? 1 : -1))
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, q, filters, sort])

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages)
  const start = (current - 1) * pageSize
  return {
    q, setQ: (v: string) => { setQ(v); setPage(1) },
    filter: (k: string) => filters[k] ?? [],
    setFilter: (k: string, v: string[]) => { setFilters((f) => ({ ...f, [k]: v })); setPage(1) },
    sort, toggleSort: (key: string) => setSort((s) => (s?.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' })),
    page: current, setPage, pages, pageSize, setPageSize: (n: number) => { setPageSize(n); setPage(1) },
    rows: filtered.slice(start, start + pageSize),
    total: filtered.length, from: filtered.length ? start + 1 : 0, to: Math.min(start + pageSize, filtered.length),
  }
}
