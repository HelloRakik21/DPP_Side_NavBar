import { Copy01Icon, Delete02Icon, Download04Icon, Edit02Icon, InformationCircleIcon } from '@hugeicons/core-free-icons'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/layout/AppShell'
import {
  Button, Card, DataTable, FilterButton, Icon, Input, Modal, Pagination, SearchInput, Select, StatusBadge, TableToolbar, Tooltip, ViewButton, serial, useToast, type Column, type IconSvg,
} from '../components/ui'
import { cn } from '../lib/cn'
import { draftVersion, fmtDate, latestPublished, templateStatus, useApp, type Template } from '../features/app/store'
import { useList } from '../features/app/useList'

// Figma "Icon Button" (32px, outline) used in table action cells.
export function TableIconButton({ icon, label, onClick, danger }: { icon: IconSvg; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <Tooltip text={label}>
      <motion.button type="button" whileTap={{ scale: 0.92 }} aria-label={label} onClick={(e) => { e.stopPropagation(); onClick() }}
        className={cn('grid size-8 place-items-center rounded-md border border-line bg-surface hover:bg-neutral-1', danger ? 'text-[#d72b2b]' : 'text-ink')}>
        <Icon icon={icon} />
      </motion.button>
    </Tooltip>
  )
}

const industries = ['Battery', 'Furniture', 'Textile', 'Automobile', 'Automotive', 'Plastic', 'EEE']

function CreateTemplateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useApp((s) => s.createTemplate)
  const navigate = useNavigate()
  const toast = useToast((s) => s.push)
  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('')
  const [variant, setVariant] = useState('')
  const ok = name.trim() && industry
  const close = () => { setName(''); setIndustry(''); setVariant(''); onClose() }
  const submit = () => {
    if (!ok) return
    const id = create({ name: name.trim(), industry, variant: variant.trim() || '-' })
    toast('Template created as draft v1')
    close()
    navigate(`/cam/templates/${id}`)
  }
  return (
    <Modal open={open} onClose={close} title="Create a template" description="Templates start as a draft (v1). Publish to let products use it."
      footer={<><Button variant="outline" onClick={close}>Cancel</Button><Button variant="primary" disabled={!ok} onClick={submit}>Create</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Template name" required autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Battery 101" />
        <Select label="Industry" value={industry} onChange={setIndustry} options={industries.map((v) => ({ value: v, label: v }))} />
        <Input label="Product variant" value={variant} onChange={(e) => setVariant(e.target.value)} placeholder="e.g. EV-1800 (NMC, 54 kWh)" />
      </div>
    </Modal>
  )
}

// CAM "Template list" (Figma 79:47553): versions, draft-in-progress hint, row actions.
export function TemplatesPage() {
  const { templates, duplicateTemplate, deleteTemplate, startDraft } = useApp()
  const navigate = useNavigate()
  const toast = useToast((s) => s.push)
  const [creating, setCreating] = useState(false)
  const [removing, setRemoving] = useState<Template | null>(null)
  const [hidden, setHidden] = useState<string[]>([])
  const list = useList(templates, {
    search: (t) => `${t.name} ${t.variant}`, facets: { industry: (t) => t.industry, status: (t) => templateStatus(t) },
  })
  const edit = (t: Template) => { startDraft(t.id); navigate(`/cam/templates/${t.id}`) }

  const columns: Column<Template>[] = [
    { key: 'sl', header: 'Sl. No.', className: 'w-[72px]', cell: (_, i) => serial(list.from + i) },
    { key: 'name', header: 'Template name', cell: (t) => <span className="block max-w-[136px] truncate">{t.name}</span> },
    { key: 'industry', header: 'Industry', cell: (t) => t.industry },
    { key: 'variant', header: 'Product variant', cell: (t) => <span className="block max-w-[150px] truncate">{t.variant}</span> },
    { key: 'version', header: 'Latest version', cell: (t) => (t.versions.length === 0 || (t.versions.length === 1 && t.versions[0].status === 'Draft') ? 'Not versioned yet' : `v${t.versions[0].n}`) },
    { key: 'createdAt', header: 'Creation date', cell: (t) => <span className="block max-w-[136px] truncate">{fmtDate(t.createdAt)}</span> },
    {
      key: 'status', header: 'Status', cell: (t) => {
        const d = draftVersion(t), p = latestPublished(t)
        return (
          <span className="flex items-center gap-1">
            <StatusBadge status={templateStatus(t)} />
            {d && p && <Tooltip text={`Draft v${d.n} in progress. v${p.n} stays live until the draft is published.`}><Icon icon={InformationCircleIcon} size={24} className="text-[#ea580c]" /></Tooltip>}
          </span>
        )
      },
    },
    {
      key: 'actions', header: 'Actions', className: 'w-[128px]', cell: (t) => (
        <span className="flex gap-2">
          <TableIconButton icon={Edit02Icon} label="Edit" onClick={() => edit(t)} />
          <TableIconButton icon={Copy01Icon} label="Duplicate" onClick={() => { duplicateTemplate(t.id); toast(`${t.name} duplicated`) }} />
          {templateStatus(t) === 'Published'
            ? <TableIconButton icon={Download04Icon} label="Download" onClick={() => toast(`${t.name} downloaded`)} />
            : <TableIconButton icon={Delete02Icon} label="Delete" danger onClick={() => setRemoving(t)} />}
        </span>
      ),
    },
  ]
  const toggleable = [{ key: 'industry', label: 'Industry' }, { key: 'variant', label: 'Product variant' }, { key: 'version', label: 'Latest version' }, { key: 'createdAt', label: 'Creation date' }]

  return (
    <div className="flex flex-col gap-4 pb-8">
      <PageHeader title="Template list" actions={<Button variant="primary" className="w-40" onClick={() => setCreating(true)}>Create a template</Button>} />
      <div className="pl-4">
        <Card>
          <TableToolbar right={<ViewButton columns={toggleable} hidden={hidden} onChange={setHidden} />}>
            <SearchInput value={list.q} onChange={list.setQ} />
            <FilterButton label="Industry" options={industries} values={list.filter('industry')} onChange={(v) => list.setFilter('industry', v)} />
            <FilterButton label="Status" options={['Published', 'Draft']} values={list.filter('status')} onChange={(v) => list.setFilter('status', v)} />
          </TableToolbar>
          <div className="px-4">
            <DataTable columns={columns.filter((c) => !hidden.includes(c.key))} rows={list.rows} rowKey={(t) => t.id} empty="No templates match your search" />
          </div>
          <div className="flex items-center justify-end gap-4 p-4">
            <Pagination page={list.page} total={list.pages} onChange={list.setPage} />
          </div>
        </Card>
      </div>
      <CreateTemplateModal open={creating} onClose={() => setCreating(false)} />
      <Modal open={!!removing} onClose={() => setRemoving(null)} title="Delete template?" description={`${removing?.name ?? ''} is a draft and will be removed. This can't be undone.`}
        footer={<><Button variant="outline" onClick={() => setRemoving(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => { deleteTemplate(removing!.id); toast('Template deleted'); setRemoving(null) }}>Delete</Button></>} />
    </div>
  )
}
