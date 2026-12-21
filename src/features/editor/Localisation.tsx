import { InputCursorTextIcon, SparklesIcon, TextIcon, TranslateIcon } from '@hugeicons/core-free-icons'
import { useMemo, useState } from 'react'
import { Button, Icon, Input, SearchInput, Select, StatCard } from '../../components/ui'
import { cn } from '../../lib/cn'
import type { Section } from '../app/schema'
import { useApp } from '../app/store'

export const languages = [
  { value: 'de-DE', label: 'German (de-DE)' },
  { value: 'fr-FR', label: 'French (fr-FR)' },
  { value: 'es-ES', label: 'Spanish (es-ES)' },
  { value: 'it-IT', label: 'Italian (it-IT)' },
]
const MAX = 64

type Row = { key: string; n: number; kind: 'section' | 'sub' | 'field'; label: string; parents: string[] }

// Flatten sections > sub-sections > fields into one numbered list (numbers stay fixed while searching).
function flatten(sections: Section[]): Row[] {
  const rows: Row[] = []
  let n = 0
  for (const sec of sections) {
    rows.push({ key: sec.id, n: ++n, kind: 'section', label: sec.title, parents: [] })
    for (const sub of sec.subs) {
      rows.push({ key: sub.id, n: ++n, kind: 'sub', label: sub.title, parents: [sec.id] })
      for (const f of sub.fields) rows.push({ key: f.id, n: ++n, kind: 'field', label: f.label, parents: [sec.id, sub.id] })
    }
  }
  return rows
}

const circle = (children: React.ReactNode) => <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#f1f5f9]">{children}</span>
const ErrorMark = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z" fill="#dc2626" /><path d="M12 7v6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" /><circle cx="12" cy="16.6" r="1.3" fill="#fff" /></svg>
)

/*
 * Localisation tab of Field Configuration (live REO): label stats, search, target language with progress,
 * and one translation input per section, sub-section and field label.
 */
export function Localisation({ owner, sections, readOnly }: { owner: string; sections: Section[]; readOnly: boolean }) {
  const all = useMemo(() => flatten(sections), [sections])
  const [lang, setLang] = useState(languages[0].value)
  const [q, setQ] = useState('')
  const texts = useApp((s) => s.translations[owner]?.[lang]) ?? {}
  const setTranslation = useApp((s) => s.setTranslation)

  const done = all.filter((r) => texts[r.key]?.trim()).length
  const errors = all.filter((r) => (texts[r.key] ?? '').length > MAX).length
  const pct = all.length ? Math.round((done / all.length) * 100) : 0

  // Search keeps a heading visible when it or anything under it matches.
  const shown = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return all
    const hit = new Set(all.filter((r) => r.label.toLowerCase().includes(term)).flatMap((r) => [r.key, ...r.parents]))
    return all.filter((r) => hit.has(r.key))
  }, [all, q])

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-4 gap-4">
        <StatCard gap="gap-4" icon={circle(<Icon icon={InputCursorTextIcon} size={22} className="text-ink" />)} label="Total labels" value={all.length} />
        <StatCard gap="gap-4" icon={circle(<Icon icon={TextIcon} size={22} className="text-[#259afb]" />)} label="Total languages" value={languages.length} />
        <StatCard gap="gap-4" icon={circle(<Icon icon={TranslateIcon} size={22} className="text-[#16a34a]" />)} label="Completed translations" value={done} valueClass="text-[#16a34a]" />
        <StatCard gap="gap-4" icon={circle(<ErrorMark />)} label="Errors" value={errors} valueClass="text-[#ef4444]" />
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
        <div className="flex items-center gap-4 p-4">
          <SearchInput icon value={q} onChange={setQ} placeholder="Search field name" className="w-[256px]" />
          <span className="flex-1" />
          <Button variant="outline" size="md" disabled iconLeft={<Icon icon={SparklesIcon} />}>Auto translate all</Button>
        </div>

        <div className="grid grid-cols-2 border-y border-line bg-[#f1f5f9] pr-[10px]">
          <div className="flex items-center px-4 py-6 text-base font-semibold text-heading">Label name</div>
          <div className="flex flex-col gap-3 border-l border-line px-4 py-3">
            <div className="flex items-center gap-4">
              <span className="flex-1 text-base font-semibold text-heading">Target language</span>
              <div className="w-[224px]"><Select value={lang} onChange={setLang} options={languages} /></div>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e2e8f0]">
                <span className="block h-full rounded-full bg-[#259afb] transition-[width] duration-300" style={{ width: `${pct}%` }} />
              </span>
              <span className="text-xs text-muted">{pct}% ({done}/{all.length})</span>
            </div>
          </div>
        </div>

        <ul className="max-h-[520px] overflow-y-scroll">
          {shown.map((r) => {
            const v = texts[r.key] ?? ''
            const over = v.length > MAX
            return (
              <li key={r.key} className="grid min-h-[65px] grid-cols-2 border-b border-line last:border-b-0">
                <div className={cn('flex flex-col justify-center bg-[#f8fafc] py-3 pr-4', r.kind === 'section' ? 'pl-4' : r.kind === 'sub' ? 'pl-8' : 'justify-start pl-10 pt-4')}>
                  {r.kind !== 'field' && <span className="text-xs font-medium uppercase leading-4 text-[#94a3b8]">{r.kind === 'section' ? 'Section' : 'Sub-section'}</span>}
                  <span className="text-sm font-medium leading-6 text-ink">{r.n}. {r.label}</span>
                </div>
                <div className="border-l border-line px-4 py-3">
                  <Input aria-label={`${r.label} in ${languages.find((l) => l.value === lang)?.label}`} placeholder="Localisation here" value={v} disabled={readOnly}
                    error={over ? `Max. ${MAX} character` : undefined} onChange={(e) => setTranslation(owner, lang, r.key, e.target.value)} />
                </div>
              </li>
            )
          })}
          {!shown.length && <li className="px-4 py-10 text-center text-sm text-muted">No field matches your search</li>}
        </ul>
      </div>
    </div>
  )
}
