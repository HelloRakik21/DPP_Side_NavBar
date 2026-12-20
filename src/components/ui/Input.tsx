import { forwardRef, useId } from 'react'
import { cn } from '../../lib/cn'
import { FieldLabel, HelpText, fieldBox } from './Field'

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  help?: string
  error?: string
  counter?: string
}

// Figma "Input field": label, 40px field with Shadow/sm, help text below.
export const Input = forwardRef<HTMLInputElement, Props>(({ label, help, error, counter, className, id, required, ...rest }, ref) => {
  const auto = useId()
  const inputId = id ?? auto
  return (
    <div className="flex w-full flex-col gap-2">
      {label && <FieldLabel htmlFor={inputId} counter={counter} required={required}>{label}</FieldLabel>}
      <div className={cn(fieldBox, error && 'border-error focus-within:border-error focus-within:ring-error/15')}>
        <input ref={ref} id={inputId} className={cn('w-full bg-transparent outline-none placeholder:text-muted', className)} {...rest} />
      </div>
      {(error || help) && <HelpText error={!!error}>{error ?? help}</HelpText>}
    </div>
  )
})
Input.displayName = 'Input'
