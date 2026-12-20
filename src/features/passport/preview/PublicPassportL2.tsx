import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import avatar from '../../../assets/layout2/avatar.webp'
import award3 from '../../../assets/layout2/award-3.webp'
import awardGood from '../../../assets/layout2/award-gooddesign.webp'
import awardIf from '../../../assets/layout2/award-if.webp'
import awardRedDot from '../../../assets/layout2/award-reddot.webp'
import chevronRight from '../../../assets/layout2/chevron-right.svg'
import copyIcon from '../../../assets/layout2/copy.svg'
import downloadIcon from '../../../assets/layout2/download.svg'
import dropdownIcon from '../../../assets/layout2/dropdown.svg'
import globeWhite from '../../../assets/layout2/globe-white.svg'
import globe from '../../../assets/layout2/globe.svg'
import heroDefault from '../../../assets/layout2/hero.webp'
import locationIcon from '../../../assets/layout2/location.svg'
import mapImg from '../../../assets/layout2/map.webp'
import modeIcon from '../../../assets/layout2/mode.svg'
import qr from '../../../assets/layout2/qr.svg'
import shareIcon from '../../../assets/layout2/share.svg'
import sponsor from '../../../assets/layout2/sponsor.svg'
import verifyIcon from '../../../assets/layout2/verify.svg'
import { productImage } from '../../../assets/defaults'
import { environmentalFields, manufacturerLocations, themes } from '../options'
import type { PassportState } from '../store'
import { Highlights } from './Highlights'

/*
 * Public passport, "Layout 2" (Figma: REO product-specific workflow, Layout 2 frames).
 * Drawn at 1440px desktop / 390px mobile and scaled down by <PreviewFrame>.
 */
type Props = Pick<PassportState, 'product' | 'layout'> & { device: 'desktop' | 'mobile' }

const C = { primary: '#0d0e10', secondary: '#454647', tertiary: '#696b6c', screen: '#fcfdfe', neutralBg: '#011d3314', line: '#0d0e101f', dark: '#011d33' }
const card = 'rounded-[16px] bg-[#fcfdfe] shadow-[0_0_2px_0_#0d0e101f]'
const pill = 'inline-flex h-[32px] items-center justify-center rounded-[50px] px-2 transition-[filter] hover:brightness-95'
const t = { label: 'text-[17px] leading-[1.29] tracking-[-0.006em]', value: 'text-[19px] font-medium leading-[1.24] tracking-[-0.006em]' }

function Item({ label, value, full, action }: { label: string; value: string; full?: boolean; action?: React.ReactNode }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`${card} flex items-start p-6 ${full ? 'col-span-2' : ''}`}>
      <div className="flex flex-1 flex-col">
        <span className={t.label} style={{ color: C.tertiary }}>{label}</span>
        <span className={t.value} style={{ color: C.primary }}>{value || 'No data available'}</span>
      </div>
      {action}
    </motion.div>
  )
}

function Popover({ open, children, className = '' }: { open: boolean; children: React.ReactNode; className?: string }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.97 }} transition={{ duration: 0.15 }}
          className={`absolute z-20 rounded-[16px] border border-[#0d0e101f] bg-[#fcfdfe] p-2 shadow-[0_4px_16px_#0d0e101f] ${className}`}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function useClickAway(onAway: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onAway() }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [onAway])
  return ref
}

function Dropdown({ icon, label, items, onPick }: { icon: string; label: string; items: { label: string; icon?: string }[]; onPick: (l: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useClickAway(() => setOpen(false))
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} className={`${pill} h-[40px] bg-[#259afb54]`}>
        <img src={icon} alt="" className="size-6" />
        <span className={`px-1 ${t.value}`} style={{ color: C.dark }}>{label}</span>
        <motion.img src={dropdownIcon} alt="" className="size-[18px]" animate={{ rotate: open ? 180 : 0 }} />
      </button>
      <Popover open={open} className="left-0 top-[52px] w-[180px]">
        {items.map((i) => (
          <button key={i.label} type="button" onClick={() => { onPick(i.label); setOpen(false) }}
            className={`flex h-[40px] w-full items-center justify-between rounded-[50px] px-2 text-left hover:bg-[#011d330d] ${t.value}`} style={{ color: C.primary }}>
            <span className="px-1">{i.label}</span>{i.icon && <img src={i.icon} alt="" className="size-[18px]" />}
          </button>
        ))}
      </Popover>
    </div>
  )
}

function LocationButton({ address }: { address: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-label="Show on map" onClick={() => setOpen((o) => !o)} className={`${pill} w-[32px] px-0`} style={{ background: C.neutralBg }}>
        <img src={locationIcon} alt="" className="size-4" />
      </button>
      <Popover open={open} className="bottom-[44px] right-[-20px] flex w-[244px] flex-col gap-2">
        <div className="size-[228px] overflow-hidden rounded-[8px] border border-[#0d0e101f]"><img src={mapImg} alt="" className="size-full object-cover" /></div>
        <span className="px-2 text-[17px] font-medium leading-[1.29]" style={{ color: C.secondary }}>{address}</span>
      </Popover>
    </div>
  )
}

export function PublicPassportL2({ product, layout, device }: Props) {
  const mobile = device === 'mobile'
  const colors = themes.find((x) => x.value === layout.theme)?.colors ?? themes[0].colors
  const [lang, setLang] = useState('EN')
  const [langOpen, setLangOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const [toast, setToast] = useState('')
  const langRef = useClickAway(() => setLangOpen(false))
  const [s1, s2] = layout.sections
  const env = environmentalFields.filter((f) => layout.envFields.includes(f.value))
  const centred = layout.logoAlign === 'centre'

  // hero image: uploaded images cycle when auto scroll is on; the default photo is the Figma one
  const imgs = layout.images.map((i) => (i.src === productImage ? heroDefault : i.src))
  const [k, setK] = useState(0)
  useEffect(() => {
    if (!layout.autoScroll || imgs.length < 2) return
    const id = setInterval(() => setK((v) => (v + 1) % imgs.length), 2800)
    return () => clearInterval(id)
  }, [layout.autoScroll, imgs.length])
  const hero = imgs.length ? imgs[k % imgs.length] : null

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 1800) }
  const pad = mobile ? 'px-4' : 'px-[240px]'
  const col = mobile ? 'w-full px-4' : 'w-[570px]'

  return (
    <div className="relative" style={{ fontFamily: `'${layout.font}', 'Brandon Grotesque', var(--font-public)`, background: dark ? '#e9edf1' : C.screen, color: C.primary }}>
      {/* status bar */}
      <div className={`flex h-[40px] items-center ${mobile ? 'justify-center px-4' : 'justify-end pl-[295px] pr-[30px]'} gap-[15px] text-[14.8px] leading-[1.29]`} style={{ background: C.dark, color: '#fcfdfe' }}>
        {[['Status:', 'Active'], ['Version:', 'v1.3.2'], ['Last update:', 'Oct 3, 2026']].map(([a, b]) => (
          <span key={a} className="flex gap-[5px]"><span className="font-medium">{a}</span><span>{b}</span></span>
        ))}
      </div>

      {/* header */}
      <div className={`relative flex items-center justify-between py-4 ${pad} shadow-[0_0_1px_#0d0e101f]`} style={{ background: C.screen }}>
        <motion.div layout className={`flex items-center gap-[6px] ${centred ? 'absolute left-1/2 -translate-x-1/2' : ''}`}>
          {layout.logo && <img src={layout.logo} alt="" className="size-10 object-contain" />}
          <span className="font-[Inter] text-[14.5px] font-medium leading-[23.5px]" style={{ color: '#0f182a' }}>Company name</span>
        </motion.div>
        <div className="ml-auto flex items-center gap-2">
          <div ref={langRef} className="relative">
            <button type="button" onClick={() => setLangOpen((o) => !o)} className={pill} style={{ background: C.neutralBg }}>
              <img src={globe} alt="" className="size-4" /><span className="px-1 text-[17px] font-medium">{lang}</span>
            </button>
            <Popover open={langOpen} className="right-0 top-[44px] w-[96px]">
              {['EN', 'DE', 'ZH'].map((l) => (
                <button key={l} type="button" onClick={() => { setLang(l); setLangOpen(false) }}
                  className={`flex h-[32px] w-full items-center rounded-[20px] px-2 text-[17px] font-medium hover:bg-[#011d330d] ${l === lang ? 'bg-[#011d330d]' : ''}`}>{l}</button>
              ))}
            </Popover>
          </div>
          <button type="button" aria-label="Switch mode" onClick={() => setDark((d) => !d)} className={`${pill} w-[32px] px-0`} style={{ background: C.neutralBg }}>
            <motion.img src={modeIcon} alt="" className="size-4" animate={{ rotate: dark ? 180 : 0 }} />
          </button>
          <span className="size-[32px] overflow-hidden rounded-full" style={{ background: C.neutralBg }}><img src={avatar} alt="" className="size-full object-cover" /></span>
        </div>
      </div>

      {/* hero */}
      <div className={`relative bg-[#e8ebee] ${mobile ? 'flex flex-col gap-6 px-4 pb-24 pt-8' : 'h-[524px]'}`}>
        <div className={mobile ? 'flex flex-col' : 'absolute left-[240px] top-[89px] flex w-[420px] flex-col'}>
          <span className="text-[17px] leading-[1.29]" style={{ color: C.tertiary }}>Digital Product Passport</span>
          <span className="mt-[7px] text-[32px] font-bold leading-[1.17] tracking-[-0.014em]">{product.displayName || 'Product name'}</span>
          <p className="mt-[24px] w-[336px] max-w-full text-[19px] leading-[1.24]" style={{ color: C.secondary }}>{product.tagline}</p>
          <AnimatePresence>
            {layout.showAwards && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                className="mt-[24px] flex h-[66px] w-fit items-center gap-[9px] rounded-[8.4px] bg-[#fefffd] px-[11px] shadow-[0_0_2px_#0e0f0d1f]">
                <img src={awardRedDot} alt="red dot" className="h-[31px] w-[58px] object-cover" />
                <img src={awardGood} alt="Good Design" className="h-[22px] w-[86px] object-cover" />
                <img src={award3} alt="Award" className="h-[33px] w-[41px] object-cover" />
                <img src={awardIf} alt="iF Design Award" className="h-[33px] w-[66px] object-contain" />
              </motion.div>
            )}
          </AnimatePresence>
          <div className={`flex flex-col gap-2 ${layout.showAwards ? 'mt-[24px]' : 'mt-[60px]'}`}>
            <span className="text-[15px] leading-[1.29]" style={{ color: C.tertiary }}>Powered by</span>
            <img src={sponsor} alt="DigiProd Pass" className="h-[40px] w-[112px]" />
          </div>
        </div>
        <div className={`${mobile ? 'relative mx-auto' : 'absolute left-[764px] top-[6px]'} size-[436px] overflow-hidden rounded-[54px]`}>
          <AnimatePresence mode="popLayout" initial={false}>
            {hero && (
              <motion.div key={hero.slice(-40) + k} initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
                className="absolute left-[36px] top-[18px] size-[400px] overflow-hidden">
                {hero === heroDefault
                  ? <img src={hero} alt="" className="absolute left-[-10.55%] top-[-16%] h-[119.21%] w-[159.13%] max-w-none" />
                  : <img src={hero} alt="" className="size-full object-cover" />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* overview */}
      <div className="relative flex flex-col items-center gap-[44px] pb-[80px] pt-[12px] shadow-[0_1px_2px_#0d0e101f]" style={{ background: dark ? '#dde3e9' : '#e8ebee' }}>
        <div className={`${card} absolute flex flex-col items-center gap-[15px] p-3 ${mobile ? 'right-4 top-[-90px]' : 'left-[1058px] top-[-82px]'}`}>
          <div className="relative size-[117px]">
            <img src={qr} alt="QR code" className="size-full" />
            <span className="absolute left-1/2 top-1/2 flex h-[36px] -translate-x-1/2 -translate-y-1/2 items-center rounded-[38px] px-[7.5px]" style={{ background: C.dark }}><img src={globeWhite} alt="" className="size-[21px]" /></span>
          </div>
          <button type="button" className={`${pill} bg-[#70b2e9]`}>
            <span className="px-1 text-[17px] font-medium" style={{ color: C.dark }}>View details</span><img src={chevronRight} alt="" className="size-[14px]" />
          </button>
        </div>

        <div className={`${card} ${col} p-6 ${mobile ? 'mt-[60px]' : ''}`}>
          <div className="flex flex-col pr-4">
            <span className="text-[17px] font-medium leading-[1.29]" style={{ color: C.tertiary }}>Passport id</span>
            <span className="truncate text-[19px] font-medium leading-[1.24]">{product.passportId || 'did:web:digiprodpass.com:passports:0226151e-949c-d067... e28976'}</span>
          </div>
        </div>

        <div className={`flex flex-col gap-[30px] ${col}`}>
          <h3 className="text-[28px] font-bold leading-[1.17] tracking-[-0.014em]">Overview</h3>
          <div className="grid grid-cols-2 gap-4">
            <Item label="Product Name" value={product.productName} />
            <Item label="Product code" value={product.productCode} />
            <Item label="Commodity code" value={product.commodityCode} />
            <Item label="Intended use" value={product.intendedUse} />
            {!layout.showLocations && (
              <Item full label="Manufacturer" value={product.manufacturingLocation} action={<LocationButton address="35 Union Street, SE1 1SD London, United Kingdom" />} />
            )}
            <Item label="Manufacturing date" value="" />
            <Item label="Warranty" value="" />
          </div>
        </div>

        <AnimatePresence>
          {layout.showLocations && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className={`flex flex-col gap-[19px] overflow-hidden ${col}`}>
              <h3 className="text-[23px] font-bold leading-[1.17] tracking-[-0.014em]">Manufacturer locations</h3>
              <div className="flex flex-col gap-[14px]">
                {manufacturerLocations.map((l) => (
                  <div key={l.name} className={`${card} flex items-center gap-2 p-[19px]`}>
                    <div className="flex flex-1 flex-col gap-1">
                      <span className={t.label} style={{ color: C.tertiary }}>{l.name}</span>
                      <span className={t.value}>{l.address}</span>
                    </div>
                    <LocationButton address={l.address} />
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {s1.enabled && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`flex flex-col gap-[30px] ${col}`}>
              <h3 className="text-[23px] font-bold leading-[1.17] tracking-[-0.014em]">{s1.title || 'Untitled section'}</h3>
              <div className="rich text-[17px] leading-[1.29] tracking-[-0.006em]" dangerouslySetInnerHTML={{ __html: s1.html }} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* environmental impact */}
      {env.length > 0 && (
        <div className="flex justify-center pt-[80px]">
          <div className={`flex flex-col gap-[34px] ${col}`}>
            <h3 className="text-[40px] font-bold uppercase leading-[0.86]">Environmental impact</h3>
            <div className="grid grid-cols-2 gap-4">
              <AnimatePresence initial={false}>
                {env.map((e) => <Item key={e.value} label={e.label} value={e.title} />)}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {layout.highlights.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex justify-center overflow-hidden pt-[60px]">
            <div className={mobile ? 'w-full' : 'w-[960px]'}><Highlights keys={layout.highlights} colors={colors} mobile={mobile} /></div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* about, verify, download */}
      <div className="flex flex-col items-center gap-[64px] pb-[154px] pt-[40px]">
        <div className={`h-px ${mobile ? 'w-full' : 'w-[960px]'}`} style={{ background: C.line }} />
        {s2.enabled && (
          <div className={`flex flex-col gap-4 ${mobile ? 'w-full px-4' : 'w-[960px]'}`}>
            <h3 className="text-[23px] font-bold leading-[1.17] tracking-[-0.014em]">{s2.title || 'Untitled section'}</h3>
            <div className="rich text-[19px] leading-[1.24] tracking-[-0.006em]" dangerouslySetInnerHTML={{ __html: s2.html }} />
          </div>
        )}
        <div className={`flex gap-[80px] ${mobile ? 'w-full flex-col gap-10 px-4' : 'w-[960px]'}`}>
          <div className="flex flex-1 flex-col gap-6">
            <div className="flex flex-col gap-4">
              <h3 className="text-[23px] font-bold leading-[1.17] tracking-[-0.014em]">Verify this Digital Product Passport</h3>
              <p className="text-[19px] leading-[1.24]">Click the button below to verify the authenticity of the issuer of this passport.</p>
            </div>
            <div><button type="button" onClick={() => flash('Issuer verified')} className={`${pill} h-[40px] bg-[#70b2e9]`}>
              <img src={verifyIcon} alt="" className="size-6" /><span className={`px-1 ${t.value}`} style={{ color: C.dark }}>Start verification</span>
            </button></div>
          </div>
          <div className="flex flex-1 flex-col gap-6">
            <div className="flex flex-col gap-4">
              <h3 className="text-[23px] font-bold leading-[1.17] tracking-[-0.014em]">Download and share</h3>
              <p className="text-[19px] leading-[1.24]">Get a copy of this Digital Product Passport or share it in your preferred format.</p>
            </div>
            <div className="flex gap-4">
              <Dropdown icon={downloadIcon} label="Download" items={[{ label: 'Download PDF' }, { label: 'Download JSON' }]} onPick={(l) => flash(`${l.replace('Download ', '')} downloaded`)} />
              <Dropdown icon={shareIcon} label="Share" items={[{ label: 'Copy link', icon: copyIcon }, { label: 'Share QR code' }]} onPick={(l) => flash(l === 'Copy link' ? 'Link copied' : 'QR code ready to share')} />
            </div>
          </div>
        </div>
      </div>

      {/* footer */}
      {layout.disclaimer && (
        <div className={`flex gap-2 py-6 font-[Inter] text-[14px] leading-[1.55] tracking-[-0.006em] ${mobile ? 'flex-col px-4' : 'px-[100px]'}`} style={{ background: C.neutralBg, color: C.tertiary }}>
          <span className="w-[80px] shrink-0 font-semibold">Disclaimer</span>
          <p className="flex-1 pr-8">{layout.disclaimer.replace(/^Disclaimer:\s*/, '')}</p>
        </div>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-[50px] px-5 py-3 text-[19px] font-medium text-white shadow-lg" style={{ background: C.dark }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
