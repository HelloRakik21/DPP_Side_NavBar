import { cn } from '../../lib/cn'

// Figma "Badge": xs semibold, full radius. Tones come from the Figma status badges.
export type BadgeTone = 'indigo' | 'neutral' | 'blue' | 'red' | 'green' | 'orange' | 'solid'
const tones: Record<BadgeTone, string> = {
  indigo: 'bg-indigo-50 text-indigo',
  neutral: 'bg-neutral-1 text-ink',
  blue: 'bg-[#e1f1fe] text-primary',
  red: 'bg-[#fde3e3] text-[#d72b2b]',
  green: 'bg-[#dcfce7] text-[#15803d]',
  orange: 'bg-[#ffedd5] text-[#ea580c]',
  solid: 'bg-primary text-white',
}

export function Badge({ tone = 'indigo', className, children }: { tone?: BadgeTone; className?: string; children: React.ReactNode }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold leading-[14.5px] whitespace-nowrap', tones[tone], className)}>{children}</span>
}

// Status words used across DPP tables and headers, mapped to their badge colour.
const statusTone: Record<string, BadgeTone> = {
  Published: 'blue', Latest: 'blue', Draft: 'red', Completed: 'green', Superseded: 'orange', Mandatory: 'blue', Optional: 'neutral',
}
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return <Badge tone={statusTone[status] ?? 'neutral'} className={className}>{status}</Badge>
}
