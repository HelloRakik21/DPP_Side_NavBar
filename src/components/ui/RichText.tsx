import {
  Link04Icon, LeftToRightListBulletIcon, LeftToRightListNumberIcon, QuoteUpSquareIcon, SourceCodeIcon,
  TextAlignJustifyCenterIcon, TextAlignLeftIcon, TextAlignRightIcon, TextBoldIcon, TextItalicIcon, TextStrikethroughIcon,
} from '@hugeicons/core-free-icons'
import { useEffect, useId, useRef } from 'react'
import { FieldLabel, HelpText } from './Field'
import { Icon } from './Icon'

type Tool = { icon: Parameters<typeof Icon>[0]['icon']; label: string; run: () => void }

const exec = (cmd: string, arg?: string) => document.execCommand(cmd, false, arg)

// Figma "Rich text": toolbar (bold … code) over an editable area. Value is HTML.
export function RichText({ label, value, onChange, help, minHeight = 44 }: { label?: string; value: string; onChange: (html: string) => void; help?: string; minHeight?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => { if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value }, [value])

  const groups: Tool[][] = [
    [
      { icon: TextBoldIcon, label: 'Bold', run: () => exec('bold') },
      { icon: TextItalicIcon, label: 'Italic', run: () => exec('italic') },
      { icon: TextStrikethroughIcon, label: 'Strikethrough', run: () => exec('strikeThrough') },
    ],
    [
      { icon: Link04Icon, label: 'Link', run: () => { const sel = window.getSelection()?.toString(); if (sel) exec('createLink', sel.startsWith('http') ? sel : `https://${sel}`) } },
      { icon: LeftToRightListNumberIcon, label: 'Numbered list', run: () => exec('insertOrderedList') },
      { icon: LeftToRightListBulletIcon, label: 'Bulleted list', run: () => exec('insertUnorderedList') },
    ],
    [
      { icon: TextAlignLeftIcon, label: 'Align left', run: () => exec('justifyLeft') },
      { icon: TextAlignJustifyCenterIcon, label: 'Align centre', run: () => exec('justifyCenter') },
      { icon: TextAlignRightIcon, label: 'Align right', run: () => exec('justifyRight') },
    ],
    [
      { icon: QuoteUpSquareIcon, label: 'Quote', run: () => exec('formatBlock', 'blockquote') },
      { icon: SourceCodeIcon, label: 'Code', run: () => exec('formatBlock', 'pre') },
    ],
  ]

  return (
    <div className="flex w-full flex-col gap-2">
      {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
      <div className="flex w-full flex-col gap-4 rounded-lg border border-line bg-surface p-2 transition-[border-color,box-shadow] focus-within:ring-2 focus-within:ring-[#259afb] focus-within:ring-offset-2 focus-within:ring-offset-white">
        <div className="flex items-center gap-2 text-ink" role="toolbar" aria-label="Formatting">
          {groups.map((g, i) => (
            <div key={i} className="flex items-center gap-2">
              {i > 0 && <span className="h-4 w-px bg-line" />}
              {g.map((t) => (
                <button key={t.label} type="button" title={t.label} aria-label={t.label}
                  onMouseDown={(e) => { e.preventDefault(); t.run(); onChange(ref.current?.innerHTML ?? '') }}
                  className="rounded-sm p-0.5 transition-colors hover:bg-neutral-1 hover:text-primary">
                  <Icon icon={t.icon} />
                </button>
              ))}
            </div>
          ))}
        </div>
        <div id={id} ref={ref} contentEditable suppressContentEditableWarning role="textbox" aria-multiline
          onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
          style={{ height: minHeight }}
          className="overflow-auto text-sm leading-[22px] text-ink outline-none [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-2" />
      </div>
      {help && <HelpText>{help}</HelpText>}
    </div>
  )
}
