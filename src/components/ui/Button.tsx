import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '../../lib/cn'

/*
 * Figma "Button" (shadcn based). Variants seen in the DPP file:
 *  primary   – Brand_Primary/800 fill, white text
 *  accent    – live REO #259afb fill, white text
 *  Disabled filled buttons (primary, accent) use Brand_Primary/400 #96cefd with white text at full opacity
 *  (Figma 100:63809); the other variants fade to 50%.
 *  dangerOutline – white fill, #ea4949 border + text, #fef2f2 on hover (live REO "Discard")
 *  outline   – white fill, Border/default
 *  secondary – Neutral/100 fill
 *  nav       – full-width side navigation item (outline, or primary when active)
 */
type Variant = 'primary' | 'accent' | 'danger' | 'dangerOutline' | 'outline' | 'secondary' | 'ghost'
type Size = 'sm' | 'md' | 'nav'

const filledDisabled = 'disabled:bg-[#96cefd] disabled:text-white'
const variants: Record<Variant, string> = {
  primary: `bg-primary text-white hover:bg-[#02599f] ${filledDisabled}`,
  accent: `bg-[#259afb] text-white hover:bg-[#1588e8] active:bg-[#0480e6] ${filledDisabled}`, // live REO primary actions; pressed #0480e6
  danger: 'bg-[#d72b2b] text-white hover:bg-[#b91c1c] disabled:opacity-50',
  dangerOutline: 'bg-surface text-[#ea4949] border border-[#ea4949] hover:bg-[#fef2f2] disabled:opacity-50', // live REO Discard
  outline: 'bg-surface text-ink border border-line hover:bg-neutral-1 disabled:opacity-50',
  secondary: 'bg-neutral-1 text-ink hover:bg-[#e6ebf1] disabled:opacity-50',
  ghost: 'text-ink hover:bg-neutral-1 disabled:opacity-50',
}
const sizes: Record<Size, string> = {
  sm: 'min-w-16 px-2 py-1.5',
  md: 'min-w-20 px-3 py-2',
  nav: 'w-full justify-start px-3 py-2',
}

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant
  size?: Size
  iconLeft?: React.ReactNode
  iconRight?: React.ReactNode
  children?: React.ReactNode
}

export function Button({ variant = 'outline', size = 'sm', iconLeft, iconRight, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.97 }}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-1 rounded-md text-sm font-medium leading-6 transition-colors cursor-pointer',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed',
        variants[variant], sizes[size], className,
      )}
      {...rest}
    >
      {iconLeft}
      {children !== undefined && <span className="px-1">{children}</span>}
      {iconRight}
    </motion.button>
  )
}
