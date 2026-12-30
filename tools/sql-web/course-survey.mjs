// Check the real visitor routes, including all guided steps. No network or execution
// environment is needed. Separate suites run the solutions with enhanced editors.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {chooseTheme} from './choose-theme.mjs'

const [base,shard='0',groups='1']=process.argv.slice(2)
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const widths=[320,375,480,768,1024,1366]
const errors=[]
const read=async path=>{
  const response=await fetch(base+'content/'+path+'.json')
  assert(response.ok,path)
  return response.json()
}
const untranslated=/\b(?:pontual|atrasado|cancelado|aberto|mensagem|Azul|Verde|Centro|Praia|arquivo ausente|programa\.py|consulta\.sql|teste\.py|(?:falhas|lote|corrigido)\.csv|(?:aceitos|erros|pedidos)\.json|entrada|saida|codigo)\b|[ãõç]/i
try{
 for(const lang of ['pt','en']){
  const p=await browser.newPage({locale:lang==='pt'?'en-US':'pt-BR',reducedMotion:'reduce'})
  p.setDefaultTimeout(9000)
  p.on('pageerror',e=>errors.push([p.url(),e.message]))
  p.on('response',r=>{if(r.status()>=400)errors.push([p.url(),r.url()])})
  await p.route('**/*',r=>{
    const url=r.request().url()
    if(/^https?:/.test(url)&&(!url.startsWith(base)||/\/(runtime\.js|portal\/|workshops\/)/.test(url))){
      errors.push([p.url(),url])
      return r.abort()
    }
    return url.endsWith('/editor.js')?r.abort():r.continue()
  })
  let n=0,count=0
  for(const entry of await read(lang+'/catalog')){
    const key=[lang,entry.id,entry.edition].join('/')
    const index=await read(key+'/index')
    for(const unit of index.units){
      if(n++%Number(groups)!==Number(shard))continue
      const path=key+'/'+unit.id
      const parts=await read(path)
      const size=unit.guided?parts.filter(b=>b.type==='heading').length:1
      assert(size>0,path)
      for(let i=1;i<=size;i++){
        const id=path+(unit.guided?'/step-'+i:'')
        const width=widths[(count+Number(shard))%widths.length]
        await p.setViewportSize({width,height:860})
        await p.goto(base+'#/'+id)
        await p.waitForFunction(([title,step])=>{
          const lesson=document.querySelector('main:not([aria-busy]) .lesson')
          return lesson?.querySelector('h1')?.textContent===title&&(!step||lesson.querySelector('.stepBar select')?.selectedIndex===step-1)
        },[unit.title,unit.guided?i:0],{polling:20})
        if(i===1)await chooseTheme(p,['light','dark','pink'][n%3])
        const info=await p.evaluate(()=>{
          const l=document.querySelector('.lesson')
          const values=[l.innerText,...[...l.querySelectorAll('textarea,[title],[aria-label],[placeholder]')].flatMap(e=>[e.value,e.title,e.ariaLabel,e.placeholder])]
          return {extra:document.documentElement.scrollWidth-innerWidth,values:values.join('\n'),
            links:[...l.querySelectorAll('a[download]')].map(a=>a.getAttribute('href')).filter(h=>h&&!/^(blob:|data:)/.test(h))}
        })
        if(info.extra>1)errors.push([id,width,info.extra])
        if(lang==='en'){
          const hit=untranslated.exec(info.values)
          if(hit)errors.push([id,info.values.slice(Math.max(0,hit.index-23),hit.index+25)])
        }
        for(const href of info.links){
          const url=new URL(href,base)
          if(!url.href.startsWith(base)||!(await p.request.head(url.href)).ok())errors.push([id,href])
        }
        count++
      }
    }
  }
  await p.close()
  console.log(lang,'·',n,'units in catalog,',count,'steps checked in shard',shard)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
