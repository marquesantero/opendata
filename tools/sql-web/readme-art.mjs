// Capture real activities. Render the cover with the portal's fonts and Farol artwork.
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createServer} from 'node:http'
import {once} from 'node:events'
const root=fileURLToPath(new URL('../../docs/',import.meta.url))
const output=fileURLToPath(new URL('../../.github/readme/',import.meta.url))
const [areas,lessons,exercises,projects]=readFileSync(root+'grade-curricular.md','utf8').split('\n')[2].match(/\d+/g).slice(0,4)
const server=createServer((req,res)=>{
 const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname)
 if(!path.startsWith(root)||!['.html','.js','.css','.svg','.woff2','.json'].some(ext=>path.endsWith(ext)))return res.writeHead(404).end()
 try{
  const data=readFileSync(path)
  res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','woff2':'font/woff2','svg':'image/svg+xml','html':'text/html; charset=utf-8','json':'application/json'})[path.split('.').at(-1)])
  res.end(data)
 }catch{res.writeHead(404).end()}
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch()
try{
 for(const lang of ['pt','en']){
  const page=await browser.newPage({viewport:{width:1250,height:850},reducedMotion:'reduce',deviceScaleFactor:1.5})
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
  const base=origin+'/navegacao.html#/'+lang+'/'
  const capture=async(selector,id)=>{
   await page.evaluate(()=>document.fonts.ready)
   await page.locator(selector).screenshot({path:output+id+'-'+lang+'.png',animations:'disabled',omitBackground:true})
  }
  await page.goto(base+'home')
  await page.locator('[data-join="1"]').click()
  await capture('.hero','join')
  await page.evaluate(({lang,areas,lessons,exercises,projects})=>{
   appearance.choose('dark')
   const banner=document.createElement('section')
   banner.className='readmeArt'
   const pt=lang==='pt'
   const label=pt?['áreas','aulas','exercícios','projetos']:['areas','lessons','exercises','projects']
   banner.innerHTML='<div class="night"><div class="word"><div class="name">'+document.querySelector('.logo svg').outerHTML+'Open Data</div><div class="motto">'+(pt?'Engenharia de dados na prática':'Hands-on data engineering')+'</div></div>'+coast()+'</div><div class="stats">'+[areas,lessons,exercises,projects].map((n,i)=>'<div><strong>'+n+'</strong> '+label[i]+'</div>').join('')+'</div>'
   const style=document.createElement('style')
   style.textContent=`
   .readmeArt{width:1200px;border-radius:22px;overflow:hidden;--sky:#342f3c;--sea:#37323c;--deep:#1e1c27}
   .night{height:286px;background:var(--sky);position:relative;display:flex;align-items:center}
   .night .coast{width:660px;height:286px;position:absolute;right:0;top:0}
   .night:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#28252e 0%,#342f3c 43%,transparent 55%)}
   .word{position:relative;z-index:1;padding-left:56px}
   .name{display:flex;align-items:center;gap:20px;font:700 87px/1.1 Space;letter-spacing:-5px;color:#fff4d9}
   .name svg{width:79px;height:79px}
   .name path:first-child{fill:#fff4d9}.name path:nth-child(2){fill:#d88865}.name path:last-child{fill:#ffbf4f}
   html,body{background:transparent!important;color-scheme:light}
   .portoResume{background:var(--panel);padding:29px 34px 18px;border-radius:16px}
   .portoResume .odChoices{display:flex;gap:10px;flex-wrap:wrap}
   .motto{color:#ffd39a;font:500 32px/1.3 Sans;letter-spacing:-.8px;margin:13px 0 0 4px}
   .stats{display:flex;background:#f7eacf;color:#433324;padding:25px 0 28px}
   .stats div{width:25%;text-align:center;font:600 26px/1.35 Sans;letter-spacing:-.6px}
   .stats div+div{border-left:2px solid #dac4a6}
   .stats strong{font:700 46px/1 Space;color:#8f3929;letter-spacing:-2px;vertical-align:-3px;margin-right:7px}
   `
   document.head.append(style)
   document.body.prepend(banner)
  },{lang,areas,lessons,exercises,projects})
  await capture('.readmeArt','cover')
  await page.goto(base+'grade/P07')
  await page.locator('.portoLab summary').click()
  await page.locator('[data-porto-demo=recovery]').click()
  await page.waitForSelector('.portoResume')
  await page.locator('.portoResume').evaluate(lab=>{
   lab.style.width='854px'
   for(let el=lab.parentElement;el;el=el.parentElement){
    el.style.background='transparent'
    el.style.overflow='visible'
   }
  })
  await capture('.portoResume','recovery')
  await page.close()
 }
}finally{await browser.close();server.close()}
