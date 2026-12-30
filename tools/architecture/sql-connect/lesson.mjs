export function updateLesson(box,book,t,{unit,token,rule,engineering}){
  const label=stage=>[t("Ainda não comecei","Not started"),t("Comecei","Started"),t("Pratiquei","Practiced"),t("Concluí","Completed")][stage||0]
  const stage=Math.max(unit?.level||0,engineering?book.snapshot().units[box.dataset.unit]||0:0)
  const account=customElements.get('academy-enrollment')?.profile?.()
  const local=book.unsynced().includes(token)
  const status=box.querySelector('[role=status]'),send=box.querySelector('[data-lesson-sync]')
  const temporary=book.temporary()
  const saved=temporary?t('Só nesta aba. Baixe uma cópia antes de sair.','Only in this tab. Download a copy before leaving.'):
    account?.automatic&&account.syncState==='sync'?t('Salvando…','Saving…'):
    local?t('Salvo neste aparelho','Saved on this device'):account?.automatic?t('Progresso salvo','Progress saved'):t('Sincronizado','Synced')
  const key=box.dataset.unit,required=rule.required,passed=engineering?book.passed(key):{}
  const count=required.filter((k,i)=>unit?.passed.includes(k)||engineering&&passed[Notebook.criteria(key)[i]]).length
  const countText=required.length>1&&stage!==3?t(count+' de '+required.length+' verificações',count+' of '+required.length+' checks'):''
  status.textContent=[label(stage),countText,stage&&saved].filter(Boolean).join(' · ')
  send.hidden=!account?.sync||temporary||(!account.automatic&&!local)
  send.textContent=account?.automatic?t('Tentar novamente','Try again'):t('Sincronizar progresso','Sync progress')
  send.onclick=()=>account?.sync?.()
  const note=box.querySelector('.lessonSyncNote')
  note.hidden=!account?.syncNote||['ready','pending','synced','empty','sync'].includes(account.syncState)||!account.automatic&&!local
  note.textContent=note.hidden?'':t(...account.syncNote)
}
