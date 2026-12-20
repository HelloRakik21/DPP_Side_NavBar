import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { ProductImage } from '../store'

// Hero image slider of the public passport (dots: active 21px dark, others 16px white 80%).
export function Carousel({ images, autoScroll, height }: { images: ProductImage[]; autoScroll: boolean; height: number }) {
  const [i, setI] = useState(0)
  const n = images.length
  const idx = n ? i % n : 0
  useEffect(() => {
    if (!autoScroll || n < 2) return
    const t = setInterval(() => setI((v) => (v + 1) % n), 2800)
    return () => clearInterval(t)
  }, [autoScroll, n])

  return (
    <div className="flex w-full flex-col items-center justify-end gap-2 bg-[var(--neutral-300)] pb-2 pt-4">
      <div className="relative w-full overflow-hidden" style={{ height }}>
        <AnimatePresence initial={false} mode="popLayout">
          {n ? (
            <motion.img key={images[idx].id} src={images[idx].src} alt="" draggable={false}
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.35, ease: 'easeOut' }}
              className="absolute left-1/2 top-0 h-full -translate-x-1/2 object-contain" style={{ width: height * 1.83 }} />
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid h-full place-items-center text-[14px] text-[#475569]">Product image</motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-center gap-1">
        {(n ? images : [null, null, null, null]).map((_, k) => (
          <button key={k} type="button" aria-label={`Image ${k + 1}`} onClick={() => setI(k)}
            className="h-[5px] rounded-[4px] transition-all duration-300"
            style={{ width: k === idx ? 21 : 16, background: k === idx ? '#181818' : '#ffffffcc' }} />
        ))}
      </div>
    </div>
  )
}
