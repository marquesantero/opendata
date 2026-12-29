import {el} from '../dom.mjs'

const scripts=new Map()
export function prepare(path){
  if(!scripts.has(path))scripts.set(path,new Promise((resolve,reject)=>{
    const script=el('script')
    script.src=path
    script.onload=()=>resolve()
    script.onerror=()=>{scripts.delete(path);script.remove();reject(Error(path))}
    document.head.append(script)
  }))
  return scripts.get(path)
}
