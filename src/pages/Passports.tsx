import { Alert02Icon, Copy01Icon, Download04Icon, ViewIcon } from '@hugeicons/core-free-icons'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/layout/AppShell'
import { Breadcrumb, Card, DataTable, FilterButton, Icon, Menu, Pagination, SearchInput, StatusBadge, TableToolbar, Tooltip, serial, useToast, type Column } from '../components/ui'
import { useApp, type Passport } from '../features/app/store'
import { useList } from '../features/app/useList'
import { RowMenuTrigger } from './Products'

// Passport id + product + status columns, shared by the Passports page and the dashboard.
export function passportColumns(offset: number, onView: (p: Passport) => void, toast: (m: string) => void): Column<Passport>[] {
  return [
    { key: 'sl', header: 'Sl. No.', className: 'w-[92px]', cell: (_, i) => serial(offset + i) },
    { key: 'id', header: 'Id', className: 'w-[40%]', cell: (p) => <span className="font-normal">{p.id}</span> },
    { key: 'product', header: 'Product name', cell: (p) => p.productName },
    {
      key: 'status', header: 'Status', className: 'w-[23%]', cell: (p) => (
        <span className="flex items-center gap-1">
          <StatusBadge status={p.status} />
          {p.warning && <Tooltip text="The template behind this passport has a newer published version."><Icon icon={Alert02Icon} size={20} className="text-[#ea580c]" /></Tooltip>}
        </span>
      ),
    },
    {
      key: 'actions', header: 'Actions', className: 'w-[110px] text-center', cell: (p) => (
        <Menu trigger={RowMenuTrigger} items={[
          { label: 'View', icon: ViewIcon, onSelect: () => onView(p) },
          { label: 'Copy link', icon: Copy01Icon, onSelect: () => toast('Passport link copied') },
          { label: 'Export', icon: Download04Icon, items: [{ label: 'PDF', onSelect: () => toast('Passport exported as PDF') }, { label: 'JSON', onSelect: () => toast('Passport exported as JSON') }] },
        ]} />
      ),
    },
  ]
}

export function PassportsPage() {
  const passports = useApp((s) => s.passports)
  const navigate = useNavigate()
  const toast = useToast((s) => s.push)
  const list = useList(passports, { search: (p) => `${p.id} ${p.productName}`, facets: { status: (p) => p.status } })
  return (
    <div className="flex flex-col gap-4 pb-8">
      <PageHeader title="All passports" breadcrumb={<Breadcrumb items={[{ label: 'Passport Inventory' }, { label: 'Passports' }]} />} />
      <div className="px-4">
        <Card>
          <TableToolbar>
            <SearchInput value={list.q} onChange={list.setQ} placeholder="Search here..." />
            <FilterButton label="Status" options={['Published', 'Draft']} values={list.filter('status')} onChange={(v) => list.setFilter('status', v)} />
          </TableToolbar>
          <div className="px-4">
            <DataTable columns={passportColumns(list.from, (p) => navigate(`/reo/products/${p.productId}/passport`), toast)} rows={list.rows} rowKey={(p) => p.id} empty="No passports match your search" />
          </div>
          <div className="flex items-center justify-between gap-4 p-4">
            <p className="text-sm text-ink">Showing {list.from}-{list.to} of {list.total} passports</p>
            <Pagination page={list.page} total={list.pages} onChange={list.setPage} />
          </div>
        </Card>
      </div>
    </div>
  )
}
