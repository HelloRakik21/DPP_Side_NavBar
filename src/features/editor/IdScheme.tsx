import { useEffect, useState } from 'react'
import { Button, Card, Input, Select, Tabs, useToast } from '../../components/ui'
import { cn } from '../../lib/cn'
import type { OwnerConfig } from '../app/store'

type Scheme = OwnerConfig['idScheme']

/*
 * ID Scheme step (live product): "Product Override" sub-tab, product picker,
 * system default (read-only values) or a custom scheme for this product.
 */
export function IdScheme({ value, onSave, subject, subjects, onSubject, readOnly, kind = 'Product' }: {
  value: Scheme; onSave: (s: Scheme) => void; subject: string; subjects: { value: string; label: string }[]; onSubject: (v: string) => void; readOnly?: boolean; kind?: 'Product' | 'Template'
}) {
  const toast = useToast((s) => s.push)
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const custom = draft.mode === 'custom'
  const dirty = JSON.stringify(draft) !== JSON.stringify(value)
  const valid = !custom || (draft.level.trim() && draft.structure.trim() && draft.standard.trim())
  const set = (p: Partial<Scheme>) => setDraft((d) => ({ ...d, ...p }))
  const lock = !custom || readOnly
  return (
    <div className="flex min-w-0 flex-1 gap-6">
      <div className="w-[208px] shrink-0">
        <span className="flex h-9 w-full items-center rounded-md border border-line bg-surface px-3 text-sm text-ink">{kind} Override</span>
      </div>
      <Card className="flex flex-1 flex-col self-start">
        <div className="flex flex-col gap-1.5 border-b border-line bg-[#f8fafc] p-6 pb-4">
          <h2 className="text-base font-semibold text-heading">{kind}-level ID scheme override</h2>
          <p className="text-sm text-muted">Override the system default for a specific {kind.toLowerCase()} — useful when a product group's delegated act requires a different.</p>
        </div>
        <div className="flex flex-col gap-4 p-6">
          <div className="rounded-lg border border-line p-4">
            <Select label={kind} required value={subject} onChange={onSubject} options={subjects} />
          </div>
          <div className="flex flex-col gap-4 rounded-lg border border-line p-6">
            <Tabs tabs={[{ id: 'default', label: 'Use system default' }, { id: 'custom', label: `Custom scheme for this ${kind.toLowerCase()}` }]} value={draft.mode}
              onChange={(m) => !readOnly && set({ mode: m as Scheme['mode'] })} />
            <Input label="Level" required disabled={lock} value={draft.level} onChange={(e) => set({ level: e.target.value })} className={cn(lock && 'text-muted')} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Prefix" disabled={lock} value={draft.prefix} onChange={(e) => set({ prefix: e.target.value })} className={cn(lock && 'text-muted')} />
              <Input label="Structure" required disabled={lock} value={draft.structure} onChange={(e) => set({ structure: e.target.value })} className={cn(lock && 'text-muted')}
                error={custom && !draft.structure.trim() ? 'Structure is required' : undefined} />
            </div>
            <Input label="Standard" required disabled={lock} value={draft.standard} onChange={(e) => set({ standard: e.target.value })} className={cn(lock && 'text-muted')} />
            {custom && <p className="text-sm text-muted">Preview: <span className="font-medium text-ink">{draft.prefix}{draft.structure}</span></p>}
          </div>
        </div>
        <div className="flex justify-end border-t border-line p-6">
          <Button variant="accent" size="md" disabled={!dirty || !valid || readOnly} onClick={() => { onSave(draft); toast('ID scheme saved') }}>Save</Button>
        </div>
      </Card>
    </div>
  )
}
