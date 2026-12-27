// Only portal keys and the two local ingestion checkpoints belong in a backup.
const Progress=(()=>{
 const validKey=k=>/^open-data\.(?:farol\.1|(?:code\.v1|sql\.v1|ingestion\.1|study\.1)\.[a-zA-Z0-9._-]{1,100})$/.test(k)
 const currencies=['BRL','USD']
 function read(){
  return Object.fromEntries(Object.keys(localStorage).filter(validKey).map(k=>[k,localStorage.getItem(k)]))
 }
 function validate(b){
  if(b?.format!=='opendata-1'||b.values?.constructor!==Object||b.files?.constructor!==Object)throw Error()
  for(const [k,v] of Object.entries(b.values)){
   if(!validKey(k)||typeof v!=='string'||v.length>1000000)throw Error()
   if(k==='open-data.farol.1'||k.endsWith('p12-release')||/proof-v2(-en)?$/.test(k)&&v){
    const obj=JSON.parse(v)
    if(obj?.constructor!==Object||Object.hasOwn(obj,'__proto__'))throw Error()
   }
   if(/\.variant/.test(k)&&!/^\d$/.test(v))throw Error()
  }
  for(const [key,f] of Object.entries(b.files)){
   if(!currencies.includes(key)||typeof f?.name!=='string'||typeof f.raw!=='string'||!f.raw.trim()||new TextEncoder().encode(f.raw).length>262144)throw Error()
   const count=f.raw.replace(/\r?\n$/,'').split(/\r?\n/).length
   if(count>1000||!Number.isInteger(f.attempt)||f.attempt<1||f.attempt>10||!Number.isInteger(f.pos)||f.pos<0||f.pos>count||f.attempt>1&&f.pos!==count)throw Error()
   if(f.currency!=null&&!currencies.includes(f.currency))throw Error()
  }
  return b
 }
 async function backup(){
  await loadWorkshops()
  const files={}
  for(const key of currencies){
   const f=await IngestBench.operate('read',null,null,key)
   if(f){
    const {name,raw,attempt,pos,currency}=f
    files[key]={name,raw,attempt,pos,currency}
   }
  }
  return validate({format:'opendata-1',values:read(),files})
 }
 async function restore(b){
  validate(b)
  await loadWorkshops()
  const old=read(),added=[]
  // Never replace a live file, or trust derived data from a backup.
  try{
   for(const [key,f] of Object.entries(b.files)){
    const live=await IngestBench.operate('read',null,null,key)
    if(live){
     if(live.raw===f.raw&&live.pos===f.pos&&live.attempt===f.attempt&&live.currency===f.currency)continue
     throw Error('conflict')
    }
    const record={key}
    record.state=await IngestBench.operate('new',{name:f.name,text:f.raw,currency:f.currency},undefined,key)
    added.push(record)
    while(record.state.pos<f.pos){
     const d=record.state
     record.state=await IngestBench.operate(f.pos===d.total?'all':'commit',null,d.revision,key)
    }
    if(record.state.pos!==f.pos)throw Error()
    while(record.state.attempt<f.attempt)record.state=await IngestBench.operate('replay',null,record.state.revision,key)
   }
   for(const [key,value] of Object.entries(b.values))localStorage.setItem(key,value)
  }catch(err){
   for(const key of Object.keys(b.values))if(!Object.hasOwn(old,key))localStorage.removeItem(key)
   for(const [key,value] of Object.entries(old))if(localStorage.getItem(key)!==value)localStorage.setItem(key,value)
   for(const {state,key} of added)await IngestBench.operate('delete',null,state.revision,key)
   throw err
  }
 }
 function mount(footer){
  footer.insertAdjacentHTML('beforeend',`<details class="transfer"><summary>${t('Meu progresso e privacidade','My progress and privacy')}</summary>
   <p>${t('A cópia inclui rascunhos, respostas salvas e arquivos da bancada de ingestão. Guarde-a em local privado. Baixe os projetos e resultados temporários em separado.','The backup includes drafts, saved answers and ingestion workbench files. Keep it private. Download projects and temporary results separately.')}</p>
   <button type="button">${t('Baixar meu progresso','Download my progress')}</button>
   <label>${t('Restaurar uma cópia minha','Restore my backup')} <input type="file" accept=".json,application/json"></label><div role="status"></div>
   <p>${t('As consultas ao IBGE e ao Banco Mundial saem do seu navegador. Os serviços recebem o endereço IP e a consulta pública. Você pode praticar com os arquivos da Farol sem consultar essas APIs.','Your browser contacts IBGE and the World Bank directly. These services receive your IP address and the public query. You can practice with Farol files without using these APIs.')}</p>
   <small>${t('Edição de 27/12/2026','December 27, 2026 edition')} · <a href="${portalRepo}/blob/main/ROADMAP.md">${t('Mudanças','Changes')}</a> · <a href="${portalRepo}/blob/main/LICENSE">${t('Licenças','Licenses')}</a></small></details>`)
  const root=footer.querySelector('.transfer'),message=root.querySelector('[role=status]')
  root.querySelector('button').onclick=async()=>{
   try{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(await backup())],{type:'application/json'}))
    a.download='open-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   }catch{message.textContent=t('Não foi possível ler o armazenamento deste navegador.','Could not read this browser’s storage.')}
  }
  root.querySelector('input').onchange=async e=>{
   const f=e.target.files[0]
   if(!f)return
   e.target.value=''
   try{
    if(f.size>16000000)throw Error()
    const b=validate(JSON.parse(await f.text()))
    if(!confirm(t('Restaurar apenas uma cópia sua? Rascunhos com a mesma chave serão substituídos e a página será recarregada.','Only restore your own backup. Replace matching drafts and reload this page?')))return
    await restore(b);location.reload()
   }catch(err){message.textContent=err.message==='conflict'?t('Já existe outra carga nessa bancada. Preserve-a e use outro perfil de navegador.','This workbench has another file. Keep it and use a different browser profile.'):t('Confira o arquivo e o espaço disponível no navegador.','Check the backup file and available browser storage.')}
  }
 }
 return {mount,backup,restore,validate}
})()
