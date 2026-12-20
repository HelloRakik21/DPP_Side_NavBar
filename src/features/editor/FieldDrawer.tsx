import { useEffect, useState } from 'react'
import { Button, Drawer, Input, Select, SwitchRow, useToast } from '../../components/ui'
import { newId, type DataType, type FieldDef, type FieldType, type SubSection } from '../app/schema'

const fieldTypes: FieldType[] = ['Input', 'Date', 'Upload', 'Dropdown', 'Text area']
const dataTypes: DataType[] = ['String', 'Number', 'Integer', 'Date', 'Image', 'Boolean']
const empty = (): FieldDef => ({ id: newId('fld'), label: '', fieldType: 'Input', dataType: 'String', options: [], mandatory: false, unit: '' })

// Side drawer to add or edit a field. "Add custom field" also asks which sub-section it goes in.
export function FieldDrawer({ open, onClose, field, subs, subId, onSave }: {
  open: boolean; onClose: () => void; field: FieldDef | null; subs: SubSection[]; subId: string | null; onSave: (subId: string, f: FieldDef) => void
}) {
  const toast = useToast((s) => s.push)
  const [draft, setDraft] = useState<FieldDef>(empty)
  const [target, setTarget] = useState('')
  const [options, setOptions] = useState('')
  const [touched, setTouched] = useState(false)
  useEffect(() => {
    if (!open) return
    const f = field ?? empty()
    setDraft(f); setOptions(f.options.join(', ')); setTarget(subId ?? subs[0]?.id ?? ''); setTouched(false)
  }, [open, field, subId, subs])
  const set = (p: Partial<FieldDef>) => setDraft((d) => ({ ...d, ...p }))
  const needsOptions = draft.fieldType === 'Dropdown' || draft.fieldType === 'Upload'
  const save = () => {
    setTouched(true)
    if (!draft.label.trim() || !target) return
    onSave(target, { ...draft, label: draft.label.trim(), options: needsOptions ? options.split(',').map((o) => o.trim()).filter(Boolean) : [] })
    toast(field ? 'Field updated' : 'Field added')
    onClose()
  }
  return (
    <Drawer open={open} onClose={onClose} title={field ? 'Edit field' : 'Add custom field'} description="Fields set here are filled in under Add Data and can show on the passport."
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>{field ? 'Save changes' : 'Add field'}</Button></>}>
      <div className="flex flex-col gap-4">
        {!subId && <Select label="Sub-section" value={target} onChange={setTarget} options={subs.map((s) => ({ value: s.id, label: s.title }))} />}
        <Input label="Field label name" required autoFocus value={draft.label} onChange={(e) => set({ label: e.target.value })} placeholder="e.g. Product Serial Number"
          error={touched && !draft.label.trim() ? 'Field label is required' : undefined} />
        <Select label="Field type" value={draft.fieldType} onChange={(v) => set({ fieldType: v as FieldType, dataType: v === 'Date' ? 'Date' : v === 'Upload' ? 'Image' : draft.dataType })} options={fieldTypes.map((v) => ({ value: v, label: v }))} />
        {needsOptions && <Input label={draft.fieldType === 'Upload' ? 'Accepted formats' : 'Options'} help="Separate with commas" value={options} onChange={(e) => setOptions(e.target.value)} placeholder={draft.fieldType === 'Upload' ? 'jpeg, png, webp' : 'Yes, No'} />}
        <Select label="Data type" value={draft.dataType} onChange={(v) => set({ dataType: v as DataType })} options={dataTypes.map((v) => ({ value: v, label: v }))} />
        <Input label="Unit" value={draft.unit} onChange={(e) => set({ unit: e.target.value })} placeholder="e.g. kg, %, kWh" />
        <SwitchRow size="sm" title="Mandatory for DPP" checked={draft.mandatory} onChange={(v) => set({ mandatory: v })} />
      </div>
    </Drawer>
  )
}
