import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

// shadcn "Sheet" (side drawer): slides in from the right with header, scrollable body and footer.
export function Drawer({ open, onClose, title, description, children, footer, width = 480, icon, footerFull }: {
  open: boolean; onClose: () => void; title: string; description?: string; children?: React.ReactNode; footer?: React.ReactNode; width?: number
  icon?: React.ReactNode // Figma "Sidebar" header icon (e.g. Add custom field)
  footerFull?: boolean // buttons share the footer width equally
}) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  // Portal to <body> so the overlay always covers the whole window, side navigation included.
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#02061866]" onClick={onClose} />
          <motion.aside role="dialog" aria-modal="true" aria-label={title} style={{ width }}
            className={cn('absolute inset-y-0 right-0 flex max-w-full flex-col border-l border-line bg-surface shadow-lg')}
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 38 }}>
            <div className={cn('flex gap-2 border-b border-line p-4', icon ? 'items-center bg-[#f8fafc]' : 'items-start')}>
              {icon}
              <div className="flex flex-1 flex-col gap-1.5">
                <h2 className="text-lg font-medium text-heading">{title}</h2>
                {description && <p className="text-sm leading-6 text-muted">{description}</p>}
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="rounded-md p-1 text-icon hover:bg-neutral-1"><Icon icon={Cancel01Icon} /></button>
            </div>
            <div className="flex-1 overflow-auto p-4">{children}</div>
            {footer && <div className={cn('flex gap-2 border-t border-line p-4', footerFull ? '[&>*]:flex-1' : 'justify-end')}>{footer}</div>}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
