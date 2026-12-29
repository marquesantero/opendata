// Scratch code runs in the same disposable workers in lessons and on the home page.
export async function evaluate(source,python,lang,t,onCancel){
  if(!source.trim())return {error:true,text:t('Escreva algo antes de executar.','Enter some code before running.')}
  if(python){
    const reply=await new Promise(done=>{
      onCancel(PythonRunner.launch({source,files:{},args:[],checks:'',english:lang==='en'},e=>{if(e.kind!=='ready')done(e)}))
    })
    const r=reply.result
    if(!r)throw Error(reply.kind)
    if(r.error)return {error:true,text:[r.error,r.detail].filter(Boolean).join(' · ')}
    return {text:r.out,key:r.out}
  }
  onCancel(()=>SqlEngine.stop())
  const reply=await SqlEngine.run({sql:source,setup:'',files:{}})
  if(reply.kind!=='stopped')SqlEngine.stop()
  const r=reply.result
  if(!r){
    if(!reply.message)throw Error(reply.kind)
    return {error:true,text:reply.message}
  }
  const rows=r.rows.slice(0,50)
  const text=[r.columns,...rows].map(row=>row.map(v=>v===null?'NULL':v).join('    ')).join('\n')
  return {text,key:JSON.stringify([r.columns,rows]),partial:r.count>rows.length}
}
