function basketArt(i){
 const ink='#182951'
 const drawings=[
 '<path d="M16 17 48 7l18 8-32 11-18-9v40l18 11 32-12V15" fill="#99b8ff"/><path fill="#fff" d="M19 19 48 10l14 6-29 9z"/><path fill="#5376e4" d="M16 17v40l18 11V26Z"/><path d="M34 26 66 15M22 25v30" fill="none"/><path d="m41 34 18-6v9l-18 6z" fill="#ffdf8e"/><path d="m44 49 11-4" fill="none"/>',
 '<path d="m8 41 40-23q6-3 11 1l10 7q5 4 4 12l-2 6-39 23q-5 2-11-2L9 57q-6-7-1-16Z" fill="#ffaf55"/><path d="m8 41 18 10 45-24m-45 24v16" fill="none"/><path d="m16 39 38-21m-22 34 15-8" stroke="#fff5d8" fill="none"/><path d="M18 38v8l-5 3v-8Z" fill="#ffdea4"/>',
 '<path d="M32 18v-5q0-10 15-6l3 9" fill="none" stroke-width="5"/><path d="M13 59V35q0-29 25-25 24-3 26 26v25Q49 76 13 67Z" fill="#54c9b5"/><path d="M19 65V36q3-24 23-24m15 56V35Q55 15 40 13" fill="none"/><rect x="22" y="42" width="31" height="23" rx="6" fill="#a8f1cf"/><path d="M24 49h26m-6 0v6" fill="none"/><rect x="32" y="23" width="12" height="9" rx="2" fill="#ffe9a0"/>'
 ]
 return `<svg viewBox="0 0 80 78" aria-hidden="true" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.4">${drawings[i]}</svg>`
 }
