// Operator's offline evidence check. No SDK, keys, e-mails, network or writes.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {tier} from './continuity.mjs'

export const stages=['entry','identity','collision','interruption','renewal','recovery','closure']
const checks=['scope','spark','renewed','isolated','locked','scenario']
const resources=['fs_reads','fs_writes','fs_deletes','fs_storage','fs_egress','sql_ops','sql_storage','sql_egress','auth','pages']
const fields=['date','stage','accounts','sql_until',...checks,...resources]
export const header=fields.join(',')
const day=86400000
function date(value){
 if(!/^20\d\d-\d\d-\d\d$/.test(value))return NaN
 const ms=Date.parse(value+'T00:00:00Z')
 return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===value?ms:NaN
}
export function review(csv,today){
 const stop=reason=>({decision:'stop',reason})
 const now=date(today)
 if(!Number.isFinite(now)||typeof csv!=='string'||csv.length>16384)return stop('invalid input')
 const [first,...rows]=csv.replaceAll('\r\n','\n').replace(/\n$/,'').split('\n')
 if(first!==header||rows.length<1||rows.length>7)return stop('expected the template and 1 to 7 days')
 let start,deadline,peak=0,resource,peakDay
 for(const [index,line] of rows.entries()){
  const values=line.split(',')
  const fail=reason=>stop('day '+(index+1)+' · '+reason)
  if(values.length!==fields.length)return fail('unexpected columns')
  const row=Object.fromEntries(fields.map((key,i)=>[key,values[i]]))
  const when=date(row.date)
  if(index===0){start=when;deadline=date(row.sql_until)}
  if(when!==start+index*day||when>now||row.stage!==stages[index])return fail('date or stage out of sequence')
  if(deadline!==date(row.sql_until)||deadline<=Math.max(now,start+6*day))return fail('trial deadline missing, changed or too early')
  if(!/^[2-5]$/.test(row.accounts))return fail('expected 2 to 5 accounts')
  for(const key of checks)if(row[key]!=='ok')return fail(key+' unconfirmed')
  for(const key of resources){
   // Each value is the higher of observed and projected utilization, in percent.
   if(!/^(0|[1-9]\d{0,3})(\.\d{1,4})?$/.test(row[key]))return fail(key+' missing or invalid')
   const amount=Number(row[key])
   if(!resource||amount>peak){peak=amount;resource=key;peakDay=index+1}
  }
 }
 const mode=tier(peak)
 const decision=mode==='off'?'stop':mode!=='normal'?'hold':rows.length===7?'human-review':'incomplete'
 return {decision,days:rows.length,peak,resource,peakDay,mode}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.length===3&&process.argv[2]==='--template'){
  console.log(header)
  for(const stage of stages)console.log(fields.map(key=>key==='stage'?stage:'').join(','))
 }else if(process.argv.length===2){
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Fortaleza'}).format(new Date())
  const report=review(readFileSync(0,'utf8'),today)
  console.log(JSON.stringify(report))
  if(report.decision!=='human-review')process.exitCode=1
 }else throw Error('Use --template or supply the aggregate CSV on stdin')
}
