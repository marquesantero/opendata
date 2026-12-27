const appearance=(()=>{
 const key='open-data.theme',root=document.documentElement
 const preference=window.matchMedia('(prefers-color-scheme: dark)')
 let selected
 try{selected=localStorage.getItem(key)}catch{}
 const themes=['light','dark','pink']
 const mode=()=>themes.includes(selected)?selected:preference.matches?'dark':'light'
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
  apply,
  choose(value){
   if(!themes.includes(value))return
   selected=value
   try{localStorage.setItem(key,selected)}catch{}
   apply()
  }
 }
})()
