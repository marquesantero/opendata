// Closed vocabulary. Never store code, URLs, names, dates, free text or click logs.
const Records=(()=>{
 const profiles={python:'Iniciante em Python',sql:'Planilhas e SQL',replay:'Operação de pipelines'}
 const evidence={na:'Não observado',absent:'Ausente',partial:'Parcial',shown:'Demonstrado'}
 const navigation={na:'Não observado',alone:'Sem ajuda',help:'Com ajuda',miss:'Não conseguiu'}
 const fields={
  first:['Primeira ação',{search:'Busca',paths:'Trilhas ou grade',lab:'Laboratório',library:'Biblioteca',code:'Editor ou dados',other:'Outra',na:'Não observada'}],
  block:['Maior dificuldade',{none:'Nenhuma observada',find:'Encontrar a atividade',words:'Entender o enunciado',access:'Teclado ou leitura da tela',connection:'Carregamento',syntax:'Sintaxe',rule:'Regra do caso',other:'Outra'}],
  help:['Maior ajuda usada',{none:'Sem ajuda',site:'Pista do portal',repeat:'Releitura da tarefa',hint:'Pergunta do observador',solution:'Solução mostrada'}],
  result:['Resultado',evidence],failure:['Teste de falha',evidence],repeat:['Reprodução',evidence],decision:['Justificativa da decisão',evidence],
  library:['Módulo e volta à aula',navigation],link:['Link em janela privada',navigation],
  lesson:['Concluiu as quatro partes de 02.01',navigation],filter:['Filtrou vendas em 03.01',navigation],
  returnPath:['Como reencontrou a aula',{na:'Não observado',search:'Busca interna',paths:'Trilhas ou grade',library:'Biblioteca',link:'Link direto',other:'Outro caminho',miss:'Não encontrou'}],
  resume:['Retomou a atividade',navigation],
  discovery:['Dificuldade com o link',{na:'Não observado',none:'Nenhuma',portal:'Busca interna',target:'Destino incorreto',external:'Busca externa relatada',preview:'Prévia relatada'}],
  agreement:['Segunda avaliação',{na:'Sem segunda leitura',same:'Concordância',different:'Revisar divergência'}]
 }
 const base=['first','block','help','result','failure','repeat','decision','agreement']
 const keys=(profile,i)=>[...base,...(i===0?['library','link','discovery',...(profile==='python'?['lesson','filter']:[])]:i===2?['returnPath','resume']:[])]
 const states={correct:'Primeiro acerto',ended:'Sem acerto',technical:'Falha técnica',skipped:'Não realizada'}
 const check=(ok,msg='Ficha inválida. Confira o arquivo original.')=>{if(!ok)throw Error(msg)}
 const shape=(o,names)=>check(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===names.length&&names.every(k=>Object.hasOwn(o,k)))
 const number=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max
 function validate(r,config){
  shape(r,['format','revision','edition','mode','token','profile','language','consent','delay','stages'])
  check(r.format==='od-pilot-1'&&r.edition===config.edition&&r.revision===config.revision,'Use a mesma edição e o mesmo commit da primeira sessão.')
  check(r.consent===true&&['pt','en'].includes(r.language)&&['practice','observed'].includes(r.mode)&&Object.hasOwn(profiles,r.profile)&&typeof r.profile==='string')
  check(typeof r.token==='string'&&/^[a-f0-9]{24}$/.test(r.token))
  check(Array.isArray(r.stages)&&(r.stages.length===2?r.delay==='pending':r.stages.length===3&&['three','other'].includes(r.delay)))
  r.stages.forEach((s,i)=>{
   const list=keys(r.profile,i)
   shape(s,['step','state','work','wait','attempts',...list])
   check(s.step==='ABC'[i]&&typeof s.state==='string'&&Object.hasOwn(states,s.state))
   check(number(s.work,86400)&&number(s.wait,86400)&&number(s.attempts,999))
   for(const key of list)check(typeof s[key]==='string'&&Object.hasOwn(fields[key][1],s[key]))
   if(s.state==='skipped')check(!s.work&&!s.wait&&!s.attempts&&s.help==='none'&&s.block==='none'&&list.filter(k=>!['help','block'].includes(k)).every(k=>s[k]==='na'))
   if(s.state==='correct')check(s.attempts>0&&s.result==='shown','O acerto exige ao menos uma tentativa e resultado demonstrado.')
   else check(s.result!=='shown','Se o resultado foi demonstrado, registre o primeiro acerto.')
   if(s.state==='technical')check(s.result==='na','Falha técnica impede avaliar o resultado.')
  })
  return r
 }
 function group(records,config){
  check(records.length>0,'Selecione as fichas.')
  const ids=new Set()
  for(const r of records){
   validate(r,config)
   check(r.mode===records[0].mode,'Separe os ensaios das observações.')
   check(!ids.has(r.token),'Há duas fichas da mesma sessão. Use apenas a mais completa.')
   ids.add(r.token)
  }
  return records
 }
 function report(records,config){
  group(records,config)
  check(records.length>=3,'Reúna ao menos três fichas distintas para gerar o resumo interno.')
  const out=['# Open Data · '+(records[0].mode==='practice'?'ENSAIO FICTÍCIO':'Observação com consentimento'),
   '',config.edition+' · '+config.revision.slice(0,10)+' · '+records.length+' fichas distintas',
   '','Uso interno. Os perfis resolvem tarefas diferentes. As contagens gerais descrevem a sessão. Compare tempos apenas dentro da mesma atividade e idioma.']
  const count=(rows,fn)=>rows.filter(fn).length
  const active=s=>s&&s.state!=='skipped'
  const valid=s=>active(s)&&s.state!=='technical'
  const independent=s=>valid(s)&&s.state==='correct'&&s.help==='none'
  const range=values=>Math.min(...values)+'–'+Math.max(...values)
  const timed=(rows,label)=>{
   if(rows.length<3)return
   out.push('- '+label+' · n='+rows.length+' · trabalho '+range(rows.map(s=>s.work))+' s · espera '+range(rows.map(s=>s.wait))+' s')
  }
  for(const [i,name] of ['Primeira atividade','Outro caso no mesmo dia','Retorno em três dias'].entries()){
   const cohort=records.filter(r=>i<2||r.delay==='three')
   const rows=cohort.map(r=>r.stages[i])
   const assessed=rows.filter(valid)
   out.push('','## '+name,'','- Previstas no grupo · '+rows.length+' · sem realização · '+count(rows,s=>!active(s))+' · falha técnica · '+count(rows,s=>s.state==='technical'),
    '- Acerto sem ajuda · '+count(assessed,independent)+' de '+assessed.length+' tentadas sem impedimento técnico',
    '- Com alguma ajuda · '+count(assessed,s=>s.help!=='none')+' · resultado correto sem justificativa demonstrada · '+count(assessed,s=>s.state==='correct'&&s.decision!=='shown'))
   for(const key of ['result','failure','repeat','decision']){
    out.push('- '+fields[key][0]+' · '+Object.entries(evidence).map(([k,v])=>v+' '+count(assessed,s=>s[key]===k)).join(' · '))
   }
   if(assessed.length>=3){
    for(const key of ['first','help']){
     const counts=Object.entries(fields[key][1]).map(([k,v])=>v+' '+count(assessed,s=>s[key]===k))
     out.push('- '+fields[key][0]+' · '+counts.join(' · '))
    }
    out.push('- Tentativas até encerrar · '+range(assessed.map(s=>s.attempts)))
   }
   out.push('- Divergências entre avaliadores · '+count(rows,s=>s.agreement==='different'))
   for(const profile of Object.keys(profiles))for(const language of ['pt','en']){
    const subset=cohort.filter(r=>r.profile===profile&&r.language===language).map(r=>r.stages[i])
    const label=profiles[profile]+' · '+language.toUpperCase()
    for(const block of Object.keys(fields.block[1])){
     if(!['none','other'].includes(block)&&count(subset,s=>s.block===block)>=2)
      out.push('- Revisar nesta atividade · '+label+' · '+fields.block[1][block])
    }
    timed(subset.filter(independent),label+' · primeiro acerto sem ajuda')
    timed(subset.filter(s=>s.state==='correct'&&s.help!=='none'),label+' · primeiro acerto com ajuda')
   }
  }
  const paired=records.filter(r=>r.delay==='three'&&valid(r.stages[1])&&valid(r.stages[2]))
  out.push('','## Continuidade','','- Sem ficha de retorno · '+count(records,r=>r.delay==='pending')+' · outro intervalo · '+count(records,r=>r.delay==='other'),
   '- Acerto sem ajuda em B e C · '+count(paired,r=>independent(r.stages[1])&&independent(r.stages[2]))+' de '+paired.length+' pares avaliáveis')
  for(const [key,i] of [['library',0],['link',0],['lesson',0],['filter',0],['resume',2],['returnPath',2],['discovery',0]]){
   const rows=records.filter(r=>(i!==2||r.delay==='three')&&r.stages[i]?.[key]!==undefined&&r.stages[i][key]!=='na')
   if(rows.length>=3)out.push('- '+fields[key][0]+' · '+Object.entries(fields[key][1]).filter(([k])=>k!=='na').map(([k,v])=>v+' '+count(rows,r=>r.stages[i][key]===k)).join(' · '))
  }
  return out.join('\n')+'\n'
 }
 return {profiles,fields,keys,states,validate,report}
})()
