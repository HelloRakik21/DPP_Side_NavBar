import { CardHeader } from '../../../components/layout/CardHeader'

// Steps whose screens have not been shared yet: header only.
export function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex min-h-[320px] flex-1 flex-col rounded-lg border border-line bg-surface">
      <CardHeader title={title} />
    </div>
  )
}
