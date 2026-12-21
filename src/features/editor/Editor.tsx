import { ArrowLeft02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Navbar } from '../../components/layout/Navbar'
import { StepNav, type Step } from '../../components/layout/StepNav'
import { Alert, Button, Icon, Modal, Select, useToast } from '../../components/ui'
import { draftVersion, latestPublished, useApp, useSchema, type OwnerConfig, type Product, type Template } from '../app/store'
import { LayoutPreview } from '../passport/steps/LayoutPreview'
import { usePassport, type StepId } from '../passport/store'
import { AddData } from './AddData'
import { Credentials } from './Credentials'
import { EmptySubsDialog, FieldConfiguration, emptySubs } from './FieldConfiguration'
import { IdScheme } from './IdScheme'
import { Lifecycle } from './Lifecycle'
import { VersionBar } from './VersionBar'
import { useBack } from '../../lib/backTo'
import { useUnsavedGuard } from './UnsavedChanges'
import { allFields, fieldValue } from './values'

const steps: Step<StepId>[] = [
  { id: 'fields', label: 'Field Configuration' },
  { id: 'id', label: 'ID Scheme' },
  { id: 'credentials', label: 'Verifiable Credentials' },
  { id: 'lifecycle', label: 'Lifecycle Setup' },
  { id: 'data', label: 'Add Data' },
  { id: 'layout', label: 'Layout & Preview' },
]

function useStep() {
  const [params, setParams] = useSearchParams()
  const step = (steps.find((s) => s.id === params.get('step'))?.id ?? 'fields') as StepId
  return [step, (s: StepId) => setParams({ step: s }, { replace: true })] as const
}

// Next from Field Configuration: warn first when a sub-section has no fields (Figma "Empty sub-sections warning").
function useEmptyGuard(owner: string, active: boolean) {
  const sections = useSchema(owner)
  const [pending, setPending] = useState<null | (() => void)>(null)
  const items = useMemo(() => emptySubs(sections), [sections])
  const guard = (next: () => void) => (active && items.length ? setPending(() => next) : next())
  const dialog = <EmptySubsDialog noun={owner.startsWith('tpl') ? 'template' : 'passport'} open={!!pending} items={items} onBack={() => setPending(null)} onContinue={() => { const go = pending; setPending(null); go?.() }} />
  return { guard, dialog }
}

// Steps body shared by templates and products. `owner` is the template or product id.
function StepBody({ step, owner, config, title, readOnly, subjects, onSubject, setStep }: {
  step: StepId; owner: string; config: OwnerConfig; title: string; readOnly: boolean
  subjects: { value: string; label: string }[]; onSubject: (v: string) => void; setStep: (s: StepId) => void
}) {
  const setConfig = useApp((s) => s.setConfig)
  const sections = useSchema(owner)
  const mode = owner.startsWith('tpl') ? 'template' : 'product'
  switch (step) {
    case 'fields': return <FieldConfiguration owner={owner} mode={mode} readOnly={readOnly} />
    case 'id': return <IdScheme kind={mode === 'template' ? 'Template' : 'Product'} value={config.idScheme} readOnly={readOnly} subject={owner} subjects={subjects} onSubject={onSubject} onSave={(idScheme) => setConfig(owner, { idScheme })} />
    case 'credentials': return <Credentials value={config.vc} readOnly={readOnly} sections={sections} onChange={(vc) => setConfig(owner, { vc })} />
    case 'lifecycle': return <Lifecycle title={title} value={config.lifecycle} readOnly={readOnly} sections={sections} onChange={(lifecycle) => setConfig(owner, { lifecycle })} />
    case 'data': return <AddData owner={owner} productName={title} readOnly={readOnly} onOverrideId={() => setStep('id')} />
    default: return <LayoutPreview />
  }
}

function Frame({ header, banners, step, setStep, back, children }: {
  header: React.ReactNode; banners?: React.ReactNode; step: StepId; setStep: (s: StepId) => void; back: string; children: React.ReactNode
}) {
  const goBack = useBack(back)
  const unsaved = useUnsavedGuard(goBack)
  return (
    <div className="min-h-full">
      {header}
      <div className="flex flex-col gap-4 pt-4">
        {/* Icon + label are one static control, left-aligned with the step navigation; it returns to the page the editor was opened from. */}
        <div className="px-4">
          <button type="button" onClick={unsaved.request} className="flex w-fit items-center gap-2 rounded-md text-sm font-normal leading-6 text-[#64748b] focus-visible:outline-2 focus-visible:outline-primary">
            <Icon icon={ArrowLeft02Icon} size={24} />Back
          </button>
        </div>
        {banners && <div className="flex flex-col gap-4 px-10">{banners}</div>}
        <div className="flex gap-6 px-4 pb-6">
          <StepNav steps={steps} active={step} onSelect={setStep} />
          <div key={step} className="step-in flex min-w-0 flex-1">{children}</div>
        </div>
        {unsaved.dialog}
      </div>
    </div>
  )
}

// Load a product's entered data into the passport preview when its editor opens.
function useHydratePreview(owner: string, name: string, category: string, values: Record<string, string>) {
  const sections = useSchema(owner)
  const { setTemplate, setProduct } = usePassport()
  useEffect(() => {
    setTemplate({ name, category })
    const bound: Record<string, string> = { productName: name, displayName: name }
    for (const f of allFields(sections)) if (f.bind && f.bind !== 'images' && f.bind !== 'productName') bound[f.bind] = fieldValue(owner, values, f)
    setProduct(bound)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner])
}

/* ---------------------------------- REO product ---------------------------------- */
function ProductEditorInner({ product }: { product: Product }) {
  const navigate = useNavigate()
  const toast = useToast((s) => s.push)
  const { products, updateProduct, publishProduct } = useApp()
  const setPassportProduct = usePassport((s) => s.setProduct)
  const [step, setStep] = useStep()
  const [confirm, setConfirm] = useState(false)
  const index = steps.findIndex((s) => s.id === step)
  const last = index === steps.length - 1
  useHydratePreview(product.id, product.name, product.category, product.values)
  const empty = useEmptyGuard(product.id, step === 'fields')

  return (
    <Frame step={step} setStep={setStep} back="/reo/products"
      header={<Navbar badge={product.category} title={product.name}
        onRename={(name) => { updateProduct(product.id, { name }); setPassportProduct({ productName: name, displayName: name }); toast('Name updated') }}
        actions={<>
          <Button variant="outline" size="md" onClick={() => (index === 0 ? setConfirm(true) : setStep(steps[index - 1].id))}>{index === 0 ? 'Cancel' : 'Back'}</Button>
          <Button variant="secondary" size="md" onClick={() => toast('Saved as draft')}>Save as draft</Button>
          <Button variant="accent" size="md"
            onClick={() => { if (!last) return empty.guard(() => setStep(steps[index + 1].id)); publishProduct(product.id); toast('Passport published'); navigate('/reo/products') }}>{last ? 'Update' : 'Next'}</Button>
        </>} />}>
      <StepBody step={step} owner={product.id} config={product} title={product.name} readOnly={false} setStep={setStep}
        subjects={products.slice(0, 50).map((p) => ({ value: p.id, label: p.name }))} onSubject={(id) => navigate(`/reo/products/${id}?step=id`)} />
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Discard changes?" description="You will go back to the product list. Changes already made stay saved as a draft."
        footer={<><Button variant="outline" onClick={() => setConfirm(false)}>Keep editing</Button><Button variant="primary" onClick={() => navigate('/reo/products')}>Leave</Button></>} />
      {empty.dialog}
    </Frame>
  )
}

export function ProductEditor() {
  const { id } = useParams()
  const product = useApp((s) => s.products.find((p) => p.id === id))
  if (!product) return <Navigate to="/reo/products" replace />
  return <ProductEditorInner key={product.id} product={product} />
}

/* ---------------------------------- CAM template ---------------------------------- */
const tenants = ['Herman Miller', 'Northvolt AB', 'Volvo Cars', 'IKEA Supply AG']

function TemplateEditorInner({ template }: { template: Template }) {
  const navigate = useNavigate()
  const toast = useToast((s) => s.push)
  const { templates, updateTemplate, startDraft, publishDraft, bumpSchema } = useApp()
  const [step, setStep] = useStep()
  const draft = draftVersion(template)
  const live = latestPublished(template)
  const [viewing, setViewing] = useState<number>(draft?.n ?? live?.n ?? template.versions[0]?.n ?? 1)
  const version = template.versions.find((v) => v.n === viewing) ?? template.versions[0] ?? { n: 1, status: 'Published' as const, schemaVersion: 4 }
  const readOnly = version.status !== 'Draft'
  const [hideLive, setHideLive] = useState(false)
  const [schemaDone, setSchemaDone] = useState(false)
  const [hideOld, setHideOld] = useState(false)
  const [tenantOpen, setTenantOpen] = useState(false)
  const [tenant, setTenant] = useState(template.tenant ?? '')
  const [confirm, setConfirm] = useState(false)
  const index = steps.findIndex((s) => s.id === step)
  const last = index === steps.length - 1
  useHydratePreview(template.id, template.name, template.industry, template.values)
  useEffect(() => setHideOld(false), [viewing])
  const empty = useEmptyGuard(template.id, step === 'fields' && !readOnly)

  const edit = () => { startDraft(template.id); const top = (template.versions[0]?.n ?? 0); setViewing(draft ? draft.n : top + (template.versions.length ? 1 : 2)); toast('Draft created') }
  const updateSchema = () => {
    if (version.status !== 'Draft') { edit() }
    bumpSchema(template.id); setSchemaDone(true); toast('Draft updated to schema v5')
  }
  const publish = () => { publishDraft(template.id); toast(`Version ${version.n} published`); navigate('/cam/templates') }

  const actions = version.status === 'Published'
    ? <><Button variant="outline" size="md" onClick={() => navigate('/cam/templates')}>Cancel</Button><Button variant="primary" size="md" onClick={edit}>Edit</Button></>
    : <>
      <Button variant="outline" size="md" onClick={() => setConfirm(true)}>Cancel</Button>
      <Button variant="secondary" size="md" disabled={readOnly} onClick={() => toast(`Draft v${version.n} saved`)}>Save as draft</Button>
      <Button variant="primary" size="md" disabled={readOnly && last} onClick={() => (last ? publish() : empty.guard(() => setStep(steps[index + 1].id)))}>{last ? `Publish v${version.n}` : 'Next'}</Button>
    </>

  const banners = (
    <>
      <Alert tone="warning" show={version.status === 'Superseded' && !hideOld} title="This is an older version and can't be edited" onClose={() => setHideOld(true)}>
        You are viewing v{version.n} (Superseded). Products created from it stay linked to it. The latest published version is v{live?.n ?? '-'}.
      </Alert>
      <Alert tone="info" show={version.status === 'Draft' && !!live && !hideLive} title={`v${live?.n} stays live while you edit`} onClose={() => setHideLive(true)}>
        New products and passports created from this template keep using the current published version until you publish this draft. Publishing saves it as v{version.n}.
      </Alert>
      <Alert tone="info" show={version.status !== 'Superseded' && version.schemaVersion < 5 && !schemaDone} title="Newer schema version available"
        action={<Button variant="outline" size="md" onClick={updateSchema}>Update draft to v5</Button>}>
        Battery Passport Core has a newer published version: v4 → v5 This draft still uses v4. Updating changes this draft only; you can review it before publishing.
      </Alert>
      <Alert tone="success" show={schemaDone && version.status === 'Draft'} title="Draft uses Battery Passport Core v5" onClose={() => setSchemaDone(false)}>
        Review the changed fields, then publish to make the new schema version live.
      </Alert>
    </>
  )

  return (
    <Frame step={step} setStep={setStep} banners={banners} back="/cam/templates"
      header={<>
        <Navbar title={template.name} onRename={readOnly ? undefined : (name) => { updateTemplate(template.id, { name }); toast('Name updated') }} actions={actions} />
        <VersionBar template={template} version={version} latest={live?.n ?? null} onVersion={setViewing} onAssignTenant={() => setTenantOpen(true)} />
      </>}>
      <StepBody step={step} owner={template.id} config={template} title={template.name} readOnly={readOnly} setStep={setStep}
        subjects={templates.map((t) => ({ value: t.id, label: t.name }))} onSubject={(id) => navigate(`/cam/templates/${id}?step=id`)} />
      <Modal open={tenantOpen} onClose={() => setTenantOpen(false)} title="Assign tenant" description="The tenant can build products from this template once it is published."
        footer={<><Button variant="outline" onClick={() => setTenantOpen(false)}>Cancel</Button><Button variant="primary" disabled={!tenant} onClick={() => { updateTemplate(template.id, { tenant }); setTenantOpen(false); toast(`Assigned to ${tenant}`) }}>Assign</Button></>}>
        <Select label="Tenant" value={tenant} onChange={setTenant} options={tenants.map((t) => ({ value: t, label: t }))} />
      </Modal>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Leave this template?" description="Your draft stays saved. You can continue editing it from the template list."
        footer={<><Button variant="outline" onClick={() => setConfirm(false)}>Keep editing</Button><Button variant="primary" onClick={() => navigate('/cam/templates')}>Leave</Button></>} />
      {empty.dialog}
    </Frame>
  )
}

export function TemplateEditor() {
  const { id } = useParams()
  const template = useApp((s) => s.templates.find((t) => t.id === id))
  const memo = useMemo(() => template, [template])
  if (!memo) return <Navigate to="/cam/templates" replace />
  return <TemplateEditorInner key={memo.id} template={memo} />
}
