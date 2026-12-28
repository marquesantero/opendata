// Offline planning scenarios. Request counts are not a provider billing report.
import assert from 'node:assert/strict'
import {pilotLimits as limits,tier} from './continuity.mjs'

// https://firebase.google.com/docs/firestore/quotas
const quota={reads:50000,writes:20000,deletes:20000,storageGiB:1,outboundGiB:10}
const passes=limits.syncs*limits.syncPasses
const ceiling={profileReads:limits.profileReads,profileWrites:limits.profileWrites,
               progressReads:passes,progressWrites:passes}
// Four syncs plus one re-read. One login per device. One in ten devices edits the profile.
const baseline={profileReads:1,profileWrites:0.1,progressReads:limits.syncs+1,progressWrites:limits.syncs}

function estimate({active,accounts=active,devices=1,usage=baseline,erasures=0}){
  const sessions=active*devices
  const reads=Math.ceil(sessions*(usage.profileReads+usage.progressReads))
  const writes=Math.ceil(sessions*(usage.profileWrites+usage.progressWrites))
  // Reserve 8 KiB per document and per read, 31 days of equal activity.
  const counts={reads,writes,deletes:erasures*2,storageGiB:accounts*2*8/1024**2,
                outboundGiB:reads*31*8/1024**2}
  const percent=Math.max(...Object.keys(counts).map(key=>100*counts[key]/quota[key]))
  return {...counts,percent,mode:tier(percent)}
}

const pilot=estimate({active:5,devices:2,usage:ceiling})
const reference=estimate({active:1000,accounts:10000})
const stress=estimate({active:1000,accounts:10000,devices:2,usage:ceiling})
assert.deepEqual([pilot.reads,pilot.writes,pilot.mode],[200,140,'normal'])
assert.deepEqual([reference.reads,reference.writes,reference.mode],[6000,4100,'normal'])
assert.deepEqual([stress.reads,stress.writes,stress.mode],[40000,28000,'off'])
assert.equal(estimate({active:0,accounts:50000}).mode,'manual')
assert.equal(estimate({active:0,erasures:5000}).mode,'reduced')
for(const [scenario,x] of Object.entries({pilot,reference,stress})){
  console.log('Firestore projection ·',scenario,x.reads,'reads/day',x.writes,'write attempts/day',
    x.outboundGiB.toFixed(3),'GiB/month',x.storageGiB.toFixed(4),'GiB stored',x.percent.toFixed(1)+'%',x.mode)
}
