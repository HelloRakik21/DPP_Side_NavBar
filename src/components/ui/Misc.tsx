import { ArrowRight01Icon, CancelCircleIcon } from '@hugeicons/core-free-icons'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { Icon, type IconSvg } from './Icon'

// shadcn "Avatar": photo, or initials when no photo.
export function Avatar({ src, name, size = 32 }: { src?: string; name: string; size?: number }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
  return src
    ? <img src={src} alt="" style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
    : <span style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-neutral-1 text-sm font-medium text-ink">{initials}</span>
}

// Breadcrumb: muted parents, ink current page.
export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
      {items.map((it, i) => (
        <span key={it.label} className="flex items-center gap-2">
          {i > 0 && <Icon icon={ArrowRight01Icon} className="text-muted" />}
          {it.to ? <Link to={it.to} className="text-muted hover:text-ink">{it.label}</Link> : <span className="font-medium text-ink" aria-current="page">{it.label}</span>}
        </span>
      ))}
    </nav>
  )
}

// Round tinted icon badge used in cards and section lists.
const badgeTones = { blue: 'bg-[#f2f9ff] text-[#259afb]', neutral: 'bg-neutral-1 text-[#259afb]', plain: 'bg-neutral-1 text-ink' }
export function IconBadge({ icon, size = 40, tone = 'blue', className }: { icon: IconSvg; size?: number; tone?: keyof typeof badgeTones; className?: string }) {
  return (
    <span style={{ width: size, height: size }} className={cn('grid shrink-0 place-items-center rounded-full', badgeTones[tone], className)}>
      <Icon icon={icon} size={Math.round(size * 0.5)} />
    </span>
  )
}

// Empty state: bold title, muted text, optional action. Fades in.
export function EmptyState({ title, text, action, className, icon, quiet }: {
  title: string; text?: string; action?: React.ReactNode; className?: string
  icon?: React.ReactNode // e.g. <SearchEmptyIcon />
  quiet?: boolean // Figma "no data" style: regular muted title instead of semibold
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn('flex flex-col items-center justify-center gap-2 rounded-lg border border-line bg-surface px-6 py-12 text-center', className)}>
      {icon && <div className="mb-1">{icon}</div>}
      <p className={quiet ? 'text-sm leading-6 text-muted' : 'text-base font-semibold text-ink'}>{title}</p>
      {text && <p className="max-w-[440px] text-sm leading-6 text-muted">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </motion.div>
  )
}

// White bordered card used for page blocks.
export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('rounded-lg border border-line bg-surface', className)}>{children}</div>
}

// Figma empty-table illustration: grey card outline with a blue magnifier.
export function SearchEmptyIcon() {
  return (
    <svg width="44" height="40" viewBox="0 0 44 40" fill="none" aria-hidden>
      <rect x="1" y="1" width="40" height="28" rx="5" stroke="#cbd5e1" strokeWidth="1.5" fill="#f8fafc" />
      <circle cx="24" cy="23" r="10" fill="#fff" stroke="#259afb" strokeWidth="2.5" />
      <path d="M31.5 30.5 37 36" stroke="#259afb" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

/*
 * Click handler for an expandable card's header: a click on empty space or the title toggles it,
 * while buttons, inputs, links and menus inside the header keep their own action.
 */
export function blankClick(fn: () => void) {
  return (e: React.MouseEvent) => {
    const t = e.target as HTMLElement
    if (t.closest('button, a, input, textarea, select, label, [role="menu"], [role="listbox"], [role="dialog"]')) return
    if (window.getSelection()?.toString()) return // let people select the title text
    fn()
  }
}

// Stat card (REO dashboard, Localisation): round icon, label, big number. `valueClass` colours the number.
export function StatCard({ icon, label, value, valueClass = 'text-heading', gap = 'gap-6' }: {
  icon: React.ReactNode; label: string; value: React.ReactNode; valueClass?: string; gap?: string
}) {
  return (
    <div className={cn('flex flex-1 items-center rounded-lg border border-line bg-surface p-4 shadow-sm', gap)}>
      {icon}
      <div className="flex flex-col gap-1">
        <p className="text-sm text-ink">{label}</p>
        <motion.p key={String(value)} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={cn('text-2xl font-semibold leading-8', valueClass)}>{value}</motion.p>
      </div>
    </div>
  )
}

/**
 * Removable chip (live REO, Metadata GS1 extra fields): 22px pill, #e1f1fe fill, 1px #c8e6fe border,
 * 12px medium #475569 text, 14px blue (#259afb) cancel-circle close button, 4px between chips.
 */
export function Chip({ label, onRemove }: { label: string; onRemove?: () => void }) {
  return (
    <span className="inline-flex h-[22px] max-w-full items-center gap-1 rounded-full border border-[#c8e6fe] bg-[#e1f1fe] pl-1.5 pr-1 text-xs font-medium leading-4 text-[#475569]">
      <span className="truncate">{label}</span>
      {onRemove && (
        <button type="button" aria-label={`Remove ${label}`} onClick={onRemove} className="grid shrink-0 place-items-center rounded-full text-[#259afb] hover:text-[#036abe]">
          <Icon icon={CancelCircleIcon} size={14} />
        </button>
      )}
    </span>
  )
}
