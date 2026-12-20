import { Certificate01Icon, DashboardSpeed01Icon, DashboardSquare01Icon, InformationCircleIcon, Infinity01Icon, Layers01Icon, Leaf01Icon, Route01Icon, Settings02Icon } from '@hugeicons/core-free-icons'
import type { SectionIcon } from '../app/schema'

export const sectionIcon: Record<SectionIcon, typeof InformationCircleIcon> = {
  grid: DashboardSquare01Icon, leaf: Leaf01Icon, gear: Settings02Icon, info: InformationCircleIcon, layers: Layers01Icon,
  route: Route01Icon, loop: Infinity01Icon, badge: Certificate01Icon, gauge: DashboardSpeed01Icon,
}
