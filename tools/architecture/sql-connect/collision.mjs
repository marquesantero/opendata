// Imported only by the operator's --collision build. No documents or tokens enter this module.
export function rehearsal(mode) {
  const origin={pause:'http://127.0.0.1:19378',discard:'http://127.0.0.1:19377'}
  if (!Object.hasOwn(origin,mode) || location.origin!==origin[mode]) throw Error('rehearsal target')
  let used=false
  function report(text) {
    const out=document.createElement('p')
    out.setAttribute('role','status')
    out.textContent='Ensaio local · '+text
    document.body.prepend(out)
  }
  const ready=()=>report(mode==='pause'?'Celular pronto para pausar o envio.':
    'Computador pronto para descartar uma confirmação.')
  if(document.body)ready()
  else document.addEventListener('DOMContentLoaded',ready,{once:true})
  return async (stage,revision,attempt)=>{
    if (!Number.isSafeInteger(revision)||revision<1) throw Error('rehearsal revision')
    if (attempt>0 && stage==='retry') report('Nova leitura após conflito. Revisão '+revision+'.')
    if (used) return
    if (stage==='accepted' && mode==='discard') {
      used=true
      report('Gravação aceita na revisão '+revision+'. Confirmação descartada para o teste.')
      throw Error('unavailable')
    }
    if (stage!=='before' || mode!=='pause') return
    used=true
    const dialog=document.createElement('dialog')
    const label=document.createElement('p')
    label.textContent='Revisão '+revision+' lida. O envio aguarda a gravação do computador.'
    dialog.setAttribute('aria-label','Teste de gravações simultâneas')
    const send=document.createElement('button'), cancel=document.createElement('button')
    send.textContent='Liberar envio do celular'
    cancel.textContent='Interromper envio'
    send.className='btn'
    dialog.append(label,send,cancel)
    document.body.append(dialog)
    try {
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>dialog.close('timeout'),120000)
        dialog.onclose=()=>{
          clearTimeout(timer)
          if(dialog.returnValue==='send')resolve()
          else reject(Error('unavailable'))
        }
        send.onclick=()=>dialog.close('send')
        cancel.onclick=()=>dialog.close('cancel')
        dialog.showModal()
      })
    } finally {dialog.remove()}
  }
}
