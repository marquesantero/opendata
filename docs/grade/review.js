const Review=(()=>{
 const projects=['P03','P06','P09','P12']
 const storage='open-data.study.2.review-'
 const read=(key,initial='')=>{try{return sessionStorage.getItem(storage+key)??initial}catch{return initial}}
 const save=(key,value)=>{try{sessionStorage.setItem(storage+key,value);return true}catch{return false}}
 const interval=3*86400000
 function due(){
  const today=projects.filter(k=>Learning.book?.due(k)>0&&Learning.book?.due(k)<=Date.now())
  if(!today.length)return ''
  return '<p class="bridge">'+t('Hora de tentar outra amostra. ','Time to try a fresh sample. ')+today.map(relatedUnit).join(' · ')+'</p>'
 }
 const scenario=(...args)=>ReviewCases.scenario(...args)
 function csv(q){
  // Only synthetic records with fixed identifiers and numeric fields are exported.
  return [q.columns,...q.rows].map(row=>row.join(',')).join('\r\n')+'\r\n'
 }
 function libraryLab(box,q,name){
  const panel=box.querySelector('.caseLab'),editor=panel.querySelector('textarea')
  const button=panel.querySelector('button'),out=panel.querySelector('[aria-live]')
  const starter='SELECT * FROM loans\nWHERE loan_id = 9001\nORDER BY version DESC'
  editor.value=read(name+'-sql',starter)
  editor.oninput=()=>{
   save(name+'-sql',editor.value)
   out.textContent=''
  }
  // Only the generated library rows are part of setup. The editable query is
  // passed separately to the same isolated DuckDB worker used by the course.
  const values=q.rows.map(([id,branch,reader,version,state])=>`(${id},'${branch}',${reader},${version},'${state}')`)
  const setup='CREATE TABLE loans AS SELECT * FROM (VALUES '+values.join(',')+') AS l('+q.columns.join(',')+');'
  button.onclick=async()=>{
   const sql=editor.value
   button.disabled=true
   out.textContent=t('Executando…','Running…')
   const fallback=t('Não foi possível concluir a consulta. Tente uma consulta menor ou use o CSV.','Could not finish the query. Try a shorter query or use the CSV.')
   try{
    const run=await SqlEngine.run({sql,setup,files:{}})
    if(editor.value!==sql||!panel.isConnected)return
    if(!run.result){out.textContent=run.message||fallback;return}
    const {columns,rows}=run.result
    out.textContent=rows.length>20?t('Primeiras 20 linhas','First 20 rows'):rows.length?t('Resultado','Result'):t('Nenhuma linha.','No rows.')
    if(rows.length)out.insertAdjacentHTML('beforeend',SqlCourse.table({columns,rows:rows.slice(0,20)}))
   }catch{out.textContent=fallback}
   finally{button.disabled=false}
  }
 }
 function draw(box,key,v,large=false){
  const {count,heading}=ReviewCases
  const q=large?ReviewCases.library(key):scenario(key,v),name=key+'-'+q.v+'-'+lang
  const sample=large?t('261 eventos','261 events'):t('Amostra','Sample')+' '+(v+1)+' / '+count
  const next=large?v:(v+1)%count
  const choices=q.options.map((_,j)=>(j+Math.floor(v/4)+Number(key.slice(1))+[1,3,0,2][v%4])%q.options.length)
  const label=projects.includes(key)?t('Revisão do bloco','Block review'):t('Outro cenário','Another scenario')
  const moneyColumns=new Set(['amount','cost','bank','report'])
  const currency=q.columns.some(k=>moneyColumns.has(k))?' · '+CaseFormat.currency(lang):''
  box.innerHTML=`<summary>${label} · ${q.title}</summary>
   <div class="caseTools"><b>${key} · ${sample}</b>
   ${!large&&projects.includes(key)?'<button type="button" data-library>'+t('Bibliotecas · 261 linhas','Libraries · 261 rows')+'</button>':''}
   <button type="button" data-csv>${t('Baixar CSV','Download CSV')}</button></div>
   ${q.context?'<p>'+q.context+'</p>':''}
   ${q.story?'<p>'+q.story+'</p>':''}
   ${large?'<p>'+t('Use o CSV completo em uma planilha, em SQL ou em Python. O arquivo é o mesmo nos quatro projetos.','Use the full CSV in a spreadsheet, SQL or Python. All four projects use the same file.')+'</p>':''}
   <div class="caseGrid" tabindex="0" role="region" aria-label="${t('Dados da amostra','Sample data')}"><table><caption>${large?t('Primeiras 6 de 261 linhas','First 6 of 261 rows'):t('Dados da amostra','Sample data')}${currency}</caption>
   <thead><tr>${q.columns.map(k=>'<th scope="col">'+heading(k)+'</th>').join('')}</tr></thead>
   <tbody>${(large?q.rows.slice(0,6):q.rows).map(row=>'<tr>'+row.map(x=>'<td>'+(x??'—')+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
   ${large?`<details class="caseLab"><summary>${t('Consultar as 261 linhas em SQL','Query all 261 rows in SQL')}</summary>
    <p>${t('A tabela loans contém os 261 eventos. Execute a consulta para ver um reenvio. Depois, altere o SQL para responder à pergunta. Cada execução começa com a tabela original.','The loans table contains all 261 events. Run the query to see a replay. Then edit the SQL to answer the question. Each run starts with the original table.')}</p>
    <textarea rows="6" spellcheck="false" maxlength="12000" aria-label="SQL"></textarea>
    <button type="button" data-library-run>${t('Executar SQL','Run SQL')}</button>
    <div aria-live="polite"></div></details>`:''}
   <label><strong>${q.ask}</strong><input inputmode="numeric" type="number" min="0" step="1"></label>
   <fieldset><legend>${t('O que você decide?','What would you do?')}</legend>
   ${choices.map(j=>'<label><input type="radio" name="review-'+key+'" value="'+j+'"><span>'+q.options[j]+'</span></label>').join('')}</fieldset>
   <label>${q.prompt}<textarea data-reason rows="3" maxlength="2000"></textarea></label>
   <small>${t('A conta e a decisão têm correção automática. Compare seu texto com o exemplo depois de responder.','The number and decision are checked automatically. Compare your reasoning with the example after you answer.')}</small>
   <div class="odChoices"><button type="button" data-verify>${t('Conferir resposta','Check answer')}</button><button type="button" data-new>${large?t('Voltar às amostras curtas','Back to short samples'):t('Outra amostra','Try another sample')}</button></div>
   <div role="status"></div><div class="caseExamples" hidden></div>`
  if(large)libraryLab(box,q,name)
  const note=box.querySelector('[data-reason]'),amount=box.querySelector('[type=number]'),out=box.querySelector('[role=status]')
  const examples=box.querySelector('.caseExamples')
  const old=read(name)
  if(old)try{
   const draft=JSON.parse(old)
   if(typeof draft.note==='string')note.value=draft.note.slice(0,2000)
   amount.value=draft.amount
   for(const r of box.querySelectorAll('[type=radio]'))r.checked=r.value===draft.choice
  }catch{}
  function selected(){return box.querySelector('[type=radio]:checked')?.value}
  box.oninput=e=>{
   if(e.target.closest('.caseLab'))return
   out.textContent=''
   examples.hidden=true
   save(name,JSON.stringify({note:note.value,amount:amount.value,choice:selected()}))
  }
  box.querySelector('[data-csv]').onclick=()=>{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([csv(q)],{type:'text/csv;charset=utf-8'}))
   a.download=large?'Open-Data-library.csv':'Open-Data-'+key+'-'+String(v+1).padStart(2,'0')+'.csv'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  const library=box.querySelector('[data-library]')
  if(library)library.onclick=()=>{
   draw(box,key,v,true)
   box.querySelector('summary').focus()
  }
  box.querySelector('[data-new]').onclick=()=>{
   save(key+'-sample',next)
   draw(box,key,next)
   box.querySelector('summary').focus()
  }
  let credited=null
  box.querySelector('[data-verify]').onclick=()=>{
   if(!amount.value||selected()===undefined||!note.value.trim()){
    out.textContent=t('Informe o valor, escolha uma ação e explique o motivo.','Enter a value, choose an action and explain why.')
    return
   }
   const rightNumber=amount.valueAsNumber===q.expected,rightChoice=Number(selected())===q.choice
   if(!rightNumber||!rightChoice){
    const msg=rightNumber?t('A conta confere. Reveja a decisão.','The number matches. Reconsider your decision.'):
     rightChoice?t('A decisão faz sentido. Confira a conta.','Your decision fits. Check the calculation.'):
      t('Reveja a conta e a decisão.','Check both the calculation and your decision.')
    out.innerHTML='<p>'+msg+' '+q.hint+'</p>'+relatedUnit(q.link)
    return
   }
   save(key+'-sample',next)
   let reminder=''
   if(projects.includes(key)){
    const book=customElements.get('academy-enrollment')?.profile?.().restore?null:Learning.book
    if(book&&credited!==book)book.schedule(key,Date.now()+interval)
    credited=book
    reminder=book?t(' A próxima revisão está em Meu aprendizado.',' Your next review is in My learning.'):
     t(' Tente outra amostra daqui a três dias.',' Try another sample in three days.')
   }
   out.textContent=t('A conta e a decisão conferem. Agora compare as justificativas.','The number and decision match. Now compare the explanations.')+reminder
   examples.hidden=false
   examples.innerHTML=`<p><strong>${t('Parcial','Partial')}</strong><br>${q.partial}</p>
    <p><strong>${t('Demonstrado','Demonstrated')}</strong><br>${q.why}</p>
    ${large?`<details class="caseAnswer"><summary>${t('Conferir com SQL','Check with SQL')}</summary>
    <p>${key==='P03'?t('DISTINCT conta o empréstimo uma vez, mesmo com devoluções.','DISTINCT counts each loan once, even after returns.'):t('Aqui só há empates entre cópias idênticas. Se a mesma versão trouxesse estados diferentes, seria preciso isolar o conflito antes de escolher uma linha.','Here all ties are exact copies. If one version had conflicting states, we would need to isolate that conflict before choosing a row.')}</p>
    <pre tabindex="0">${ReviewCases.solution(key)}</pre></details>`:''}
    <p>${t('Seu texto aponta uma evidência, explica a regra e diz o que fazer em seguida?','Does your answer cite evidence, explain the rule and say what happens next?')}</p>`
  }
 }
 function mount(key){
  if(!/^P(0[1-9]|1[012])$/.test(key))return
  const article=main.querySelector('.study article')
  if(!article)return
  const box=document.createElement('details')
  box.className='odCase reviewCase'
  article.insertBefore(box,article.querySelector(':scope > .travel, :scope > .nextUnit'))
  draw(box,key,(Number(read(key+'-sample'))>>>0)%ReviewCases.count)
 }
 function agenda(){
  const items=projects.map(id=>[id,Learning.book?.due(id)]).filter(([,when])=>when>0&&when<8640000000000000).sort((a,b)=>a[1]-b[1])
  return items.map(([id,date])=>'<p>'+relatedUnit(id)+'<br>'+ (date<=Date.now()?t('Já pode tentar de novo','Ready for another try'):new Date(date).toLocaleDateString(lang?'en-US':'pt-BR',{dateStyle:'medium'}))+'</p>').join('')||'<p>'+t('Ao concluir o desafio extra de P03, P06, P09 ou P12, a data da próxima revisão aparece aqui.','Finish the extra challenge in P03, P06, P09 or P12 to see your next review date here.')+'</p>'
 }
 return {mount,due,scenario,agenda,csv}
})()
