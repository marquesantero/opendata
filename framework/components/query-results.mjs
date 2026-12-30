import {el,button} from '../dom.mjs'
import {download} from './lab.mjs'
import {mount as reading} from './reading.mjs'

export const prose=body=>reading({type:'text',body})
export const listing=text=>Object.assign(el('pre','tree',text),{tabIndex:0})
export const details=(title,...children)=>el('details','reveal',el('summary','',title),...children)

export function matches(expected,{columns,rows,count},sql,item){
  if(expected==='plan')return columns.includes('explain_value')&&!!rows[0]?.[columns.indexOf('explain_value')]
  if(expected==='json'||expected==='json2'){
    try{
      const v=JSON.parse(rows[0][0])
      return count===1&&columns.length===1&&(expected==='json'?v.order_id===1001&&v.store==='007'&&v.amount===120:v.order_id===1002&&v.store==='7'&&v.amount===80)
    }catch{return false}
  }
  if(item.tie&&!/OVER\s*\([^)]*ORDER\s+BY[^)]*\bevent_id\b/i.test(sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g,'')))return false
  return Array.isArray(expected)&&count===expected.length&&JSON.stringify(rows)===JSON.stringify(expected)
}

export function table({columns,rows},t){
  const box=el('div','queryTable')
  if(!columns.length)return box
  box.tabIndex=0
  box.setAttribute('role','region')
  box.setAttribute('aria-label',t('Tabela de dados','Data table'))
  const row=values=>el('tr','',...values.map(v=>el('td',typeof v==='number'?'numeric':'',
    v===null?el('i','','NULL'):v===''?el('i','','′′'):String(v))))
  box.append(el('table','',el('thead','',el('tr','',...columns.map(c=>Object.assign(el('th','',c),{scope:'col'})))),
    el('tbody','',...rows.map(row))))
  return box
}
export function csv({columns,rows}){
  const quote=v=>v==null?'':'"'+String(v).replaceAll('"','""')+'"'
  return [columns,...rows].map(row=>row.map(quote).join(',')).join('\r\n')
}
function graph({columns,rows},t,lang){
  if(rows.length<2||rows.length>15||columns.length<2||!rows.every(row=>typeof row[0]==='string'&&typeof row.at(-1)==='number'&&row.at(-1)>=0))return
  const max=Math.max(...rows.map(r=>r.at(-1)))
  if(!max)return
  const chart=details(t('Ver gráfico','View chart')+' · '+columns.at(-1))
  for(const row of rows){
    const value=row.at(-1)
    const meter=Object.assign(el('meter'),{value,max})
    meter.setAttribute('aria-label',row[0]+' · '+columns.at(-1))
    chart.append(el('div','queryBar',el('span','',row[0]),meter,el('b','',value.toLocaleString(lang==='pt'?'pt-BR':'en-US',{maximumFractionDigits:5}))))
  }
  return chart
}
export function preview(r,t){
  const i=r.columns.indexOf('explain_value')
  return i<0?table(r,t):listing(r.rows.map(row=>row[i]).join('\n'))
}
export function result(r,{t,lang}){
  const cut=r.count>r.rows.length
  const info=el('div','options',el('b','',(cut?r.rows.length+' / ':'')+r.count+' '+(r.count===1?t('linha','row'):t('linhas','rows'))))
  if(r.rows.length){
    const save=download('result.csv',()=>csv(r))
    if(cut)save.textContent=t('↓ Prévia CSV','↓ CSV preview')
    info.append(save)
  }
  const box=el('div','queryResult',info)
  const page=el('div')
  const last=Math.ceil(r.rows.length/50)-1
  function show(i){
    const grid=preview({...r,rows:r.rows.slice(i*50,i*50+50)},t)
    if(last>0){
      const prev=button(t('← Anterior','← Previous'),()=>{show(i-1);page.focus()})
      const next=button(t('Próxima →','Next →'),()=>{show(i+1);page.focus()})
      prev.disabled=!i
      next.disabled=i===last
      page.tabIndex=-1
      page.replaceChildren(el('div','options queryPages',prev,el('span','',(i+1)+' / '+(last+1)),next),grid)
    }else page.replaceChildren(grid)
  }
  show(0)
  box.append(page)
  const chart=graph(r,t,lang)
  if(chart)box.append(chart)
  if(r.previous?.length){
    const prior=details(t('Resultados anteriores neste script','Earlier results in this script')+' · '+r.previous.length)
    for(const x of r.previous)prior.append(el('small','',x.rows.length+' / '+x.count),table(x,t))
    box.append(prior)
  }
  return box
}

export function compare(b,r,sql,expected,t){
  const ok=matches(expected,r,sql,b)
  if(ok)return el('div','response right',expected==='plan'?t('Plano disponível. Confira o operador de leitura.','Plan ready. Check the scan operator.'):t('Resultado correto.','Correct result.'))
  const start=b.baseline&&matches(b.baseline,r,sql,b)
  const text=start?t('Esse é o ponto de partida.','That’s the starting point.'):t('O resultado difere do esperado.','The result doesn’t match the expected output.')
  const out=el('div','response retry',el('b','',text),prose(b.hint))
  if(!start&&Array.isArray(expected)){
    const i=expected.findIndex((row,j)=>JSON.stringify(row)!==JSON.stringify(r.rows[j]))
    if(i>=0&&i<r.rows.length)out.append(details(t('Comparar a linha ','Compare row ')+(i+1),
      listing(t('Recebido','Actual')+' · '+JSON.stringify(r.rows[i])+'\n'+t('Esperado','Expected')+' · '+JSON.stringify(expected[i]))))
    if(r.count!==expected.length)out.append(el('p','',t('Linhas esperadas','Expected rows')+' · '+expected.length+' / '+t('Recebidas','Actual')+' · '+r.count))
  }
  return out
}

export function errorText({kind,message=''},b,t){
  const errors={
    unsupported:t('Não foi possível iniciar o DuckDB. Confira a conexão e use um navegador compatível com WebAssembly.','DuckDB could not start. Check your connection and use a browser with WebAssembly.'),
    timeout:t('Tempo de consulta esgotado. A base foi reiniciada. Use menos dados ou revise o JOIN.','Query timed out. The database was reset. Try fewer rows or check your JOIN.'),
    stopped:t('Execução interrompida. A base foi reiniciada.','Stopped. The database was reset.'),
    api:t('Não foi possível obter as duas listas completas. Tente de novo ou use a cópia local.','Could not fetch both complete lists. Try again or use the local snapshot.'),
    file:t('Escolha um arquivo CSV, JSON ou Parquet de até 16 MB. O arquivo não pode estar vazio.','Choose a nonempty CSV, JSON or Parquet file up to 16 MB.')
  }
  if(errors[kind])return errors[kind]
  if(b.failure&&/constraint/i.test(message))return t('A restrição bloqueou a operação. ','The constraint blocked the operation. ')+b.hint
  if(/parser error/i.test(message))return t('Confira as vírgulas, aspas e parênteses perto da posição indicada.','Check commas, quotes and parentheses around the indicated position.')
  if(/binder|catalog error/i.test(message))return t('Confira os nomes das tabelas, das colunas e os aliases usados na consulta.','Check the table names, columns and aliases in your query.')
  return t('Não foi possível executar a consulta. Veja o erro abaixo.','The query failed. See the error below.')
}
