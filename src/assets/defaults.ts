// Stand-in artwork until the original Figma image assets are exported into the repo.
const svg = (s: string) => `data:image/svg+xml;utf8,${encodeURIComponent(s)}`

export const productImage = svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220">
<rect width="400" height="220" fill="#cbd5e1"/>
<rect x="16" y="168" width="368" height="22" rx="3" fill="#f1f5f9"/><rect x="16" y="188" width="368" height="4" fill="#e2e8f0"/>
<rect x="120" y="22" width="150" height="96" rx="4" fill="#1f2937"/><rect x="126" y="28" width="138" height="84" rx="2" fill="#374151"/>
<rect x="150" y="70" width="70" height="18" rx="3" fill="#111827" opacity=".7"/>
<path d="M232 92 L262 80 L300 82" stroke="#f8fafc" stroke-width="7" stroke-linecap="round" fill="none"/>
<path d="M300 82 L276 140 L262 166" stroke="#f8fafc" stroke-width="7" stroke-linecap="round" fill="none"/>
<circle cx="300" cy="82" r="6" fill="#e2e8f0"/><circle cx="276" cy="140" r="5" fill="#e2e8f0"/>
<rect x="252" y="160" width="20" height="14" rx="2" fill="#475569"/>
</svg>`)

export const companyLogo = svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
<path d="M14 2h12v12h12v12H26v12H14V26H2V14h12z" fill="#2563eb"/>
<path d="M14 14h12v12H14z" fill="#dc2626"/><path d="M2 14h12v12H2z" fill="#6366f1" opacity=".85"/>
</svg>`)
