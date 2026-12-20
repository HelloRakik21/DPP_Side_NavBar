import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { Icon } from './Icon'

interface Props { open: boolean; onClose: () => void; title: string; description?: string; children?: React.ReactNode; footer?: React.ReactNode }

export function Modal({ open, onClose, title, description, children, footer }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#02061866]" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label={title}
            className="relative w-full max-w-md rounded-lg border border-line bg-surface shadow-lg"
            initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}>
            <div className="flex items-start gap-1.5 border-b border-line p-4">
              <div className="flex flex-1 flex-col gap-1.5">
                <h2 className="text-lg font-medium text-heading">{title}</h2>
                {description && <p className="text-sm leading-6 text-muted">{description}</p>}
              </div>
              <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-icon hover:bg-neutral-1"><Icon icon={Cancel01Icon} /></button>
            </div>
            {children && <div className="p-4">{children}</div>}
            {footer && <div className="flex justify-end gap-2 border-t border-line p-4">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
