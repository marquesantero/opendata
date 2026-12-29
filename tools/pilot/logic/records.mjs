// Only closed observations cross the file boundary. Never import text as a response.
export const modes={practice:'Ensaio fictício',review:'Revisão independente',observed:'Com participante'}
export const fields={
  result:['Resultado',{done:'Concluiu',partial:'Interrompeu ou deixou parte em aberto',technical:'Falha técnica'}],
  first:['Primeira ação',{read:'Leu ou fez anotações',guess:'Fez uma previsão',run:'Executou ou avançou',edit:'Editou',ask:'Pediu ajuda',other:'Outra ou não observada'}],
  help:['Maior ajuda usada',{none:'Sem ajuda',again:'Releitura pelo observador',hint:'Pista ou pergunta',answer:'Solução mostrada'}],
  block:['Principal dificuldade',{none:'Nenhuma observada',words:'Linguagem',navigation:'Localizar um controle',access:'Teclado ou leitor de tela',logic:'Entender a regra',state:'Acompanhar os valores',transfer:'Aplicar em outro caso',other:'Outra'}],
  reason:['Explicação da decisão',{alone:'Explicou sem ajuda',help:'Precisou de ajuda',miss:'Não conseguiu explicar',na:'Não observada'}]
}
const review={
  language:['Leitura no idioma escolhido',{clear:'Natural e clara',revise:'Rever vocabulário ou instruções'}],
  match:['Enunciado, controles e resultado',{clear:'Conferem',revise:'Há divergência'}],
  parity:['Comparação com o outro idioma',{clear:'Mesmas decisões e dificuldade',revise:'Rever equivalência',na:'Falta segunda leitura'}]
}
export const rubric=['Clareza da regra','Execução correta','Cobertura dos testes','Adaptação à mudança']
export function activities(plan,lang){
  return [...plan.tasks,...plan.units.map(u=>({
    id:u.id,unit:u.id,step:1,minutes:u.minutes,title:u.id+' · '+u.title[lang],
    [lang]:lang==='pt'?'Faça a aula inteira, incluindo as três partes. Pense em voz alta se quiser.':'Work through all three parts of the lesson. Feel free to think aloud.',
    key:u.criteria[lang]
  }))]
}
export const transferIds=['studio','garden']
export function questions(task,mode){
  const graded=/^P\d\d$/.test(task.id)||['ticket','lockers','desk','studio','garden'].includes(task.id)
  const scores=graded?rubric.map(s=>[s,{na:'Não observado',0:'0 · Sem evidência após tentativa',1:'1 · Com ajuda',2:'2 · Sem ajuda'}]):[]
  const transfer=transferIds.includes(task.id)?{
    exposure:['Já conhecia este problema?',{new:'Primeiro contato',seen:'Já conhecia',unknown:'Não foi possível confirmar'}],
    delay:['Quando recebeu a tarefa?',{today:'No mesmo encontro',three:'Três dias depois',other:'Outro intervalo'}]
  }:{}
  return {...fields,...transfer,...(mode==='review'?review:{}),...Object.fromEntries(scores.map((q,i)=>['s'+i,q]))}
}
export function grade(row){
  const scores=rubric.map((_,i)=>row['s'+i])
  if(!scores[0]||scores.includes('na')||row.result!=='done'||(row.exposure&&row.exposure!=='new'))return null
  const total=scores.reduce((a,n)=>a+Number(n),0)
  return {total,ready:row.help!=='answer'&&total>=7&&scores[1]==='2'&&scores[3]==='2'}
}
function requireThat(ok,message='Ficha inválida. Confira o arquivo original.'){
  if(!ok)throw Error(message)
}
function shape(o,names){
  requireThat(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===names.length&&names.every(k=>Object.hasOwn(o,k)))
}
export function validate(r,pilot,plan){
  shape(r,['format','revision','edition','mode','lang','code','consent','rows'])
  requireThat(r.format==='logic-1'&&r.revision===pilot.revision&&r.edition===pilot.edition,'Confira a edição e a revisão do piloto.')
  requireThat(Object.keys(modes).includes(r.mode)&&['pt','en'].includes(r.lang)&&r.consent===true)
  requireThat(typeof r.code==='string'&&/^[a-f0-9]{24}$/.test(r.code))
  const tasks=activities(plan,r.lang), seen=new Set()
  requireThat(Array.isArray(r.rows)&&r.rows.length>0&&r.rows.length<=tasks.length)
  for(const row of r.rows){
    const task=tasks.find(t=>t.id===row?.id)
    requireThat(task&&!seen.has(row.id))
    if(transferIds.includes(row.id))requireThat(!transferIds.some(id=>seen.has(id)),'Use apenas uma das duas tarefas de transferência por ficha.')
    seen.add(row.id)
    const qs=questions(task,r.mode)
    shape(row,['id','work','wait',...Object.keys(qs)])
    for(const t of [row.work,row.wait])requireThat(Number.isInteger(t)&&t>=0&&t<=86400,'Confira o tempo da atividade.')
    requireThat(row.work>0||row.result==='technical','Registre o tempo ativo antes de concluir.')
    for(const [k,[,options]] of Object.entries(qs))requireThat(Object.keys(options).includes(row[k]))
    if(row.help==='none')requireThat(row.reason!=='help'&&!rubric.some((_,i)=>row['s'+i]==='1'),'Confira a ajuda registrada.')
  }
  return r
}
function median(times){
  const ordered=times.slice().sort((a,b)=>a-b),i=Math.floor(times.length/2)
  return Math.round((ordered[i]+ordered[times.length-1-i])/2)
}
export function summary(records,pilot,plan){
  requireThat(records.length>=3,'Selecione pelo menos três fichas distintas.')
  const {mode,lang}=validate(records[0],pilot,plan),seen=new Set()
  for(const r of records){
    validate(r,pilot,plan)
    requireThat(r.lang===lang&&r.mode===mode,'Separe as fichas por idioma e modalidade.')
    requireThat(!seen.has(r.code),'Use só a cópia mais recente de cada ficha.')
    seen.add(r.code)
  }
  const lines=[modes[mode]+' · '+lang.toUpperCase()+' · '+pilot.edition+' · '+pilot.revision.slice(0,10),
    'Uso interno · '+records.length+' fichas. Mínimo de três observações por recorte.',
    'Medianas em segundos. Apenas unidades completas entram nos tempos dos módulos.']
  const tasks=activities(plan,lang)
  for(const task of tasks){
    const isTransfer=transferIds.includes(task.id)
    const periods=isTransfer?Object.entries(questions(task,mode).delay[1]):[['','']]
    for(const [delay,label] of periods){
      const rows=records.flatMap(r=>r.rows.filter(x=>x.id===task.id&&(!isTransfer||x.exposure==='new'&&x.delay===delay)))
      if(rows.length<3)continue
      const done=rows.filter(r=>r.result==='done')
      lines.push('\n'+task.title+(label?' · primeiro contato · '+label:'')+' · '+done.length+'/'+rows.length+' concluíram · '+rows.filter(r=>r.result==='technical').length+' falhas técnicas')
      if(done.length>=3){
        lines.push('Tempo ativo '+median(done.map(x=>x.work))+' s · espera '+median(done.map(x=>x.wait))+' s · '+done.filter(x=>x.help==='none'&&x.reason==='alone').length+' concluíram e explicaram sem ajuda')
        const scores=done.map(grade).filter(Boolean)
        if(scores.length>=3)lines.push('Critério da rubrica atingido em '+scores.filter(g=>g.ready).length+' de '+scores.length+' avaliações completas.')
      }
      for(const k of ['block','language','match','parity']){
        const options=questions(task,mode)[k]?.[1]||{}
        for(const [v,label] of Object.entries(options)){
          const count=rows.filter(r=>r[k]===v).length
          if(count>=3&&v!=='none')lines.push((k==='block'?'Dificuldade':review[k][0])+' · '+label+' ('+count+')')
        }
      }
    }
  }
  for(const project of plan.units.filter(u=>u.id.startsWith('P'))){
    const code=project.id.slice(1)
    const units=plan.units.filter(u=>u.id.startsWith(code+'.')||u===project)
    const times=[]
    for(const r of records){
      const rows=units.map(u=>r.rows.find(x=>x.id===u.id))
      if(rows.every(x=>x?.result==='done'))times.push(rows.reduce((sum,x)=>sum+x.work,0))
    }
    if(times.length>=3)lines.push('\nL'+code+' · '+times.length+' módulos completos · mediana ativa '+median(times)+' s · previsão editorial '+units.reduce((n,u)=>n+u.minutes,0)+' min')
  }
  return lines.join('\n')
}
