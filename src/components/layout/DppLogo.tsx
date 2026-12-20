import logotype from '../../assets/dpp-logotype.svg'
import mark from '../../assets/dpp-mark.svg'

// DigiProd Pass logo (mark + logotype) from Figma. Default height 40 matches the 72px navbar.
export function DppLogo({ height = 40 }: { height?: number }) {
  const s = height / 40
  return (
    <span className="inline-flex shrink-0 items-center" style={{ gap: 6.7 * s }} aria-label="DigiProd Pass">
      <img src={mark} alt="" style={{ width: 39.2 * s, height: 40 * s }} />
      <img src={logotype} alt="" style={{ width: 62.9 * s, height: 30.4 * s }} />
    </span>
  )
}
