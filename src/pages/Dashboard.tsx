import { ArrowRight01Icon, DashboardSquare01Icon, Globe02Icon, Note01Icon, Passport01Icon, UserGroupIcon, UserIcon } from '@hugeicons/core-free-icons'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { panelUser } from '../components/layout/AppShell'
import { Button, Card, DataTable, Donut, Icon, IconBadge, Input, Modal, Select, useToast, type IconSvg } from '../components/ui'
import { useApp } from '../features/app/store'
import { CreateProductModal } from './CreateProductModal'
import { passportColumns } from './Passports'

function ActionCard({ icon, title, text, action }: { icon: IconSvg; title: string; text: string; action: React.ReactNode }) {
  return (
    <motion.div whileHover={{ y: -2 }} className="flex flex-1 gap-3 rounded-lg border border-line bg-surface p-4 shadow-sm">
      <IconBadge icon={icon} size={48} tone="plain" />
      <div className="flex flex-1 flex-col items-start gap-2">
        <h2 className="text-lg font-medium leading-7 text-heading">{title}</h2>
        <p className="text-sm leading-5 text-muted-dark">{text}</p>
        <div className="mt-auto pt-4">{action}</div>
      </div>
    </motion.div>
  )
}

function StatCard({ icon, label, value }: { icon: IconSvg; label: string; value: number }) {
  return (
    <div className="flex flex-1 items-center gap-6 rounded-lg border border-line bg-surface p-4 shadow-sm">
      <span className="grid size-12 place-items-center rounded-full bg-[#f2f9ff] text-[#259afb]"><Icon icon={icon} size={24} strokeWidth={2} /></span>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-ink">{label}</p>
        <motion.p key={value} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-semibold text-heading">{value}</motion.p>
      </div>
    </div>
  )
}

function InviteModal({ kind, onClose }: { kind: 'user' | 'actor' | null; onClose: () => void }) {
  const toast = useToast((s) => s.push)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const close = () => { setEmail(''); setRole(''); onClose() }
  const send = () => { if (!/^\S+@\S+\.\S+$/.test(email)) return; toast(`Invitation sent to ${email}`); close() }
  return (
    <Modal open={!!kind} onClose={close} title={kind === 'actor' ? 'Actor invitation' : 'User invitation'}
      description={kind === 'actor' ? 'Invite supply chain partners (e.g., suppliers, recyclers) to collaborate on DPPs.' : 'Invite your internal/external users to system.'}
      footer={<><Button variant="outline" onClick={close}>Cancel</Button><Button variant="primary" disabled={!/^\S+@\S+\.\S+$/.test(email)} onClick={send}>Send invite</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Email" type="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />
        <Select label={kind === 'actor' ? 'Actor type' : 'Role'} value={role} onChange={setRole}
          options={(kind === 'actor' ? ['Supplier', 'Recycler', 'Repairer', 'Distributor'] : ['Admin', 'Editor', 'Viewer']).map((v) => ({ value: v, label: v }))} />
      </div>
    </Modal>
  )
}

// REO dashboard: quick actions, latest passports, analytics computed from the stored data.
export function DashboardPage() {
  const { products, passports } = useApp()
  const navigate = useNavigate()
  const toast = useToast((s) => s.push)
  const [creating, setCreating] = useState(false)
  const [invite, setInvite] = useState<'user' | 'actor' | null>(null)
  const published = passports.filter((p) => p.status === 'Published').length
  const completed = products.filter((p) => p.status === 'Completed').length
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/ (\d{4})$/, ' , $1')

  return (
    <div className="flex flex-col gap-6 p-4 pt-8 pb-8">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-ink">{today}</p>
        <h1 className="text-xl font-medium text-heading">Welcome, {panelUser.reo.name}</h1>
      </div>
      <div className="flex gap-4">
        <ActionCard icon={DashboardSquare01Icon} title="Create product" text="Register a new product and generate its Digital Product Passport."
          action={<Button variant="accent" onClick={() => setCreating(true)}>Create product</Button>} />
        <ActionCard icon={UserGroupIcon} title="User invitation" text="Invite your internal/external users to system." action={<Button variant="outline" onClick={() => setInvite('user')}>Send invite</Button>} />
        <ActionCard icon={UserIcon} title="Actor invitation" text="Invite supply chain partners (e.g., suppliers, recyclers) to collaborate on DPPs." action={<Button variant="outline" onClick={() => setInvite('actor')}>Send invite</Button>} />
      </div>

      <Card>
        <div className="flex items-center justify-between p-4">
          <h2 className="text-lg font-medium text-heading">Passport Management</h2>
          <Link to="/reo/passports" className="group flex items-center gap-1 text-sm font-medium text-ink">See all passport <motion.span className="inline-flex" whileHover={{ x: 2 }}><Icon icon={ArrowRight01Icon} /></motion.span></Link>
        </div>
        <div className="px-4 pb-4">
          <DataTable columns={passportColumns(1, (p) => navigate(`/reo/products/${p.productId}/passport`), toast)} rows={passports.slice(0, 3)} rowKey={(p) => p.id} />
        </div>
      </Card>

      <h2 className="text-lg font-medium text-heading">Analytics</h2>
      <div className="flex gap-4">
        <StatCard icon={Passport01Icon} label="Total Passport" value={passports.length} />
        <StatCard icon={Globe02Icon} label="Published" value={published} />
        <StatCard icon={Note01Icon} label="Draft" value={passports.length - published} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[
          { title: 'Product status distribution', text: 'Overview of Product draft vs completed', slices: [{ label: 'Completed', value: completed, color: '#1aab1a' }, { label: 'Draft', value: products.length - completed, color: '#e84a4a' }] },
          { title: 'DPP status distribution', text: 'Overview of DPP published vs draft', slices: [{ label: 'Published', value: published, color: '#259afb' }, { label: 'Draft', value: passports.length - published, color: '#e84a4a' }] },
        ].map((ch) => (
          <Card key={ch.title}>
            <div className="flex flex-col gap-1.5 border-b border-line p-4">
              <h3 className="text-base font-medium text-heading">{ch.title}</h3>
              <p className="text-sm text-muted">{ch.text}</p>
            </div>
            <div className="grid place-items-center py-16"><Donut slices={ch.slices} /></div>
          </Card>
        ))}
      </div>
      <CreateProductModal open={creating} onClose={() => setCreating(false)} />
      <InviteModal kind={invite} onClose={() => setInvite(null)} />
    </div>
  )
}
