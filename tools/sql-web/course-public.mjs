// Test the actual --public artifact. Author previews include progress keys even for visitors.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const base=process.argv[2]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const page=await browser.newPage({locale:'pt-BR'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  // The bare URL opens in English even with a Portuguese browser locale.
  await page.goto(base)
  await page.waitForSelector('main:not([aria-busy]) .showcase')
  assert.equal(await page.locator('html').getAttribute('lang'),'en')
  assert.equal(await page.locator('.lang button[aria-pressed=true]').textContent(),'EN')
  assert.equal(await page.locator('.destinations a').first().getAttribute('href'),'#/en/courses')
  await page.click('.lang button[data-lang=pt]')
  await page.waitForSelector('html[lang=pt-BR] main:not([aria-busy]) .showcase')
  await page.reload()
  await page.waitForSelector('html[lang=pt-BR] main:not([aria-busy]) .showcase')
  for(const lang of ['pt','en']){
    const catalog=await (await page.request.get(base+'content/'+lang+'/catalog.json')).json()
    assert(catalog.length>0)
    await page.goto(base+'#/'+lang)
    await page.waitForSelector('html[lang^='+lang+'] main:not([aria-busy]) .showcase')
    const readme=lang==='en'?'README.md':'README.pt.md'
    assert.equal(await page.locator('.siteFooter a[href*="/README"]').getAttribute('href'),
      'https://github.com/marquesantero/opendata/blob/main/'+readme)
    assert.equal(await page.locator('.picks .volume').count(),Math.min(new Set(catalog.map(c=>c.id)).size,5))
    for(const width of [320,390,640,1280]){
      await page.setViewportSize({width,height:840})
      await page.click('.themeSwitch summary')
      const menu=await page.locator('.themeChoices').boundingBox()
      assert(menu.x>=0&&menu.x+menu.width<=width,lang+' theme menu at '+width)
      await page.locator('.themeChoices button').last().click({trial:true})
      await page.keyboard.press('Escape')
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    }
    await page.click('.destinations a[href$="/learning"]')
    await page.waitForSelector('main:not([aria-busy]) .pathsList')
    assert.equal(await page.locator('.pathsList a').count(),6)
    await page.click('.subheading a[href$="/courses/plan"]')
    await page.waitForSelector('.weeklyPlan .planLessons a')
    await page.click('.weeklyPlan .returnLink')
    await page.waitForSelector('.directory .listing')
    let visited=0
    for(const {id,edition} of catalog){
      const key=id+'/'+edition
      const index=await (await page.request.get(base+'content/'+lang+'/'+key+'/index.json')).json()
      assert(!index.tracking)
      const root=base+'#/'+lang+'/'
      const open=async()=>{
        await page.goto(root+'courses/'+key)
        await page.waitForFunction(title=>document.querySelector('.intro h1')?.textContent===title,index.title)
        assert.equal(await page.locator('a[href$="/resume"]').count(),0,key)
      }
      const start=async()=>{
        await page.waitForFunction(title=>document.querySelector('main:not([aria-busy]) .lesson h1')?.textContent===title,index.units[0].title)
        assert.equal(page.url(),root+key+'/'+index.units[0].id)
      }
      await open()
      const button=page.locator('.intro a.btn')
      assert.equal(await button.textContent(),lang==='pt'?'Começar o curso →':'Start course →')
      const links=await page.locator('.directory .listing').evaluateAll(rows=>rows.map(a=>a.hash))
      assert.deepEqual(links,index.units.map(u=>'#/'+lang+'/'+key+'/'+u.id))
      await button.click()
      await start()
      await open()
      await page.locator('.directory .listing').first().click()
      await start()
      await open()
      await page.goto(root+key+'/resume')
      await start()
      for(const hash of links){
        await page.goto(base+hash)
        await page.waitForSelector('main:not([aria-busy]) a[aria-current][href="'+hash+'"]',{state:'attached',timeout:8000})
        assert.equal(page.url(),base+hash)
        visited++
      }
    }
    console.log(lang,catalog.length,'public courses ·',visited,'destinations, start button, outline and resume links OK')

    // Use the links the student sees. The local author preview has different state.
    const root=base+'#/'+lang+'/'
    const engineering=root+'data-engineering/2026.12/'
    for(const id of ['05.01','05.02','05.03','05.04','05.05','05.06']){
      await page.goto(engineering+id)
      await page.click('.igBenchLink[href$="/'+id+'/files"]')
      await page.waitForSelector('main:not([aria-busy]) [data-ing=db-sample]')
      await page.click('.travel a[href$="/'+id+'"]')
      await page.waitForSelector('.igBenchLink')
      assert.equal(page.url(),engineering+id)
    }
    for(const [mode,target] of [['0','labs'],['2','servers']]){
      await page.goto(engineering+'P08')
      await page.click('.labPick [data-mode="'+mode+'"]')
      await page.click('.labAccess a[href$="/P07/'+target+'"]')
      await page.waitForSelector('main:not([aria-busy]) a[aria-current][href$="/P07"]',{state:'attached'})
      await page.waitForFunction(mode=>{
        const panel=document.querySelector('main:not([aria-busy]) .labAccess')
        return panel?.querySelector('[data-mode="'+mode+'"][aria-pressed="true"]')&&
          Math.abs(panel.getBoundingClientRect().top)<150
      },mode)
    }
    const python='python-for-data/2026.12/'
    await page.goto(root+'lab')
    await page.click('.listing[href$="/'+python+'01.01-first"]')
    await page.waitForSelector('.solo .cm-editor')
    await page.click('.editorTools button')
    for(const [source,result] of [['print(8 - 5)','retry'],['print(8 + 5)','right']]){
      await page.fill('.editor textarea',source)
      await page.click('.editor .btn')
      await page.waitForSelector('.editor .response.'+result,{timeout:55000})
    }
    assert.equal(await page.locator('.editor .matched').count(),1)
    await page.click('.solo .returnLink')
    await page.waitForSelector('.lesson [data-activity="first"] .cm-editor')
    assert.equal(await page.locator('.editor .right').count(),0)
    await page.goto(root+python+'01.01')
    await page.waitForSelector('.stepBar select')
    await page.selectOption('.stepBar select','2')
    await page.waitForURL('**/01.01/step-3')
    await page.reload()
    await page.waitForSelector('[data-activity="edit"] .cm-editor')
    assert.equal(await page.inputValue('.stepBar select'),'2')
    await page.click('.editorTools button')
    const draft='print("'+lang+'")'
    await page.fill('.editor textarea',draft)
    await page.click('.lang button[aria-pressed=false]')
    await page.waitForSelector((lang==='pt'?'html[lang=en]':'html[lang=pt-BR]')+' [data-activity=edit] .cm-editor')
    assert(!(await page.innerText('.cm-content')).includes(draft))
    await page.click('.lang button[aria-pressed=false]')
    await page.waitForSelector((lang==='pt'?'html[lang=pt-BR]':'html[lang=en]')+' [data-activity=edit] .cm-editor')
    assert.equal(await page.innerText('.cm-content'),draft)
    assert.deepEqual(await page.evaluate(()=>indexedDB.databases()),[])
    console.log(lang,'guest navigation, file workbench, project links, lab feedback and language isolation OK')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
