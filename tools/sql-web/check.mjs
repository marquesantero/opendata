// Com o portal servido por HTTP, rode node tools/sql-web/check.mjs [--online].
// PORTAL define a URL e CHROMIUM, o caminho do executável.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto((process.env.PORTAL||'http://127.0.0.1:18746/navegacao.html')+'#/pt/grade/03.01')
 await page.waitForSelector('.sqlCourse .cm-content')
 await page.evaluate(()=>loadWorkshops(4))
 const checked=await page.evaluate(async online=>{
  let count=0
  const exercise=async(item,sql,expected,options={})=>{
   const setup=[SqlLessons.setup,item.extra,options.extra].filter(Boolean).join('\n')
   const res=await SqlEngine.run({setup,sql,session:options.session,resume:options.resume,files:{...sqlFiles,...options.files}})
   if(expected==='constraint'){
    if(res.kind!=='error'||!/constraint/i.test(res.message))throw Error(sql+' '+JSON.stringify(res))
   }else if(res.kind!=='result'||!SqlCourse.matches(expected,res.result,sql,item)){
    throw Error(sql+'\n'+JSON.stringify(res).slice(0,300)+'\n'+JSON.stringify(expected))
   }
   if(res.kind==='result'&&new Set(res.result.columns).size!==res.result.columns.length){
    throw Error('Ambiguous result headers: '+res.result.columns.join(', ')+'\n'+sql)
   }
   count++
  }
  for(const language of [0,1]){
   const units=SqlLessons.make(language)
   if(units.length!==9||units.some(u=>u.length!==4))throw Error('Incomplete')
   for(const item of units.flat()){
    if(item.sessions){
     for(const [i,[,session,q,v]] of SqlLessons.sessionActions.entries())await exercise(item,q,v,{session,resume:i>0})
    }else if(item.scenario==='report'){
     for(const [,extra,v] of SqlLessons.scenarios)await exercise(item,item.answer,v,{extra})
    }else{
     const audit=item.scenario==='audit'
     await exercise(item,item.answer||item.sql,item.expected,{extra:audit?SqlLessons.scenarios[1][1]:''})
     if(audit)await exercise(item,item.answer,[])
     if(item.baseline)await exercise(item,item.sql,item.baseline)
     if(item.failure)await exercise(item,item.sql,item.failure)
     if(item.moreSQL)await exercise(item,item.moreSQL,item.moreExpected)
    }
   }
  }
  await exercise({},`SELECT 'ação;'; -- teste ;
SELECT 'são;dois';`,[['são;dois']])
  for(const language of [0,1]){
   const units=ModelLessons.make(language)
   if(units.length!==7||units.some(u=>u.length!==4))throw Error('Incomplete modeling course')
   for(const item of units.flat()){
    await exercise(item,item.answer||item.sql,item.expected)
    if(item.baseline)await exercise(item,item.sql,item.baseline)
    if(item.moreSQL)await exercise(item,item.moreSQL,item.moreExpected)
    for(const v of item.variants?.slice(1)||[])await exercise({...item,extra:v.extra||item.extra},v.sql,v.expected)
   }
  }
  for(const k of ['ibge','world']){
   const series=SqlLab.series(k)
   const pack=await series[0].loader(AbortSignal.timeout(25000),!online)
   const answers=[[[pack.states,pack.cities]],[[pack.cities,pack.cities]],pack.expected,pack.review]
   for(const [i,s] of series.entries())await exercise(s,s.answer||s.sql,answers[i],{extra:pack.sql,files:pack.files})
  }
  return count
 },process.argv.includes('--online'))
 console.log(checked,'execuções SQL verificadas no navegador.')
 for(const width of [320,390,801,1280]){
  await page.setViewportSize({width,height:930})
  const problems=await page.evaluate(async()=>{
   const found=[]
   for(const l of ['pt','en'])for(const id of [...syllabus.storage.units.map(u=>u.id),...syllabus.modeling.units.map(u=>u.id),'03.01/lab','03.01/ibge','03.01/world']){
    history.replaceState(null,'','#/'+l+'/grade/'+id)
    render()
    for(let j=0;j<(id.endsWith('/lab')?1:4);j++){
     main.querySelector('.pathway [data-sql-step="'+j+'"]')?.click()
     await Promise.resolve()
     main.querySelectorAll('details').forEach(el=>el.open=true)
     const a=main.querySelector('.activity')
     if(!a||a.scrollWidth>a.clientWidth+1||document.documentElement.scrollWidth>innerWidth||main.innerText.includes('undefined')||!main.querySelector('.cm-editor'))found.push([l,id,j])
    }
   }
   return found
  })
  assert.deepEqual(problems,[],width+'px '+JSON.stringify(problems))
 }
 assert.deepEqual(errors,[])
 console.log('PT/EN · áreas 03 e 04, projetos e laboratórios · layouts OK')
}finally{await browser.close()}
