const outline=fields.map(([key],index)=>({key,index,...syllabus[key]}))
const sequence=outline.flatMap(a=>a.units)
const findUnit=key=>sequence.find(u=>u.id===key)
const unitText=u=>lang?u.en:u.pt
const courseLink=key=>url('grade')+'/'+key
function relatedUnit(key){
 const u=findUnit(key)
 return '<a href="'+courseLink(key)+'">'+key+' · '+unitText(u)[0]+'</a>'
}
function guideNotes(block){
 return block.map(x=>'<p>'+x[lang]+'</p>').join('')
}
function materials(files){
 return '<details class="material"><summary>'+t('Arquivos e regras do caso','Case files and rules')+'</summary><div class="downloads">'+files.map(f=>'<a download href="caso/'+f+'">↓ '+f+'</a>').join('')+'</div>'+guideNotes(caseNotes.slice(1))+'</details>'
}
function gradePage(p){
 const key=location.hash.split('/')[3]
 const area=outline.find(a=>a.units.some(u=>u.id===key))
 const crumbs=crumbsForGrade(area)
 if(!area){
  const num=sequence.length-outline.length
  const catalog=phases.map((phase,i)=>{
   const group=outline.slice(i*3,i*3+3)
   return '<section class="phase"><h2>'+phase[lang]+'</h2>'+group.map(a=>{
    const first=a.units[0],last=a.units.at(-1)
    const head=fields[a.index][1+lang]
    return '<details><summary>'+first.id.slice(0,2)+' · '+head+'</summary><p>'+fields[a.index][5+lang]+'</p><p><b>'+t('Pré-requisitos','Prerequisites')+'</b> · '+(first.requires.map(relatedUnit).join(' + ')||t('Nenhum','None'))+'</p><div class="unit-index">'+a.units.map(u=>relatedUnit(u.id)).join('')+'</div></details>'
   }).join('')+'</section>'
  }).join('')
  return crumbs+'<section class="sheet"><div class="sectioncover" style="--tone:var(--tone1)"><div><div class="pill">'+t('Plano de estudos','Study plan')+' · '+num+t(' módulos e 12 projetos',' modules and 12 projects')+'</div><h1>'+p.grade.title+'</h1><p class="lead">'+p.grade.summary+'</p>'+cta('grade/01.01',t('Abrir a primeira aula','Open the first lesson'))+'<a class="pyStart" href="'+courseLink('02.01')+'">'+t('Abrir a oficina de Python','Open the Python workshop')+' ↗</a><a class="pyStart" href="'+courseLink('03.01')+'">'+t('Abrir a oficina de SQL','Open the SQL workshop')+' ↗</a><a class="pyStart" href="'+courseLink('04.01')+'">'+t('Comparar vendas e caixa','Compare sales and cash')+' ↗</a><a class="pyStart" href="'+courseLink('05.01')+'">'+t('Receber o primeiro lote','Receive the first batch')+' ↗</a><a class="pyStart" href="'+courseLink('06.01')+'">'+t('Medir o processamento','Measure processing time')+' ↗</a><a class="pyStart" href="'+courseLink('07.01')+'">'+t('Orquestrar um pipeline','Orchestrate a pipeline')+' ↗</a><a class="pyStart" href="'+courseLink('08.01')+'">'+t('Conferir a qualidade dos dados','Check data quality')+' ↗</a><a class="pyStart" href="'+courseLink('09.01')+'">'+t('Revisar acessos','Review permissions')+' ↗</a><a class="pyStart" href="'+courseLink('10.01')+'">'+t('Comparar custos','Compare costs')+' ↗</a><a class="pyStart" href="'+courseLink('11.01')+'">'+t('Desenhar a arquitetura','Design the architecture')+' ↗</a><a class="pyStart" href="'+courseLink('12.01')+'">'+t('Entregar o produto','Deliver the product')+' ↗</a>'+'</div>'+icon(0)+'</div><div class="planIntro"><p>'+t('O percurso sugerido segue a numeração. Depois do primeiro projeto, programação e SQL podem avançar em paralelo. Para estudar uma área isolada, consulte os pré-requisitos dela.','Follow the recommended order or start programming and SQL in parallel after the first project. To study an area on its own, check its prerequisites.')+'</p>'+autonomyGuide()+'<details class="material"><summary>'+t('Como estudar e avaliar os projetos','How to study and assess projects')+'</summary>'+guideNotes(method)+'</details>'+materials([...new Set(outline.flatMap(a=>a.files))])+'</div>'+catalog+'</section>'
 }
 if(['ingestion','processing','delivery','trust','security','infra','arch','product'].includes(area.key))return IngestCourse.page(key,crumbs)
 if(area.key==='storage'||area.key==='modeling')return SqlCourse.page(key,crumbs)
 if(area.key==='code')return PythonCourse.page(key,crumbs)
 if(area.key==='data')return Farol.page(key,crumbs)
 const u=findUnit(key),s=unitText(u),n=sequence.indexOf(u),isProject=key.startsWith('P')
 const label=fields[area.index][lang+1]
 const text=isProject?[t('Entrega','What to submit'),t('Teste de recuperação ou mudança de cenário','Recovery test or change of scenario'),t('Critérios de aceite','Acceptance criteria')]:[t('Prática guiada','Guided practice'),t('Agora tente sozinho','Try it yourself'),t('Confira antes de avançar','Check before moving on')]
 const previous=sequence[n-1],next=sequence[n+1]
 const nav=area.units.map(v=>'<a href="'+courseLink(v.id)+'" '+(v===u?'aria-current="page"':'')+'><span>'+v.id+'</span>'+unitText(v)[0]+'</a>').join('')
 const prereq=u.requires.map(relatedUnit).join(' + ')||t('Nenhum. Comece com os arquivos de exemplo.','None. Start with the sample files.')
 const more=guidedLinks[key]
 return crumbs+'<div class="study" style="--tone:'+tones[Math.floor(area.index/3)]+'"><aside><div class="sideTitle">'+label+'</div><div class="unit-index">'+nav+'</div><a class="mapLink" href="'+url('map')+'/area-'+area.key+'">'+t('Ver área no mapa','Locate on map')+' ↗</a></aside><article><div class="kicker">'+t('Plano de estudos','Study plan')+' · '+(isProject?t('Projeto ','Project '):t('Módulo ','Module '))+u.id+'</div><h1>'+s[0]+'</h1><p class="lead">'+s[1]+'</p><section class="prepare"><b>'+t('Antes de começar','Before you start')+'</b><p>'+prereq+'</p><p>'+environments[area.index][lang]+'</p>'+materials(area.files)+'</section>'+(isProject&&area.index>=3?independentCase(area.index)+'<details class="guideTask"><summary>'+t('Abrir roteiro e entregas do projeto','Open the project guide and deliverables')+'</summary>':'')+'<div class="instruction"><h2>'+text[0]+'</h2><p>'+s[2]+'</p><h2>'+text[1]+'</h2><p>'+s[3]+'</p></div><details class="criteria"><summary>'+text[2]+'</summary><p>'+s[4]+'</p></details>'+
 (isProject?(area.index>=3?'</details>':independentCase(area.index)):'')+
 (isProject?'<details class="material"><summary>'+t('Como avaliar a entrega','How to evaluate the submission')+'</summary>'+guideNotes(method.slice(2))+'</details>':'')+
 (more?'<p class="practice">'+t('Material relacionado','Related resource')+' · <a href="'+url(more)+'">'+p[more].title+' ↗</a></p>':'')+
 '<div class="nextUnit">'+(previous?'<div><small>'+t('Anterior','Previous')+'</small>'+relatedUnit(previous.id)+'</div>':'')+
 '<div><small>'+t('Sequência sugerida','Suggested next step')+'</small>'+(next?relatedUnit(next.id):'<a href="'+url('grade')+'">'+t('Revisar a formação','Review the curriculum')+'</a>')+'</div></div></article></div>'
}
function crumbsForGrade(area){
 return '<div class="crumb"><a href="'+url('home')+'">'+t('Início','Home')+'</a> / <a href="'+url('base')+'">'+t('Trilhas','Paths')+'</a> / <a href="'+url('grade')+'">'+t('Grade curricular','Curriculum')+'</a>'+(area?' / '+fields[area.index][1+lang]:'')+'</div>'
}
function searchGrade(words){
 if(!words[0])return ''
 return sequence.filter(u=>words.every(w=>norm([u.id,...u.pt.slice(0,2),...u.en.slice(0,2),Farol.topics[syllabus.data.units.indexOf(u)]||PythonCourse.topics[syllabus.code.units.indexOf(u)]||SqlLessons.topic[syllabus.storage.units.indexOf(u)]||ModelLessons.topic[syllabus.modeling.units.indexOf(u)]||IngestLessons.topics[syllabus.ingestion.units.indexOf(u)]||ProductLessons.topics[syllabus.product.units.indexOf(u)]||ArchLessons.topics[syllabus.arch.units.indexOf(u)]||CloudLessons.topics[syllabus.infra.units.indexOf(u)]||SecurityLessons.topics[syllabus.security.units.indexOf(u)]||QualityLessons.topics[syllabus.trust.units.indexOf(u)]||OpsLessons.topics[syllabus.delivery.units.indexOf(u)]||ProcessLessons.topics[syllabus.processing.units.indexOf(u)]||''].join(' ')).includes(w))).map(u=>'<a class="row" href="'+courseLink(u.id)+'"><div><small>'+((syllabus.data.units.includes(u)||syllabus.code.units.includes(u)||syllabus.storage.units.includes(u)||syllabus.modeling.units.includes(u)||syllabus.ingestion.units.includes(u)||syllabus.processing.units.includes(u)||syllabus.delivery.units.includes(u)||syllabus.trust.units.includes(u)||syllabus.security.units.includes(u)||syllabus.infra.units.includes(u)||syllabus.arch.units.includes(u)||syllabus.product.units.includes(u))?(u.id.startsWith('P')?t('Projeto interativo','Interactive project'):t('Aula interativa','Interactive lesson')):t('Plano de estudos','Study plan'))+' · '+u.id+'</small><h3>'+unitText(u)[0]+'</h3></div>'+arrow+'</a>').join('')
}

function independentCase(index){
 const item=fieldCases[index],step=progression[Math.floor(index/3)]
 return `<section class="brief"><div class="kicker">${t('Desafio sem roteiro','Independent challenge')} · ${step[1+lang]}</div><h2>${t('O que você responderia à equipe?','What would you tell the team?')}</h2>
 <blockquote>${item[lang]}</blockquote>
 ${index<3?'':'<p>'+t('Antes de abrir o roteiro, anote o que falta saber e qual decisão você tomaria com os dados de hoje.','Before opening the guide, write down what is missing and what you would decide with the available data.')+'</p>'}
 <details><summary>${t('Como revisar sua resposta','Review your answer')}</summary><p>${item[2+lang]}</p></details></section>`
}
function autonomyGuide(){
 return `<details class="material"><summary>${t('Como os projetos ficam mais difíceis','How projects get harder')}</summary><div class="progression">${progression.map(x=>`<div><b>${x[0]} · ${x[1+lang]}</b><p>${x[3+lang]}</p></div>`).join('')}</div></details>`
}


function skillGuide(key,kind){
 if(key==='02.01')return `<details class="skillGuide"><summary>${t('Nunca escreveu código? Comece aqui.','Never written code? Start here.')}</summary><p>${t('Dá para fazer a primeira conta sem instalar nada. Leia uma linha por vez. O sinal = dá um nome a um valor e print mostra o resultado. Execute antes de trocar os preços. Uma mensagem de erro é uma pista. Confira a linha indicada e tente de novo.','Try the first calculation without installing anything. Read one line at a time. The = sign names a value and print displays a result. Run before changing prices. Errors give clues. Check the indicated line and try again.')}</p></details>`
 const first=['05.01','06.01','07.01','08.01'].includes(key)
 if(!first&&kind!=='py')return ''
 return `<details class="skillGuide"><summary>${t('Antes de começar','Before you start')} · ${kind==='py'?t('Python básico','Basic Python'):t('Python e SQL nos exercícios','Python and SQL for exercises')}</summary>
 <p>${key==='07.01'?t('Comece pelo desenho, mesmo se nunca programou. Os arquivos vêm de','Start with the diagram even if you have never coded. The files come from')+' '+relatedUnit('P05')+'. ':''}${t('Para editar os exemplos, você vai usar variáveis, condições, funções e listas. Se nunca programou, comece por','You will use variables, conditions, functions and lists to edit the examples. New to Python? Start with')} ${relatedUnit('02.01')}.</p>
 <p>${t('Para revisar uma parte','For a refresher')} · ${relatedUnit('02.03')} · ${relatedUnit('02.04')} · ${relatedUnit('02.05')} · ${relatedUnit('03.01')}.</p>
 <pre>values = [80, 90]
for value in values:
    print(value)</pre>
 <p>${t('Os colchetes guardam uma lista. A linha com for pega um valor de cada vez. A linha recuada mostra primeiro 80 e depois 90. Nos exercícios, execute o exemplo antes de editá-lo.','Brackets hold a list. The for line takes one value at a time. The indented line prints 80 and then 90. Run the examples before editing them.')}</p>
 <p>${t('Quando aparecer <code>def</code>, você encontrou uma função, um trecho de código que ganha um nome. <code>if</code> testa uma condição e <code>return</code> devolve o resultado. <code>import</code> permite usar código que está em outro arquivo ou biblioteca.','The word <code>def</code> defines a function, a block of code with a name. <code>if</code> checks a condition and <code>return</code> gives back the result. <code>import</code> brings in code from another file or library.')}</p></details>`
}
