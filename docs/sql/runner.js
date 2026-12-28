// O banco existe apenas no worker desta oficina. O iframe não tem a origem do portal.
const SqlEngine=(()=>{
 const loads=new Map()
 function load(name){
  if(name==='runtime'&&typeof RuntimeCache!=='undefined'&&window.crypto?.subtle){
   if(!loads.has('runtime'))loads.set('runtime',RuntimeCache.load('sql').catch(error=>{loads.delete('runtime');throw error}))
   return loads.get('runtime')
  }
  if(!loads.has(name))loads.set(name,new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='sql/'+name+'.js'
   script.onload=resolve
   script.onerror=()=>{loads.delete(name);script.remove();reject(Error(name))}
   document.head.appendChild(script)
  }))
  return loads.get(name)
 }
 const frameHTML=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src blob:">
 <script>
 addEventListener('message',event=>{
  const port=event.ports[0]
  try{
   const url=URL.createObjectURL(new Blob([event.data.worker],{type:'text/javascript'}))
   const worker=new Worker(url)
   worker.onmessage=e=>port.postMessage(e.data)
   worker.onerror=e=>port.postMessage({kind:'error',message:e.message})
   port.onmessage=e=>e.data==='stop'?worker.terminate():worker.postMessage(e.data)
   worker.postMessage({packed:event.data.packed,extensions:event.data.extensions})
  }catch(err){port.postMessage({kind:'error',message:String(err)})}
 },{once:true})
 </script>`
 let frame,port,current,ready=false
 function stop(reason='stopped'){
  if(port){port.postMessage('stop');port.close()}
  frame?.remove()
  port=frame=null
  ready=false
  const previous=current
  current=null
  if(previous){clearTimeout(previous.timer);previous.resolve({kind:reason})}
 }
 function run(task,onStart=()=>{}){
  if(current)stop()
  return new Promise(resolve=>{
   const job=current={resolve}
   function send(){
    if(job!==current)return
    clearTimeout(job.timer)
    job.timer=setTimeout(()=>stop('timeout'),task.playground?45000:9000)
    onStart()
    port.postMessage(task)
   }
   job.send=send
   if(ready)return send()
   job.timer=setTimeout(()=>stop('unsupported'),45000)
   load('runtime').then(()=>{
    if(job!==current)return
    const bus=new MessageChannel()
    port=bus.port1
    port.onmessage=({data})=>{
     if(data.kind==='ready'){
      ready=true
      current?.send()
     }else if(!ready){
      console.error('DuckDB',data.message)
      stop('unsupported')
     }else if(current){
      clearTimeout(current.timer)
      current.resolve(data)
      current=null
     }
    }
    frame=document.createElement('iframe')
    frame.hidden=true
    frame.setAttribute('sandbox','allow-scripts')
    frame.srcdoc=frameHTML
    frame.onload=()=>{if(current===job)frame.contentWindow.postMessage(window.SqlRuntime,'*',[bus.port2])}
    document.body.appendChild(frame)
   }).catch(()=>{if(current===job)stop('unsupported')})
  })
 }
 return {load,run,stop}
})()

