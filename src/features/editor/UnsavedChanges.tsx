import { Alert02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState } from 'react'
import { Button, Icon, Modal, useToast } from '../../components/ui'
import { useApp } from '../app/store'

// Everything the app store holds except its actions: what an editor session can change.
const dataOf = () => JSON.stringify(Object.fromEntries(Object.entries(useApp.getState()).filter(([, v]) => typeof v !== 'function')))

/*
 * Live REO "Unsaved changes" dialog, shown on Back when something changed since the editor opened.
 * Discard restores the data as it was when the editor opened, Save as draft keeps it; both then leave.
 * With nothing changed, Back leaves right away.
 */
export function useUnsavedGuard(leave: () => void) {
  const base = useRef<string>('')
  const [open, setOpen] = useState(false)
  const toast = useToast((s) => s.push)
  useEffect(() => { base.current = dataOf() }, [])

  const request = () => (dataOf() !== base.current ? setOpen(true) : leave())
  const discard = () => {
    useApp.setState(JSON.parse(base.current))
    setOpen(false); leave()
  }
  const saveDraft = () => { setOpen(false); toast('Changes saved as draft'); leave() }

  const dialog = (
    <Modal open={open} onClose={() => setOpen(false)} variant="alert" width={448} closable footerRow title="Unsaved changes"
      description="You have unsaved changes. Would you like to save them as a draft before leaving?"
      icon={<span className="grid size-12 place-items-center rounded-full bg-[#ffe8c6] text-[#f97316]"><Icon icon={Alert02Icon} size={24} /></span>}
      footer={<><Button variant="dangerOutline" size="md" onClick={discard}>Discard</Button><Button variant="accent" size="md" onClick={saveDraft}>Save as draft</Button></>} />
  )
  return { request, dialog }
}
