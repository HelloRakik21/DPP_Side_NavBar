import { InformationCircleIcon } from '@hugeicons/core-free-icons'
import { Icon } from './Icon'
import { Tooltip } from './Tooltip'

// information-circle (24px) next to a section title, with a dark hover/focus tooltip.
export function InfoTip({ text }: { text: string }) {
  return (
    <Tooltip text={text} tone="dark" width={224}>
      <button type="button" aria-label={text} className="text-ink"><Icon icon={InformationCircleIcon} size={24} /></button>
    </Tooltip>
  )
}

// Small filled grey (i) used after labels and section titles (live REO Metadata), with the Figma tooltip.
export function InfoDot({ text }: { text: string }) {
  return (
    <Tooltip text={text}>
      <button type="button" aria-label={text} className="grid size-4 place-items-center rounded-full bg-[#64748b] text-[10px] font-bold leading-none text-white">i</button>
    </Tooltip>
  )
}
