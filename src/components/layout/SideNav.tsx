import { ArrowDown01Icon, ArrowRight01Icon, ArrowDataTransferHorizontalIcon, UserIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { Avatar, Icon, Menu, type IconSvg, type MenuItem } from '../ui'
import { DppLogo } from './DppLogo'

export interface NavItem { label: string; icon?: IconSvg; to?: string; children?: NavItem[]; chevron?: boolean }
export interface NavGroup { heading: string; items: NavItem[] }

const itemCls = 'relative flex min-h-10 w-full items-center rounded-md px-3 py-2 text-sm leading-5 transition-colors'

function Item({ item, depth = 0 }: { item: NavItem; depth?: number }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const childActive = !!item.children?.some((c) => c.to && pathname.startsWith(c.to))
  const [open, setOpen] = useState(childActive)
  useEffect(() => { if (childActive) setOpen(true) }, [childActive])
  const inner = (active: boolean) => (
    <>
      {active && <motion.span layoutId="sidenav-active" className="absolute inset-0 rounded-md bg-[#e1f1fe]" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
      {item.icon && <span className="relative pr-2"><Icon icon={item.icon} size={20} className={active ? 'text-[#012d50]' : 'text-[#475569]'} /></span>}
      <span className={cn('relative flex-1 px-1 text-left whitespace-nowrap', active ? 'font-semibold text-[#012d50]' : 'font-medium text-[#475569]')}>{item.label}</span>
      {(item.children || item.chevron) && (
        <span className="relative text-[#475569]"><Icon icon={item.children && open ? ArrowDown01Icon : ArrowRight01Icon} size={16} /></span>
      )}
    </>
  )
  if (item.children) {
    return (
      <div className="flex flex-col gap-1">
        <button type="button" aria-expanded={open} onClick={() => { if (!open && !childActive && item.children?.[0]?.to) navigate(item.children[0].to); setOpen((o) => !o) }} className={cn(itemCls, 'hover:bg-neutral-1')}>{inner(false)}</button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }}
              className="ml-[18px] flex flex-col gap-1 overflow-hidden border-l border-line pl-2">
              {item.children.map((c) => <Item key={c.label} item={c} depth={depth + 1} />)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }
  return (
    <NavLink to={item.to ?? '#'} className={({ isActive }) => cn(itemCls, !isActive && 'hover:bg-neutral-1')}>
      {({ isActive }) => inner(isActive)}
    </NavLink>
  )
}

/*
 * Figma "Simple with icons and profile section": 256px side navigation with grouped items,
 * collapsible children and a profile footer. Fully driven by the `groups` config.
 */
export function SideNav({ groups, user, profileMenu }: { groups: NavGroup[]; user: { name: string; sub: string; avatar?: string }; profileMenu: MenuItem[] }) {
  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-line bg-surface shadow-[0_1px_1px_#0206180d]">
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto pb-4 pt-5">
        <div className="px-4"><DppLogo height={32} /></div>
        <nav aria-label="Main" className="flex flex-col gap-4 px-4">
          <span className="h-px w-full bg-line" />
          {groups.map((g) => (
            <div key={g.heading} className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase leading-4 tracking-[0.05em] text-neutral-400">{g.heading}</p>
              <div className="flex flex-col gap-1">{g.items.map((it) => <Item key={it.label} item={it} />)}</div>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-line p-4">
        <Menu align="start" side="top" className="w-full" items={profileMenu} trigger={({ toggle, open }) => (
          <button type="button" onClick={toggle} aria-expanded={open} className="flex w-full items-center gap-3 rounded-md text-left hover:opacity-80">
            <Avatar src={user.avatar} name={user.name} />
            <span className="flex min-w-0 flex-col font-medium">
              <span className="truncate text-sm leading-5 text-[#475569]">{user.name}</span>
              <span className="truncate text-xs leading-4 text-muted">{user.sub}</span>
            </span>
          </button>
        )} />
      </div>
    </aside>
  )
}
export const profileIcons = { switch: ArrowDataTransferHorizontalIcon, user: UserIcon }
