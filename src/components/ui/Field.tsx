import { cn } from '../../lib/cn'

// Shared label row used by every Figma "Input field": label (sm medium) + optional counter on the right.
export function FieldLabel({ htmlFor, children, counter, required, weight = 'medium' }: {
  htmlFor?: string; children: React.ReactNode; counter?: string; required?: boolean; weight?: 'medium' | 'regular'
}) {
  return (
    <div className="flex w-full items-center gap-1">
      <label htmlFor={htmlFor} className={cn('flex-1 text-sm leading-6 text-ink', weight === 'medium' ? 'font-medium' : 'font-normal')}>
        {children}{required && <span className="text-error"> *</span>}
      </label>
      {counter && <span className="text-sm leading-5 text-[#020617]">{counter}</span>}
    </div>
  )
}

export function HelpText({ children, error }: { children: React.ReactNode; error?: boolean }) {
  return <p className={cn('text-sm leading-6', error ? 'text-error' : 'text-muted-light')}>{children}</p>
}

export const fieldBox =
  'flex w-full items-center gap-2 rounded-md border border-line bg-surface pl-3 pr-3 py-2 text-sm leading-6 text-ink shadow-sm transition-[border-color,box-shadow] focus-within:ring-2 focus-within:ring-[#259afb] focus-within:ring-offset-2 focus-within:ring-offset-white' // live REO focus: 2px #259afb ring, 2px white gap, grey border kept
