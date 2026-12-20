import { ArrowDown01Icon, Cancel01Icon, Delete02Icon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Badge, Button, Card, EmptyState, Icon, Menu, Tabs, useToast } from '../../components/ui'
import { newId, type Section } from '../app/schema'
import type { OwnerConfig, Phase } from '../app/store'

type Lc = OwnerConfig['lifecycle']
type Side = 'upstream' | 'downstream'

const sideText: Record<Side, string> = {
  upstream: 'Phase 1 sits closest to Tier 0; each higher number moves one step further up the supply chain, towards raw materials.',
  downstream: 'Phase 1 sits closest to Tier 0; each higher number moves one step further down the value chain, towards use, repair and end of life.',
}

// Accordion group of unassigned aspects (chips) for one section.
function AspectGroup({ title, aspects, defaultOpen }: { title: string; aspects: { id: string; label: string }[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen)
  return (
    <div className="border-t border-line">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 px-3 py-3 text-left text-xs font-medium text-ink hover:bg-neutral-1">
        <span className="flex-1">{title}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="inline-flex"><Icon icon={ArrowDown01Icon} /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="mx-3 mb-3 flex flex-wrap gap-2 rounded-md bg-[#f8fafc] p-2">
              {aspects.length ? aspects.map((a) => <span key={a.id} className="rounded-md border border-line bg-surface px-2 py-1 text-xs font-medium text-ink shadow-sm">{a.label}</span>)
                : <span className="px-1 text-xs text-muted">All aspects are assigned to stages</span>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/*
 * Lifecycle Setup step: the organisation is Tier 0 and holds every schema aspect by default.
 * Phases (upstream / downstream) contain stages; assigning an aspect to a stage moves it out of Tier 0.
 */
export function Lifecycle({ title, value, onChange, sections, readOnly }: { title: string; value: Lc; onChange: (v: Lc) => void; sections: Section[]; readOnly?: boolean }) {
  const toast = useToast((s) => s.push)
  const [tab, setTab] = useState<'layout' | 'automations' | 'events'>('layout')
  const [side, setSide] = useState<Side>('upstream')
  const phases = value[side]
  const assigned = new Set([...value.upstream, ...value.downstream].flatMap((p) => p.stages.flatMap((s) => s.aspects)))
  const allAspects = sections.flatMap((s) => s.subs.flatMap((sub) => sub.fields.map((f) => ({ id: f.id, label: f.label, section: s.title }))))
  const labelOf = (id: string) => allAspects.find((a) => a.id === id)?.label ?? 'Removed field'
  const setPhases = (next: Phase[]) => onChange({ ...value, [side]: next })
  const updatePhase = (id: string, fn: (p: Phase) => Phase) => setPhases(phases.map((p) => (p.id === id ? fn(p) : p)))

  return (
    <Card className="flex min-w-0 flex-1 flex-col self-start">
      <div className="flex flex-col gap-1.5 border-b border-line p-6">
        <h2 className="text-lg font-medium text-heading">{title}</h2>
        <p className="text-sm text-muted">You can import data from source or add manually for each field.</p>
      </div>
      <div className="flex flex-col gap-4 p-4">
        <Tabs tabs={[{ id: 'layout', label: 'Value chain layout' }, { id: 'automations', label: 'Lifecycle automations', disabled: true }, { id: 'events', label: 'Lifecycle events', disabled: true }]} value={tab} onChange={setTab} />
        <div className="flex gap-4">
          <div className="flex w-[340px] shrink-0 flex-col self-start overflow-hidden rounded-lg border border-line">
            <div className="flex flex-col gap-1 bg-[#f2f9ff] p-4">
              <div className="flex items-center gap-2"><p className="flex-1 text-sm font-semibold text-ink">Your Organisation</p><Badge tone="solid">Tier 0</Badge></div>
              <p className="text-xs leading-4 text-muted">Every schema stores here by default — assigning one to a stage moves it out of Tier 0.</p>
            </div>
            <p className="px-4 pb-2 pt-4 text-xs font-medium text-muted">Available aspects</p>
            {sections.map((s, i) => (
              <AspectGroup key={s.id} title={s.title} defaultOpen={i === 0} aspects={s.subs.flatMap((sub) => sub.fields).filter((f) => !assigned.has(f.id)).map((f) => ({ id: f.id, label: f.label }))} />
            ))}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-center gap-2">
              <Tabs tabs={[{ id: 'upstream', label: 'Upstream' }, { id: 'downstream', label: 'Downstream' }]} value={side} onChange={setSide} />
              <span className="flex-1" />
              <Button variant="secondary" size="md" disabled={readOnly} iconLeft={<Icon icon={PlusSignIcon} />}
                onClick={() => { setPhases([...phases, { id: newId('ph'), name: `Phase ${phases.length + 1}`, stages: [] }]); toast(`Phase ${phases.length + 1} added`) }}>Add phase</Button>
            </div>
            <p className="text-xs text-muted">{sideText[side]}</p>
            {!phases.length ? (
              <EmptyState className="py-16" title={`No phases in ${side === 'upstream' ? 'Upstream' : 'Downstream'} yet`} text="Add a phase, then add stages inside it. Each stage takes one or more schemas, and each schema takes the actors responsible for it." />
            ) : (
              <div className="flex flex-col gap-3">
                <AnimatePresence initial={false}>
                  {phases.map((p, pi) => (
                    <motion.div key={p.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="rounded-lg border border-line bg-surface">
                      <div className="flex items-center gap-2 border-b border-line p-3">
                        <Badge tone="neutral">{pi + 1}</Badge>
                        <input aria-label="Phase name" disabled={readOnly} value={p.name} onChange={(e) => updatePhase(p.id, (x) => ({ ...x, name: e.target.value }))}
                          className="flex-1 rounded-sm bg-transparent text-sm font-semibold text-ink outline-none focus:ring-2 focus:ring-primary/20" />
                        <Button variant="outline" disabled={readOnly} iconLeft={<Icon icon={PlusSignIcon} />}
                          onClick={() => updatePhase(p.id, (x) => ({ ...x, stages: [...x.stages, { id: newId('st'), name: `Stage ${x.stages.length + 1}`, aspects: [] }] }))}>Add stage</Button>
                        <button type="button" disabled={readOnly} aria-label={`Delete ${p.name}`} onClick={() => { setPhases(phases.filter((x) => x.id !== p.id)); toast('Phase deleted') }}
                          className="grid size-8 place-items-center rounded-md text-[#d72b2b] hover:bg-[#fff5f5] disabled:opacity-40"><Icon icon={Delete02Icon} /></button>
                      </div>
                      <div className="flex flex-wrap gap-3 p-3">
                        {!p.stages.length && <p className="text-sm text-muted">No stages yet. Add a stage, then assign schemas to it.</p>}
                        {p.stages.map((st) => {
                          const free = allAspects.filter((a) => !assigned.has(a.id))
                          return (
                            <motion.div key={st.id} layout initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="flex w-[260px] flex-col gap-2 rounded-md border border-line bg-[#f8fafc] p-3">
                              <div className="flex items-center gap-2">
                                <input aria-label="Stage name" disabled={readOnly} value={st.name} onChange={(e) => updatePhase(p.id, (x) => ({ ...x, stages: x.stages.map((y) => (y.id === st.id ? { ...y, name: e.target.value } : y)) }))}
                                  className="flex-1 bg-transparent text-sm font-medium text-ink outline-none" />
                                <button type="button" disabled={readOnly} aria-label={`Delete ${st.name}`} onClick={() => updatePhase(p.id, (x) => ({ ...x, stages: x.stages.filter((y) => y.id !== st.id) }))} className="text-icon hover:text-[#d72b2b]"><Icon icon={Cancel01Icon} /></button>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {st.aspects.map((a) => (
                                  <span key={a} className="flex items-center gap-1 rounded-md border border-line bg-surface py-0.5 pl-2 pr-1 text-xs font-medium text-ink">
                                    {labelOf(a)}
                                    {!readOnly && <button type="button" aria-label={`Unassign ${labelOf(a)}`} onClick={() => updatePhase(p.id, (x) => ({ ...x, stages: x.stages.map((y) => (y.id === st.id ? { ...y, aspects: y.aspects.filter((z) => z !== a) } : y)) }))}><Icon icon={Cancel01Icon} size={12} /></button>}
                                  </span>
                                ))}
                              </div>
                              <Menu align="start" trigger={({ toggle }) => <Button variant="ghost" disabled={readOnly || !free.length} iconLeft={<Icon icon={PlusSignIcon} />} onClick={toggle}>Assign schema</Button>}
                                items={free.slice(0, 12).map((a) => ({ label: `${a.label} · ${a.section}`, onSelect: () => updatePhase(p.id, (x) => ({ ...x, stages: x.stages.map((y) => (y.id === st.id ? { ...y, aspects: [...y.aspects, a.id] } : y)) })) }))} />
                            </motion.div>
                          )
                        })}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
