import { forwardRef, useId } from 'react'
import { cn } from '../../lib/cn'

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, Props>(({ label, error, hint, className, id, ...rest }, ref) => {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label htmlFor={inputId} className="text-sm font-medium text-text">{label}</label>}
      <input
        ref={ref}
        id={inputId}
        className={cn(
          'h-10 rounded-md border bg-surface px-3 text-sm outline-none transition-shadow',
          'placeholder:text-muted focus:border-primary focus:ring-4 focus:ring-primary/15',
          error ? 'border-danger' : 'border-border',
          className,
        )}
        {...rest}
      />
      {(error || hint) && <p className={cn('text-xs', error ? 'text-danger' : 'text-muted')}>{error ?? hint}</p>}
    </div>
  )
})
Input.displayName = 'Input'
