// Refresh the README artwork and its text alternatives from the public catalog.
import {chromium} from 'playwright-core'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,extname,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from '../courses/build.mjs'

const output=fileURLToPath(new URL('../../.github/readme/',import.meta.url))
const temp=mkdtempSync(join(tmpdir(),'open-data-readme-'))
const site=join(temp,'site')
const origin='http://127.0.0.1'
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript',
  '.mjs':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'}

async function capture(page,selector,id){
  await page.evaluate(()=>document.fonts.ready)
  await page.locator(selector).screenshot({path:join(output,id+'.png'),animations:'disabled',omitBackground:true})
}

async function render(browser,lang){
  const page=await browser.newPage({viewport:{width:1200,height:780},reducedMotion:'reduce',deviceScaleFactor:1.5})
  page.setDefaultTimeout(12000)
  // No external requests, accounts or running development server required.
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    const path=resolve(site,'.'+(url.pathname==='/'?'/index.html':url.pathname))
    const contentType=types[extname(path)]
    if(url.origin!==origin||!path.startsWith(site+sep)||!contentType)return route.abort()
    return route.fulfill({path,contentType})
  })
  const root=origin+'/#/'+lang+'/'
  await page.goto(root+'home')
  await page.waitForSelector('.tryCode')
  const published=JSON.parse(readFileSync(join(site,'content',lang,'catalog.json'),'utf8'))
  const courses=[...new Map(published.sort((a,b)=>a.edition.localeCompare(b.edition)).map(c=>[c.id,c])).values()]
  const total=key=>courses.reduce((sum,c)=>sum+(c[key]||0),0)
  const counts=[courses.length,total('lessons')+total('optional'),total('labs'),total('projects')]
  console.log(lang,counts.join(' / '))
  const pt=lang==='pt'
  const labels=pt?['cursos','aulas','exercícios no lab','projetos']:['courses','lessons','lab exercises','projects']
  const line=pt?'Lógica, Python e engenharia de dados':'Logic, Python and data engineering'
  await page.evaluate(({line,labels,counts,logo})=>{
    const banner=document.createElement('section')
    banner.className='readmeArt'
    banner.innerHTML='<div class="horizon"><div class="word"><div class="name">'+logo+'Open Data</div><div class="motto">'+line+'</div></div>'+coast()+'</div><div class="stats">'+counts.map((n,i)=>'<div><strong>'+n+'</strong>'+labels[i]+'</div>').join('')+'</div>'
    const style=document.createElement('style')
    style.textContent=`
      html,body{background:transparent!important}
      .readmeArt{border-radius:24px;overflow:hidden}
      .horizon{height:284px;position:relative;display:flex;align-items:center;background:var(--sky)}
      .horizon .coast{width:650px;height:284px;position:absolute;right:0;top:0}
      .horizon:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,var(--hero),var(--sky) 46%,transparent 55%)}
      .word{position:relative;z-index:1;padding-left:53px}
      .name{display:flex;align-items:center;gap:17px;font:700 82px/1.07 Space;letter-spacing:-5px;color:var(--ink)}
      .name svg{width:78px;height:78px}
      .name path:last-child{fill:#ffce75}
      [data-theme=dark] .name path:first-child{fill:#fff4d9}
      [data-theme=dark] .name{color:#fff4d9}
      [data-theme=dark] .motto{color:#ffd39a}
      .motto{font:550 29px/1.35 Sans;letter-spacing:-.75px;margin:12px 0 0 5px;color:#154855}
      .stats{display:grid;grid-template-columns:1fr 1fr 1.52fr 1.15fr;padding:22px 12px;background:#f9efd7;color:#433324}
      .stats div{display:flex;align-items:center;justify-content:center;gap:11px;font:600 25px/1.2 Sans;letter-spacing:-.6px}
      .stats div+div{border-left:2px solid #dcc8a5}
      .stats strong{font:700 43px/1 Space;letter-spacing:-1.6px;color:#973920}
      .tryCode{margin:0 auto!important;max-width:1060px}
      .panorama .landscape{flex:none;width:320px;height:140px;border-radius:16px;align-self:center}
    `
    document.head.append(style)
    document.body.prepend(banner)
  },{line,labels,counts,logo:readFileSync(join(site,'assets/icon.svg'),'utf8')})
  for(const theme of ['light','dark']){
    await page.evaluate(theme=>appearance.choose(theme),theme)
    await capture(page,'.readmeArt',(theme==='dark'?'cover-':'day-')+lang)
  }
  await page.evaluate(()=>appearance.choose('light'))
  await page.locator('.tryTools .btn').click()
  await page.locator('.tryOutput').filter({hasText:/^\s*1\s*$/}).waitFor()
  await capture(page,'.tryCode','practice-'+lang)
  if(lang==='pt'){
    for(const {id,edition,title} of courses){
      await page.goto(root+'courses/'+id+'/'+edition)
      await page.locator('.panorama h1').filter({hasText:title}).waitFor()
      await capture(page,'.panorama .landscape',id)
    }
  }
  await page.close()
  const readme=resolve(output,'../..',pt?'README.pt.md':'README.md')
  const source=readFileSync(readme,'utf8')
  const parts=counts.map((n,i)=>n+' '+labels[i])
  const stats=parts.slice(0,-1).join(', ')+(pt?' e ':' and ')+parts.at(-1)
  const alt='Open Data — '+line+'. '+stats+'.'
  const cover=/(src="\.github\/readme\/day-(?:pt|en)\.png" alt=")[^"]*"/
  if(!cover.test(source))throw new Error('Missing cover in '+readme)
  const updated=source.replace(cover,'$1'+alt+'"')
  if(updated!==source)writeFileSync(readme,updated)
}

let browser
try{
  build(site,undefined,{release:true})
  browser=await chromium.launch()
  for(const lang of ['pt','en'])await render(browser,lang)
}finally{
  await browser?.close()
  rmSync(temp,{recursive:true,force:true})
}
