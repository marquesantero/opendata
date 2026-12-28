// An account backup contains only lesson marks. Lab files are downloaded separately.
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
  return validate({format:'open-data-study',study:book.snapshot()})
 }
 function restore(data){
  if(!Learning.book)throw Error('session')
  return Learning.book.merge(validate(data).study,true)
 }
 function mount(footer){
  const book=Learning.book
  const controls=book?`
   <p>${t('A cópia contém apenas as marcações das aulas. Baixe seus arquivos e projetos separadamente.','The backup contains only lesson progress. Download files and projects separately.')}</p>
   <button type="button">${t('Baixar meu progresso','Download my progress')}</button>
   <label>${t('Restaurar uma cópia minha','Restore my backup')} <input type="file" accept=".json,application/json"></label><div role="status"></div>
   <div class="importReview" hidden><strong></strong><p></p><button data-accept></button><button data-cancel></button></div>`:
   `<p>${t('Como visitante, você pode fazer as atividades sem criar um histórico. Os rascunhos são temporários. Baixe os arquivos que quiser guardar antes de fechar a aba.','As a guest, you can practice without creating a study history. Drafts are temporary. Download any files you want to keep before closing this tab.')}</p>`
  footer.insertAdjacentHTML('beforeend',`<details class="transfer"><summary>${book?t('Meu progresso e privacidade','My progress and privacy'):t('Privacidade','Privacy')}</summary>
   ${controls}
   <p>${t('As consultas ao IBGE e ao Banco Mundial saem do seu navegador. Os serviços recebem o endereço IP e a consulta pública. Você pode praticar com os arquivos da Farol sem consultar essas APIs.','Your browser contacts IBGE and the World Bank directly. These services receive your IP address and the public query. You can practice with Farol files without using these APIs.')}</p>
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
   }catch{message.textContent=t('Não foi possível ler o armazenamento deste navegador.','Could not read this browser’s storage.')}
  }
  const review=root.querySelector('.importReview'),accept=review.querySelector('[data-accept]'),cancel=review.querySelector('[data-cancel]')
  let candidate,selection=0
  const close=()=>{candidate=null;review.hidden=true;selection++}
  cancel.textContent=t('Cancelar','Cancel')
  cancel.onclick=()=>{close();root.querySelector('input').focus()}
  accept.textContent=t('Combinar marcações','Merge progress')
  const failure=()=>{
   message.textContent=t('Confira o arquivo e o espaço disponível no navegador.','Check the backup file and available browser storage.')
  }
  accept.onclick=async()=>{
   if(!candidate||accept.disabled||book!==Learning.book)return
   accept.disabled=cancel.disabled=root.querySelector('input').disabled=true
   try{
    await restore(candidate)
    if(!root.isConnected)return
    close()
    message.textContent=t('Marcações combinadas neste aparelho.','Progress merged on this device.')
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
    review.querySelector('strong').textContent=Object.keys(b.study.units).length+t(' etapas',' steps')
    review.querySelector('p').textContent=t('Confira se a cópia é sua. Vamos manter a etapa mais avançada de cada aula.','Check that the backup is yours. We’ll keep your furthest step in each lesson.')
    candidate=b;review.hidden=false;accept.focus()
   }catch(err){if(current===selection)failure(err)}
  }
 }

 return {mount,backup,restore,validate}
})()
