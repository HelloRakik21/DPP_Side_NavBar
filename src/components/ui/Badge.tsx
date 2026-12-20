import { cn } from '../../lib/cn'

// Figma "Badge": Brand_Indigo/50 fill, Indigo text, xs semibold, full radius.
type Tone = 'indigo' | 'neutral'
const tones: Record<Tone, string> = {
  indigo: 'bg-indigo-50 text-indigo',
  neutral: 'bg-neutral-1 text-ink',
}

export function Badge({ tone = 'indigo', className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold leading-[14.5px] whitespace-nowrap', tones[tone], className)}>{children}</span>
}
