// DigiProd Pass logo (mark + logotype). Vector stand-in until the Figma SVG is exported.
export function DppLogo({ height = 40 }: { height?: number }) {
  const s = height / 40
  return (
    <span className="inline-flex items-center" style={{ gap: 6.7 * s }} aria-label="DigiProd Pass">
      <svg width={39.2 * s} height={40 * s} viewBox="0 0 40 40" fill="none" aria-hidden>
        <path d="M3 12V5a2 2 0 0 1 2-2h7M28 3h7a2 2 0 0 1 2 2v7M37 28v7a2 2 0 0 1-2 2h-7M12 37H5a2 2 0 0 1-2-2v-7" stroke="#036abe" strokeWidth="3" strokeLinecap="round" />
        <rect x="9" y="9" width="9" height="9" rx="1.5" stroke="#011d33" strokeWidth="2.4" />
        <rect x="22" y="9" width="9" height="9" rx="1.5" stroke="#011d33" strokeWidth="2.4" />
        <rect x="9" y="22" width="9" height="9" rx="1.5" stroke="#011d33" strokeWidth="2.4" />
        <rect x="23" y="23" width="3" height="3" fill="#249afb" /><rect x="28" y="23" width="3" height="3" fill="#011d33" />
        <rect x="23" y="28" width="3" height="3" fill="#011d33" /><rect x="28" y="28" width="3" height="3" fill="#249afb" />
      </svg>
      <span className="flex flex-col font-bold text-core-dark" style={{ fontSize: 14.5 * s, lineHeight: `${14 * s}px` }}>
        <span>DigiProd</span><span>Pass</span>
      </span>
    </span>
  )
}
