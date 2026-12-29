import {copyFileSync,lstatSync,mkdirSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'

const books=runInNewContext(readFileSync(new URL('../../docs/modulos.js',import.meta.url),'utf8')+'\n;modulesByCourse')
const descriptions={
  sql:[['SQL avançado no Databricks','Advanced Databricks SQL'],
    ['Investigue um JOIN que duplicou a receita e pratique janelas, Delta Lake e CDC.','Track down a JOIN that inflated revenue and practice window functions, Delta Lake and CDC.']],
  model:[['Modelagem de dados e métricas','Data modeling and metrics'],
    ['Descubra por que Vendas e Financeiro chegaram a totais diferentes para o mesmo mês.','Find out why Sales and Finance reported different totals for the same month.']],
  ingest:[['Ingestão de dados com SQL e PySpark','Data ingestion with SQL and PySpark'],
    ['Carregue arquivos em lotes e refaça uma carga. A pasta do curso inclui os dados e os scripts.','Load files in batches and rerun a batch. The course folder includes the data and scripts.']],
  quality:[['Qualidade de dados','Data quality'],
    ['Concilie pagamentos e escolha quando uma diferença justifica um alerta.','Reconcile payments and decide when a discrepancy warrants an alert.']]
}
const extensions={pdf:/\.pdf$/,word:/\.docx?$/,markdown:/\.md$/}

export function materials(source,destination,lang){
  const n=Number(lang==='en')
  const repo='https://github.com/marquesantero/'+(n?'DataCourses':'Cursos')
  const items=Object.entries(books).map(([id,b])=>{
    const [title,summary]=descriptions[id]
    const path=b.source[n].split('/').map(encodeURIComponent)
    return {id,format:'notebook',title:title[n],summary:summary[n],
      folder:repo+'/tree/main/'+path[0],url:repo+'/blob/main/'+path.join('/'),
      modules:b.modules.map(m=>({code:m[0],title:m[n+1]}))}
  })
  const ids=new Set(items.map(item=>item.id))
  for(const item of JSON.parse(readFileSync(join(source,'materials.json'),'utf8'))){
    const {id,format}=item
    const {title,summary,file,url}=item[lang]??{}
    const invalid=()=>{throw Error('Material inválido na Biblioteca · '+id+' · '+lang)}
    if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id)||ids.has(id)||id.startsWith('path-')||
       ![title,summary].every(v=>typeof v==='string'&&v.trim()))invalid()
    ids.add(id)
    const entry={id,format,title,summary}
    if(format==='link'){
      if(file!==undefined||typeof url!=='string'||!url.startsWith('https://'))invalid()
      const dest=new URL(url)
      if(dest.username||dest.password)invalid()
      entry.url=dest.href
    }else{
      if(url!==undefined||typeof file!=='string'||!Object.hasOwn(extensions,format)||
         !/^[A-Za-z0-9][A-Za-z0-9_-]*\.[a-z]+$/.test(file)||!extensions[format].test(file))invalid()
      const path=join(source,file)
      const stat=lstatSync(path)
      if(!stat.isFile()||!stat.size)invalid()
      mkdirSync(join(destination,'materials'),{recursive:true})
      copyFileSync(path,join(destination,'materials',file))
      entry.file='materials/'+file
    }
    items.push(entry)
  }
  return items
}
