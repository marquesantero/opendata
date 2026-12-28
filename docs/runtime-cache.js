// Only static, public interpreter bytes belong here. Never persist code typed by a learner.
const RuntimeCache=(()=>{
 async function verify(bytes,hash){
  const digest=await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===hash
 }
 async function load(language){
  const hash=runtimeHashes[language]
  const url=new URL(language+'/runtime.js',document.baseURI)
  const key='opendata-runtime:'+url.pathname
  // Version the request as well, so an older HTTP cache cannot mask an upgrade.
  url.searchParams.set('v',hash)
  async function read(){
   let cache
   try{
    cache=await caches.open(key)
    const cached=await cache.match(url)
    if(cached){
     const bytes=await cached.arrayBuffer()
     if(await verify(bytes,hash))return bytes
     await cache.delete(url)
    }
   }catch{cache=null}
   const response=await fetch(url,{credentials:'omit',mode:'same-origin',redirect:'error'})
   if(!response.ok)throw Error('runtime unavailable')
   const bytes=await response.arrayBuffer()
   if(!await verify(bytes,hash))throw Error('runtime integrity')
   if(cache&&!/\bno-store\b/i.test(response.headers.get('Cache-Control')||'')){
    try{
     // Older versions can be discarded even when the quota only fits one copy.
     for(const old of await cache.keys())if(old.url!==url.href)await cache.delete(old)
     await cache.put(url,new Response(bytes))
    }catch{} // Storage unavailable or full. The verified bytes still work in this tab.
   }
   return bytes
  }
  const bytes=navigator.locks?await navigator.locks.request(key,read):await read()
  const name=language==='python'?'FarolRuntime':'SqlRuntime'
  const source=new TextDecoder().decode(bytes)
  const prefix='window.'+name+'='
  const start=source.indexOf(prefix)
  if(start<0)throw Error('runtime format')
  window[name]=JSON.parse(source.slice(start+prefix.length).trimEnd().slice(0,-1))
 }
 return {load}
})()
