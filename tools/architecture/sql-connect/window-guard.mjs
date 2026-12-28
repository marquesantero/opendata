// A non-secret marker distinguishes two consecutive private previews on the same port.
// This is a local freshness check. Cloud access still requires server-side authorization.
export function windowGuard(marker){
  if(!/^http:\/\/127\.0\.0\.1:1937[78]$/.test(location.origin)||
     typeof marker!=='string'||!/^[a-f0-9]{32}$/.test(marker))throw Error('window target')
  async function verify(){
    try{
      const res=await fetch('/pilot-window.txt',{credentials:'omit',mode:'same-origin',redirect:'error',
        cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(3000)})
      if(res.ok&&await res.text()===marker){
        document.querySelector('#pilot-window-warning')?.remove()
        return
      }
    }catch{}
    if(document.body&&!document.querySelector('#pilot-window-warning')){
      const warning=document.createElement('p')
      warning.id='pilot-window-warning'
      warning.setAttribute('role','alert')
      warning.textContent=document.documentElement.lang.startsWith('en')?
        'This tab could not verify the current test window. Check the connection and reopen the preview before continuing.':
        'Esta aba não conseguiu confirmar a janela de teste atual. Confira a conexão e reabra a prévia antes de continuar.'
      document.body.prepend(warning)
    }
    throw Error('restricted')
  }
  window.addEventListener('pageshow',()=>verify().catch(()=>{}))
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible')verify().catch(()=>{})
  })
  return verify
}
