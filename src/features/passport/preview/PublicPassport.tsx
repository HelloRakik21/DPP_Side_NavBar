import {
  ArrowDown01Icon, CheckmarkBadge01Icon, CloudIcon, CloudDownloadIcon, Download05Icon, Location01Icon,
  Recycle02Icon, Recycle03Icon, SecurityCheckIcon, Share08Icon, Telescope01Icon,
} from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Icon } from '../../../components/ui'
import { DppLogo } from '../../../components/layout/DppLogo'
import { awards, environmentalFields, identificationFields, manufacturerLocations, themes } from '../options'
import type { PassportState } from '../store'
import { Carousel } from './Carousel'
import { Highlights } from './Highlights'

/*
 * The public Digital Product Passport page, drawn at full size
 * (desktop 1170px, mobile 390px) and scaled down by <PreviewFrame>.
 */
const envIcons = { security: SecurityCheckIcon, cloudDown: CloudDownloadIcon, recycle3: Recycle03Icon, telescope: Telescope01Icon, recycle2: Recycle02Icon, cloud: CloudIcon }

type Props = Pick<PassportState, 'product' | 'layout'> & { device: 'desktop' | 'mobile' }

const btn = 'inline-flex items-center gap-0.5 rounded-[6px] border border-[var(--border-default)] bg-white px-2 py-1.5 font-[Inter] text-[14px] font-medium leading-[24px] text-[#0f182a] transition-colors hover:bg-[#f1f5f9]'

export function PublicPassport({ product, layout, device }: Props) {
  const mobile = device === 'mobile'
  const [tab, setTab] = useState<'overview' | 'insight'>('overview')
  const colors = themes.find((t) => t.value === layout.theme)?.colors ?? themes[0].colors
  const fields = layout.overviewFields.length ? identificationFields.filter((f) => layout.overviewFields.includes(f.key)) : identificationFields
  const env = environmentalFields.filter((f) => layout.envFields.includes(f.value))
  const [s1, s2] = layout.sections
  const centred = layout.logoAlign === 'centre'

  return (
    <div className="bg-white text-[#181818]" style={{ fontFamily: `'${layout.font}', var(--font-public)` }}>
      {/* status bar */}
      <div className={`flex h-[32px] items-center bg-[var(--dpp-core-dark)] px-4 font-[Inter] text-[12px] text-white ${mobile ? 'justify-start gap-3' : 'justify-end gap-4'}`}>
        <span><b className="font-semibold">Status:</b> <span className="opacity-80">Active</span></span>
        <span><b className="font-semibold">Version:</b> <span className="opacity-80">v1.3.2</span></span>
        <span><b className="font-semibold">Last update:</b> <span className="opacity-80">Oct 3, 2026</span></span>
      </div>

      {/* navbar */}
      <div className="relative flex items-center py-3 pl-[31px] pr-4 shadow-[0_1px_1px_#0206180d]">
        <motion.div layout transition={{ type: 'spring', stiffness: 300, damping: 30 }} className={`flex items-center gap-[7px] ${centred ? 'mx-auto' : ''}`}>
          {layout.logo && <img src={layout.logo} alt="" className="size-[45px] object-contain" />}
          <span className="text-[16px] font-medium leading-[26px] text-[#0f182a]">Company name</span>
        </motion.div>
        <span className={`${centred ? 'absolute right-4' : 'ml-auto'} inline-flex items-center gap-1 text-[14px] text-[#0f182a]`}>Eng <Icon icon={ArrowDown01Icon} /></span>
      </div>

      {/* hero (layout 2 puts the image next to the intro on desktop) */}
      {layout.variant === 'layout2' && !mobile ? (
        <div className="grid grid-cols-2 items-stretch">
          <Carousel images={layout.images} autoScroll={layout.autoScroll} height={260} />
          <div className="flex flex-col justify-center gap-2 px-8">
            <Intro product={product} />
          </div>
        </div>
      ) : (
        <Carousel images={layout.images} autoScroll={layout.autoScroll} height={mobile ? 150 : 212} />
      )}

      {/* tabs */}
      <div className="relative flex justify-center border-b border-[var(--border-default)]">
        {(['overview', 'insight'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`relative px-8 py-2 text-[14px] leading-[24px] ${mobile ? 'flex-1' : ''} ${tab === t ? 'text-[#0f182a]' : 'text-[#475569]'}`}>
            {t === 'overview' ? 'Overview' : 'Insight'}
            {tab === t && <motion.span layoutId={`tab-${device}`} className="absolute inset-x-0 -bottom-px h-[2px]" style={{ background: '#0f182a' }} />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'overview' ? (
          <motion.div key="ov" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex flex-col">
            <div className="flex flex-col gap-4 px-4 py-4">
              {!(layout.variant === 'layout2' && !mobile) && <Intro product={product} />}

              <div className="flex flex-col gap-4">
                <h3 className="text-[16px] font-medium leading-[24px]">Product Identification</h3>
                <div className="grid grid-cols-2 gap-4">
                  {fields.map((f) => (
                    <motion.div layout key={f.key} className="flex flex-col gap-1">
                      <span className="text-[14px] leading-[20px] text-[#475569]">{f.label}</span>
                      <span className="text-[14px] font-medium leading-[20px] text-[#0f182a]">{product[f.key] || 'No data available'}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {s1.enabled && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex flex-col gap-2 overflow-hidden">
                    <h3 className="text-[16px] font-medium leading-[24px]">{s1.title || 'Untitled section'}</h3>
                    <div className="rich text-[14px] leading-[20px] text-[#181818]" dangerouslySetInnerHTML={{ __html: s1.html }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {layout.showLocations && (
                <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex flex-col gap-3 overflow-hidden px-4 pb-4">
                  <h3 className="text-[16px] font-medium leading-[24px]">Manufacturer locations</h3>
                  <div className={mobile ? 'flex flex-col gap-2' : 'grid grid-cols-3 gap-3'}>
                    {manufacturerLocations.map((l) => (
                      <div key={l.name} className="flex items-center gap-3 rounded-[8px] border border-[var(--border-default)] p-3">
                        <div className="flex flex-1 flex-col">
                          <span className="text-[14px] font-medium leading-[20px] text-[#0f182a]">{l.name}</span>
                          <span className="text-[12px] leading-[18px] text-[#64748b]">{l.address}</span>
                        </div>
                        <span className="grid size-8 place-items-center rounded-full bg-[#f1f5f9] text-[#64748b]"><Icon icon={Location01Icon} /></span>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}
              {layout.showAwards && (
                <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex flex-col gap-3 overflow-hidden px-4 pb-4">
                  <h3 className="text-[16px] font-medium leading-[24px]">Awards &amp; Certifications</h3>
                  <div className={`grid gap-4 ${mobile ? 'grid-cols-2' : 'grid-cols-4'}`}>
                    {awards.map((a, i) => (
                      <div key={a} className="flex flex-col items-start gap-2">
                        <div className="grid h-[72px] w-full place-items-center rounded-[6px] bg-[#f1f5f9] px-3 text-center text-[13px] font-bold uppercase leading-[16px] tracking-wide text-[#334155]">{a}</div>
                        <span className="text-[12px] text-[#475569]">Award name {i + 1}</span>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}
            </AnimatePresence>

            <div className="h-[5px] bg-[#f1f5f9]" />

            {env.length > 0 && (
              <section className="flex flex-col gap-3.5 px-4 py-4">
                <h3 className="text-[16px] font-medium leading-[24px]">Environmental Impact</h3>
                <div className={mobile ? 'grid grid-cols-2 gap-2' : 'flex gap-2 overflow-hidden'}>
                  <AnimatePresence initial={false}>
                    {env.map((e) => (
                      <motion.div key={e.value} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                        className={`flex shrink-0 flex-col justify-center gap-2 rounded-[8px] border border-[var(--border-default)] p-4 ${mobile ? 'min-h-[120px]' : 'h-[140px] w-[240px]'}`}>
                        <span className="text-[#181818]"><Icon icon={envIcons[e.icon]} size={44} strokeWidth={1.3} /></span>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[16px] font-bold leading-[20px]">{e.title}</span>
                          <span className="text-[14px] leading-[16px] text-[#334155]">{e.text}</span>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  <div className={`grid shrink-0 place-items-center rounded-[8px] border border-[var(--border-default)] px-2.5 py-3 text-[14px] ${mobile ? 'col-span-2' : 'w-[140px]'}`}>See more...</div>
                </div>
              </section>
            )}

            <AnimatePresence>
              {layout.highlights.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden pb-4">
                  <Highlights keys={layout.highlights} colors={colors} mobile={mobile} />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="border-x border-[var(--border-default)]">
              {s2.enabled && (
                <div className="flex flex-col gap-1 bg-[var(--surface-muted)] p-4 text-[14px] leading-[20px] text-[#334155]">
                  <b className="font-bold">{s2.title || 'Untitled section'}</b>
                  <div className="rich" dangerouslySetInnerHTML={{ __html: s2.html }} />
                </div>
              )}
              <div className="flex flex-col gap-2 bg-[var(--surface-neutral-1)] p-4">
                <div className="flex flex-col gap-1 text-[14px] leading-[20px] text-[#334155]">
                  <b className="font-bold">Verify this Digital Product Passport</b>
                  <span>Click the button below to verify the authenticity of the issuer of this passport.</span>
                </div>
                <div><button type="button" className={btn}><Icon icon={CheckmarkBadge01Icon} /><span className="px-1">Start verification</span></button></div>
              </div>
              <div className="flex flex-col gap-2 bg-[var(--surface-muted)] p-4">
                <div className="flex flex-col gap-1 text-[14px] leading-[20px] text-[#334155]">
                  <b className="font-bold">Download and share</b>
                  <span>Get a copy of this Digital Product Passport or share it in your preferred format.</span>
                </div>
                <div className="flex gap-1">
                  <button type="button" className={btn}><Icon icon={Download05Icon} /><span className="px-1">Download</span><Icon icon={ArrowDown01Icon} /></button>
                  <button type="button" className={btn}><Icon icon={Share08Icon} /><span className="px-1">Share</span><Icon icon={ArrowDown01Icon} /></button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div key="in" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-4 py-4">
            <Highlights keys={layout.highlights.length ? layout.highlights : ['rawMaterial', 'carbonFootprint']} colors={colors} mobile={mobile} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex h-[45px] items-center justify-center gap-[5px] shadow-[0_0_2px_#00000029]">
        <span className="text-[12px] leading-[24px] text-[#64748b]">Powered by</span>
        <DppLogo height={20} />
      </div>
      {layout.disclaimer && (
        <div className="border-x border-b border-[var(--border-default)] bg-[var(--surface-neutral-1)] p-[18px] font-[Inter] text-[13.7px] italic leading-[16.5px] text-[#475569]">
          {layout.disclaimer}
        </div>
      )}
    </div>
  )
}

function Intro({ product }: { product: PassportState['product'] }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col">
        <span className="text-[14px] leading-[22px]">Digital Product Passport</span>
        <span className="text-[16px] font-bold leading-[24px]">{product.displayName || 'Product name'}</span>
      </div>
      <p className="text-[14px] leading-[20px]">{product.tagline}</p>
    </div>
  )
}
