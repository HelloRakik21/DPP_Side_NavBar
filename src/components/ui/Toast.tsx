import { Alert02Icon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { create } from 'zustand'
import { Icon } from './Icon'

interface Toast { id: number; message: string; tone: 'success' | 'error' }
interface ToastState { toasts: Toast[]; push: (message: string, tone?: Toast['tone']) => void }

export const useToast = create<ToastState>((set) => ({
  toasts: [],
  push: (message, tone = 'success') => {
    const id = Date.now() + Math.random()
    set((s) => ({ toasts: [...s.toasts, { id, message, tone }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3000)
  },
}))

export function Toaster() {
  const toasts = useToast((s) => s.toasts)
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 24 }}
            className="pointer-events-auto flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-3 text-sm font-medium text-ink shadow-lg">
            <Icon icon={t.tone === 'success' ? CheckmarkCircle02Icon : Alert02Icon} size={18} className={t.tone === 'success' ? 'text-[var(--green-600)]' : 'text-error'} />
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
