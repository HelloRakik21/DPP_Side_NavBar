import { cn } from '../../lib/cn'

export function Card({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-lg border border-border bg-surface p-5', className)} {...rest} />
}
