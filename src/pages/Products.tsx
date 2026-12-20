import { Delete02Icon, Download04Icon, Edit02Icon, MoreHorizontalIcon, ViewIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/layout/AppShell'
import {
  Breadcrumb, Button, Card, DataTable, FilterButton, Icon, Menu, Modal, Pagination, SearchInput, StatusBadge, TableToolbar, ViewButton, serial, useToast, type Column,
} from '../components/ui'
import { fmtDate, useApp, type Product } from '../features/app/store'
import { useList } from '../features/app/useList'
import { CreateProductModal } from './CreateProductModal'

// Reusable "…" row action trigger.
export function RowMenuTrigger({ toggle, open }: { toggle: () => void; open: boolean }) {
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); toggle() }} aria-label="Actions" aria-expanded={open}
      className="grid size-8 place-items-center rounded-md text-ink hover:bg-neutral-1"><Icon icon={MoreHorizontalIcon} /></button>
  )
}

export function ProductsPage() {
  const products = useApp((s) => s.products)
  const deleteProduct = useApp((s) => s.deleteProduct)
  const navigate = useNavigate()
  const toast = useToast((s) => s.push)
  const [creating, setCreating] = useState(false)
  const [removing, setRemoving] = useState<Product | null>(null)
  const [hidden, setHidden] = useState<string[]>([])
  const list = useList(products, {
    search: (p) => p.name, facets: { status: (p) => p.status },
    sorters: { createdAt: (p) => p.createdAt },
  })

  const columns: Column<Product>[] = [
    { key: 'sl', header: 'Sl. No.', className: 'w-[92px]', cell: (_, i) => serial(list.from + i) },
    { key: 'name', header: 'Product Name', cell: (p) => p.name },
    { key: 'createdAt', header: 'Creation date', sortable: true, className: 'w-[26%]', cell: (p) => fmtDate(p.createdAt) },
    { key: 'status', header: 'Status', className: 'w-[19%]', cell: (p) => <StatusBadge status={p.status} /> },
    {
      key: 'actions', header: 'Actions', className: 'w-[110px] text-center', cell: (p) => (
        <Menu trigger={RowMenuTrigger} items={[
          { label: 'Edit', icon: Edit02Icon, onSelect: () => navigate(`/reo/products/${p.id}`) },
          { label: 'View', icon: ViewIcon, onSelect: () => navigate(`/reo/products/${p.id}/passport`) },
          { label: 'Delete', icon: Delete02Icon, danger: true, onSelect: () => setRemoving(p) },
          { label: 'Export', icon: Download04Icon, items: [
            { label: 'PDF', onSelect: () => toast(`${p.name} exported as PDF`) },
            { label: 'JSON', onSelect: () => toast(`${p.name} exported as JSON`) },
          ] },
        ]} />
      ),
    },
  ]
  const shown = columns.filter((c) => !hidden.includes(c.key))

  return (
    <div className="flex flex-col gap-4 pb-8">
      <PageHeader title="All products" breadcrumb={<Breadcrumb items={[{ label: 'Passport Inventory' }, { label: 'Products' }]} />}
        actions={<Button variant="accent" size="md" onClick={() => setCreating(true)}>Create product</Button>} />
      <div className="px-4">
        <Card>
          <TableToolbar right={<ViewButton columns={[{ key: 'createdAt', label: 'Creation date' }, { key: 'status', label: 'Status' }]} hidden={hidden} onChange={setHidden} />}>
            <SearchInput value={list.q} onChange={list.setQ} placeholder="Search here..." />
            <FilterButton label="Status" options={['Completed', 'Draft']} values={list.filter('status')} onChange={(v) => list.setFilter('status', v)} />
          </TableToolbar>
          <div className="px-4">
            <DataTable columns={shown} rows={list.rows} rowKey={(p) => p.id} sort={list.sort} onSort={list.toggleSort} empty="No products match your search" />
          </div>
          <div className="flex items-center justify-between gap-4 p-4">
            <p className="text-sm text-ink">Showing {list.from}-{list.to} of {list.total} products</p>
            <Pagination page={list.page} total={list.pages} onChange={list.setPage} />
          </div>
        </Card>
      </div>
      <CreateProductModal open={creating} onClose={() => setCreating(false)} />
      <Modal open={!!removing} onClose={() => setRemoving(null)} title="Delete product?" description={`${removing?.name ?? ''} and its passport will be removed. This can't be undone.`}
        footer={<><Button variant="outline" onClick={() => setRemoving(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => { deleteProduct(removing!.id); toast('Product deleted'); setRemoving(null) }}>Delete</Button></>} />
    </div>
  )
}
