import {
  ArrowDataTransferHorizontalIcon, Archive02Icon, DashboardSquare02Icon, Home01Icon, Layers01Icon, QrCodeIcon, Settings02Icon,
  UserAccountIcon, UserCircleIcon, UserGroupIcon, UserSettings01Icon, Wallet01Icon,
} from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import tomCook from '../../assets/tom-cook.png'
import { useApp } from '../../features/app/store'
import { SideNav, type NavGroup } from './SideNav'

// Side navigation of each admin panel (REO from the live product, CAM from Figma).
export const reoNav: NavGroup[] = [
  {
    heading: 'Product', items: [
      { label: 'Dashboard', icon: Home01Icon, to: '/reo/dashboard' },
      { label: 'Passport Inventory', icon: Archive02Icon, children: [{ label: 'Products', to: '/reo/products' }, { label: 'Passports', to: '/reo/passports' }] },
      { label: 'Mass DPP', icon: Layers01Icon, to: '/reo/mass-dpp', chevron: true },
      { label: 'User Management', icon: UserGroupIcon, to: '/reo/users' },
      { label: 'Actor Management', icon: UserSettings01Icon, to: '/reo/actors' },
      { label: 'Role Management', icon: UserCircleIcon, to: '/reo/roles', chevron: true },
    ],
  },
  {
    heading: 'General', items: [
      { label: 'VC wallet', icon: Wallet01Icon, to: '/reo/vc-wallet', chevron: true },
      { label: 'Audit management', icon: Archive02Icon, to: '/reo/audit', chevron: true },
      { label: 'System', icon: Settings02Icon, to: '/reo/system', chevron: true },
    ],
  },
]

export const camNav: NavGroup[] = [
  {
    heading: 'Product', items: [
      { label: 'Dashboard', icon: DashboardSquare02Icon, to: '/cam/dashboard' },
      { label: 'Template management', icon: QrCodeIcon, to: '/cam/templates' },
      { label: 'Company management', icon: UserGroupIcon, to: '/cam/companies' },
      { label: 'ID Schema', icon: Settings02Icon, to: '/cam/id-schema' },
    ],
  },
  {
    heading: 'General', items: [
      { label: 'Audit management', icon: Archive02Icon, to: '/cam/audit' },
      { label: 'System settings', icon: Settings02Icon, to: '/cam/settings' },
    ],
  },
]

export const panelUser = {
  reo: { name: 'Shihab Khan', sub: 'shihab.khan@digiprodpass.com', avatar: undefined },
  cam: { name: 'Tom Cook', sub: 'View profile', avatar: tomCook },
}

// Panel frame: side navigation + page. The profile menu switches between CAM and REO.
export function AppShell({ panel }: { panel: 'reo' | 'cam' }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const setPanel = useApp((s) => s.setPanel)
  const other = panel === 'reo' ? 'cam' : 'reo'
  return (
    <div className="flex min-h-screen">
      <SideNav groups={panel === 'reo' ? reoNav : camNav} user={panelUser[panel]}
        profileMenu={[
          { label: 'View profile', icon: UserAccountIcon },
          { label: other === 'cam' ? 'Switch to CAM panel' : 'Switch to REO panel', icon: ArrowDataTransferHorizontalIcon, onSelect: () => { setPanel(other); navigate(other === 'cam' ? '/cam/templates' : '/reo/dashboard') } },
        ]} />
      <main className="flex min-w-0 flex-1 flex-col">
        <AnimatePresence mode="wait">
          <motion.div key={pathname} className="flex flex-1 flex-col" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

// Page title row: optional breadcrumb above, title left, actions right.
export function PageHeader({ title, breadcrumb, actions }: { title: string; breadcrumb?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-4 pt-8">
      {breadcrumb}
      <div className="flex items-center gap-6">
        <h1 className="flex-1 text-lg font-medium leading-6 text-heading">{title}</h1>
        {actions}
      </div>
    </div>
  )
}
