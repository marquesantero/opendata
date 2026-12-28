// The two screens share a horizon. The flag changes only after confirmation.
export function syncMark(confirmed){
  return `<svg viewBox="0 0 112 62" width="100" height="56" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
  <g fill="var(--panel)">
    <rect x="5" y="12" width="62" height="38" rx="4"/>
    <path d="M2 50h68l-4 5H7z"/>
    <rect x="82" y="13" width="25" height="44" rx="5"/>
  </g>
  <path fill="var(--hero)" stroke="none" d="M9 16h54v30H9zm77 2h17v30H86z"/>
  <path stroke="var(--accent)" d="m10 40 8-3 8 3 8-3 8 3 8-3 8 3 4-2M87 40l5-3 6 3 4-2M92 52h5"/>
  <path d="M20 32l5-8v8zm7-3v3h4zm-8 5h13l-3 3h-7z" stroke-width="1.5" fill="var(--panel)"/>
  <path stroke="var(--accent)" stroke-dasharray="2 5" d="M39 32C51 0 86 0 95 31"/>
  <circle cx="68" cy="13" r="11" fill="var(--panel)" stroke="var(--accent)"/>
  <path stroke="var(--accent)" d="${confirmed?'m63 13 3 3 7-7':'M63 10h10l-3-3m3 9H63l3 3'}"/>
  </svg>`
}
