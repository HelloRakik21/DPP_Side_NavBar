import { CardHeader } from '../../../components/layout/CardHeader'
import { Input } from '../../../components/ui'
import { identificationFields } from '../options'
import { usePassport } from '../store'

// Product data entry. Values show up in the passport preview ("No data available" when empty).
export function AddData() {
  const { product, setProduct } = usePassport()
  return (
    <div className="flex flex-1 flex-col rounded-lg border border-line bg-surface">
      <CardHeader title="Add data" description="Fill in the product information shown on the passport." />
      <div className="grid max-w-[880px] grid-cols-2 gap-4 p-4">
        <Input label="Product title" value={product.displayName} onChange={(e) => setProduct({ displayName: e.target.value })} />
        <Input label="Short description" value={product.tagline} onChange={(e) => setProduct({ tagline: e.target.value })} />
        {identificationFields.map((f) => (
          <Input key={f.key} label={f.label} value={product[f.key]} placeholder={`Enter ${f.label.toLowerCase()}`} onChange={(e) => setProduct({ [f.key]: e.target.value })} />
        ))}
      </div>
    </div>
  )
}
