// An account backup contains marks, a bookmark, passed checks and review dates. Lab files are downloaded separately.
const Progress=(()=>{
 function validate(data){
  if(data?.format!=='open-data-study'||Object.keys(data).length!==2)throw Error('format')
  Notebook.validate(data.study)
  return data
 }
 async function backup(){
  const book=Learning.book
  if(!book)throw Error('session')
  await book.ready()
  if(book!==Learning.book)throw Error('session')
  return validate({format:'open-data-study',study:book.snapshot(true)})
 }
 function restore(data){
  if(!Learning.book)throw Error('session')
  return Learning.book.merge(validate(data).study,true)
 }
 function mount(footer){
  const book=Learning.book
  const controls=book?`
   <p>${t('O backup guarda o progresso, os acertos e as datas de revisão. Baixe seus arquivos e projetos separadamente.','The backup includes lesson progress, passed checks and review dates. Download files and projects separately.')}</p>
   <button type="button">${t('Baixar backup','Download backup')}</button>
   <label>${t('Importar backup','Import backup')} <input type="file" accept=".json,application/json"></label><div role="status"></div>
   <div class="importReview" hidden><strong></strong><p></p><button data-accept></button><button data-cancel></button></div>`:
   `<p>${t('Como visitante, você pode fazer as atividades sem salvar o progresso. Os rascunhos são temporários. Baixe seus arquivos antes de fechar a aba.','Guest progress isn’t saved. Drafts are temporary, so download any files you want to keep before closing this tab.')}</p>`
  footer.insertAdjacentHTML('beforeend',`<details class="transfer"><summary>${book?t('Backup e privacidade','Backup and privacy'):t('Dados no navegador','Browser storage')}</summary>
   ${controls}
   <p>${t('Quando você consulta o IBGE ou o Banco Mundial, o serviço recebe seu endereço IP e a consulta. Se preferir, use os arquivos da Farol para praticar sem acessar essas APIs.','Your browser contacts IBGE and the World Bank directly. These services receive your IP address and the public query. You can practice with Farol files without using these APIs.')}</p>
   <small>${t('Edição de 27/12/2026','December 27, 2026 edition')} · <a href="${portalRepo}/blob/main/ROADMAP.md">${t('Mudanças','Changes')}</a> · <a href="${portalRepo}/blob/main/LICENSE">${t('Licenças','Licenses')}</a></small></details>`)
  if(!book)return
  const root=footer.querySelector('.transfer'),message=root.querySelector('[role=status]')
  root.querySelector('button').onclick=async()=>{
   try{
    const a=document.createElement('a')
    const payload=await backup()
    if(!root.isConnected)return
    a.href=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}))
    a.download='open-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   }catch{message.textContent=t('Não foi possível gerar o backup. Tente novamente.','Couldn’t create the backup. Please try again.')}
  }
  const review=root.querySelector('.importReview'),accept=review.querySelector('[data-accept]'),cancel=review.querySelector('[data-cancel]')
  let candidate,selection=0
  const close=()=>{candidate=null;review.hidden=true;selection++}
  cancel.textContent=t('Cancelar','Cancel')
  cancel.onclick=()=>{close();root.querySelector('input').focus()}
  accept.textContent=t('Importar','Import')
  const failure=()=>{
   message.textContent=t('Não foi possível salvar o progresso. Confira o espaço disponível no navegador e tente de novo.','Couldn’t save your progress. Check your browser’s available storage and try again.')
  }
  accept.onclick=async()=>{
   if(!candidate||accept.disabled||book!==Learning.book)return
   accept.disabled=cancel.disabled=root.querySelector('input').disabled=true
   try{
    await restore(candidate)
    if(!root.isConnected)return
    close()
    message.textContent=t('Backup importado neste aparelho.','Backup imported on this device.')
    accept.disabled=cancel.disabled=root.querySelector('input').disabled=false
   }
   catch(err){failure(err);accept.disabled=cancel.disabled=root.querySelector('input').disabled=false;close()}
  }
  root.querySelector('input').onchange=async e=>{
   const f=e.target.files[0]
   if(!f)return
   e.target.value=''
   close()
   const current=selection
   message.textContent=''
   try{
    if(f.size>16384)throw Error()
    const b=validate(JSON.parse(await f.text()))
    if(selection!==current)return
            const count=Object.keys(b.study.units).length
    review.querySelector('strong').textContent=count===1?t('1 etapa','1 step'):count+t(' etapas',' steps')
    review.querySelector('p').textContent=t('Confira se o backup é seu. Para cada aula, vamos manter o progresso mais avançado.','Make sure this is your backup. For each lesson, we’ll keep the furthest step you reached on either device.')
    candidate=b;review.hidden=false;accept.focus()
   }catch{
    if(current===selection)message.textContent=t('Backup inválido. Selecione um arquivo JSON de progresso baixado do Open Data.',
      'Invalid backup. Choose a progress JSON file downloaded from Open Data.')
   }
  }
 }

 return {mount,backup,restore,validate}
})()
