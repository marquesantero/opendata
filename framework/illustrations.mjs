// Small illustrations use the same ink, paper and painted wood as the course covers.
const drawings=[
  '<circle cx="26" cy="26" r="21" fill="#ffca76"/><circle cx="26" cy="26" r="16" fill="#fff8dd"/><path d="M14 38l8-16 16-8-8 16Z" fill="#ea7549"/><path d="M14 38l8-16 8 8Z" fill="#69c9be"/>',
  '<rect x="4" y="8" width="44" height="36" rx="5" fill="#8fd2c4"/><path d="M4 18h44M12 13h1m5 0h1"/><path d="m14 25 6 5-6 5m12 0h10" stroke-width="3"/>',
  '<path d="m3 32 23-12 23 12-23 13Z" fill="#ffbd71"/><path d="M3 24 26 12l23 12-23 13Z" fill="#91c9c0"/><path d="M3 16 26 4l23 12-23 13Z" fill="#fff5d4"/><path d="m18 16 8-4 8 4-8 4Z" fill="#e9774a"/>',
  '<path d="M18 5h16v5h-3v10l15 20q2 5-5 5H11q-7 0-5-5l15-20V10h-3Z" fill="#fff6dc"/><path d="M15 28q7-4 12 0t10 0l9 12q2 5-5 5H11q-7 0-5-5Z" fill="#b5a4ea"/><circle cx="22" cy="36" r="2" fill="white"/><path d="M21 10h10"/>'
]
export function icon(i){
  return new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 52 52" fill="none" stroke="#16383f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+drawings[i]+'</svg>','image/svg+xml').documentElement
}
