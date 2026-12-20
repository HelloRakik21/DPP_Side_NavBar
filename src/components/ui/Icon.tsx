import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'

export type IconSvg = IconSvgElement

// The design system uses Hugeicons (stroke, rounded). Wrap once so size/colour stay consistent.
export function Icon({ icon, size = 16, className, strokeWidth = 1.5 }: { icon: IconSvgElement; size?: number; className?: string; strokeWidth?: number }) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth} className={className} color="currentColor" />
}
