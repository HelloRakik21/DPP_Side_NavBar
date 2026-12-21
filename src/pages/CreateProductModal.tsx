import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Input, Modal, RadioRow, Select, useToast } from '../components/ui'
import { productVariants, useApp, type Granularity } from '../features/app/store'

const levels = ['Item', 'Batch', 'Model'] as const

// Live REO "Create product": product group variant, name, granularity level, then Save & Next opens the set-up flow.
export function CreateProductModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createProduct = useApp((s) => s.createProduct)
  const toast = useToast((s) => s.push)
  const navigate = useNavigate()
  const [variant, setVariant] = useState('')
  const [name, setName] = useState('')
  const [level, setLevel] = useState<Granularity>('Item')
  const ok = !!variant && !!name.trim()
  const done = () => { setVariant(''); setName(''); setLevel('Item'); onClose() }
  const submit = () => {
    if (!ok) return
    const id = createProduct({ name: name.trim(), variant, granularity: level })
    toast(`"${name.trim()}" has been created successfully.`)
    done()
    navigate(`/reo/products/${id}`)
  }
  return (
    <Modal open={open} onClose={done} variant="stacked" width={540} title="Create product" description="Please provide product name and product group variant"
      footer={<><Button variant="accent" disabled={!ok} onClick={submit}>Save &amp; Next</Button><Button variant="outline" onClick={done}>Cancel</Button></>}>
      <div className="flex flex-col gap-5">
        <Select label="Product group variant" required searchable searchPlaceholder="Search variant..." placeholder="Select group variant"
          value={variant} onChange={setVariant} options={productVariants.map((v) => ({ value: v, label: v }))} />
        <Input label="Product name" required value={name} maxLength={64} help="Max. 64 character" placeholder="e.g. Battery 101"
          onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <RadioRow name="granularity" label="Granularity level" value={level} options={levels} onChange={setLevel} />
      </div>
    </Modal>
  )
}
