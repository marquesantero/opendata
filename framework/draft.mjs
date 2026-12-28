import {el,link,status} from './dom.mjs'

// A draft is a download. There is no write API or server-side user state.
export function draft({type,source,lang,markdown,t,signal}){
  const panel=el('details','draft',el('summary','',t('Criar prática com este exemplo','Create a practice from this example')))
  const form=el('form','draftFields'),result=status()
  const fields={}
  function field(name,label,options={}){
    const input=el('input')
    Object.assign(input,{name,required:true,maxLength:160,...options})
    fields[name]=input
    const container=el('label','',label,input)
    form.append(container)
  }
  field('id',t('Código da unidade','Unit ID'),{pattern:'([0-9]{2}[.][0-9]{2}|P[0-9]{2})',placeholder:'04.01',title:'04.01 / P02'})
  field('minutes',t('Duração em minutos','Duration in minutes'),{type:'number',min:'1',max:'600',value:'10'})
  for(const k of ['pt','en']){
    const suffix=' · '+k.toUpperCase()
    field('title'+k,t('Título','Title')+suffix,{lang:k})
    field('criteria'+k,t('O que o aluno precisa demonstrar?','What should the learner demonstrate?')+suffix,{lang:k})
  }
  const submit=el('button','btn',t('Baixar rascunho','Download draft'))
  form.append(submit,result)
  panel.append(el('p','',t('Você recebe os dois textos, as atividades e um trecho para o manifesto. Nada é gravado no curso.','Get both lesson texts, activities and a manifest entry. This leaves the course unchanged.')),form)
  form.oninput=()=>result.replaceChildren()
  form.onsubmit=async e=>{
    e.preventDefault()
    const data=Object.fromEntries(Object.entries(fields).map(([key,input])=>[key,input.value.trim()]))
    if(Object.values(data).some(x=>!x)){
      result.textContent=t('Preencha todos os campos.','Complete all fields.')
      return
    }
    submit.disabled=true
    try{
      const other=lang==='pt'?'en':'pt'
      const [{kitZip},response]=await Promise.all([import('./zip.mjs'),fetch('content/'+other+'/examples/'+type+'.json',{signal,credentials:'omit',redirect:'error',mode:'same-origin'})])
      if(!response.ok)throw Error('missing')
      const translation=await response.json()
      if(signal.aborted)return
      const unit={id:data.id,title:{pt:data.titlept,en:data.titleen},minutes:Number(data.minutes),requires:[],status:'draft',criteria:{pt:data.criteriapt,en:data.criteriaen}}
      const content={
        'unit.json':JSON.stringify(unit,null,2)+'\n',
        [unit.id+'/blocks.json']:JSON.stringify(source,null,2)+'\n',
        [unit.id+'/'+lang+'.md']:markdown+'\n',
        [unit.id+'/'+other+'.md']:translation.markdown+'\n'
      }
      const url=URL.createObjectURL(kitZip(content))
      const a=link('',url)
      a.download='Open-Data-'+unit.id+'-'+type+'.zip'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(url),30000)
      result.textContent=t('Rascunho pronto. Revise os textos e os critérios antes de adicioná-lo ao curso.','Draft ready. Review the texts and criteria before adding it to the course.')
    }catch{if(!signal.aborted)result.textContent=t('Não foi possível montar os dois idiomas. Tente de novo.','Could not load both languages. Try again.')}
    finally{submit.disabled=false}
  }
  return panel
}
