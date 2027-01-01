// Train the two promising features together without any attack review.
// P is a decision-time comparison on old D memory in the main evaluation.
// Here we train new memory end to end with action credit and flexible Prep.
import {isMainThread,workerData} from 'node:worker_threads'
import assert from 'node:assert/strict'
import {city,path,stream,select,odd,starts,source,match} from './tactical-study.mjs'
import {exists,get,put,workers} from './review-pool.mjs'
import {pilotForStudy,student} from './review-learning.mjs'
if(isMainThread){
  await workers(new URL(import.meta.url),Array.from({length:8},(_,i)=>i).filter(i=>!exists('lean-eval-'+i+'-500-2')),Number(process.argv[2]||8))
}else{
  const i=workerData,pilot=await pilotForStudy()
  if(!exists('lean-'+path(i,500)))await city(i,{arms:['J'],pilot,mind:()=>student('P'),put:(k,v)=>put('lean-'+k,v)})
  for(const t of [50,200,500]){
    const y=get('lean-'+path(i,t)),group=source(i).life[Math.min(t,200)]
    const record=y.records.J,before=JSON.stringify(record)
    for(const rep of t===500?[0,1,2]:[0]){
      const rows=[]
      for(const [j,p] of group.entries()){
        const r=stream(738913+129781*i+j*379+rep*1833221)
        const brain=record.brains[p.id]
        assert.equal(brain.audited,0)
        assert.equal(brain.games,y.players[p.id].n)
        for(let draw=0;draw<6;draw++){
          const a=select(p,r),rival=group[(j+1+((i*3+draw*5+j+7*rep)%11))%12],enemy=select(rival,r)
          const seed=odd(r)
          for(const s of draw<4?[0,1]:[2])for(const first of [0,1]){
            const target=s===2?rival.id:'player',b=s===2?enemy:{list:starts[s]}
            const score=match(a,b,seed,first,[brain,null],[p.id,target],pilot,false).score
            rows.push([j,s,first,draw,a.lead,a.mode,score])
          }
        }
      }
      assert.equal(JSON.stringify(record),before)
      put('lean-eval-'+i+'-'+t+'-'+rep,rows)
    }
  }
  console.log('lean',i)
}