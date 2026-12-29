// Run against a local build. Exercise every option, including distractors,
// and verify what the learner actually reads after changing their answer.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const base=process.argv[2]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const keys=new Map()
const normalize=text=>text.replace(/\s+/g,' ').trim()

try{
  for(const lang of ['pt','en']){
    const page=await browser.newPage({reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    const read=async path=>{
      const response=await page.request.get(base+'content/'+lang+'/'+path+'.json')
      assert(response.ok(),path)
      return response.json()
    }
    const labels=lang==='pt'?['Tente de novo.','Isso mesmo.']:['Try again.','That’s right.']
    let count=0,attempts=0
    for(const {id,edition} of await read('catalog')){
      const course=id+'/'+edition
      for(const unit of (await read(course+'/index')).units){
        if(unit.workshop)continue
        for(const item of await read(course+'/'+unit.id)){
          if(!['choice','number','order'].includes(item.type))continue
          const path=course+'/'+unit.id+'/at-'+item.id
          const key=[item.type,item.correct,item.expected,item.options?.length,item.items?.length]
          if(lang==='pt')keys.set(path,key)
          else assert.deepEqual(key,keys.get(path),path)
          await page.goto(base+'#/'+lang+'/'+path)
          const block=page.locator('main:not([aria-busy]) .lesson [data-activity="'+item.id+'"]')
          await block.waitFor()
          const check=async(pass,body)=>{
            assert(body?.trim(),path)
            const output=block.locator(pass?'.response.right':'.response.retry')
            assert.equal(normalize(await output.textContent()),normalize(labels[Number(pass)]+' '+body),lang+' '+path)
            attempts++
          }
          if(item.type==='choice'){
            for(const [i,option] of item.options.entries()){
              await block.locator('button').nth(i).click()
              await check(i===item.correct,option.feedback)
            }
          }else if(item.type==='number'){
            for(const value of ['?',String(item.expected+1),String(item.expected)]){
              const pass=value===String(item.expected)
              await block.locator('input').fill(value)
              await block.locator('.btn').click()
              await check(pass,pass?item.feedback:item.hint)
            }
          }else{
            await block.locator('.btn').click()
            await check(false,item.hint)
            for(let j=item.items.length;j>1;j--)await block.locator('li:nth-child('+j+') button:first-of-type').click()
            await block.locator('.btn').click()
            await check(true,item.feedback)
          }
          count++
        }
      }
    }
    assert(count>0)
    assert.equal(count,keys.size)
    assert.deepEqual(errors,[])
    console.log(lang,count,'questions ·',attempts,'feedback checks OK')
    await page.close()
  }
}finally{await browser.close()}
