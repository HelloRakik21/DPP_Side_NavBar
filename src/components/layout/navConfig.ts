import { LayoutDashboard, Package, Settings, type LucideIcon } from 'lucide-react'

// One entry per module of the real system; the side nav and routes read from here.
export interface NavItem { label: string; path: string; icon: LucideIcon }

export const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Products', path: '/products', icon: Package },
  { label: 'Settings', path: '/settings', icon: Settings },
]
