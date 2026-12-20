import { Delete02Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Badge, Button, Card, Checkbox, DataTable, Drawer, EmptyState, Icon, Switch, Tabs, serial, useToast } from '../../components/ui'
import type { Section } from '../app/schema'
import type { OwnerConfig } from '../app/store'

type Vc = OwnerConfig['vc']

// Credentials held in the organisation's VC wallet (what "Open wallet" lists).
export const walletCredentials = [
  { id: 'vc-iso14001', name: 'ISO 14001 Environmental Management', issuer: 'TÜV SÜD', expires: '12 March 2028' },
  { id: 'vc-reach', name: 'REACH Compliance Declaration', issuer: 'ECHA Registry', expires: '30 June 2027' },
  { id: 'vc-fsc', name: 'FSC Chain of Custody', issuer: 'Forest Stewardship Council', expires: '04 January 2029' },
  { id: 'vc-ce', name: 'CE Declaration of Conformity', issuer: 'DigiProd Pass', expires: '18 August 2027' },
  { id: 'vc-cfp', name: 'Carbon Footprint Declaration', issuer: 'Climate Partner', expires: '22 May 2027' },
]

/*
 * Verifiable Credentials step: DID / VC switch, the always-on Index VC, then either
 * credentials attached from the wallet (side drawer) or which schemas get their own VC.
 */
export function Credentials({ value, onChange, sections, readOnly }: { value: Vc; onChange: (v: Vc) => void; sections: Section[]; readOnly?: boolean }) {
  const toast = useToast((s) => s.push)
  const [tab, setTab] = useState<'wallet' | 'schemas'>('wallet')
  const [wallet, setWallet] = useState(false)
  const [pick, setPick] = useState<string[]>([])
  const attached = walletCredentials.filter((c) => value.attached.includes(c.id))
  const openWallet = () => { setPick(value.attached); setWallet(true) }
  const subs = sections.flatMap((s) => s.subs.map((sub) => ({ id: sub.id, title: sub.title, section: s.title, fields: sub.fields.length })))

  return (
    <div className="flex min-w-0 flex-1 justify-center">
      <Card className="w-full max-w-[1024px] self-start overflow-hidden">
        <div className="flex items-center gap-6 border-b border-line bg-[#f1f5f9]/60 p-4">
          <div className="flex flex-1 flex-col gap-1.5">
            <h2 className="text-lg font-medium text-heading">DID / VC schemes</h2>
            <p className="text-sm text-muted">Turn on to issue verifiable credentials for this product's aspects. ID schemes (DID:web, GTIN...) also live in Passport design.</p>
          </div>
          <Switch label="DID / VC schemes" checked={value.enabled} disabled={readOnly} onChange={(enabled) => { onChange({ ...value, enabled }); toast(enabled ? 'Verifiable credentials turned on' : 'Verifiable credentials turned off') }} />
        </div>
        <AnimatePresence initial={false}>
          {value.enabled && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="flex flex-col gap-4 p-4">
                <div className="flex items-center gap-6 rounded-lg bg-[#f1f5f9] p-4">
                  <div className="flex flex-1 flex-col gap-1.5">
                    <h3 className="text-lg font-medium text-heading">Index VC</h3>
                    <p className="text-sm text-muted">Created automatically for every passport and cannot be disabled — it indexes and links all of this product's individual VCs into one full-passport credential.</p>
                  </div>
                  <Switch label="Index VC (always on)" checked disabled onChange={() => {}} />
                </div>
                <Tabs tabs={[{ id: 'wallet', label: 'Attach VC from wallet' }, { id: 'schemas', label: 'Configure schemas for VC' }]} value={tab} onChange={setTab} />
                {tab === 'wallet' ? (
                  attached.length ? (
                    <div className="flex flex-col gap-3">
                      <DataTable rows={attached} rowKey={(c) => c.id} columns={[
                        { key: 'sl', header: 'Sl. No.', className: 'w-[92px]', cell: (_, i) => serial(i + 1) },
                        { key: 'name', header: 'Credential', cell: (c) => c.name },
                        { key: 'issuer', header: 'Issuer', cell: (c) => c.issuer },
                        { key: 'exp', header: 'Valid until', cell: (c) => c.expires },
                        { key: 'a', header: 'Actions', className: 'w-[96px] text-center', cell: (c) => (
                          <button type="button" disabled={readOnly} aria-label={`Remove ${c.name}`} onClick={() => { onChange({ ...value, attached: value.attached.filter((x) => x !== c.id) }); toast('Credential removed') }}
                            className="grid size-8 place-items-center rounded-md border border-line text-[#d72b2b] hover:bg-[#fff5f5] disabled:opacity-40"><Icon icon={Delete02Icon} /></button>
                        ) },
                      ]} />
                      <Button variant="outline" size="md" className="self-start" disabled={readOnly} onClick={openWallet}>Open wallet</Button>
                    </div>
                  ) : (
                    <EmptyState title="No credentials added yet." text="Open wallet to attach credentials."
                      action={<Button variant="accent" size="md" disabled={readOnly} onClick={openWallet}>Open wallet</Button>} />
                  )
                ) : (
                  <div className="flex flex-col divide-y divide-line rounded-lg border border-line">
                    {subs.map((s) => {
                      const on = value.schemas.includes(s.id)
                      return (
                        <div key={s.id} className="flex items-center gap-4 p-4">
                          <div className="flex flex-1 flex-col gap-0.5">
                            <p className="text-sm font-medium text-ink">{s.title}</p>
                            <p className="text-xs text-muted">{s.section} · {s.fields} fields</p>
                          </div>
                          {on && <Badge tone="blue">Issues VC</Badge>}
                          <Switch label={`Issue a VC for ${s.title}`} checked={on} disabled={readOnly} onChange={(v) => onChange({ ...value, schemas: v ? [...value.schemas, s.id] : value.schemas.filter((x) => x !== s.id) })} />
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
      <Drawer open={wallet} onClose={() => setWallet(false)} title="VC wallet" description="Choose the credentials to attach to this passport."
        footer={<><Button variant="outline" onClick={() => setWallet(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => { onChange({ ...value, attached: pick }); setWallet(false); toast(`${pick.length} credential${pick.length === 1 ? '' : 's'} attached`) }}>Attach ({pick.length})</Button></>}>
        <div className="flex flex-col gap-2">
          {walletCredentials.map((c) => {
            const on = pick.includes(c.id)
            return (
              <button key={c.id} type="button" onClick={() => setPick(on ? pick.filter((x) => x !== c.id) : [...pick, c.id])}
                className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors ${on ? 'border-primary bg-[#f2f9ff]' : 'border-line hover:bg-neutral-1'}`}>
                <span className="mt-0.5"><Checkbox checked={on} /></span>
                <span className="flex flex-col gap-0.5"><span className="text-sm font-medium text-ink">{c.name}</span><span className="text-xs text-muted">{c.issuer} · valid until {c.expires}</span></span>
              </button>
            )
          })}
        </div>
      </Drawer>
    </div>
  )
}
