import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { Badge, Icon, StatusBadge, useOutside } from '../../components/ui'
import type { Template, TemplateVersion } from '../app/store'

function VersionPicker({ template, version, onVersion, latest }: { template: Template; version: TemplateVersion; onVersion: (n: number) => void; latest: number | null }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useOutside(ref, () => setOpen(false), open)
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Choose version" className="flex h-9 items-center gap-3 rounded-md border border-line bg-surface px-4 font-medium shadow-sm hover:bg-neutral-1">
        {version.n}<motion.span animate={{ rotate: open ? 180 : 0 }} className="inline-flex"><Icon icon={ArrowDown01Icon} /></motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul role="listbox" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }}
            className="absolute left-0 top-full z-50 mt-1 w-[266px] rounded-md border border-line bg-surface p-1 shadow-lg">
            {template.versions.map((v) => (
              <li key={v.n}>
                <button type="button" role="option" aria-selected={v.n === version.n} onClick={() => { onVersion(v.n); setOpen(false) }}
                  className={`flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm text-ink hover:bg-neutral-1 ${v.n === version.n ? 'bg-neutral-1' : ''}`}>
                  <span className="flex-1">Version {v.n}</span>
                  <StatusBadge status={v.status} />
                  {v.n === latest && <Badge tone="blue">Latest</Badge>}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

const Divider = () => <span className="h-8 w-px bg-line" />

/*
 * Template header strip (Figma version flow): industry, variant, version picker with each
 * version's status, current status, tenant.
 */
export function VersionBar({ template, version, onVersion, onAssignTenant, latest }: {
  template: Template; version: TemplateVersion; onVersion: (n: number) => void; onAssignTenant: () => void; latest: number | null
}) {
  return (
    <div className="flex h-[53px] items-center gap-4 border-b border-line bg-surface px-6 text-sm">
      <span className="text-ink">Industry <span className="ml-1 font-medium">{template.industry}</span></span>
      <Divider />
      <span className="text-ink">Variant <span className="ml-1 font-medium">{template.variant}</span></span>
      <Divider />
      <span className="flex items-center gap-2 text-ink">Version
        <VersionPicker template={template} version={version} onVersion={onVersion} latest={latest} />
      </span>
      <Divider />
      <span className="flex items-center gap-2 text-ink">Status <StatusBadge status={version.status} /></span>
      <Divider />
      <span className="text-ink">Tenant <span className="ml-1 text-muted">{template.tenant ?? 'No tenant assigned'}</span></span>
      <button type="button" onClick={onAssignTenant} className="rounded-md bg-neutral-1/70 px-3 py-1.5 text-sm text-muted hover:bg-neutral-1 hover:text-ink">{template.tenant ? 'Change tenant' : 'Assign tenant'}</button>
    </div>
  )
}
