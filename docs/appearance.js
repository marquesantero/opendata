const appearance=(()=>{
 const key='open-data.theme',root=document.documentElement
 const preference=window.matchMedia('(prefers-color-scheme: dark)')
 let selected
 try{selected=localStorage.getItem(key)}catch{}
 const themes=['light','dark','pink']
 const mode=()=>themes.includes(selected)?selected:preference.matches?'dark':'light'
 function control(t){
  const label=t('Escolher tema','Choose theme')
  const choices=[
   ['light',t('Claro','Light'),'#ade0e6','#479fa9','#17505b',
    '<circle cx="15" cy="13" r="8" fill="#fff6da"/><circle cx="15" cy="13" r="6" fill="#ffb02b"/><path d="M29 12q3-2 5 1 0-3 4-4m1-3q2-1 3 1 0-2 2-2" fill="none" stroke="#204452" stroke-width="1.5"/>'],
   ['dark',t('Escuro','Dark'),'#35313b','#665651','#231e20',
    '<path fill="#ffebbc" d="M40 5a9 9 0 1 0 6 12q-11 1-6-12ZM12 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1Zm10 5 1 2 2 1-2 .5-1 2-1-2-2-.5 2-1Z"/>'],
   ['pink',t('Rosa','Pink'),'#ffc3d5','#de7797','#90335e',
    '<circle cx="27" cy="17" r="10" fill="#fff0c6"/><path d="M7 13h14m13 2h14M16 9h8" stroke="#fff7ee" stroke-width="1.6" stroke-linecap="round"/>']
  ]
  const options=choices.map(([key,name,sky,sea,coast,detail])=>`<button type="button" data-choice-theme="${key}">
   <svg viewBox="0 0 54 30" aria-hidden="true">
    <rect x="1" y="1" width="52" height="28" rx="14" fill="${sky}" stroke="var(--control)" stroke-width="1.2"/>
    ${detail}
    <path fill="${sea}" d="M3 19q10-6 18-1t15 0q7-5 15 0Q48 28 39 28H15Q6 28 3 19Z"/>
    <path fill="${coast}" d="M6 22q8-4 15 0t15 0q8-4 13-1Q45 28 39 28H15Q9 28 6 22Z"/>
   </svg>${name}</button>`).join('')
  return `<details class="themeSwitch"><summary data-label="${label}"><svg aria-hidden="true"></svg></summary>
   <div class="themeChoices" role="group" aria-label="${label}">${options}</div></details>`
 }
 function closeThemes(restoreFocus=false){
  const menu=document.querySelector('.themeSwitch[open]')
  if(!menu)return
  menu.open=false
  if(restoreFocus)menu.querySelector('summary').focus({preventScroll:true})
 }
 document.addEventListener('focusin',e=>{if(!e.target.closest('.themeSwitch'))closeThemes()})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.querySelector('.themeSwitch[open]')){
   e.preventDefault()
   closeThemes(true)
  }
 })
 document.addEventListener('click',e=>{
  if(!e.target.closest('.themeSwitch'))return closeThemes()
  const option=e.target.closest('[data-choice-theme]')
  if(option){
   appearance.choose(option.dataset.choiceTheme)
   closeThemes(true)
  }
 })
 function apply(){
  const current=mode()
  root.dataset.theme=current
  const summary=document.querySelector('.themeSwitch summary')
  if(!summary)return
  document.querySelectorAll('.themeSwitch [data-choice-theme]').forEach(option=>{
   const active=option.dataset.choiceTheme===current
   option.setAttribute('aria-pressed',String(active))
   if(active){
    summary.title=summary.dataset.label+' · '+option.textContent.trim()
    summary.setAttribute('aria-label',summary.title)
    summary.querySelector('svg').replaceWith(option.querySelector('svg').cloneNode(true))
   }
  })
 }
 apply()
 preference.addEventListener?.('change',apply)
 window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null){selected=e.newValue;apply()}
 })
 return {
  apply,control,
  choose(value){
   if(!themes.includes(value))return
   selected=value
   try{localStorage.setItem(key,selected)}catch{}
   apply()
  }
 }
})()
