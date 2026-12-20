import { Button, Card, useToast } from '../components/ui'
import { useAppStore } from '../store/useAppStore'

export function Settings() {
  const reset = useAppStore((s) => s.reset)
  const toast = useToast((s) => s.push)
  return (
    <Card className="max-w-lg">
      <h2 className="font-semibold">Data</h2>
      <p className="mt-1 text-sm text-muted">Restore the starting data.</p>
      <Button className="mt-4" variant="secondary" onClick={() => { reset(); toast('Data restored') }}>Reset data</Button>
    </Card>
  )
}
