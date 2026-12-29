// The same waterfront and dock are visible on the course cover and in each reading.
function bike(x,paint){
  return `<g transform="translate(${x} 156) scale(.84)" fill="none" stroke-width="5" stroke="#183d43" stroke-linecap="round" stroke-linejoin="round">
  <circle r="25"/><circle cx="78" r="25"/>
  <path d="M26-41l-6-10m-7 0h17M78 0 59-58h13"/>
  <path stroke="${paint}" stroke-width="6" d="M0 0l26-38L40 0H0m40 0 23-39-37 1"/>
  <circle cx="40" r="6" fill="#ffedbd"/><path d="M40 0l8 9h6" stroke-width="3"/>
  <path fill="#ffedbd" stroke-width="3" d="M71-46h23l-5 13H75z"/></g>`
}
export function waterfront(count=3){
  return `<svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg" class="coast" aria-hidden="true">
  <path fill="var(--sky)" d="M0 0h600v220H0z"/>
  <circle fill="var(--lamp)" cx="473" cy="55" r="33"/>
  <path fill="var(--bank)" d="M0 73l53-29 66 27 77-17 82 19 79-39 95 39 64-12 84-38v103H0z"/>
  <path fill="var(--sea)" d="M0 79h600v69H0z"/>
  <path fill="none" stroke="var(--spume)" stroke-width="3" d="M18 89h60m89 21h61m120-21h34m67-2h41m-33 8h22m-55 9h62m-29 8h51"/>
  <path fill="#ffedbd" d="M0 125h600v60H0z"/>
  <path fill="#183d43" d="M0 183h600v37H0zM55 80h7v49h-7z"/>
  <rect x="27" y="38" width="62" height="44" rx="5" fill="#183d43"/>
  <text x="58" y="67" font-family="monospace" font-weight="bold" font-size="22" text-anchor="middle" fill="#ffedbd">007</text>
  <path stroke="#ffedbd" stroke-width="4" stroke-dasharray="36 25" d="M0 202h600"/>
  ${count===null?'<path fill="#183d43" d="M0 116h600v67H0z"/><path stroke="#ffedbd" stroke-width="3" stroke-dasharray="8" d="M100 149h400"/>':
    [0,1,2,3].map(i=>`<path fill="#567676" d="M${131+122*i} 181v-46a6 6 0 0 1 12 0v46z"/>`+(i<count?bike(96+122*i,['#df5728','#119d87','#d15a43','#119d87'][i]):'')).join('')}
  </svg>`
}
