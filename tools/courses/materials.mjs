// Package downloads and course orientation separately from interactive lessons.
// Never concatenate a file from an author's course into JavaScript.
import {mkdirSync,writeFileSync,cpSync} from 'node:fs'
import {join} from 'node:path'
import {readPortal} from './syllabus.mjs'

const scripts=names=>names.map(name=>'// '+name+'\n'+readPortal(name)).join('\n;\n')
const names=['aulas','python','sql','model','ingest','processing','delivery','trust','security','infra','arch','product']
export function packageMaterials(destination,docs){
  const root=join(destination,'framework')
  mkdirSync(root,{recursive:true})
  const write=(name,code)=>writeFileSync(join(root,name+'.mjs'),code+'\n')
  write('orientation',`export function orientation(t,lang,base){
const courseLink=id=>base+id
const relatedUnit=id=>'<a href="'+courseLink(id)+'">'+id+'</a>'
${scripts(['grade/teacher','grade/directory'])}
return {Teacher,labDirectory}
}`)
  const kits=names.slice(6).flatMap((name,i)=>['','en/'].map(dir=>name+'/'+dir+'P'+String(i+7).padStart(2,'0')+'.zip'))
  // Keep the worksheets and individual lab files available alongside the ZIPs.
  const materials=['curriculum.md','grade-curricular.md','modulos.md',
    'ingest/pipeline.py','delivery/Dockerfile','delivery/job.py','delivery/main.tf','delivery/params.json',
    'delivery/test_job.py','trust/suite.py','security/review.py','infra/files_lab.py','infra/review.py',
    'arch/recovery_lab.py','arch/review.py','product/release.py','product/verify.py',...names.slice(6).map(n=>n+'/README.md')]
  for(const path of ['caso','field','samples',...materials,'sql/NOTICE.txt','python/NOTICE.txt',...kits,'grade/grade.css','aulas/aulas.css','sql/course.css','ingest/course.css']){
    cpSync(join(docs,path),join(destination,path),{recursive:true,filter:p=>!p.includes('__pycache__')&&!p.endsWith('.pyc')})
  }
}
