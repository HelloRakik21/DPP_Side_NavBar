import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Input, Modal, Select, useToast } from '../components/ui'
import { latestPublished, templateStatus, useApp } from '../features/app/store'

// "Create product": pick a published CAM template, name the product, then open the set-up flow.
export function CreateProductModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const templates = useApp((s) => s.templates).filter((t) => templateStatus(t) === 'Published')
  const createProduct = useApp((s) => s.createProduct)
  const toast = useToast((s) => s.push)
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [tpl, setTpl] = useState('')
  const [touched, setTouched] = useState(false)
  const done = () => { setName(''); setTpl(''); setTouched(false); onClose() }
  const submit = () => {
    setTouched(true)
    if (!name.trim() || !tpl) return
    const id = createProduct({ name: name.trim(), templateId: tpl })
    toast('Product created')
    done()
    navigate(`/reo/products/${id}`)
  }
  return (
    <Modal open={open} onClose={done} title="Create product" description="Register a new product and generate its Digital Product Passport."
      footer={<><Button variant="outline" onClick={done}>Cancel</Button><Button variant="primary" onClick={submit}>Create product</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Product name" required autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter product name"
          error={touched && !name.trim() ? 'Product name is required' : undefined} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <div className="flex flex-col gap-1">
          <Select label="Template" value={tpl} onChange={setTpl} placeholder="Select a published template"
            options={templates.map((t) => ({ value: t.id, label: `${t.name} · ${t.industry}${latestPublished(t) ? ` (v${latestPublished(t)!.n})` : ''}` }))} />
          {touched && !tpl && <p className="text-sm text-error">Template is required</p>}
        </div>
      </div>
    </Modal>
  )
}
