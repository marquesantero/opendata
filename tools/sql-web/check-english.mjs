// Run against a local server. Use --online to also query IBGE and the World Bank.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import solved from '../solucoes_python.cjs'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL||'http://127.0.0.1:18746/navegacao.html'
const errors=[]
const untranslated=/\b(?:pontual|atrasado|cancelado|aberto|mensagem|Azul|Verde|Centro|Praia|arquivo ausente|programa\.py|consulta\.sql|teste\.py|(?:falhas|lote|corrigido)\.csv|(?:aceitos|erros|pedidos)\.json|entrada|saida|codigo)\b|[ãõç]/i
function check(id,value){
 const match=untranslated.exec(value)
 if(match)throw Error(id+' · '+value.slice(Math.max(0,match.index-50),match.index+70))
}
try{
 const p=await browser.newPage({locale:'pt-BR'})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(base+'#/en/home')
 await p.evaluate(()=>loadWorkshops())
 const scan=await p.evaluate(()=>{
  const pages={},links=new Set()
  function read(id){
   const attrs=[...document.querySelectorAll('main [title],main [aria-label],main [placeholder],main textarea')].map(el=>[el.title,el.placeholder,el.getAttribute('aria-label'),el.value].join(' '))
   const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT)
   while(walker.nextNode())attrs.push(walker.currentNode.data)
   pages[id]=attrs.join('\n')
   for(const a of main.querySelectorAll('a[download][href$=".zip"]'))links.add(a.getAttribute('href'))
  }
  for(const route of ['home',...Object.keys(catalog()),'grade',...sequence.map(x=>'grade/'+x.id),'grade/03.01/world','grade/03.01/lab','grade/05.02/files','grade/05.03/api']){
   history.replaceState(null,'','#/en/'+route)
   render()
   read(route)
   for(let i=0;i<4;i++){
    const btn=main.querySelectorAll('.pathway button')[i]
    if(!btn)break
    btn.click()
    read(route+'/'+i)
   }
  }
  for(let i=0;i<4;i++)for(let k=0;k<=[1,4,5,3][i];k++)pages['git'+i+k]=GitLab[1].panel(i,{['git'+i]:k})
  return {pages,links:[...links],units:Oficina[1].lessons(),names:Oficina[1].names}
 })
 for(const [id,page] of Object.entries(scan.pages))check(id,page)
 assert.equal(scan.links.length,6)
 assert.ok(scan.links.every(url=>url.includes('/en/')))
 console.log(Object.keys(scan.pages).length,'views and Git states · 6 English kits')
 const programs=[]
 for(const [n,unit] of scan.units.entries())for(const [i,step] of unit.entries()){
  if(n===1)continue
  programs.push({id:'02.'+(n+1)+'/'+i,source:solved(step,String(n)+i,scan.names),checks:step.check,choice:step.choices?.[0]})
 }
 assert.equal(programs.length,24)
 const data=await p.evaluate(async programs=>{
  const logs=[]
  const python=async(id,task)=>{
   const res=await new Promise(resolve=>PythonRunner.launch({args:[],...task},m=>{if(m.kind!=='ready')resolve(m)}))
   if(res.kind!=='done'||res.result.error||task.checks&&!res.result.pass)throw Error(id+' '+JSON.stringify(res).slice(0,400))
   logs.push([id,task.source,task.checks,res.result.out,Object.keys(res.result.files)])
   return res.result
  }
  for(const {id,source,checks,choice} of programs){
   const [cwd,arg]=choice||['/farol','orders.csv']
   const r=await python(id,{files:Oficina[1].files,source,checks,cwd,args:[arg]})
   if(id==='02.7/3'&&(!r.files['accepted.json']||!r.files['errors.json']))throw Error('P02 files')
  }
  const missing=await python('missing path',{files:Oficina[1].files,source:Oficina[1].lessons()[0][2].code,args:['missing.csv']})
  if(!missing.out.includes('Missing file missing.csv'))throw Error(missing.out)
  return logs
 },programs)
 for(const [id,...values] of data)check(id,JSON.stringify(values))
 console.log(data.length,'Python runs · scripts, tests and output files')
 const labs=await p.evaluate(async()=>{
  const logs=[]
  const suites=[
   [IngestLessons,()=>Delivery.filesFor(1)],
   [ProcessLessons,()=>ProcessUI.files(()=>null)],
   [OpsLessons,()=>Ops.files(1)],[QualityLessons,Quality.files],[SecurityLessons,Safeguards.files],
   [CloudLessons,CloudLab.files],[ArchLessons,Architecture.files],[ProductLessons,Capstone.files]
  ]
  for(const [index,[lessons,getFiles]] of suites.entries()){
   for(const [i,step] of lessons.make(1).flat().entries()){
    if(!step.kind||step.panel==='live')continue
    const id=(index+5)+'/'+i,code=step.solution||step.code,files=getFiles()
    if(step.kind==='sql'){
     const r=await SqlEngine.run({files:index?files:Delivery.sqlFilesFor(Delivery.report),setup:step.extra,sql:code})
     if(r.kind!=='result'||JSON.stringify(r.result.rows)!==JSON.stringify(step.expected))throw Error(id+JSON.stringify(r).slice(0,350))
     logs.push([id,code,r.result.columns,r.result.rows])
    }else{
     const res=await new Promise(resolve=>PythonRunner.launch({files,source:code,checks:step.checks,args:[]},m=>{if(m.kind!=='ready')resolve(m)}))
     if(res.kind!=='done'||!res.result.pass)throw Error(id+JSON.stringify(res).slice(0,350))
     if(!index&&step.project&&JSON.stringify(JSON.parse(res.result.files['accepted.json']))!==JSON.stringify(Delivery.report))throw Error('P05 output')
     logs.push([id,code,step.checks,res.result.out,Object.keys(res.result.files)])
    }
   }
  }
  return logs
 })
 for(const [id,...values] of labs)check(id,JSON.stringify(values))
 console.log(labs.length,'SQL and Python solutions · areas 05–12')
 if(process.argv.includes('--online')){
  const ingestion=await p.evaluate(async()=>{
   const live=IngestLessons.make(1).flat().find(s=>s.panel==='live')
   let dir={rows:[],next:1}
   while(!dir.done)dir=await Delivery.page(dir,AbortSignal.timeout(25000))
   const files={'directory.json':JSON.stringify(dir.rows)}
   const r=await SqlEngine.run({files,setup:live.extra,sql:live.solution||live.code})
   return {rows:r.result.rows,expected:[[dir.total,dir.total,dir.rows.filter(x=>x.region==='Aggregates').length]]}
  })
  assert.deepEqual(ingestion.rows,ingestion.expected)
  console.log('05.03 · World Bank pagination and SQL OK')
  for(const key of ['ibge','world']){
   const rows=await p.evaluate(async key=>{
    const series=SqlLab.series(key),pack=await series[0].loader(AbortSignal.timeout(25000))
    const results=[]
    for(const step of series){
     const r=await SqlEngine.run({files:pack.files,setup:pack.sql,sql:step.answer||step.sql})
     if(r.kind!=='result')throw Error(JSON.stringify(r))
     results.push(r.result.rows)
    }
    return {results,expected:pack.expected,review:pack.review}
   },key)
   assert.deepEqual(rows.results[2],rows.expected)
   assert.deepEqual(rows.results[3],rows.review)
   if(key==='ibge')assert.deepEqual(rows.results[2].map(r=>r[0]).sort(),['Central-West','North','Northeast','South','Southeast'])
   console.log(key, '· 4 live SQL exercises')
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
