import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '../../lib/cn'

type Variant = 'round' | 'danger' | 'toggle'

const variants: Record<Variant, string> = {
  round: 'size-7 rounded-full bg-neutral-1 text-ink hover:bg-[#e6ebf1]',
  danger: 'size-10 rounded-lg border border-error-soft bg-surface text-error hover:bg-[#fff5f5]',
  toggle: 'size-8 rounded-md text-icon hover:bg-neutral-1 aria-pressed:bg-primary-3 aria-pressed:text-primary',
}

interface Props extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant
  label: string
  children: React.ReactNode
}

export function IconButton({ variant = 'round', label, className, children, ...rest }: Props) {
  return (
    <motion.button whileTap={{ scale: 0.92 }} aria-label={label} title={label}
      className={cn('inline-flex shrink-0 items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary', variants[variant], className)}
      {...rest}>
      {children}
    </motion.button>
  )
}
