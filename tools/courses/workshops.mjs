// Compile the fixed, reviewed Farol workshops as lazy component factories.
// Never concatenate a file from an author's course into JavaScript.
import {mkdirSync,writeFileSync,cpSync} from 'node:fs'
import {join} from 'node:path'
import {readPortal} from './syllabus.mjs'

const scripts=names=>names.map(name=>'// '+name+'\n'+readPortal(name)).join('\n;\n')
const shared=['locale','mapa','grade/base','grade/edition','grade/ui','grade/navigation','grade/study','aulas/dados']
const api='CaseFormat,syllabus,fields,areaFor,unitText,findUnit,sequence,courseLink,relatedUnit,independentCase,skillGuide,materials,guideNotes,caseNotes,fieldCases,method,LessonNav,Study,farolData'
const args='main,document,location,sessionStorage,t,lang,Learning,url,render,portalRepo,PythonRunner'
const advanced=['assets/porto','sql/files','sql/ui',
  'ingest/data','ingest/engine','ingest/lessons','ingest/bench','ingest/ui']
const names=['aulas','python','sql','model','ingest','processing','delivery','trust','security','infra','arch','product']
const illustrations=['','oficina','arquivo','arquivo','porto','central','estacao','observatorio','ponte','guindaste','radar','travessia']
const files=[
  ['aulas/area1'],['python/lessons','python/git','python/ui'],
  ['sql/files','sql/lessons','sql/lab','sql/ui'],
  ['sql/files','sql/lessons','sql/lab','model/lessons','model/ui','sql/ui'],
  [],['processing/engine','processing/lessons','processing/ui'],
  ['processing/engine','delivery/data','delivery/engine','delivery/lessons','delivery/ui'],
  ['trust/data','trust/engine','trust/lessons','trust/ui','grade/incident'],
  ['security/engine','security/lessons','security/ui'],
  ['infra/data','infra/engine','infra/lessons','infra/ui'],
  ['infra/data','arch/engine','arch/lessons','arch/ui','grade/outage'],
  ['trust/data','trust/engine','infra/data','arch/engine','product/data','product/engine','product/lessons','product/ui']
]

export function packageWorkshops(destination,docs){
  const root=join(destination,'workshops')
  mkdirSync(root)
  const write=(name,code)=>writeFileSync(join(root,name+'.mjs'),code+'\n')
  write('common',`export function common(env,grade){
const {${args}}=env
${scripts(shared.slice(0,3))}
Object.assign(syllabus,grade)
${scripts(shared.slice(3))}
return {${api}}
}`)
  write('kits',`export function kits(env){
const {${args}}=env
${scripts(['locale','assets/zip','field/light/lab','field/cluster/report','field/porto/report'])}
return {CaseFormat,kitZip,LabAccess,GiroReport,Porto}
}`)
  write('projects',`export function projects(env,common,workshop){
const {${args}}=env,{${api}}=common,{SqlCourse,kitZip,LabAccess,GiroReport,Porto}=workshop
${scripts(['grade/cases','grade/review','grade/field'])}
return {Review,Field}
}`)
  // The ingestion desk dispatches to the active area's UI only. Use late
  // bindings so an architecture lesson need not download the other seven UIs.
  write('desk',`export function desk(env,common,kits){
const {${args}}=env,{${api}}=common
const {kitZip,LabAccess,GiroReport,Porto}=kits
let Ops,ProcessUI,OpsUI,QualityUI,SecurityUI,CloudUI,ArchUI,ProductUI
${scripts(advanced)}
return {Delivery,ingestFiles,IngestCourse,SqlCourse,sqlFiles,kitZip,LabAccess,GiroReport,Porto,
bind(views,ops){Ops=ops;[ProcessUI,OpsUI,QualityUI,SecurityUI,CloudUI,ArchUI,ProductUI]=views}}
}`)
  const views=['ProcessUI','OpsUI','QualityUI','SecurityUI','CloudUI','ArchUI','ProductUI']
  for(const [i,list] of files.entries()){
    const course=i===0?'Farol':i===1?'PythonCourse':i<=3?'SqlCourse':'IngestCourse'
    const illustration=i!==4&&illustrations[i]?'assets/'+illustrations[i]:null
    write(i+1,`export function workshop(env,common,shared){
const {${args}}=env,{${api}}=common
${i>=4?'const {Delivery,ingestFiles,IngestCourse,SqlCourse,sqlFiles,LabAccess,kitZip}=shared':''}
${scripts([illustration,...list].filter(Boolean))}
${i>=5?'shared.bind(['+views.map((v,j)=>j===i-5?v:'null').join(',')+']'+(i===6?',Ops':'')+')':''}
return {course:${course},${i===2?'SqlCourse,':''}extra:${i===7?'Incident':i===10?'Outage':'null'}}
}`)
  }
  const kits=names.slice(6).flatMap((name,i)=>['','en/'].map(dir=>name+'/'+dir+'P'+String(i+7).padStart(2,'0')+'.zip'))
  for(const path of ['caso','field','samples','sql/NOTICE.txt','python/NOTICE.txt',...kits,'grade/grade.css','aulas/aulas.css',...names.slice(1).map(n=>n+'/course.css')]){
    cpSync(join(docs,path),join(destination,path),{recursive:true,filter:p=>!p.includes('__pycache__')&&!p.endsWith('.pyc')})
  }
}
