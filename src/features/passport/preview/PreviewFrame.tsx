import { ComputerIcon, SmartPhone01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useLayoutEffect, useRef, useState } from 'react'
import { Icon, IconButton } from '../../../components/ui'
import { usePassport } from '../store'
import { PublicPassport } from './PublicPassport'
import { PublicPassportL2 } from './PublicPassportL2'

const BASE1 = { desktop: 1170, mobile: 390 }
const BASE2 = { desktop: 1440, mobile: 390 }

// Right-hand "Preview" panel: desktop / mobile toggle, live scaled public passport.
export function PreviewFrame() {
  const product = usePassport((s) => s.product)
  const layout = usePassport((s) => s.layout)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const wrap = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(600)
  const [h, setH] = useState(800)

  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => {
      if (wrap.current) setW(wrap.current.clientWidth)
      if (inner.current) setH(inner.current.offsetHeight)
    })
    if (wrap.current) ro.observe(wrap.current)
    if (inner.current) ro.observe(inner.current)
    return () => ro.disconnect()
  }, [device, layout.variant])

  const target = device === 'desktop' ? Math.min(600, w - 32) : 220
  const BASE = layout.variant === 'layout2' ? BASE2 : BASE1
  const scale = target / BASE[device]

  return (
    <div className="sticky top-[88px] flex flex-col self-start rounded-[2px] border border-line bg-primary-1 pb-6" style={{ width: '100%' }}>
      <div className="flex items-center justify-center gap-2 p-2">
        <span className="text-base font-medium leading-6 text-ink">Preview</span>
        <div className="flex gap-1">
          <IconButton variant="toggle" label="Desktop preview" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}><Icon icon={ComputerIcon} /></IconButton>
          <IconButton variant="toggle" label="Mobile preview" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}><Icon icon={SmartPhone01Icon} /></IconButton>
        </div>
      </div>
      <div ref={wrap} className="flex justify-center px-4">
        <AnimatePresence mode="wait">
          <motion.div key={device + layout.variant} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
            className={device === 'mobile' ? 'overflow-hidden rounded-[18px] border-[5px] border-[#0f182a] bg-white shadow-lg' : 'overflow-hidden bg-white shadow-sm'}
            style={{ width: target + (device === 'mobile' ? 10 : 0), height: h * scale + (device === 'mobile' ? 10 : 0) }}>
            <div ref={inner} style={{ width: BASE[device], transform: `scale(${scale})`, transformOrigin: 'top left' }}>
              {layout.variant === 'layout2'
                ? <PublicPassportL2 product={product} layout={layout} device={device} />
                : <PublicPassport product={product} layout={layout} device={device} />}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
