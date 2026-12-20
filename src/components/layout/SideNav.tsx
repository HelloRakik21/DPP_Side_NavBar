import { motion } from 'framer-motion'
import { ChevronsLeft } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { navItems } from './navConfig'

interface Props { collapsed: boolean; onToggle: () => void }

export function SideNav({ collapsed, onToggle }: Props) {
  return (
    <motion.aside
      animate={{ width: collapsed ? 'var(--sidenav-width-collapsed)' : 'var(--sidenav-width)' }}
      transition={{ type: 'spring', stiffness: 400, damping: 38 }}
      className="flex h-full shrink-0 flex-col border-r border-border bg-surface"
    >
      <div className="flex h-[var(--topbar-height)] items-center gap-2 border-b border-border px-4">
        <div className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-sm font-bold text-white">D</div>
        {!collapsed && <span className="truncate font-semibold">DPP</span>}
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map(({ label, path, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === '/'} title={collapsed ? label : undefined} className="relative">
            {({ isActive }) => (
              <div className={cn(
                'relative flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors',
                isActive ? 'text-primary' : 'text-muted hover:bg-bg hover:text-text',
              )}>
                {isActive && (
                  <motion.span layoutId="nav-active" className="absolute inset-0 rounded-md bg-primary-soft"
                    transition={{ type: 'spring', stiffness: 500, damping: 36 }} />
                )}
                <Icon size={18} className="relative shrink-0" />
                {!collapsed && <span className="relative truncate">{label}</span>}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      <button onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="m-3 flex h-9 items-center justify-center rounded-md text-muted hover:bg-bg hover:text-text">
        <motion.span animate={{ rotate: collapsed ? 180 : 0 }}><ChevronsLeft size={18} /></motion.span>
      </button>
    </motion.aside>
  )
}
