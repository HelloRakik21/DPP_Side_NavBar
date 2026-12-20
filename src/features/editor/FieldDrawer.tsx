import { PlusSignIcon, Edit02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useState } from 'react'
import { Button, Drawer, FieldLabel, Icon, Input, RadioDot, Select } from '../../components/ui'
import { accessLevels, newId, type AccessLevel, type DataType, type FieldDef, type FieldType, type SubSection } from '../app/schema'

const fieldTypes: FieldType[] = ['Input', 'Date', 'Upload', 'Dropdown', 'Text area']
const dataTypes: DataType[] = ['String', 'Number', 'Integer', 'Date', 'Image', 'Boolean']
const units = ['Not applicable', 'kg', 'g', '%', 'kWh', 'Wh', 'V', 'Ah', 'kg CO2e', 'mm', 'cm', 'm', 'years', 'cycles', 'N']

interface Draft { label: string; fieldType: FieldType | ''; dataType: DataType | ''; unit: string; mandatory: boolean; access: AccessLevel; options: string }
const fromField = (f: FieldDef | null): Draft => f
  ? { label: f.label, fieldType: f.fieldType, dataType: f.dataType, unit: f.unit || 'Not applicable', mandatory: f.mandatory, access: f.access ?? 'Authority only', options: f.options.join(', ') }
  : { label: '', fieldType: '', dataType: '', unit: 'Not applicable', mandatory: true, access: 'Authority only', options: '' }

// Inline radio row used by "For DPP" and "Access control level" (Figma radio core + label).
export function RadioRow<T extends string>({ name, label, value, options, onChange }: { name: string; label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <FieldLabel required>{label}</FieldLabel>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-x-5 gap-y-3">
        {options.map((o) => (
          <label key={o} className="flex cursor-pointer items-center gap-2">
            <input type="radio" name={name} className="peer sr-only" checked={value === o} onChange={() => onChange(o)} />
            <span className="rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-primary"><RadioDot checked={value === o} /></span>
            <span className="text-sm leading-6 text-ink">{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/*
 * Figma "Add custom field" side drawer. Used for "Add custom field" (top of the page), "Add field" on a
 * sub-section card and "Edit" on a field row. Save stays disabled until every required input is set.
 */
export function FieldDrawer({ open, onClose, field, subs, subId, onSave, title }: {
  open: boolean; onClose: () => void; field: FieldDef | null; subs?: SubSection[]; subId: string | null
  onSave: (subId: string | null, f: FieldDef) => void; title?: string
}) {
  const [d, setD] = useState<Draft>(() => fromField(null))
  const [target, setTarget] = useState<string>('')
  useEffect(() => { if (open) { setD(fromField(field)); setTarget(subId ?? '') } }, [open, field, subId])
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }))
  const needsOptions = d.fieldType === 'Dropdown' || d.fieldType === 'Upload'
  const ok = !!d.label.trim() && !!d.fieldType && !!d.dataType
  const save = () => {
    if (!ok) return
    onSave(subId ?? (target || null), {
      ...(field ?? { id: newId('fld') }),
      label: d.label.trim(), fieldType: d.fieldType as FieldType, dataType: d.dataType as DataType, mandatory: d.mandatory, access: d.access,
      unit: d.unit === 'Not applicable' ? '' : d.unit,
      options: needsOptions ? d.options.split(',').map((o) => o.trim()).filter(Boolean) : [],
    })
    onClose()
  }
  return (
    <Drawer open={open} onClose={onClose} width={536} footerFull
      title={title ?? (field ? 'Edit field' : subId ? 'Add field' : 'Add custom field')}
      icon={<span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#e1f1fe]"><span className="grid size-6 place-items-center rounded-md bg-primary text-white"><Icon icon={field ? Edit02Icon : PlusSignIcon} size={16} /></span></span>}
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant="accent" disabled={!ok} onClick={save}>Save</Button></>}>
      <form className="flex flex-col gap-5" onSubmit={(e) => { e.preventDefault(); save() }}>
        <RadioRow name="dpp" label="For DPP" value={d.mandatory ? 'Mandatory' : 'Optional'} options={['Mandatory', 'Optional'] as const} onChange={(v) => set({ mandatory: v === 'Mandatory' })} />
        {!subId && subs && subs.length > 0 && (
          <Select label="Sub-section" value={target} placeholder="Custom field (new)" onChange={setTarget} options={[{ value: '', label: 'Custom field (new)' }, ...subs.map((s) => ({ value: s.id, label: s.title }))]} />
        )}
        <Input label="Field label" required autoFocus value={d.label} onChange={(e) => set({ label: e.target.value })} placeholder="I.e. Identification name" />
        <Select label="Field type" required value={d.fieldType} onChange={(v) => set({ fieldType: v as FieldType, dataType: v === 'Date' ? 'Date' : v === 'Upload' ? 'Image' : d.dataType })} options={fieldTypes.map((v) => ({ value: v, label: v === 'Date' ? 'Date picker' : v }))} />
        {needsOptions && <Input label={d.fieldType === 'Upload' ? 'Accepted formats' : 'Options'} help="Separate with commas" value={d.options} onChange={(e) => set({ options: e.target.value })} placeholder={d.fieldType === 'Upload' ? 'jpeg, png, webp' : 'Yes, No'} />}
        <Select label="Data type" required value={d.dataType} onChange={(v) => set({ dataType: v as DataType })} options={dataTypes.map((v) => ({ value: v, label: v }))} />
        <Select label="Unit" value={d.unit} onChange={(v) => set({ unit: v })} options={units.map((v) => ({ value: v, label: v }))} />
        <RadioRow name="access" label="Access control level" value={d.access} options={accessLevels} onChange={(v) => set({ access: v })} />
        <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
      </form>
    </Drawer>
  )
}
