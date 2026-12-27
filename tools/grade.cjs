// Valide com node tools/grade.cjs. Use --write para regenerar os documentos.
const {readFileSync:read,readdirSync,writeFileSync:write}=require('node:fs')
const {resolve}=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const docs=resolve(__dirname,'../docs')
const src=f=>read(resolve(docs,f),'utf8')
const scripts=['mapa.js','grade/base.js',...readdirSync(resolve(docs,'grade')).filter(f=>/^\d\d-.*\.js$/.test(f)).sort().map(f=>'grade/'+f),'grade/ui.js']
const html=src('navegacao.html')
let last=-1
for(const f of scripts){
 const ix=html.indexOf('src="'+f+'"')
 assert(ix>last,'Ordem de scripts incorreta em '+f)
 last=ix
}
const {areas,phases,outline,sequence,caseNotes,method,environments,guidedLinks,progression,fieldCases}=vm.runInNewContext(
 scripts.map(src).join('\n')+'\n;({areas:fields,phases,outline,sequence,caseNotes,method,environments,guidedLinks,progression,fieldCases})')
const ids=new Map()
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
  assert.deepEqual([...u.requires],i?[units[i-1].id]:[...incoming])
  for(const dep of u.requires)assert(ids.has(dep),'Dependência ausente ou futura em '+u.id)
  for(const lang of ['pt','en']){
   assert(u[lang].length===5&&u[lang].every(s=>s.trim().length>=5),u.id)
   assert(u[lang][2]!==u[lang][3])
  }
  ids.set(u.id,u)
 })
}
const reached=new Set()
function visit(id){if(reached.has(id))return;reached.add(id);ids.get(id).requires.forEach(visit)}
visit('P12')
assert.equal(reached.size,ids.size,'Há etapas que não chegam ao projeto final')
for(const [k,v] of Object.entries(guidedLinks)){
 assert(ids.has(k)&&[html,src('portal.js'),src('curriculo.js')].some(s=>s.includes("'"+v+"'")||s.includes(' '+v+':[')),k)
}
for(const lang of ['pt','en']){
 const l=lang==='pt'?0:1,t=(pt,en)=>l?en:pt
 const dest=resolve(docs,t('grade-curricular.md','curriculum.md'))
 const out=[]
 const add=(...lines)=>out.push(...lines,'')
 const ref=id=>'['+id+' · '+ids.get(id)[lang][0]+'](#u-'+id.toLowerCase().replace('.','-')+')'
 const root='navegacao.html#/'+lang+'/grade'
 add('# Open Data · '+t('Grade curricular de engenharia de dados','Data engineering curriculum'))
 add(t('São 12 áreas com 74 aulas interativas, 148 exercícios e 12 projetos. Você pode executar Python e SQL no navegador e reproduzir a entrega final em uma pasta limpa.','The 12 areas cover 74 interactive lessons, 148 exercises and 12 projects. Run Python and SQL in the browser and reproduce the capstone in a clean folder.'))
 add('['+t('Abrir a grade interativa','Open interactive curriculum')+']('+root+') · '+t('[English](curriculum.md)','[Português](grade-curricular.md)'))
 add(t('A numeração sugere uma ordem. Depois de P01, programação e SQL podem avançar em paralelo. Para entrar em outra área diretamente, consulte os projetos indicados como pré-requisitos. Cada passo depende das competências dos anteriores.','Numbering suggests a sequence. After P01 you may study programming and SQL in parallel. Enter another area through its prerequisite projects. Each step assumes the skills developed in the earlier ones.'))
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
     add('<a id="u-'+u.id.toLowerCase().replace('.','-')+'"></a>','','#### '+u.id+' · '+title)
     add('**'+t('Pré-requisitos','Prerequisites')+'** — '+(u.requires.map(ref).join(' + ')||t('Nenhum','None'))+' · ['+t('Ver no portal','View on portal')+']('+root+'/'+u.id+')')
     add(goal)
     if(project)add('**'+t('Desafio sem roteiro','Independent challenge')+'**','',fieldCases[index][l],'','<details><summary>'+t('Como revisar sua resposta','Review your answer')+'</summary>','',fieldCases[index][2+l],'','</details>')
     add(...[guide,task,check].map((x,i)=>'- **'+labels[i]+'** — '+x))
   }
 }
 const text=out.join('\n')
 if(process.argv.includes('--write'))write(dest,text)
 else assert(src(t('grade-curricular.md','curriculum.md'))===text,'Regenerar com --write')
 for(const [,id] of text.matchAll(/\]\(#([^)]+)\)/g))assert(text.includes('id="'+id+'"'))
}
console.log('OK ·',areas.length,'áreas ·',sequence.length-areas.length,'módulos ·',areas.length,'projetos ·',reached.size,'etapas conectadas a P12 · PT/EN')
