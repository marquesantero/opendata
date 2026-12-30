// Validate the same localized content objects that feed the course directory.
const assert=require('node:assert/strict')
const {pathContent}=require('./courses/discovery.mjs')
const {curriculum}=require('./courses/syllabus.mjs')
const {runInNewContext}=require('node:vm')
const read=name=>require('node:fs').readFileSync(__dirname+'/../docs/'+name+'.js','utf8')
const links=runInNewContext(read('grade/base')+'\n;guidedLinks')
const books=runInNewContext(read('modulos')+'\n;modulesByCourse')
const pt=pathContent('pt')
for(const lang of ['pt','en']){
 const {areas,topics,paths}=pathContent(lang)
 const seen=new Set()
 assert.equal(areas.length,12)
 assert.deepEqual(Object.keys(topics),Object.keys(pt.topics))
 assert.deepEqual(Object.keys(paths),Object.keys(pt.paths))
 for(const a of areas){
  assert(a.title&&a.body&&!seen.has(a.id))
  for(const key of a.requires)assert(seen.has(key),a.id+' → '+key)
  seen.add(a.id)
 }
 for(const [key,path] of Object.entries(paths)){
  assert(path.steps.length>=2)
  for(const id of path.steps)assert(Object.hasOwn(topics,id),key+' → '+id)
 }
 for(const [key,topic] of Object.entries(topics)){
  assert(topic.title&&topic.body,key)
  if(topic.quiz)assert(topic.quiz.options.every(o=>o.label&&o.feedback),key)
 }
 for(const [unit,target] of Object.entries(links)){
  const resource={python:'02.01',sqlguide:'03.01',model:'04.01',ingest:'05.01',quality:'08.01'}[target]
  assert(curriculum.has(unit)&&(Object.hasOwn(topics,target)||curriculum.has(resource)),unit+' → '+target)
 }
 for(const entry of Object.values(books))entry.modules.forEach(([id,title,english],n)=>assert(+id===n&&title&&english))
 console.log(lang,'·',seen.size,'areas,',Object.keys(paths).length,'paths,',Object.keys(topics).length,'topics OK')
}
