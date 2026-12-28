// Farol is a synthetic case. Locale sets the unit, never an exchange rate.
// Keep raw data, code examples and exported dates in their machine-readable form.
const CaseFormat=(()=>{
 const locales=['pt-BR','en-US']
 const currency=lang=>lang?'USD':'BRL'
 const formatters=new Map()
 function money(amount,lang,digits=0){
  const key=currency(lang)+digits
  if(!formatters.has(key))formatters.set(key,new Intl.NumberFormat(locales[lang],{
   style:'currency',currency:currency(lang),minimumFractionDigits:digits,maximumFractionDigits:digits
  }))
  return formatters.get(key).format(Number(amount)).replaceAll('\u00a0',' ')
 }
 const dates=locales.map(locale=>[false,true].map(short=>new Intl.DateTimeFormat(locale,{
  timeZone:'UTC',month:locale==='en-US'?'short':'2-digit',day:locale==='en-US'?'numeric':'2-digit',
  year:short?undefined:'numeric'
 })))
 function date(value,lang,short=false){
  if(!value)return '—'
  // Calendar dates must not shift back a day in time zones west of UTC.
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return value
  const d=new Date(value+'T00:00:00Z')
  if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==value)return value
  return dates[lang][Number(short)].format(d)
 }
 const timestamp=(d,lang)=>d.toLocaleString(locales[lang],{year:'numeric',month:lang?'short':'2-digit',day:lang?'numeric':'2-digit',hour:'2-digit',minute:'2-digit'})
 // Help returning students without rewriting their saved code.
 function draftNotice(source,lang){
  if(lang&&/\b(?:entrada|programa\.py|(?:lote|corrigido|falhas)\.csv|(?:pedidos|aceitos|erros)\.json|pontual|atrasado|aberto|cancelado)\b/.test(source)){
   return '<p class="take">Your saved draft uses names from an earlier edition. Download a copy before resetting the editor to the current English example.</p>'
  }
  if(!/\b(?:[a-z_]*_brl(?:_hour)?|brl(?:_per_worker_hour|_per_million_out)?)\b/.test(source))return ''
  return '<p class="take">'+(lang?
   'This draft may use older column names. Check the current example before running it. For example, amount_brl is now amount. Download your code before resetting the editor.':
   'Este rascunho pode usar nomes antigos de colunas. Confira o exemplo atual antes de executar. Por exemplo, amount_brl passou a se chamar amount. Baixe seu código antes de restaurar o editor.')+'</p>'
 }
 return {money,currency,date,timestamp,draftNotice}
})()
