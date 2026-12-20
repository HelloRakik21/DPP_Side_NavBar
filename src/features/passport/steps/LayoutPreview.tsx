import { Cancel01Icon, Delete02Icon, ShapesIcon, SunCloud01Icon, NaturalFoodIcon, BloodIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import {
  FileInput, Icon, IconButton, InfoTip, Input, MultiSelect, RadioBoxGroup, RadioOption, RichText, Select, SwitchRow, Textarea, readAsDataUrl, useToast,
} from '../../../components/ui'
import { CardHeader } from '../../../components/layout/CardHeader'
import { environmentalFields, fonts, highlightFields, identificationFields, themes } from '../options'
import { PreviewFrame } from '../preview/PreviewFrame'
import { usePassport } from '../store'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function Title({ children, info }: { children: React.ReactNode; info?: string }) {
  return (
    <div className="flex items-center gap-1">
      <h3 className="text-base font-semibold leading-[27px] text-ink">{children}</h3>
      {info && <InfoTip text={info} />}
    </div>
  )
}
const Divider = () => <hr className="w-full border-line" />

export function LayoutPreview() {
  const { layout, setLayout, setSection } = usePassport()
  const toast = useToast((s) => s.push)

  const addImages = async (files: File[]) => {
    const ok = files.filter((f) => f.size <= MAX_IMAGE_BYTES)
    if (ok.length < files.length) toast('Some files are larger than 5 MB and were skipped', 'error')
    const added = await Promise.all(ok.map(async (f) => ({ id: crypto.randomUUID(), src: await readAsDataUrl(f), name: f.name })))
    if (added.length) setLayout({ images: [...layout.images, ...added] })
  }

  return (
    <div className="flex flex-1 flex-col rounded-lg border border-line bg-surface">
      <div className="border-b border-line pr-4"><CardHeader title="Passport layout" description="Pick a layout, then set up the cover page, branding and sections." /></div>
      <div className="flex items-start gap-4 px-4">
        {/* form */}
        <div className="flex w-[426px] shrink-0 flex-col gap-6 py-4">
          <div className="flex flex-col gap-2">
            <Title>Choose layout</Title>
            <RadioBoxGroup name="Choose layout" value={layout.variant} onChange={(variant) => setLayout({ variant })}
              options={[{ value: 'layout1', label: 'Layout 1' }, { value: 'layout2', label: 'Layout 2' }]} />
          </div>

          <div className="flex flex-col gap-4">
            <Title>Logo</Title>
            <div className="flex items-end gap-4">
              <div className="flex flex-1 items-center gap-3">
                <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-neutral-1 p-2.5">
                  <AnimatePresence mode="wait">
                    {layout.logo
                      ? <motion.img key={layout.logo.slice(-24)} src={layout.logo} alt="Company logo" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} className="size-10 object-contain" />
                      : <motion.span key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-icon"><Icon icon={ShapesIcon} size={28} /></motion.span>}
                  </AnimatePresence>
                </div>
                <FileInput label="Company logo" fileName={layout.logo ? layout.logoName : ''}
                  onFiles={async ([f]) => setLayout({ logo: await readAsDataUrl(f), logoName: f.name })} />
              </div>
              <IconButton variant="danger" label="Remove logo" disabled={!layout.logo} className="disabled:opacity-40" onClick={() => { setLayout({ logo: null, logoName: '' }); toast('Logo removed') }}>
                <Icon icon={Delete02Icon} />
              </IconButton>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Title>Logo alignment</Title>
            <RadioBoxGroup name="Logo alignment" value={layout.logoAlign} onChange={(logoAlign) => setLayout({ logoAlign })}
              options={[{ value: 'left', label: 'Left' }, { value: 'centre', label: 'Centre' }]} />
          </div>

          <SwitchRow title="Auto scroll" checked={layout.autoScroll} onChange={(autoScroll) => setLayout({ autoScroll })} />

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Title>Product Images</Title>
              <FileInput label="Product images" labelWeight="regular" multiple onFiles={addImages}
                help="Accepted format jpg, png, gif, tif, webp. Maximum file size 5 MB" accept=".jpg,.jpeg,.png,.gif,.tif,.tiff,.webp" />
            </div>
            <div className="flex flex-wrap gap-2">
              <AnimatePresence initial={false}>
                {layout.images.map((img) => (
                  <motion.div key={img.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }}
                    className="relative h-[83px] w-32 rounded-[4px] border border-line bg-surface">
                    <img src={img.src} alt={img.name} className="absolute left-1/2 top-1 h-[73.5px] w-[105px] -translate-x-1/2 object-cover" />
                    <button type="button" aria-label={`Remove ${img.name}`} onClick={() => setLayout({ images: layout.images.filter((i) => i.id !== img.id) })}
                      className="absolute -right-[9px] -top-[9px] grid place-items-center rounded-full border border-error bg-surface p-0.5 text-error shadow-[0_1px_1px_#0206180d] transition-transform hover:scale-110">
                      <Icon icon={Cancel01Icon} size={12} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <Divider />

          <div className="flex flex-col">
            <Title>Custom Section</Title>
            <p className="text-sm leading-5 text-muted-light">You can add two new sections for DPP.</p>
          </div>

          {layout.sections.map((s, i) => (
            <div key={i} className="flex flex-col gap-4">
              <SwitchRow title={`Section ${i + 1}`} checked={s.enabled} onChange={(enabled) => setSection(i as 0 | 1, { enabled })} />
              <motion.div animate={{ opacity: s.enabled ? 1 : 0.5 }} className="flex flex-col gap-4" aria-disabled={!s.enabled}>
                <Input label="Title" value={s.title} disabled={!s.enabled} onChange={(e) => setSection(i as 0 | 1, { title: e.target.value })} />
                <RichText label="Description" value={s.html} onChange={(html) => setSection(i as 0 | 1, { html })} />
              </motion.div>
            </div>
          ))}

          <Divider />

          <div className="flex flex-col gap-2">
            <Title info="Choose which product identification fields appear in the overview. Leave empty to show all.">Overview fields</Title>
            <MultiSelect label="Select overview fields" placeholder="Select overview field" values={layout.overviewFields}
              options={identificationFields.map((f) => ({ value: f.key, label: f.label }))} onChange={(overviewFields) => setLayout({ overviewFields })} />
          </div>

          <div className="flex flex-col gap-3">
            <Title info="Turn extra sections of the public passport on or off.">Sections</Title>
            <SwitchRow size="sm" title="Show Awards & Certifications" checked={layout.showAwards} onChange={(showAwards) => setLayout({ showAwards })} />
            <SwitchRow size="sm" title="Show Manufacturer Locations" checked={layout.showLocations} onChange={(showLocations) => setLayout({ showLocations })} />
          </div>

          <div className="flex flex-col gap-4">
            <Title info="Pick up to five environmental facts to show as cards.">Environmental section</Title>
            <MultiSelect label="Select environmental section fields" placeholder="Select environmental section fields" max={5} values={layout.envFields}
              options={environmentalFields.map((f) => ({ value: f.value, label: f.label }))} onChange={(envFields) => setLayout({ envFields })} />
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium leading-6">Environmental sections icons</span>
              <div className="flex gap-4">
                {[{ l: 'CO₂e emission', i: SunCloud01Icon }, { l: 'Nature of emission', i: NaturalFoodIcon }, { l: 'Water footprint', i: BloodIcon }].map((x) => (
                  <div key={x.l} className="flex w-32 flex-col gap-2">
                    <span className="text-sm leading-[22px]">{x.l}</span>
                    <div className="grid h-[83px] place-items-center rounded-[4px] border border-line text-primary transition-colors hover:border-primary hover:bg-primary-1">
                      <Icon icon={x.i} size={48} strokeWidth={1.2} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Title info="Add up to four charts to the Highlights section.">Highlights</Title>
            <MultiSelect label="Select chart and graph fields" placeholder="Select chart or graph fields" max={4} values={layout.highlights}
              options={highlightFields} onChange={(highlights) => setLayout({ highlights })} />
          </div>

          <Divider />

          <div className="flex flex-col gap-4">
            <Title>Branding</Title>
            <Select label="Font" value={layout.font} options={fonts} onChange={(font) => setLayout({ font })} />
            <div className="flex flex-col gap-4">
              <span className="text-sm font-medium leading-6 text-ink">Choose theme color</span>
              <div className="flex flex-wrap gap-4">
                {themes.map((t) => (
                  <RadioOption key={t.value} name="theme" label={t.label} checked={layout.theme === t.value} onSelect={() => setLayout({ theme: t.value })}>
                    <motion.span whileHover={{ y: -2 }} className="flex overflow-hidden rounded-md">
                      {t.colors.map((c) => <span key={c} className="size-8" style={{ background: c }} />)}
                    </motion.span>
                  </RadioOption>
                ))}
              </div>
            </div>
          </div>

          <Divider />

          <div className="flex flex-col gap-2">
            <Title info="Shown at the bottom of every passport page.">Footer / disclaimer</Title>
            <Textarea label="Description" rows={4} value={layout.disclaimer} onChange={(e) => setLayout({ disclaimer: e.target.value })} />
          </div>
        </div>

        {/* live preview */}
        <div className="flex-1 py-4"><PreviewFrame /></div>
      </div>
    </div>
  )
}
