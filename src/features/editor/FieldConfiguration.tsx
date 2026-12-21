import {
  AddSquareIcon, Alert02Icon, ArrowDown01Icon, Copy01Icon, Delete02Icon, DragDropVerticalIcon, Edit02Icon, Link01Icon, MoreVerticalIcon, ArrowAllDirectionIcon, PlusSignIcon, Search01Icon,
} from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, Reorder, useDragControls } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import { RowMenuTrigger } from '../../pages/Products'
import {
  Badge, Button, Card, DataTable, Drawer, EmptyState, FilterButton, Icon, IconBadge, Menu, Modal, Pagination, RadioCard, RowsPerPage, SearchEmptyIcon, blankClick, SearchInput, StatusBadge, Tabs, ViewButton, serial, useOutside, useToast, type Column, type MenuItem,
} from '../../components/ui'
import { cn } from '../../lib/cn'
import { newId, type FieldDef, type Section, type SubSection } from '../app/schema'
import { useApp, useSchema } from '../app/store'
import { useList } from '../app/useList'
import { FieldDrawer } from './FieldDrawer'
import { Localisation } from './Localisation'
import { NameModal } from './NameModal'
import { sectionIcon } from './sectionIcons'

type Mode = 'product' | 'template'

const kebab = ({ toggle, open }: { toggle: () => void; open: boolean }) => (
  <button type="button" onClick={(e) => { e.stopPropagation(); toggle() }} aria-label="More" aria-expanded={open} className="grid size-6 place-items-center rounded-md text-icon hover:bg-neutral-1">
    <Icon icon={MoreVerticalIcon} />
  </button>
)
const squareKebab = ({ toggle, open }: { toggle: () => void; open: boolean }) => (
  <button type="button" onClick={toggle} aria-label="More" aria-expanded={open} className="grid size-10 place-items-center rounded-md border border-line bg-surface text-ink hover:bg-neutral-1">
    <Icon icon={MoreVerticalIcon} />
  </button>
)

// Fields table inside an expanded sub-section card: search, field/data type filters, view, rows per page.
function FieldsTable({ sub, mode, readOnly, onEdit, onDelete }: { sub: SubSection; mode: Mode; readOnly: boolean; onEdit: (f: FieldDef) => void; onDelete: (f: FieldDef) => void }) {
  const [hidden, setHidden] = useState<string[]>([])
  const list = useList(sub.fields, { search: (f) => f.label, facets: { fieldType: (f) => f.fieldType, dataType: (f) => f.dataType }, pageSize: 10 })
  const fieldTypes = useMemo(() => [...new Set(sub.fields.map((f) => f.fieldType))], [sub.fields])
  const dataTypes = useMemo(() => [...new Set(sub.fields.map((f) => f.dataType))], [sub.fields])
  const none = mode === 'product' ? 'Not available' : '-'
  const columns: Column<FieldDef>[] = [
    { key: 'sl', header: 'Sl. No.', className: 'w-[80px] pl-6', cell: (_, i) => serial(list.from + i) },
    { key: 'label', header: 'Field label name', cell: (f) => <span className="block max-w-[260px] truncate">{f.label}</span> },
    { key: 'fieldType', header: 'Field type', cell: (f) => (mode === 'template' && f.fieldType === 'Date' ? 'Date picker' : f.fieldType) },
    { key: 'options', header: 'Options', cell: (f) => f.options.length ? <span className="flex flex-wrap gap-1">{f.options.map((o) => <Badge key={o}>{o}</Badge>)}</span> : <span className="text-muted">{none}</span> },
    { key: 'dataType', header: 'Data type', cell: (f) => (mode === 'template' && f.dataType === 'Date' ? '-' : f.dataType) },
    { key: 'dpp', header: 'For DPP', cell: (f) => <StatusBadge status={f.mandatory ? 'Mandatory' : 'Optional'} /> },
    { key: 'unit', header: mode === 'template' ? 'U' : 'Unit', className: 'w-[72px]', cell: (f) => f.unit || '-' },
    {
      key: 'actions', header: 'Actions', className: 'w-[96px] text-center', cell: (f) => readOnly ? <span className="text-muted">···</span> : (
        <Menu trigger={RowMenuTrigger} items={[{ label: 'Edit', icon: Edit02Icon, onSelect: () => onEdit(f) }, { label: 'Delete', icon: Delete02Icon, danger: true, onSelect: () => onDelete(f) }]} />
      ),
    },
  ]
  return (
    <div className="rounded-lg border border-line">
      <div className="flex items-center gap-2 bg-[#f8fafc] p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <SearchInput value={list.q} onChange={list.setQ} placeholder="Search here" className="bg-surface" />
          <FilterButton label="Field type" options={fieldTypes} values={list.filter('fieldType')} onChange={(v) => list.setFilter('fieldType', v)} />
          <FilterButton label="Data type" options={dataTypes} values={list.filter('dataType')} onChange={(v) => list.setFilter('dataType', v)} />
        </div>
        <ViewButton columns={[{ key: 'fieldType', label: 'Field type' }, { key: 'options', label: 'Options' }, { key: 'dataType', label: 'Data type' }, { key: 'dpp', label: 'For DPP' }, { key: 'unit', label: 'Unit' }]} hidden={hidden} onChange={setHidden} />
      </div>
      <div className="px-4"><DataTable columns={columns.filter((c) => !hidden.includes(c.key))} rows={list.rows} rowKey={(f) => f.id}
        empty={<span className="flex flex-col items-center gap-2 py-6"><SearchEmptyIcon /><span className="text-sm text-muted">{sub.fields.length ? 'No field matches your search' : "There's no data field"}</span></span>} /></div>
      {mode === 'product' && list.total > 0 && (
        <div className="flex items-center justify-between gap-4 p-4">
          <p className="text-sm text-ink">Showing {list.from}-{list.to} of {list.total} items</p>
          <div className="flex items-center gap-4"><RowsPerPage value={list.pageSize} onChange={list.setPageSize} /><Pagination page={list.page} total={list.pages} onChange={list.setPage} /></div>
        </div>
      )}
      {mode === 'template' && list.pages > 1 && <div className="flex justify-end p-4"><Pagination page={list.page} total={list.pages} onChange={list.setPage} /></div>}
    </div>
  )
}

// Figma "Move" popover: searchable list of sections; picking one moves the sub-section there.
function MoveMenu({ sections, current, disabled, onPick }: { sections: Section[]; current: string; disabled: boolean; onPick: (s: Section) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  useOutside(ref, () => setOpen(false), open)
  const list = sections.filter((s) => s.title.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div ref={ref} className="relative">
      <Button variant="secondary" size="md" disabled={disabled} aria-expanded={open} iconLeft={<Icon icon={ArrowAllDirectionIcon} />} onClick={() => { setOpen((o) => !o); setQ('') }}>Move</Button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ duration: 0.12 }}
            className="absolute right-0 top-full z-30 mt-1 w-[358px] origin-top-right rounded-md border border-line bg-surface p-1 shadow-lg">
            <label className="flex items-center gap-2 border-b border-line px-2 py-2">
              <Icon icon={Search01Icon} size={16} className="text-muted" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search section" aria-label="Search section" className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted-light" />
            </label>
            <ul role="listbox" aria-label="Move to section" className="max-h-56 overflow-auto py-1">
              {list.map((s) => (
                <li key={s.id}>
                  <button type="button" role="option" aria-selected={s.id === current} disabled={s.id === current} onClick={() => { setOpen(false); onPick(s) }}
                    className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-ink hover:bg-neutral-1 disabled:cursor-default disabled:text-muted disabled:hover:bg-transparent">
                    <span className="flex-1 truncate">{s.title}</span>{s.id === current && <span className="text-xs text-muted">Current</span>}
                  </button>
                </li>
              ))}
              {!list.length && <li className="px-2 py-3 text-center text-sm text-muted">No section found</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/*
 * One sub-section card. Schema-bound (badge) cards: Move, chevron, kebab with Remove.
 * Custom cards: Add field, Move, chevron, kebab with Edit / Duplicate / Delete. Pencil renames either.
 */
function SubCard({ owner, sections, section, sub, mode, readOnly, open, onToggle, onAddField, onEditField, onDuplicated }: {
  owner: string; sections: Section[]; section: Section; sub: SubSection; mode: Mode; readOnly: boolean; open: boolean
  onToggle: () => void; onAddField: () => void; onEditField: (f: FieldDef) => void; onDuplicated: (id: string) => void
}) {
  const { deleteField, setSchema, schema, moveSubTo, duplicateSub } = useApp()
  const toast = useToast((s) => s.push)
  const drag = useDragControls()
  const [renaming, setRenaming] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const custom = !sub.schema
  const pinned = sub.kind === 'custom' // "Custom field" card: filled from the top "Add custom field" button
  const mandatory = sub.fields.filter((f) => f.mandatory).length
  const rename = (title: string) => { setSchema(owner, schema(owner).map((sec) => sec.id !== section.id ? sec : { ...sec, subs: sec.subs.map((x) => (x.id === sub.id ? { ...x, title } : x)) })); toast(`"${title}" has been updated successfully.`) }
  const remove = (verb: string) => { setSchema(owner, schema(owner).map((sec) => sec.id !== section.id ? sec : { ...sec, subs: sec.subs.filter((x) => x.id !== sub.id) })); toast(`"${sub.title}" has been ${verb} successfully.`) }
  const items: MenuItem[] = custom
    ? [
        { label: 'Edit', icon: Edit02Icon, disabled: readOnly, onSelect: () => setRenaming(true) },
        { label: 'Duplicate', icon: Copy01Icon, disabled: readOnly, onSelect: () => { const id = duplicateSub(owner, sub.id); if (id) { onDuplicated(id); toast(`"${sub.title}" has been duplicated successfully.`) } } },
        { label: 'Delete', icon: Delete02Icon, danger: true, disabled: readOnly, onSelect: () => setConfirm(true) },
      ]
    : [{ label: 'Remove', icon: Delete02Icon, danger: true, disabled: readOnly, onSelect: () => remove('removed') }]
  return (
    <Reorder.Item value={sub.id} dragListener={false} dragControls={drag} layout="position" transition={{ type: 'spring', stiffness: 400, damping: 36 }}
      className="rounded-lg border border-line bg-surface" whileDrag={{ scale: 1.01, boxShadow: '0 12px 24px -8px rgb(15 23 42 / 0.18)' }}>
      <div className="flex cursor-pointer items-start gap-2 rounded-lg p-4" onClick={blankClick(onToggle)}>
        {mode === 'product' && !readOnly && (
          <button type="button" aria-label="Drag to reorder" onPointerDown={(e) => drag.start(e)} className="mt-0.5 cursor-grab touch-none rounded text-neutral-400 hover:text-ink active:cursor-grabbing"><Icon icon={DragDropVerticalIcon} /></button>
        )}
        <div className="flex flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={cn('font-medium text-heading', mode === 'template' ? 'text-lg' : 'text-base')}>{sub.title}</h3>
            {!readOnly && !pinned && <button type="button" onClick={() => setRenaming(true)} aria-label="Rename sub-section" className="grid size-7 place-items-center rounded-full bg-neutral-1 text-ink hover:bg-[#e6ebf1]"><Icon icon={Edit02Icon} size={16} /></button>}
            {sub.schema && <Badge>{sub.schema}</Badge>}
            {sub.version && <Badge tone="blue">{sub.version}</Badge>}
          </div>
          {!open && mode === 'product' && <p className="text-sm text-muted">{sub.fields.length} fields - {mandatory} Mandatory</p>}
        </div>
        <div className="flex items-center gap-2">
          {custom && !pinned && <Button variant="outline" size="md" disabled={readOnly} iconLeft={<Icon icon={PlusSignIcon} />} onClick={onAddField}>Add field</Button>}
          <MoveMenu sections={sections} current={section.id} disabled={readOnly} onPick={(to) => { moveSubTo(owner, sub.id, to.id); toast(`"${sub.title}" has been moved to ${to.title}.`) }} />
          <button type="button" onClick={onToggle} aria-expanded={open} aria-label={open ? 'Collapse' : 'Expand'} className="grid size-10 place-items-center rounded-md border border-line bg-surface text-ink hover:bg-neutral-1">
            <motion.span animate={{ rotate: open ? 180 : 0 }} className="inline-flex"><Icon icon={ArrowDown01Icon} /></motion.span>
          </button>
          <Menu trigger={squareKebab} align="end" items={items} />
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-4 pb-4">
              <FieldsTable sub={sub} mode={mode} readOnly={readOnly} onEdit={onEditField} onDelete={(f) => { deleteField(owner, sub.id, f.id); toast(`"${f.label}" has been deleted successfully.`) }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <NameModal open={renaming} title="Edit Sub-section name" description="Enter a new name for this sub-section." label="Sub-section name" submitLabel="Update" maxLength={50}
        initial={sub.title} taken={section.subs.filter((x) => x.id !== sub.id).map((x) => x.title)} onClose={() => setRenaming(false)} onSubmit={rename} />
      <Modal open={confirm} onClose={() => setConfirm(false)} variant="alert" width={420} title="Delete sub-section?"
        description={`"${sub.title}" and its ${sub.fields.length} field${sub.fields.length === 1 ? '' : 's'} will be removed. This can't be undone.`}
        icon={<span className="grid size-12 place-items-center rounded-full bg-[#fee2e2] text-[#dc2626]"><Icon icon={Delete02Icon} /></span>}
        footer={<><Button variant="danger" onClick={() => { setConfirm(false); remove('deleted') }}>Delete</Button><Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button></>} />
    </Reorder.Item>
  )
}

// Sub-sections without fields; they are left out when the template or product is published.
export const emptySubs = (sections: Section[]) => sections.flatMap((s) => s.subs.filter((x) => !x.fields.length).map((x) => ({ section: s.title, title: x.title })))

// Figma "Empty sub-sections warning" dialog, shown on Next from Field Configuration.
export function EmptySubsDialog({ open, items, onBack, onContinue, noun = 'template' }: { open: boolean; items: { section: string; title: string }[]; onBack: () => void; onContinue: () => void; noun?: string }) {
  return (
    <Modal open={open} onClose={onBack} variant="alert" width={480} title="Empty sub-sections warning"
      description={`The sub-sections listed below contain no data fields and will be omitted from the published ${noun}.`}
      icon={<span className="grid size-12 place-items-center rounded-full bg-[#fee2e2] text-[#dc2626]"><Icon icon={Alert02Icon} size={24} strokeWidth={2} /></span>}
      footer={<><Button variant="primary" onClick={onBack}>Go back & add fields</Button><Button variant="outline" onClick={onContinue}>Continue anyway</Button></>}>
      <div className="flex max-h-40 flex-wrap gap-2 overflow-auto">
        {items.map((x, i) => <Badge key={i} tone="neutral"><span title={x.section}>{x.title}</span></Badge>)}
      </div>
    </Modal>
  )
}

const bindable = [
  { id: 'bpc', name: 'Battery Passport Core', version: 'v5.0.0', fields: ['Battery category', 'Battery mass', 'Rated capacity', 'State of health'] },
  { id: 'gs1', name: 'GS1 Product Core', version: 'v2.1.0', fields: ['GTIN', 'Brand name', 'Net content'] },
  { id: 'esp', name: 'ESPR Textile Core', version: 'v1.2.0', fields: ['Fibre composition', 'Care instructions'] },
]

/*
 * Field Configuration step. Same screen for a CAM template and a REO product:
 * section list, sub-section cards with field tables, and drawers/modals to add or change fields.
 */
export function FieldConfiguration({ owner, mode, readOnly = false }: { owner: string; mode: Mode; readOnly?: boolean }) {
  const sections = useSchema(owner)
  const { addSection, saveField, saveCustomField, setSchema, schema } = useApp()
  const toast = useToast((s) => s.push)
  const [tab, setTab] = useState<'data' | 'localisation' | 'metadata'>('data')
  const [selected, setSelected] = useState(sections[0]?.id)
  // Accordion: one sub-section open at a time (undefined = first one in the section).
  const [openId, setOpenId] = useState<string | null | undefined>(undefined)
  const [drawer, setDrawer] = useState<{ field: FieldDef | null; subId: string | null } | null>(null)
  const [modal, setModal] = useState<null | 'section' | 'sub' | { rename: Section }>(null)
  const [binding, setBinding] = useState(false)
  const [bindChoice, setBindChoice] = useState('bpc')
  const section = sections.find((s) => s.id === selected) ?? sections[0]
  const isOpen = (sub: SubSection, i: number) => (openId === undefined ? i === 0 : openId === sub.id)
  const pickSection = (id: string) => { setSelected(id); setOpenId(undefined) }
  const addSub = (title: string) => {
    const sub: SubSection = { id: newId('sub'), title, fields: [] }
    setSchema(owner, schema(owner).map((x) => (x.id === section.id ? { ...x, subs: [...x.subs, sub] } : x)))
    setOpenId(sub.id)
    toast(`"${title}" has been added successfully.`)
  }
  const reorder = (ids: string[]) => setSchema(owner, schema(owner).map((x) => x.id !== section.id ? x : { ...x, subs: ids.map((id) => x.subs.find((y) => y.id === id)!).filter(Boolean) }))
  const tabs = mode === 'template'
    ? [{ id: 'data' as const, label: 'Data fields' }, { id: 'metadata' as const, label: 'Metadata' }, { id: 'localisation' as const, label: 'Localisation' }]
    : [{ id: 'data' as const, label: 'Data fields' }, { id: 'localisation' as const, label: 'Localisation' }, { id: 'metadata' as const, label: 'Metadata' }]

  const bind = () => {
    const b = bindable.find((x) => x.id === bindChoice)!
    const sub: SubSection = { id: newId('sub'), title: b.name, schema: 'Schema', version: b.version, fields: b.fields.map((label) => ({ id: newId('fld'), label, fieldType: 'Input', dataType: 'String', options: [], mandatory: true, unit: '' })) }
    setSchema(owner, schema(owner).map((s) => (s.id === section.id ? { ...s, subs: [...s.subs, sub] } : s)))
    toast(`${b.name} ${b.version} bound to ${section.title}`)
    setOpenId(sub.id)
    setBinding(false)
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4">
      <Tabs className="self-center" tabs={tabs} value={tab} onChange={setTab} />
      {tab === 'localisation' ? (
        <Localisation owner={owner} sections={sections} readOnly={readOnly} />
      ) : tab === 'metadata' ? (
        <EmptyState title="No metadata added yet" text="Metadata describes this passport for search and exchange." />
      ) : (
        <div className={cn('flex flex-col gap-4', mode === 'template' && 'rounded-lg border border-line bg-surface')}>
          {mode === 'template' && (
            <div className="flex items-start gap-4 border-b border-line p-4">
              <div className="flex flex-1 flex-col gap-1.5"><h2 className="text-lg font-medium text-heading">All fields</h2><p className="text-sm text-muted">You can import data from source or add manually for each field.</p></div>
              <TopActions />
            </div>
          )}
          <div className={cn('flex gap-4', mode === 'template' && 'px-4 pb-4')}>
            {/* section list */}
            <Card className={cn('flex w-[280px] shrink-0 flex-col self-start shadow-sm', mode === 'template' && 'w-[266px]')}>
              {mode === 'product' && (
                <div className="flex items-center gap-3 border-b border-line p-2">
                  <IconBadge icon={sectionIcon.grid} size={36} tone="neutral" />
                  <div className="flex flex-1 flex-col"><p className="text-base font-medium text-heading">Sections</p><p className="text-sm text-muted">{sections.length}/12</p></div>
                  <button type="button" disabled={readOnly || sections.length >= 12} onClick={() => setModal('section')} aria-label="Add section" className="grid size-8 place-items-center rounded-md text-[#259afb] hover:bg-[#f2f9ff] disabled:opacity-40"><Icon icon={AddSquareIcon} size={22} /></button>
                </div>
              )}
              <ul className="flex flex-col gap-1 p-2">
                {sections.map((s) => {
                  const on = s.id === section?.id
                  return (
                    <li key={s.id} className="relative">
                      {on && <motion.span layoutId={`sec-${owner}`} className="absolute inset-0 rounded-md bg-neutral-1" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                      <div className="relative flex items-center gap-3 rounded-md p-2">
                        <button type="button" onClick={() => pickSection(s.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                          <IconBadge icon={sectionIcon[s.icon]} size={36} tone={s.icon === 'grid' ? 'neutral' : 'blue'} />
                          <span className="truncate text-sm font-medium text-ink">{s.title}</span>
                        </button>
                        <Menu trigger={kebab} items={[
                          { label: 'Rename', icon: Edit02Icon, disabled: readOnly, onSelect: () => setModal({ rename: s }) },
                          { label: 'Delete', icon: Delete02Icon, danger: true, disabled: readOnly || sections.length <= 1, onSelect: () => { setSchema(owner, sections.filter((x) => x.id !== s.id)); toast('Section deleted') } },
                        ]} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Card>

            {/* sub-sections */}
            <div className="flex min-w-0 flex-1 flex-col gap-4">
              {mode === 'product' && (
                <div className="flex items-center gap-2">
                  <h2 className="flex-1 text-base font-medium text-heading">All fields</h2>
                  <TopActions />
                </div>
              )}
              {section && section.subs.length > 0 && (
                <Reorder.Group axis="y" values={section.subs.map((x) => x.id)} onReorder={reorder} className="flex flex-col gap-4">
                  {section.subs.map((sub, i) => (
                    <SubCard key={sub.id} owner={owner} sections={sections} section={section} sub={sub} mode={mode} readOnly={readOnly} open={isOpen(sub, i)}
                      onToggle={() => setOpenId(isOpen(sub, i) ? null : sub.id)} onDuplicated={setOpenId}
                      onAddField={() => setDrawer({ field: null, subId: sub.id })} onEditField={(f) => setDrawer({ field: f, subId: sub.id })} />
                  ))}
                </Reorder.Group>
              )}
              {!section?.subs.length && <EmptyState icon={<SearchEmptyIcon />} quiet title="No schema bound to this section" text="Bind one of the unbound schemas, or drag a schema from another section onto this one in the list on the left." />}
            </div>
          </div>
        </div>
      )}

      <FieldDrawer open={!!drawer} onClose={() => setDrawer(null)} field={drawer?.field ?? null} subId={drawer?.subId ?? null}
        onSave={(subId, f) => {
          const isNew = !drawer?.field
          const target = subId ?? saveCustomField(owner, section.id, f)
          if (subId) saveField(owner, subId, f)
          setOpenId(target)
          toast(isNew ? `New custom schema field '${f.label}' saved successfully.` : `'${f.label}' has been updated successfully.`)
        }} />
      <NameModal open={modal === 'section'} title="Add section" description="Sections group sub-sections in the list on the left." label="Section name" submitLabel="Create" maxLength={50}
        taken={sections.map((x) => x.title)} onClose={() => setModal(null)} onSubmit={(t) => { addSection(owner, t); toast(`"${t}" has been added successfully.`) }} />
      <NameModal open={modal === 'sub'} title="Add Sub-section" description="Group your data fields under a custom sub-section." label="Sub-section name" submitLabel="Create" maxLength={50}
        taken={sections.flatMap((x) => x.subs.map((y) => y.title))} onClose={() => setModal(null)} onSubmit={addSub} />
      <NameModal open={typeof modal === 'object' && modal !== null} title="Edit section name" description="Enter a new name for this section." label="Section name" submitLabel="Update" maxLength={50}
        taken={sections.filter((x) => !(typeof modal === 'object' && modal && x.id === modal.rename.id)).map((x) => x.title)}
        initial={typeof modal === 'object' && modal ? modal.rename.title : ''} onClose={() => setModal(null)}
        onSubmit={(t) => typeof modal === 'object' && modal && setSchema(owner, sections.map((s) => (s.id === modal.rename.id ? { ...s, title: t } : s)))} />
      <Drawer open={binding} onClose={() => setBinding(false)} title="Bind schema" description={`Bind a published schema to ${section?.title}. Its fields are added as a sub-section.`}
        footer={<><Button variant="outline" onClick={() => setBinding(false)}>Cancel</Button><Button variant="primary" onClick={bind}>Bind schema</Button></>}>
        <div className="flex flex-col gap-2">
          {bindable.map((b) => (
            <RadioCard key={b.id} checked={bindChoice === b.id} onSelect={() => setBindChoice(b.id)}>
              <span className="flex flex-1 flex-col gap-0.5"><span className="flex items-center gap-2 text-sm font-medium text-ink">{b.name}<Badge tone="blue">{b.version}</Badge></span><span className="text-xs text-muted">{b.fields.join(', ')}</span></span>
            </RadioCard>
          ))}
        </div>
      </Drawer>
    </div>
  )

  function TopActions() {
    return (
      <div className="flex items-center gap-2">
        <Button variant="outline" size="md" disabled={readOnly} iconLeft={<Icon icon={PlusSignIcon} />} onClick={() => setModal('sub')}>Add Sub-section</Button>
        {mode === 'template' && <Button variant="outline" size="md" disabled={readOnly} iconLeft={<Icon icon={Link01Icon} />} onClick={() => setBinding(true)}>Bind schema</Button>}
        <Button variant={mode === 'template' ? 'secondary' : 'outline'} size="md" disabled={readOnly} iconLeft={<Icon icon={PlusSignIcon} />} onClick={() => setDrawer({ field: null, subId: null })}>Add custom field</Button>
      </div>
    )
  }
}
