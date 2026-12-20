import { useId, useRef } from 'react'
import { cn } from '../../lib/cn'
import { FieldLabel, HelpText, fieldBox } from './Field'

interface Props {
  label?: string
  labelWeight?: 'medium' | 'regular'
  fileName?: string
  help?: string
  accept?: string
  multiple?: boolean
  onFiles: (files: File[]) => void
}

// Figma file field: "Choose file" + file name / "No file chosen".
export function FileInput({ label, labelWeight, fileName, help, accept = 'image/*', multiple, onFiles }: Props) {
  const id = useId()
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div className="flex w-full flex-col gap-2">
      {label && <FieldLabel htmlFor={id} weight={labelWeight}>{label}</FieldLabel>}
      <button type="button" onClick={() => ref.current?.click()} className={cn(fieldBox, 'cursor-pointer py-1.5 text-left hover:border-neutral-400')}>
        <span className="font-medium whitespace-nowrap">Choose file</span>
        <span className={cn('flex-1 truncate', !fileName && 'text-muted')}>{fileName || 'No file chosen'}</span>
      </button>
      <input ref={ref} id={id} type="file" accept={accept} multiple={multiple} className="sr-only"
        onChange={(e) => { const f = Array.from(e.target.files ?? []); if (f.length) onFiles(f); e.target.value = '' }} />
      {help && <HelpText>{help}</HelpText>}
    </div>
  )
}

// Reads an image file to a data URL so it can be shown and saved in the browser.
export const readAsDataUrl = (file: File) =>
  new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(file) })
