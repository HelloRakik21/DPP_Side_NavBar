import { Bell, Search } from 'lucide-react'

export function TopBar({ title }: { title: string }) {
  return (
    <header className="flex h-[var(--topbar-height)] shrink-0 items-center justify-between border-b border-border bg-surface px-6">
      <h1 className="text-lg font-semibold">{title}</h1>
      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input placeholder="Search" className="h-9 w-64 rounded-md border border-border bg-bg pl-9 pr-3 text-sm outline-none focus:border-primary focus:bg-surface" />
        </div>
        <button aria-label="Notifications" className="rounded-md p-2 text-muted hover:bg-bg hover:text-text"><Bell size={18} /></button>
        <div className="grid size-8 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary">R</div>
      </div>
    </header>
  )
}
