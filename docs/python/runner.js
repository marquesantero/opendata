// Interpretador local. A janela principal nunca avalia o programa digitado.
const PythonRunner=(()=>{
 const loads=new Map()
 function load(file){
  if(file==='runtime'&&typeof RuntimeCache!=='undefined'&&window.crypto?.subtle){
   if(!loads.has('runtime'))loads.set('runtime',RuntimeCache.load('python').catch(error=>{loads.delete('runtime');throw error}))
   return loads.get('runtime')
  }
  if(!loads.has(file))loads.set(file,new Promise((ok,no)=>{
   const script=document.createElement('script')
   script.src='python/'+file+'.js'
   script.onload=ok
   script.onerror=()=>{loads.delete(file);script.remove();no(Error(file))}
   document.head.appendChild(script)
  }))
  return loads.get(file)
 }
 const frameHTML=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src 'none'">
 <script>
 addEventListener('message',event=>{
  const port=event.ports[0]
  try{
   const file=URL.createObjectURL(new Blob([event.data.runtime.worker],{type:'text/javascript'}))
   const worker=new Worker(file,{type:'classic'})
   worker.onmessage=e=>port.postMessage(e.data)
   worker.onerror=e=>port.postMessage({kind:'failed',detail:e.message})
   port.onmessage=e=>e.data==='stop'?worker.terminate():worker.postMessage(e.data)
   worker.postMessage(event.data)
  }catch(err){port.postMessage({kind:'failed',detail:String(err)})}
 },{once:true})
 </script>`
 // O próximo interpretador aguarda sem receber código ou dados da atividade.
 let standby
 function release(){standby?.close();standby=null}
 function prepare(){
  let frame,port,closed=false,error,task,listener
  const timer=setTimeout(()=>{if(!listener)close()},90000)
  function close(){
   closed=true
   if(standby===slot)standby=null
   clearTimeout(timer)
   if(port){port.postMessage('stop');port.close()}
   frame?.remove()
  }
  function receive(msg){
   if(closed)return
   if(listener)listener(msg)
   else{error=msg;close()}
  }
  const slot={close,start(data,notify){
   listener=notify
   task=data
   if(error)notify(error)
   else if(port)port.postMessage(task)
  }}
  load('runtime').then(()=>{
   if(closed)return
   const bus=new MessageChannel()
   port=bus.port1
   port.onmessage=e=>receive(e.data)
   frame=document.createElement('iframe')
   frame.hidden=true
   frame.setAttribute('sandbox','allow-scripts')
   frame.srcdoc=frameHTML
   frame.onload=()=>{if(!closed)frame.contentWindow.postMessage({runtime:window.FarolRuntime},'*',[bus.port2])}
   document.body.appendChild(frame)
   if(task)port.postMessage(task)
  }).catch(e=>receive({kind:'failed',detail:String(e)}))
  return slot
 }
 function launch(task,notify){
  const current=standby||prepare()
  standby=null
  let done=false,clock
  const finish=result=>{
   if(done)return
   done=true
   clearTimeout(clock)
   current.close()
   if(result.kind==='done'&&!standby&&!document.hidden)standby=prepare()
   notify(result)
  }
  clock=setTimeout(()=>finish({kind:'failed',detail:'startup timeout'}),45000)
  current.start({...task,english:task.english??document.documentElement.lang.startsWith('en')},data=>{
   if(data.kind==='ready'){
    clearTimeout(clock)
    clock=setTimeout(()=>finish({kind:'timeout'}),7000)
    notify(data)
   }else finish(data)
  })
  return ()=>finish({kind:'stopped'})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
 return {launch,load,release}
})()
