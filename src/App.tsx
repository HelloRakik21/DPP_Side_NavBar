import { ArrowLeft02Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Navbar } from './components/layout/Navbar'
import { StepNav, type Step } from './components/layout/StepNav'
import { Button, Icon, Modal, Toaster, useToast } from './components/ui'
import { usePassport, type StepId } from './features/passport/store'
import { AddData } from './features/passport/steps/AddData'
import { LayoutPreview } from './features/passport/steps/LayoutPreview'
import { Placeholder } from './features/passport/steps/Placeholder'

const steps: Step<StepId>[] = [
  { id: 'fields', label: 'Field Configuration' },
  { id: 'id', label: 'ID Scheme' },
  { id: 'credentials', label: 'Verifiable credentials' },
  { id: 'lifecycle', label: 'Lifecycle setup' },
  { id: 'data', label: 'Add Data' },
  { id: 'layout', label: 'Layout & Preview' },
]

export default function App() {
  const { step, setStep, template, setTemplate, reset } = usePassport()
  const toast = useToast((s) => s.push)
  const [confirm, setConfirm] = useState(false)
  const index = steps.findIndex((s) => s.id === step)
  const last = index === steps.length - 1

  return (
    <div className="min-h-full">
      <Navbar badge={template.category} title={template.name} onRename={(name) => { setTemplate({ name }); toast('Name updated') }}
        actions={<>
          <Button variant="outline" onClick={() => setConfirm(true)}>Cancel</Button>
          <Button variant="secondary" onClick={() => toast('Saved as draft')}>Save as draft</Button>
          <Button variant="primary" disabled={last} onClick={() => setStep(steps[index + 1].id)}>Next</Button>
        </>} />

      <div className="flex flex-col gap-6 pt-4">
        <button type="button" onClick={() => index > 0 && setStep(steps[index - 1].id)} disabled={index === 0}
          className="group ml-[60px] flex w-fit items-center gap-2 text-sm leading-6 text-ink disabled:opacity-50">
          <motion.span className="inline-flex" whileHover={{ x: -3 }}><Icon icon={ArrowLeft02Icon} size={24} /></motion.span>
          Back
        </button>

        <div className="flex gap-6 px-4 pb-6">
          <StepNav steps={steps} active={step} onSelect={setStep} />
          <AnimatePresence mode="wait">
            <motion.div key={step} className="flex min-w-0 flex-1" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }}>
              {step === 'layout' ? <LayoutPreview /> : step === 'data' ? <AddData /> : <Placeholder title={steps[index].label} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Discard changes?"
        description="Everything entered for this passport will go back to how it was."
        footer={<>
          <Button variant="outline" onClick={() => setConfirm(false)}>Keep editing</Button>
          <Button variant="primary" onClick={() => { reset(); setConfirm(false); toast('Changes discarded') }}>Discard</Button>
        </>} />
      <Toaster />
    </div>
  )
}
