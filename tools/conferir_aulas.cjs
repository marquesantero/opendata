// Executar com node tools/conferir_aulas.cjs. Sem rede nem dependências externas.
const {readFileSync}=require('node:fs')
const {resolve}=require('node:path')
const {runInNewContext}=require('node:vm')
const assert=require('node:assert/strict')
const read=f=>readFileSync(resolve(__dirname,'../docs',f),'utf8')
const scripts=[...read('navegacao.html').matchAll(/<script src="([^"]+)"><\/script>/g)]
const src=scripts.filter(m=>!["appearance.js","portal.js","progress.js"].includes(m[1])).map(m=>read(m[1])).join('\n')
const format=runInNewContext(read('locale.js')+'\n;CaseFormat')
assert.equal(format.money(1234.5,0,2),'R$ 1.234,50')
assert.equal(format.money(-1234.5,1,2),'-$1,234.50')
assert.equal(format.date('2026-02-03',0),'03/02/2026')
assert.equal(format.date('2026-02-03',1),'Feb 3, 2026')
assert.equal(format.date('2026-01-30',1,true),'Jan 30')
assert.equal(format.date('2024-02-29',0,true),'29/02')
assert.equal(format.date('2026-02-30',1),'2026-02-30')
assert.equal(format.date(null,0),'—')
const defs=`
const t=(pt,en)=>lang?en:pt
const url=key=>'#/'+(lang?'en':'pt')+'/'+key
const view=key=>Farol.page(key,'')
;({view,units:syllabus.data.units})
`
function setup(lang,state){
 return runInNewContext(src+'\n'+defs,{
  lang,document:{addEventListener(){}},sessionStorage:{getItem(){return JSON.stringify(state)}}
 })
}
for(const lang of [0,1]){
 const page=(key,i,state={})=>setup(lang,{...state,['stage'+key]:i}).view(key)
 for(let i=0;i<4;i++){
  const steps=Object.fromEntries(['01.01','01.02','01.03','01.04','01.05','01.06','P01'].map(k=>['stage'+k,i]))
  const {view,units}=setup(lang,steps)
  for(const unit of units){
   const body=view(unit.id)
   assert.match(body,/<h1 /)
   assert.match(body,/<section class="activity"><h2>/)
   assert(!body.includes('undefined')&&!body.includes('NaN'))
   assert(body.includes('data-stage="'+i+'" aria-current="step"'))
  }
 }
 assert.match(page('01.01',0,{receipt:1}),lang?/Backpack/:/Mochila/)
 assert.match(page('01.01',2,{sumCol:1}),/120 \+ 120 \+ 80/)
 assert.match(page('01.02',0,{code:1}),/<mark>7<\/mark>/)
 assert.match(page('01.03',2,{groupCheck:true}),/0 (de|of) 8/)
 for(const [i,rate] of ['5 / 7','4 / 5','4 / 7'].entries())assert(page('01.04',2,{rate:i}).includes(rate))
 assert.match(page('01.05',1,{slow:92}),/<b>20 min<\/b>/)
 assert.match(page('01.05',2,{ten:1}),/<b>8 (minutos|minutes)<\/b>/)
 for(const [i,rate] of ['3 / 3','2 / 4','5 / 7','0 / 0'].entries())assert(page('01.06',0,{subset:i}).includes(rate))
 const answers={pjCheck:true,before:true,after:true,simulate:1,['message'+lang]:'</textarea><x>'}
 ;[2,2,0,3,2,2,1,1].forEach((x,i)=>answers['pj'+(1001+i)]=String(x))
 ;[4,5,4,7,4,6,4,7].forEach((x,i)=>answers['f'+i]=String(x))
 for(let i=0;i<3;i++){
  const html=page('P01',i,answers)
  assert.equal((html.match(/class="reason yes"/g)||[]).length,i?2:1)
 }
 assert(!page('P01',3,answers).includes('<x>'))
 const draft={...answers,transferCheck:true,totalHits:'12',totalBase:'15',['manager'+lang]:'</textarea><x>'}
 const transfer=page('P01',3,draft)
 assert.match(transfer,/class="reason yes"/)
 assert(!transfer.includes('<x>'))
 assert.match(page('P01',3,{...draft,totalHits:'9'}),/class="reason retry"/)
 answers.f2='5'
 assert.match(page('P01',1,answers),/class="reason retry"/)
 console.log(lang?'EN':'PT','· 28 partes · exemplos e projeto OK')
}
