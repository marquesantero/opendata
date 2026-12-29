// Seat positions are shared between the lesson and the catalog illustration.
export function ferry(seats=6,occupied=4){
  const passengers=Array.from({length:seats},(_,i)=>{
    const x=258+(i-(seats-1)/2)*37
    const coat=['#c65934','#147573','#685997','#c58b2c'][i%4]
    return '<g transform="translate('+x+' 0)">'+(i<occupied?
      '<path d="M-12 131v-11q1-13 12-13t12 13v11" fill="'+coat+'"/><circle cy="101" r="9" fill="'+(i%3===0?'#a26142':'#f5c38a')+'"/><path d="M-9 101a9 9 0 1 1 18 0l-5-3-1-3q-3 5-12 6" fill="#243947"/>':
      '<path d="M-10 125v-13q0-4 4-4h12q4 0 4 4v13m-22 0h24v6h-24z" fill="#a8cdc6" stroke="#316469" stroke-width="2"/>')+'</g>'
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 202" aria-hidden="true" class="coast">
  <path fill="var(--sky)" d="M0 0h600v202H0z"/><circle cx="504" cy="48" r="28" fill="var(--lamp)"/>
  <path fill="var(--bank)" d="M0 74L80 40l37 12 24-6 83 36 112-14 30 6 75-32 33 9 85-29 41 11v124H0z"/>
  <path fill="var(--rock)" d="M0 58l88 22 44-14 106 39 104-12 60-16 85 10 71-34 42-4v74H0z"/>
  <path fill="var(--sea)" d="M0 108h600v94H0z"/>
  <g stroke="var(--deep)" fill="none" stroke-width="3" stroke-linecap="round"><path d="M133 29q9-2 13 7 0-9 11-12M172 23q7-2 11 4 1-7 9-9"/></g>
  <path fill="#173943" d="M54 108l15-63h12l13 63z"/><path fill="#fff3cf" d="M59 108l11-61h10l10 61z"/><path fill="#d95e38" d="M65 76l20-6 2 10-24 6zM60 99l29-9 1 10-31 8zM61 42l14-11 14 11z"/>
  <path fill="#173943" d="M61 55V42h28v13zM56 115h39v6H56z"/><path fill="#ffcf64" d="M65 45h8v7h-8zm12 0h8v7h-8z"/>
  <g stroke="var(--spume)" stroke-linecap="round" stroke-width="3"><path d="M10 143h63m-28 10h42m421-29h50m-6 11h39m-486 40h-71m275 12h63m85-11h78m-367 13h41"/></g>
  <g stroke="#173943" stroke-width="3" stroke-linejoin="round"><path fill="#173943" d="M129 136V79h259v57"/><path fill="#fffae5" d="M111 79l12-12h267l15 12z"/><path fill="#fff6da" d="M122 82h292v58H122z"/>
  <path fill="#fff3d5" d="M405 132V67l43-1 31 66z"/><path fill="#326b7a" d="M413 75h29l9 24h-38z"/>
  <path fill="#d95e38" d="M401 66v-7h49l6 7z"/><path d="M426 59V27" fill="none"/><path fill="#ed7840" d="M426 27h33l-8 8 8 8h-33z"/></g>
  ${passengers}
  <path fill="#173943" d="M92 131h423l-37 32H118z"/><path fill="#e97144" d="M97 135h406l-13 12H107z"/>
  <g stroke="#fff0c7" stroke-width="3" fill="#173943"><circle cx="155" cy="144" r="9"/><circle cx="427" cy="144" r="9"/></g>
  <path stroke="var(--spume)" stroke-linecap="round" stroke-width="4" d="M86 164h407m-330 10h62m134-1h48"/></svg>`
}
