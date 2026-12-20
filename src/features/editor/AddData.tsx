import { Cancel01Icon, InformationCircleIcon, Link01Icon, Upload04Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { Button, Card, Drawer, Icon, IconBadge, Input, Menu, Select, SwitchRow, Textarea, Tooltip, readAsDataUrl, useToast } from '../../components/ui'
import { cn } from '../../lib/cn'
import type { FieldDef } from '../app/schema'
import { useApp, useSchema } from '../app/store'
import { usePassport } from '../passport/store'
import { sectionIcon } from './sectionIcons'
import { fieldValue } from './values'

const MAX = 5 * 1024 * 1024

// Product image field: thumbnails with remove, then drag & drop / browse. Feeds the passport carousel.
function ImageField({ field }: { field: FieldDef }) {
  const { layout, setLayout } = usePassport()
  const toast = useToast((s) => s.push)
  const ref = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const add = async (files: File[]) => {
    const ok = files.filter((f) => f.size <= MAX && /image\/(jpeg|png|webp)/.test(f.type))
    if (ok.length < files.length) toast('Only jpeg, png or webp up to 5 MB can be added', 'error')
    const room = Math.max(0, 5 - layout.images.length)
    const added = await Promise.all(ok.slice(0, room).map(async (f) => ({ id: crypto.randomUUID(), src: await readAsDataUrl(f), name: f.name })))
    if (added.length) { setLayout({ images: [...layout.images, ...added] }); toast(`${added.length} image${added.length > 1 ? 's' : ''} added`) }
  }
  return (
    <div className="col-span-2 flex flex-col gap-2">
      <div className="flex items-center"><span className="flex-1 text-sm text-ink">{field.label}</span><Tooltip text="Shown in the passport image slider"><Icon icon={Link01Icon} className="text-indigo" /></Tooltip></div>
      <div className="flex flex-wrap gap-2">
        <AnimatePresence initial={false}>
          {layout.images.map((img) => (
            <motion.div key={img.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative rounded-md border border-line p-2">
              <img src={img.src} alt={img.name} className="h-[116px] w-[174px] object-cover" />
              <button type="button" aria-label={`Remove ${img.name}`} onClick={() => setLayout({ images: layout.images.filter((x) => x.id !== img.id) })}
                className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-surface text-ink shadow-sm hover:text-error"><Icon icon={Cancel01Icon} size={14} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add([...e.dataTransfer.files]) }}
        className={cn('flex items-center justify-center gap-4 rounded-lg border border-line bg-[#f8fafc] p-5 transition-colors', over && 'border-primary bg-[#f2f9ff]')}>
        <IconBadge icon={Upload04Icon} size={44} tone="neutral" />
        <div className="flex flex-col gap-1">
          <p className="text-base font-medium text-ink">Drag & drop or <button type="button" onClick={() => ref.current?.click()} className="text-primary underline">browse</button> to choose</p>
          <p className="text-sm text-muted">Accepted format image/jpeg, image/png, image/webp. Max number of file 5, Max File size 5 MB</p>
        </div>
        <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = '' }} />
      </div>
    </div>
  )
}

/*
 * Add Data step (live product): section list on the left, every section's fields on the right.
 * Fields bound to the passport (name, category, code, images…) update the preview straight away.
 */
export function AddData({ owner, productName, readOnly, onOverrideId }: { owner: string; productName: string; readOnly?: boolean; onOverrideId: () => void }) {
  const sections = useSchema(owner)
  const values = useApp((s) => (owner.startsWith('tpl') ? s.templates.find((t) => t.id === owner)?.values : s.products.find((p) => p.id === owner)?.values) ?? {})
  const setValue = useApp((s) => s.setValue)
  const setProduct = usePassport((s) => s.setProduct)
  const toast = useToast((s) => s.push)
  const [lang, setLang] = useState('GB')
  const [active, setActive] = useState(sections[0]?.id)
  const [automation, setAutomation] = useState(false)
  const [auto, setAuto] = useState({ sync: true, notify: false, lock: false })
  const scroller = useRef<HTMLDivElement>(null)

  const change = (f: FieldDef, v: string) => {
    setValue(owner, f.id, v)
    if (f.bind && f.bind !== 'images') setProduct({ [f.bind]: v })
  }
  const goTo = (id: string) => {
    setActive(id)
    scroller.current?.querySelector(`[data-section="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const exportJson = () => {
    const data = Object.fromEntries(sections.flatMap((s) => s.subs.flatMap((sub) => sub.fields)).map((f) => [f.label, fieldValue(owner, values, f)]))
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = `${productName}.json`; a.click(); URL.revokeObjectURL(url)
    toast('Data exported')
  }
  const importRef = useRef<HTMLInputElement>(null)
  const importJson = async (file: File) => {
    try {
      const data = JSON.parse(await file.text()) as Record<string, string>
      let n = 0
      sections.flatMap((s) => s.subs.flatMap((sub) => sub.fields)).forEach((f) => { if (typeof data[f.label] === 'string' && f.bind !== 'productName') { change(f, data[f.label]); n++ } })
      toast(`${n} field${n === 1 ? '' : 's'} imported`)
    } catch { toast('This file could not be read', 'error') }
  }

  let counter = 0
  return (
    <Card className="flex min-w-0 flex-1 flex-col self-start">
      <div className="flex items-start gap-4 border-b border-line p-4">
        <div className="flex flex-1 flex-col gap-1.5"><h2 className="text-lg font-medium text-heading">Add data in field</h2><p className="text-sm text-muted">You can import data from source or add manually for each field.</p></div>
        <div className="flex items-center gap-2">
          <Menu trigger={({ toggle }) => <Button variant="outline" size="md" onClick={toggle}><span className="mr-1">{lang === 'GB' ? '🇬🇧' : lang === 'DE' ? '🇩🇪' : '🇫🇷'}</span>{lang}</Button>}
            items={['GB', 'DE', 'FR'].map((l) => ({ label: l, onSelect: () => setLang(l) }))} />
          <Button variant="outline" size="md" onClick={onOverrideId}>Override ID Scheme</Button>
          <Button variant="outline" size="md" onClick={() => setAutomation(true)}>Automation settings</Button>
          <Button variant="outline" size="md" onClick={exportJson}>Export</Button>
          <Button variant="outline" size="md" disabled={readOnly} onClick={() => importRef.current?.click()}>Import</Button>
          <input ref={importRef} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = '' }} />
        </div>
      </div>
      <div className="flex gap-4 p-4">
        <Card className="w-[300px] shrink-0 self-start p-2 shadow-sm">
          {sections.map((s) => (
            <button key={s.id} type="button" onClick={() => goTo(s.id)} className="relative flex w-full items-center gap-3 rounded-md p-2 text-left">
              {active === s.id && <motion.span layoutId={`data-sec-${owner}`} className="absolute inset-0 rounded-md bg-neutral-1" />}
              <IconBadge icon={sectionIcon[s.icon]} size={40} tone={s.icon === 'grid' ? 'neutral' : 'blue'} className="relative" />
              <span className="relative text-sm font-medium text-ink">{s.title}</span>
            </button>
          ))}
        </Card>
        <div ref={scroller} className="flex max-h-[680px] min-w-0 flex-1 flex-col gap-10 overflow-y-auto rounded-lg border border-line p-4">
          {sections.flatMap((s) => s.subs.map((sub, si) => ({ s, sub, first: si === 0 }))).map(({ s, sub, first }) => {
            counter++
            return (
              <section key={sub.id} data-section={first ? s.id : undefined} className="flex gap-4 scroll-mt-4">
                <h3 className="w-[200px] shrink-0 text-base font-medium leading-6 text-ink">{counter}. {sub.title}</h3>
                <div className="grid flex-1 grid-cols-2 gap-x-4 gap-y-4">
                  {!sub.fields.length && <p className="col-span-2 text-sm text-muted">No fields in this sub-section yet.</p>}
                  {sub.fields.map((f) => {
                    if (f.fieldType === 'Upload') return <ImageField key={f.id} field={f} />
                    const isName = f.bind === 'productName'
                    const v = isName ? productName : fieldValue(owner, values, f)
                    const label = f.label
                    if (f.fieldType === 'Dropdown') return <Select key={f.id} label={label} required={f.mandatory} disabled={readOnly} value={v} onChange={(x) => change(f, x)} options={f.options.map((o) => ({ value: o, label: o }))} />
                    if (f.fieldType === 'Text area') return <div key={f.id} className="col-span-2"><Textarea label={label} disabled={readOnly} value={v} onChange={(e) => change(f, e.target.value)} /></div>
                    return (
                      <div key={f.id} className="relative">
                        <Input label={label} required={f.mandatory} disabled={readOnly || isName} type={f.fieldType === 'Date' ? 'date' : f.dataType === 'Number' || f.dataType === 'Integer' ? 'number' : 'text'}
                          value={v} placeholder={`Enter ${f.label.toLowerCase()}`} onChange={(e) => change(f, e.target.value)} className={cn(isName && 'text-muted')}
                          help={isName ? 'Rename the product from the title at the top.' : f.unit ? `Unit: ${f.unit}` : undefined} />
                        {f.label === 'GTIN' && <span className="absolute right-0 top-0"><Tooltip text="Global Trade Item Number, 8–14 digits"><Icon icon={InformationCircleIcon} className="text-ink" /></Tooltip></span>}
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      </div>
      <Drawer open={automation} onClose={() => setAutomation(false)} title="Automation settings" description="Decide how data from connected sources fills this product."
        footer={<Button variant="primary" onClick={() => { setAutomation(false); toast('Automation settings saved') }}>Save</Button>}>
        <div className="flex flex-col gap-5">
          <SwitchRow size="sm" title="Sync data from connected sources" checked={auto.sync} onChange={(sync) => setAuto({ ...auto, sync })} />
          <SwitchRow size="sm" title="Notify me when a synced value changes" checked={auto.notify} onChange={(notify) => setAuto({ ...auto, notify })} />
          <SwitchRow size="sm" title="Lock fields filled by automation" checked={auto.lock} onChange={(lock) => setAuto({ ...auto, lock })} />
        </div>
      </Drawer>
    </Card>
  )
}
