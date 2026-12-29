// Bridge for reviewed Farol lessons. Never resolve a path or evaluate code from a course.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const read=name=>readFileSync(new URL('../../docs/'+name,import.meta.url),'utf8')
const csv=Object.fromEntries(['orders.csv','items.csv','payments.csv'].map(k=>[k,read('caso/'+k)]))
const scripts=['aulas/dados','grade/basics','python/lessons','sql/lessons','ingest/data','ingest/engine','ingest/lessons']
const cache=new Map()
function materials(lang){
  if(cache.has(lang))return cache.get(lang)
  const english=lang==='en'
  const t=(pt,en)=>english?en:pt
  const code=scripts.map(s=>read(s+'.js')).join('\n;')
  const data=runInNewContext(code+`
    ;({py:Oficina[lang].lessons()[0],sql:SqlLessons.make(lang)[0],setup:SqlLessons.setup,
      warmPy:Basics.steps(true),warmSql:Basics.steps(false),counter:Basics.setup,
      project:IngestLessons.make(lang).at(-1),events:ingestFiles['events.jsonl'],
      audit:Delivery.sqlFilesFor(Delivery.report),report:Delivery.report})
  `,{t,lang:Number(english),sqlFiles:csv})
  // Convert the few inline markers in the reviewed copy to the engine's text dialect.
  const clean=v=>v?.replace(/<\/?b>/g,'**').replace(/<\/?code>/g,'`')
  const labs=new Map([['basket',{}],['rows',{}],['amounts',{}],['tickets',{}],
    ['downloads',{files:{'orders.csv':csv['orders.csv'],'items.csv':csv['items.csv']}}]])
  const populate=(key,kind,spec)=>{
    const {title,body,task,tip,why,explain,code,sql,solution,answer,check,checks,expected,choices,baseline,baselineText}=spec
    labs.set(key,{kind,title,body:clean(body||task),hint:clean(tip),feedback:clean(why||explain),
      starter:code??sql,solution:solution||answer,check:check||checks,expected,choices,baseline,baselineText,assessed:true})
  }
  for(const [kind,list] of [['python',data.warmPy],['sql',data.warmSql]]){
    list.forEach(([title,body,code,test,tip],i)=>{
      const key=kind+'-warm-'+(i+1)
      populate(key,kind,{title,body,code,tip,why:t('Você pode mudar os valores e testar outra vez.','Try changing the values and running it again.')})
      if(key==='python-warm-6')labs.get(key).title=t('Calcule o preço com desconto','Calculate the discounted price')
      if(key==='sql-warm-4')labs.get(key).title=t('Ordene as vendas válidas por valor','Sort valid sales by amount')
      if(kind==='python')labs.get(key).check='assert '+test
      else Object.assign(labs.get(key),{expected:test,setup:data.counter,
        alternate:{setup:data.counter.replace('15','31').replace('40','19'),
          expected:[[[31],[25],[19]],[[1,31],[2,25]],[[31],[25]],[[1,31],[3,19]]][i]}})
    })
  }
  data.py.forEach((item,i)=>{
    const key='python-'+(i+1)
    populate(key,'python',item)
    if(i)labs.get(key).files=labs.get('downloads').files
  })
  data.sql.forEach((item,i)=>{
    const key='sql-'+(i+1)
    populate(key,'sql',item)
    const spec=labs.get(key)
    Object.assign(spec,{setup:data.setup,files:csv})
    if(i===0)spec.alternate={files:{...csv,'orders.csv':csv['orders.csv'].replace('120.00','126.00')},expected:[[1001,'007',126],...item.expected.slice(1)]}
    if(i===1)spec.verify={sql:'SELECT id,store,price FROM sample ORDER BY id',expected:item.expected}
    if(i>=2){
      const id=i===2?1001:1002
      spec.verify={sql:'SELECT line_id,sku,amount FROM items WHERE order_id='+id+' ORDER BY line_id',
        expected:i===2?[[1,'A',70],[2,'B',50],[3,'Z',12]]:[[1,'C',80],[2,'Z',12]]}
    }
  })
  const [incident,program,audit,handoff]=data.project
  labs.set('incident',{...incident,events:data.events,assessed:true})
  populate('replay','python',program)
  Object.assign(labs.get('replay'),{files:{'events.jsonl':data.events},reference:data.report})
  populate('audit','sql',audit)
  Object.assign(labs.get('audit'),{setup:audit.extra,files:data.audit,
    alternate:{files:{...data.audit,'current.json':data.audit['current.json'].replace('"amount":90','"amount":97')},
      expected:[audit.expected[0],['E02',2,'UPSERT',97],audit.expected[2]]}})
  labs.set('handoff',{...handoff})
  cache.set(lang,labs)
  return labs
}
export function resolveLab(key,lang){
  const spec=materials(lang).get(key)
  if(!spec)throw Error('Laboratório desconhecido · '+key)
  return JSON.parse(JSON.stringify(spec))
}

// The reference course is a separate, optional path during the transition.
export function reference(id,lang){
  const files=['01-data','02-code','03-storage','05-ingestion']
  const courses=runInNewContext(files.map(name=>read('grade/'+name+'.js')).join('\n;')+'\n;Object.values(syllabus)',{syllabus:{}})
  const area=courses.find(c=>c.units.some(u=>u.id===id))
  if(!area)return
  const pos=area.units.findIndex(u=>u.id===id)
  const current=area.units[pos],next=area.units[pos+1]
  return {previous:current.requires,goal:current[lang][1],practice:current[lang][2],challenge:current[lang][3],criteria:current[lang][4],
    next:next?{id:next.id,title:next[lang][0]}:null}
}

export function lightKit(lang){
  const files=Object.fromEntries(['trips.csv','bank.csv','light/mismatch.csv','porto/corrections.csv','practice.py','warehouse.py','LICENSE']
    .map(name=>[name,read('field/'+name)]))
  files['README.md']=read('field/light/'+lang.toUpperCase()+'.md')
  return files
}
