import { PageHeader } from '../components/layout/AppShell'
import { EmptyState } from '../components/ui'

// Pages whose screens have not been shared yet: title only.
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-4 pb-8">
      <PageHeader title={title} />
      <div className="px-4"><EmptyState title={title} text="This page's screens will be added when its design is shared." /></div>
    </div>
  )
}
