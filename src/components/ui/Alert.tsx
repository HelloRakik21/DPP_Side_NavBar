import { Alert02Icon, Cancel01Icon, CheckmarkCircle02Icon, InformationCircleIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

type Tone = 'info' | 'success' | 'warning'
const tones: Record<Tone, { box: string; title: string; icon: typeof InformationCircleIcon; iconCls: string }> = {
  info: { box: 'border-[#b9dffd] bg-[#f2f9ff]', title: 'text-primary', icon: InformationCircleIcon, iconCls: 'text-primary' },
  success: { box: 'border-[#86efac] bg-[#f0fdf4]', title: 'text-[#15803d]', icon: CheckmarkCircle02Icon, iconCls: 'text-[#16a34a]' },
  warning: { box: 'border-[#fdba74] bg-[#fff7ed]', title: 'text-[#c2410c]', icon: Alert02Icon, iconCls: 'text-[#ea580c]' },
}

// Figma banner (version flow): icon, coloured title, description, optional action, optional close.
export function Alert({ tone = 'info', title, children, action, onClose, show = true }: {
  tone?: Tone; title: string; children?: React.ReactNode; action?: React.ReactNode; onClose?: () => void; show?: boolean
}) {
  const t = tones[tone]
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div role={tone === 'warning' ? 'alert' : 'status'} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
          <div className={cn('flex gap-3 rounded-lg border px-4 py-4', t.box)}>
            <Icon icon={t.icon} size={20} className={cn('mt-0.5 shrink-0', t.iconCls)} />
            <div className="flex flex-1 flex-col items-start gap-1">
              <p className={cn('text-sm font-medium leading-6', t.title)}>{title}</p>
              {children && <div className="text-sm leading-6 text-ink">{children}</div>}
              {action && <div className="mt-1">{action}</div>}
            </div>
            {onClose && (
              <button type="button" onClick={onClose} aria-label="Dismiss" className={cn('h-fit rounded-md p-0.5 hover:bg-white/60', t.title)}>
                <Icon icon={Cancel01Icon} size={20} />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
