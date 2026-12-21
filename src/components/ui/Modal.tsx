import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

interface Props {
  open: boolean; onClose: () => void; title: string; description?: string; children?: React.ReactNode; footer?: React.ReactNode
  /* default: header + body + right-aligned footer. stacked: Figma form dialog (no dividers, full-width stacked buttons). alert: centred icon + title. */
  variant?: 'default' | 'stacked' | 'alert'
  icon?: React.ReactNode
  width?: number
  /* alert only: ✕ in the top-right corner (live REO "Unsaved changes"). */
  closable?: boolean
  /* alert only: live REO alert look: buttons side by side (equal width, 40px), 1px dark border, semibold title, 24px side padding. */
  footerRow?: boolean
}

export function Modal({ open, onClose, title, description, children, footer, variant = 'default', icon, width, closable, footerRow }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  const plain = variant !== 'default'
  // Portal to <body> so the overlay always covers the whole window, side navigation included.
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#0206184d]" onClick={onClose} />
          <motion.div role={variant === 'alert' ? 'alertdialog' : 'dialog'} aria-modal="true" aria-label={title} style={{ maxWidth: width ?? (plain ? 540 : 448) }}
            className={cn('relative w-full rounded-lg border bg-surface shadow-lg', footerRow ? 'border-[#020617]' : 'border-line')}
            initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}>
            {variant === 'alert' ? (
              <div className={cn('flex flex-col items-center gap-2 pt-5 text-center', footerRow ? 'px-6' : 'px-4')}>
                {closable && (
                  <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-[18px] place-items-center rounded-sm text-[#4d4d4d] outline-1 outline-transparent hover:outline-[#585858] focus-visible:outline-[#585858]">
                    <Icon icon={Cancel01Icon} size={16} />
                  </button>
                )}
                {icon}
                <h2 className={cn('mt-2 text-lg text-heading', footerRow ? 'font-semibold' : 'font-medium')}>{title}</h2>
                {description && <p className="text-sm leading-5 text-muted">{description}</p>}
              </div>
            ) : (
              <div className={cn('flex items-start gap-1.5', plain ? 'px-6 pt-6' : 'border-b border-line p-4')}>
                <div className="flex flex-1 flex-col gap-1.5">
                  <h2 className="text-lg font-medium text-heading">{title}</h2>
                  {description && <p className="text-sm leading-6 text-muted">{description}</p>}
                </div>
                {!plain && <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-icon hover:bg-neutral-1"><Icon icon={Cancel01Icon} /></button>}
              </div>
            )}
            {children && <div className={variant === 'alert' ? 'px-4 pt-3' : plain ? 'px-6 pt-6' : 'p-4'}>{children}</div>}
            {footer && (
              <div className={footerRow ? 'grid grid-cols-2 gap-2 p-6 [&>*]:h-10' : plain ? cn('flex flex-col gap-2 [&>*]:w-full', variant === 'alert' ? 'p-4 pt-5' : 'p-6 pt-8') : 'flex justify-end gap-2 border-t border-line p-4'}>{footer}</div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
