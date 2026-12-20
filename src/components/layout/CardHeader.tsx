// Figma "Card Base / Header": 18px medium title + 14px secondary description, bottom border.
export function CardHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-1.5 border-b border-line p-4">
      <div className="flex flex-1 flex-col gap-1.5">
        <h2 className="text-lg font-medium leading-normal text-heading">{title}</h2>
        {description && <p className="text-sm leading-6 text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}
