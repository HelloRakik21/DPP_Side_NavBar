import { useBack } from '../lib/backTo'
import { ArrowLeft02Icon } from '@hugeicons/core-free-icons'
import { useEffect } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button, Icon } from '../components/ui'
import { useApp, useSchema } from '../features/app/store'
import { allFields, fieldValue } from '../features/editor/values'
import { PublicPassport } from '../features/passport/preview/PublicPassport'
import { PublicPassportL2 } from '../features/passport/preview/PublicPassportL2'
import { usePassport } from '../features/passport/store'

// "View" from the product list: the product's public passport at full size.
export function PassportView() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const goBack = useBack('/reo/products')
  const product = useApp((s) => s.products.find((p) => p.id === id))
  const sections = useSchema(id)
  const { layout, product: data, setProduct } = usePassport()
  useEffect(() => {
    if (!product) return
    const bound: Record<string, string> = { productName: product.name, displayName: product.name }
    for (const f of allFields(sections)) if (f.bind && f.bind !== 'images' && f.bind !== 'productName') bound[f.bind] = fieldValue(id, product.values, f)
    setProduct(bound)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  if (!product) return <Navigate to="/reo/products" replace />
  const width = layout.variant === 'layout2' ? 1440 : 1170
  return (
    <div className="min-h-screen bg-page">
      <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
        <Button variant="ghost" iconLeft={<Icon icon={ArrowLeft02Icon} size={20} />} onClick={goBack}>Back</Button>
        <span className="text-sm font-medium text-ink">{product.name}</span>
        <span className="flex-1" />
        <Button variant="outline" onClick={() => navigate(`/reo/products/${id}?step=layout`)}>Edit layout</Button>
      </div>
      <div className="flex justify-center overflow-x-auto py-6">
        <div className="bg-white shadow-sm" style={{ width }}>
          {layout.variant === 'layout2' ? <PublicPassportL2 product={data} layout={layout} device="desktop" /> : <PublicPassport product={data} layout={layout} device="desktop" />}
        </div>
      </div>
    </div>
  )
}
