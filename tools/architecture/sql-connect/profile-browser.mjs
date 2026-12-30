import assert from 'node:assert/strict'

// Both pages have empty, independent storage. Guest mode does not create a profile.
export async function verifyPreferences(browser){
  const pages=[],errors=[]
  let reads=0,writes=0,loseReply=false
  async function device(lang){
    const page=await browser.newPage({viewport:{width:lang==='pt'?320:1240,height:800}})
    pages.push(page)
    page.setDefaultTimeout(7000)
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url())
      if(url.protocol.startsWith('http')&&url.hostname!=='127.0.0.1'){
        errors.push(url.hostname)
        return route.abort()
      }
      if(url.pathname.includes('/documents:')){
        const body=req.postDataJSON()
        if(body.documents){
          reads++
          assert.equal(body.documents.length,1)
          assert.match(body.documents[0],/\/profiles\//)
        }else{
          writes++
          assert.equal(body.writes.length,1)
          const op=body.writes[0]
          assert.match(op.update.name,/\/profiles\//)
          assert.deepEqual(Object.keys(op.update.fields).sort(),['avatar','nickname'])
          assert.ok(op.currentDocument.updateTime||op.currentDocument.exists===false)
          if(loseReply){
            loseReply=false
            assert.ok((await route.fetch()).ok())
            return route.abort('failed')
          }
        }
      }
      return route.continue()
    })
    await page.goto('http://127.0.0.1:19376/index.html?manual#/'+lang+'/home')
    const pop=page.locator('.profilePanel')
    const click=action=>pop.locator('[data-profile='+action+']').click()
    const name=()=>pop.locator('.profileWho h2').innerText()
    const login=async id=>{
      await click('login-'+id)
      await pop.locator('[data-profile=sync]').waitFor()
    }
    const submit=async (nickname,avatar)=>{
      await click('edit')
      await pop.locator('[name=nickname]').fill(nickname)
      await pop.locator('[name=avatar][value="'+avatar+'"]').check()
      await pop.locator('.profilePrimary').click()
    }
    await page.click('.profileToggle')
    return {page,pop,click,name,login,submit}
  }
  try{
    const a=await device('pt'),b=await device('en')
    assert.equal(await a.pop.locator('[data-profile=edit],progress').count(),0)
    assert.equal(await a.page.evaluate(()=>pilotTest.book),null)
    assert.equal(reads+writes,0)
    await a.login('second')
    assert.equal(await a.name(),'Sam')
    await a.submit('Sâmia',2)
    assert.equal(await a.name(),'Sâmia')
    await b.login('second')
    assert.equal(await b.name(),'Sâmia')
    assert.equal(reads,2)
    assert.equal(writes,1)
    await b.click('edit')
    assert.ok(await b.pop.locator('[name=avatar][value="2"]').isChecked())
    await b.pop.locator('.profilePrimary').click()
    assert.equal(await b.name(),'Sâmia')
    assert.equal(writes,1)
    await a.submit('Samira',1)
    assert.equal(await a.name(),'Samira')
    await b.submit('Sammy',0)
    await b.pop.getByText(/profile changed on another device/).waitFor()
    await b.pop.locator('button[type=button]').first().click()
    assert.equal(await b.name(),'Samira')
    loseReply=true
    await b.submit('Sammy',0)
    assert.equal(await b.name(),'Sammy')
    assert.equal(writes,4)
    await a.click('leave')
    await a.pop.locator('[data-profile=login-first]').waitFor()
    assert.equal(await a.name(),'Visitante')
    await a.login('second')
    assert.equal(await a.name(),'Sammy')
    assert.equal(await a.page.evaluate(()=>pilotTest.book.pending()),null)
    assert.ok(!JSON.stringify(await a.page.evaluate(()=>pilotTest.backup())).includes('Sammy'))
    await b.click('leave')
    await b.pop.locator('[data-profile=login-first]').waitFor()
    await b.page.route('**/documents:batchGet',route=>route.abort('failed'),{times:1})
    await b.login('first')
    assert.ok(!(await b.pop.innerText()).includes('Sammy'))
    await b.click('edit')
    await b.pop.getByRole('button',{name:'Reload profile'}).click()
    await b.pop.getByRole('button',{name:'Save',exact:true}).waitFor()
    assert.equal(await b.pop.locator('[name=nickname]').inputValue(),'Aninha')
    assert.equal(writes,4)
    // This device has sent two edits. Four more fit, the seventh stays local.
    for(let i=3;i<=6;i++){
      await a.submit('Sam '+i,1)
      assert.equal(await a.name(),'Sam '+i)
    }
    await a.submit('Extra',1)
    await a.pop.getByText(/limite de consultas ou edições/).waitFor()
    assert.equal(writes,8) // Six from A, two from B (including the stale edit).
    assert.equal(await a.page.evaluate(()=>pilotTest.book.appearance().nickname),'Sam 6')
    await a.pop.locator('button[type=button]').first().click()
    const before=reads
    for(let i=0;i<11;i++){
      await a.click('leave')
      await a.pop.locator('[data-profile=login-first]').waitFor()
      await a.login('second')
    }
    assert.equal(reads-before,10) // Two earlier logins in the same rolling window.
    await a.pop.getByText(/limite de consultas ou edições/).waitFor()
    await a.page.evaluate(()=>{const now=Date.now();Date.now=()=>now+86400001})
    await a.click('leave')
    await a.pop.locator('[data-profile=login-first]').waitFor()
    await a.login('second')
    await a.submit('Sam',-1)
    assert.equal(await a.name(),'Sam')
    assert.equal(reads-before,11)
    assert.equal(writes,9)
    console.log('Profile limits OK · 12 reads, 6 write attempts, no extra request, 24 h window renewed')
    assert.deepEqual(errors,[])
    console.log('Account profile OK · two devices, two users, guest, avatar, stale edits, no-op, lost reply and offline retry')
  }finally{await Promise.all(pages.map(p=>p.close()))}
}
