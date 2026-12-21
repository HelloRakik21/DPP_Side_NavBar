import { useId } from 'react'
import { FieldLabel, HelpText } from './Field'

interface Props extends React.TextareaHTMLAttributes<HTMLTextAreaElement> { label?: string; help?: string }

export function Textarea({ label, help, id, rows = 4, ...rest }: Props) {
  const auto = useId()
  const tid = id ?? auto
  return (
    <div className="flex w-full flex-col gap-2">
      {label && <FieldLabel htmlFor={tid}>{label}</FieldLabel>}
      <textarea id={tid} rows={rows}
        className="w-full resize-y rounded-lg border border-line bg-surface p-2 text-sm leading-[22px] text-ink shadow-sm outline-none transition-[border-color,box-shadow] focus:ring-2 focus:ring-[#259afb] focus:ring-offset-2 focus:ring-offset-white"
        {...rest} />
      {help && <HelpText>{help}</HelpText>}
    </div>
  )
}
