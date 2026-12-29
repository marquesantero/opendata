import {describe,discover,publishSearch} from './discovery.mjs'
// Only called by the loopback preview. No synthetic offerings in a published build.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {tracking} from './tracking.mjs'
const folder=process.argv[2]
for(const lang of ['pt','en']){
  const root=join(folder,'content',lang)
  const read=name=>JSON.parse(readFileSync(join(root,name+'.json')))
  const save=(name,data)=>writeFileSync(join(root,name+'.json'),JSON.stringify(data))
  const list=read('catalog'),search=list.map(({id,edition})=>({id,edition,items:[]}))
  const groups=new Map(search.map(group=>[group.id+'/'+group.edition,group]))
  for(const [n,{key}] of read('find/pages').entries()){
    groups.get(key).items.push(...read('find/page-'+n).filter(item=>item.type!=='course'))
  }
  const source='data-engineering/2026.12/'
  for(const [id,edition,title] of [['data-engineering','2027.01',lang==='pt'?'Engenharia de Dados':'Data Engineering'],
    ['analytics','2026.12',lang==='pt'?'Análise de Dados':'Data Analytics']]){
    if(list.some(item=>item.id===id&&item.edition===edition))continue
    const index=read(source+'index')
    delete index.areas
    index.units=index.units.filter(u=>['01.01','02.01'].includes(u.id))
    const units=Object.fromEntries(index.units.slice(0,2).map(u=>[u.id,read(source+u.id)]))
    index.units=index.units.slice(0,2).map(({reference,area,...u})=>({...u,requires:u.id==='01.01'?[]:['01.01']}))
    const minutes=index.units.reduce((n,u)=>n+u.minutes,0)
    const entry={id,edition,minutes,title:title+(lang==='pt'?' · teste':' · test')}
    Object.assign(index,entry)
    index.goal=lang==='pt'?'Descubra por que o total muda ao contar itens e confira o preço de cada compra em Python.':'Find out why counting items changes the total, then check each purchase in Python.'
    index.tracking=tracking(index,units)
    const key=id+'/'+edition+'/'
    mkdirSync(join(root,key),{recursive:true})
    save(key+'index',index)
    for(const [name,parts] of Object.entries(units))save(key+name,parts)
    mkdirSync(join(root,key,'labs'),{recursive:true})
    search.push(discover(index,units,save))
    list.push({...describe(index),demo:true})
  }
  save('demo',list)
  mkdirSync(join(root,'demo-find'),{recursive:true})
  publishSearch(lang,list,search,(name,data)=>save('demo-find/'+name,data))
  save('demo-labs',search.map(g=>({...g,items:g.items.filter(i=>i.type==='lab')})))
}
