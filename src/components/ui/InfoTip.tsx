import { InformationCircleIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Icon } from './Icon'

// information-circle (24px) next to a section title, with a hover/focus tooltip.
export function InfoTip({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-flex" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-label={text} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} className="text-ink">
        <Icon icon={InformationCircleIcon} size={24} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.span role="tooltip" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.12 }}
            className="absolute bottom-full left-1/2 z-40 mb-2 w-56 -translate-x-1/2 rounded-md bg-core-dark px-3 py-2 text-xs font-normal leading-4 text-white shadow-lg">
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
