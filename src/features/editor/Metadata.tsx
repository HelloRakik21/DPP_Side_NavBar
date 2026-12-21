import { CancelCircleIcon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import { Button, FieldLabel, Icon, InfoDot, Input, SearchList, Select, useOutside } from '../../components/ui'
import type { FieldDef, Section } from '../app/schema'
import { useApp, type Metadata as Meta } from '../app/store'
import { allFields } from './values'

const SCHEMA_VERSION = '1.0.1'
const byLabel = (fields: FieldDef[], label: string) => fields.find((f) => f.label.toLowerCase() === label.toLowerCase())?.id ?? ''

// First visit: pick the obvious fields by name, as the live app does.
function defaults(fields: FieldDef[]): Meta {
  return {
    idField: '', nameField: byLabel(fields, 'Product Name'), descriptionField: '', sloganField: '',
    imageField: byLabel(fields, 'Product Image'), identification: byLabel(fields, 'Product Serial Number'), gtin: byLabel(fields, 'GTIN'), gs1Extra: [],
  }
}

function SectionTitle({ children, info }: { children: React.ReactNode; info: string }) {
  return <h3 className="flex items-center gap-1.5 text-base font-semibold text-heading">{children}<InfoDot text={info} /></h3>
}

/*
 * Metadata tab of Field Configuration (live REO): which schema fields act as product ID, name, description,
 * slogan and image; the product identification; GS1 fields (GTIN + extra fields as chips); passport header.
 * Every select lists the schema's fields; a field picked in one select of a group is not offered in the others.
 */
export function Metadata({ owner, sections, readOnly }: { owner: string; sections: Section[]; readOnly: boolean }) {
  const fields = useMemo(() => allFields(sections), [sections])
  const saved = useApp((s) => s.metadata[owner])
  const setMetadata = useApp((s) => s.setMetadata)
  const meta: Meta = { ...defaults(fields), ...saved }
  const set = (patch: Partial<Meta>) => setMetadata(owner, patch)
  const label = (id: string) => fields.find((f) => f.id === id)?.label ?? ''

  const top: (keyof Meta)[] = ['idField', 'nameField', 'descriptionField', 'sloganField', 'imageField']
  const gs1Used = [meta.identification, meta.gtin, ...meta.gs1Extra]
  const options = (exclude: string[], keep = '') => fields.filter((f) => f.id === keep || !exclude.includes(f.id)).map((f) => ({ value: f.id, label: f.label }))
  const topOptions = (key: keyof Meta) => options(top.filter((k) => k !== key).map((k) => meta[k] as string).filter(Boolean), meta[key] as string)
  const pick = (key: keyof Meta, required?: boolean, info?: string, text?: string) => (
    <Select label={text} required={required} info={info} searchable clearable disabled={readOnly} placeholder="Select field"
      value={meta[key] as string} options={topOptions(key)} onChange={(v) => set({ [key]: v })} />
  )

  const [adding, setAdding] = useState(false)
  const addRef = useRef<HTMLDivElement>(null)
  useOutside(addRef, () => setAdding(false), adding)

  return (
    <div className="mx-auto w-full max-w-[768px] rounded-lg border border-line bg-surface p-6 shadow-sm">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-heading">Configure template metadata</h2>
        <p className="text-sm text-muted">You can change template name and metadata</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
        {pick('idField', false, 'The field whose value identifies the product in lists and exports.', 'Product ID field')}
        {pick('nameField', true, 'The field shown as the product name on the passport.', 'Product name field')}
        {pick('descriptionField', false, 'The field shown as the product description on the passport.', 'Product description field')}
        {pick('sloganField', false, 'The field shown as the short slogan under the product name.', 'Product slogan field')}
        {pick('imageField', true, 'The upload field that holds the product images for the passport.', 'Product image field')}
      </div>

      <div className="my-4 h-px bg-line" />

      <div className="flex flex-col gap-4">
        <SectionTitle info="How each product made from this template is identified.">Identification</SectionTitle>
        <div className="w-1/2 pr-2">
          <Select label="Product identification" required info="The field that uniquely identifies each product, e.g. its serial number." searchable clearable disabled={readOnly}
            placeholder="Select field" value={meta.identification} options={options(gs1Used.filter((x) => x !== meta.identification), meta.identification)} onChange={(v) => set({ identification: v })} />
        </div>

        <SectionTitle info="GS1 identifiers used for the passport's GS1 Digital Link.">GS1 fields</SectionTitle>
        <div className="grid grid-cols-2 gap-4">
          <Select label="GTIN" required info="The field that holds the Global Trade Item Number." searchable clearable disabled={readOnly}
            placeholder="Select field" value={meta.gtin} options={options(gs1Used.filter((x) => x !== meta.gtin), meta.gtin)} onChange={(v) => set({ gtin: v })} />
          <div className="flex flex-col gap-2">
            <FieldLabel required>Product identification(For GS1)</FieldLabel>
            <Input aria-label="Product identification (For GS1)" readOnly value={label(meta.identification)} placeholder="Set a product identification above" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {meta.gs1Extra.map((id) => (
            <span key={id} className="inline-flex items-center gap-1 rounded-full bg-[#e1f1fe] py-0.5 pl-2 pr-1 text-xs font-medium text-[#036abe]">
              {label(id)}
              {!readOnly && (
                <button type="button" aria-label={`Remove ${label(id)}`} onClick={() => set({ gs1Extra: meta.gs1Extra.filter((x) => x !== id) })} className="grid place-items-center rounded-full text-[#259afb] hover:text-[#036abe]">
                  <Icon icon={CancelCircleIcon} size={14} />
                </button>
              )}
            </span>
          ))}
          <div ref={addRef} className="relative">
            <Button variant="outline" size="md" disabled={readOnly} aria-expanded={adding} iconLeft={<Icon icon={PlusSignIcon} />} onClick={() => setAdding((o) => !o)}>Add more field</Button>
            <AnimatePresence>
              {adding && (
                <div className="absolute left-0 top-full z-30 w-[240px]"><div className="relative">
                  <SearchList searchable options={options(gs1Used)} onPick={(v) => { set({ gs1Extra: [...meta.gs1Extra, v] }); setAdding(false) }} />
                </div></div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <SectionTitle info="Values written in the header of every passport.">Passport header</SectionTitle>
        <div className="flex flex-col gap-2">
          <FieldLabel info="The version of the passport data schema. It is set when the template is published.">Schema version</FieldLabel>
          <Input aria-label="Schema version" disabled value={SCHEMA_VERSION} className="text-muted" />
        </div>
      </div>
    </div>
  )
}
