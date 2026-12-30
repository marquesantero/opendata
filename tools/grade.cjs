// Valide com node tools/grade.cjs. Use --write para regenerar os documentos.
const {readFileSync,readdirSync,writeFileSync:write}=require('node:fs')
const {resolve}=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const docs=resolve(__dirname,'../docs')
const src=name=>readFileSync(resolve(docs,name),'utf8')
const {schedule}=require('../framework/planner.mjs')
const scripts=['mapa.js','curriculo.js','modulos.js','grade/base.js',...readdirSync(resolve(docs,'grade')).filter(f=>/^\d\d-.*\.js$/.test(f)).sort().map(f=>'grade/'+f),'grade/edition.js','grade/study.js']
const {areas,phases,outline,sequence,caseNotes,method,environments,guidedLinks,progression,fieldCases,Edition,Study,tracks,modulesByCourse}=vm.runInNewContext(
 scripts.map(src).join('\n')+'\n;const outline=fields.map(([key],index)=>({key,index,...syllabus[key]})),sequence=outline.flatMap(a=>a.units)\n;({areas:fields,phases,outline,sequence,caseNotes,method,environments,guidedLinks,progression,fieldCases,Edition,Study,tracks,modulesByCourse})')
const ids=new Map()
const optional=new Set(Edition.extensions)
assert.equal(Edition.version,'2026.12')
assert.equal(optional.size,8)
assert.deepEqual(Array.from(Edition.slots.flat()).sort(),Array.from(sequence,u=>u.id).sort())
const sums=[0,0,0,0]
const pad=n=>String(n).padStart(2,'0')

assert.equal(areas.length,12)
assert.equal(progression.length,4)
assert.equal(fieldCases.length,areas.length)
for(const c of fieldCases)assert(c.length===4&&c.every(x=>x.trim().length))
assert.equal(sequence.length-areas.length,74)
assert.equal(environments.length,areas.length)
for(const {key,index,units,files} of outline){
 const n=pad(index+1)
 assert(units.length>=2)
 for(const name of files)assert(src('caso/'+name).length)
 const incoming=areas[index][7].map(x=>outline.find(a=>a.key===x).units.at(-1).id)
 units.forEach((u,i)=>{
  assert.equal(u.id,i===units.length-1?'P'+n:n+'.'+pad(i+1))
  assert(!ids.has(u.id))
  const previous=units.slice(0,i).filter(x=>optional.has(u.id)||!optional.has(x.id)).at(-1)
  assert.deepEqual([...u.requires],i?[previous.id]:[...incoming])
  const skipped=i&&previous!==units[i-1]
  assert.deepEqual([...(u.recommended||[])],skipped?[units[i-1].id]:[])
  assert.equal(Edition.slots[index][i],u.id)
  const [min,max]=Study.time(index,u.id.startsWith('P'))
  if(!optional.has(u.id)){sums[0]+=min;sums[1]+=max}
  sums[2]+=min;sums[3]+=max
  for(const dep of u.requires)assert(ids.has(dep),'Dependência ausente ou futura em '+u.id)
  for(const lang of ['pt','en']){
   assert(u[lang].length===5&&u[lang].every(s=>s.trim().length>=5),u.id)
   assert(u[lang][2]!==u[lang][3])
  }
  ids.set(u.id,u)
 })
}
// Check both ends of the links, including surplus mappings left by a removed module.
assert.deepEqual(Object.keys(Study.companions).sort(),Object.keys(modulesByCourse).sort())
for(const [course,{modules}] of Object.entries(modulesByCourse)){
 const targets=Study.companions[course]
 assert.equal(targets.length,modules.length,course)
 for(const [i,[number,pt,en]] of modules.entries()){
  const label=course+'/m'+number
  assert.match(number,/^[0-9]+$/,label)
  assert.equal(Number(number),i,label)
  assert(pt.trim()&&en.trim(),label)
  assert(ids.has(Study.companion(course,number)),label+' → '+targets[i])
 }
}
assert.deepEqual(Object.keys(Study.short).sort(),Object.keys(tracks).sort())
for(const [track,lessons] of Object.entries(Study.short)){
 assert(lessons.length>0&&lessons.length===new Set(lessons).size,track)
 for(const key of lessons)assert(ids.has(key),track+' → '+key)
}
console.log('Catálogo ·',Object.values(Study.companions).flat().length,'módulos ·',Object.keys(tracks).length,'trilhas')
const reached=new Set()
function visit(id){if(reached.has(id))return;reached.add(id);ids.get(id).requires.forEach(visit)}
visit('P12')
assert.equal(reached.size,78)
for(const id of ids.keys())assert.equal(reached.has(id),!optional.has(id),id)
for(const id of optional){
 let current=id
 while(optional.has(current))current=ids.get(current).requires[0]
 assert(reached.has(current))
}
console.log('Minutos · essencial com projetos / completo',sums)
for(const hours of [2,4,6,8])for(const track of ['sql','core','all']){
 const plan=Array.from(outline).flatMap(({index,units})=>Array.from(units,u=>({
   id:u.id,requires:u.requires,optional:optional.has(u.id),range:Study.time(index,u.id.startsWith('P'))
 })))
 const {weeks,min,max}=schedule(plan,track,hours)
 const done=new Set()
 let minutes=0
 for(const week of weeks){
  assert(week.used>0&&week.used<=hours*60)
  assert.equal(week.used,week.items.reduce((m,x)=>m+x.minutes,0))
  minutes+=week.used
  for(const item of week.items){
   assert(!done.has(item.id))
   assert(ids.get(item.id).requires.every(key=>done.has(key)))
   if(item.part===item.parts)done.add(item.id)
  }
 }
 assert.equal(minutes,max)
 assert.deepEqual([min,max],track==='sql'?[340,680]:track==='core'?sums.slice(0,2):sums.slice(2))
 assert.equal(done.size,track==='sql'?13:track==='core'?78:86)
 assert.equal([...done].at(-1),track==='sql'?'P03':'P12')
}
for(const [k,v] of Object.entries(guidedLinks)){
 assert(ids.has(k)&&v.trim(),k)
}
for(const lang of ['pt','en']){
 const l=lang==='pt'?0:1,t=(pt,en)=>l?en:pt
 const dest=resolve(docs,t('grade-curricular.md','curriculum.md'))
 const out=[]
 const add=(...lines)=>out.push(...lines,'')
 const ref=id=>'['+id+' · '+ids.get(id)[lang][0]+'](#u-'+id.toLowerCase().replace('.','-')+')'
 const root='https://marquesantero.github.io/opendata/#/'+lang+'/'
 const course='data-engineering/2026.12'
 add('# Open Data · '+t('Grade curricular de engenharia de dados','Data engineering curriculum'))
 add(t('São 12 áreas com 74 aulas interativas, 148 exercícios e 12 projetos. Você pode executar Python e SQL no navegador e reproduzir a entrega final em uma pasta limpa.','The 12 areas cover 74 interactive lessons, 148 exercises and 12 projects. Run Python and SQL in the browser and reproduce the capstone in a clean folder.'))
 add('['+t('Abrir a grade interativa','Open interactive curriculum')+']('+root+'courses/'+course+') · '+t('[English](curriculum.md)','[Português](grade-curricular.md)'))
 add(t('A numeração sugere uma ordem. Depois de P01, programação e SQL podem avançar em paralelo. Para entrar em outra área diretamente, consulte os projetos indicados como pré-requisitos. As oito extensões são opcionais. Você pode ir de 03.05 ao projeto P03 e voltar às extensões depois.','Numbering suggests a sequence. After P01 you may study programming and SQL in parallel. Enter another area through its prerequisite projects. The eight extensions are optional. You can go straight from 03.05 to P03 and revisit the extensions later.'))
 for(const a of outline)add('- ['+pad(a.index+1)+' · '+areas[a.index][1+l]+'](#'+a.key+') — '+ref(a.units.at(-1).id))
 add('## '+t('Como estudar e avaliar os projetos','How to study and assess projects'))
 for(const x of progression)add('- **'+x[0]+' · '+x[1+l]+'** — '+x[3+l])
 for(const x of method)add(x[l])
 add('## '+caseNotes[0][l])
 for(const x of caseNotes.slice(1))add(x[l])
 for(const a of outline){
   const {key,index,units,files}=a
   if(index%3===0)add('## '+phases[index/3][l])
   add('<a id="'+key+'"></a>','','### '+pad(index+1)+' · '+areas[index][1+l])
   add(areas[index][5+l], '',environments[index][l])
   add(files.map(f=>'['+f+'](caso/'+f+')').join(' · '))
   for(const u of units){
     const [title,goal,guide,task,check]=u[lang],project=u.id.startsWith('P')
     const labels=project?[t('Entrega','Deliverable'),t('Mudança de cenário','Change of scenario'),t('Critérios de aceite','Acceptance criteria')]:[t('Prática guiada','Guided practice'),t('Desafio individual','Independent problem'),t('Conferência','Check')]
     add('<a id="u-'+u.id.toLowerCase().replace('.','-')+'"></a>','','#### '+u.id+' · '+title+(optional.has(u.id)?t(' (extensão)',' (extension)'):''))
     add('**'+t('Pré-requisitos','Prerequisites')+'** — '+(u.requires.map(ref).join(' + ')||t('Nenhum','None'))+' · ['+t('Ver no portal','View on portal')+']('+root+course+'/'+u.id+')')
     if(u.recommended)add(t('Leitura opcional','Optional reading')+' · '+u.recommended.map(ref).join(' + '))
     add(goal)
     if(['P07','P09','P11','P12'].includes(u.id))add(t(
       '**Laboratório opcional da Giro** · [Quando um servidor cai](field/PT.md#plantão-na-giro--quando-um-servidor-cai). Compare a queda do líder, a perda de maioria e a reentrega de um evento depois do commit. Use a execução de exemplo no projeto ou rode o cluster local em Linux x86-64.',
       '**Optional Giro lab** · [When a server goes down](field/EN.md#on-call-at-giro--when-a-server-goes-down). Compare leader loss, loss of a majority and redelivery after commit. Open the project sample or run the local cluster on Linux x86-64.'))
     if(['P05','P06','P07','P10','P11','P12'].includes(u.id))add(t(
       '**Giro · [Do Kafka à publicação](field/porto/PT.md)** · Acompanhe uma falha, o retry do Airflow e o processamento Spark. Confira o arquivo no Kubernetes e decida se o lote no S3 pode ser publicado. No terceiro cenário, investigue uma releitura do Spark e duas publicações concorrentes. Use o navegador ou o kit local.',
       '**Giro · [From Kafka to release](field/porto/EN.md)** · Follow a failure, an Airflow retry and a Spark run. Verify the file in Kubernetes and decide whether to release the S3 batch. In the third scenario, investigate a Spark retry and two concurrent writers. Use the browser or the local kit.'))
     if(u.id==='P07')add(t(
       '**[Três ciclos do Airflow](field/porto/PT.md#p07--três-ciclos-do-airflow)** · Confira se o segundo ciclo rodou e descubra por que duas mensagens mudaram uma única cobrança.',
       '**[Three Airflow runs](field/porto/EN.md#p07--three-airflow-runs)** · Check whether the second run happened and explain why two messages changed just one charge.'))
     if(u.id==='P07')add(t(
       '**[Retomar após a falha](field/porto/PT.md#p07--retomar-após-a-falha)** · Compare o checkpoint no S3 com os offsets do Kafka. Decida quando é seguro confirmar a leitura e explique por que uma soma correta pode esconder duas cobranças erradas.',
       '**[Recover after failure](field/porto/EN.md#p07--recover-after-failure)** · Compare the S3 checkpoint with the Kafka offsets. Decide when to commit and explain why a matching total can hide two incorrect charges.'))
     if(u.id==='P09')add(t(
       '**[Acesso ao extrato no Kubernetes](field/porto/PT.md#p09--acesso-ao-extrato-no-kubernetes)** · Compare respostas 200, 401 e 403 na atividade Acesso ao extrato. Separe autenticação via OIDC de autorização via RBAC.',
       '**[Statement access in Kubernetes](field/porto/EN.md#p09--statement-access-in-kubernetes)** · Compare 200, 401 and 403 in Statement access. Distinguish OIDC authentication from RBAC authorization.'))
     if(project)add('**'+t('Desafio sem roteiro','Independent challenge')+'**','',fieldCases[index][l],'','<details><summary>'+t('Como revisar sua resposta','Review your answer')+'</summary>','',fieldCases[index][2+l],'','</details>')
     add(...[guide,task,check].map((x,i)=>'- **'+labels[i]+'** — '+x))
   }
 }
 const text=out.join('\n')
 if(process.argv.includes('--write'))write(dest,text)
 else assert(src(t('grade-curricular.md','curriculum.md'))===text,'Regenerar com --write')
 for(const [,id] of text.matchAll(/\]\(#([^)]+)\)/g))assert(text.includes('id="'+id+'"'))
}
console.log('OK ·',areas.length,'áreas ·',sequence.length-areas.length,'módulos ·',areas.length,'projetos ·',reached.size,'etapas até P12 + 8 extensões · PT/EN')
