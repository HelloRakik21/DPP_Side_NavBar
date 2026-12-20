import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { create } from 'zustand'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

interface Toast { id: number; message: string; tone: 'success' | 'error' }
interface ToastState { toasts: Toast[]; push: (message: string, tone?: Toast['tone']) => void; dismiss: (id: number) => void }

export const useToast = create<ToastState>((set) => ({
  toasts: [],
  push: (message, tone = 'success') => {
    const id = Date.now() + Math.random()
    set((s) => ({ toasts: [...s.toasts, { id, message, tone }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4000)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

// Figma "Toast": 320px, top right, Indigo/800 card with white text and a close button.
export function Toaster() {
  const { toasts, dismiss } = useToast()
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[320px] flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: -12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 24 }}
            className={cn('pointer-events-auto flex items-center gap-3 rounded-md px-6 py-6 text-sm leading-6 text-white shadow-lg', t.tone === 'success' ? 'bg-[#3730a3]' : 'bg-[#b91c1c]')}>
            <span className="flex-1">{t.message}</span>
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className={cn('grid size-8 shrink-0 place-items-center rounded-md', t.tone === 'success' ? 'bg-[#4f46e5] hover:bg-[#4338ca]' : 'bg-[#dc2626]')}>
              <Icon icon={Cancel01Icon} size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
