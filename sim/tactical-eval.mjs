// node sim/tactical-eval.mjs [workers] [last checkpoint]
// Starter tests and fresh encounters against unchanged rival pilots.
// Each policy faces the same lists in both starting orders at each date.
import {isMainThread,workerData} from 'node:worker_threads'
import {loadPilot} from './tactical-learning.mjs'
import {pool,starts,arms,load,put,match,path,exists,times,ids,source,stream,odd,select} from './tactical-study.mjs'
import assert from 'node:assert/strict'

async function evaluate(i,t){
  const pilot=await loadPilot(),life=source(i).life
  const event=load(path(i,t)),group=life[Math.min(t,200)]
  const byMatch=[],before=JSON.stringify(event)
  for(const [j,p] of group.entries()){
    const r=stream(738913+129781*i+j*379)
    for(let draw=0;draw<6;draw++){
      const a=select(p,r)
      const k=(j+1+((i*3+draw*5+j)%11))%12
      const rival=group[k],enemy=select(rival,r)
      const seed=odd(r)
      for(const s of draw<4?[0,1]:[2])for(const first of [0,1]){
        const target=s===2?rival.id:'player',b=s===2?enemy:{list:starts[s]}
        const points=arms.map(arm=>{
          const brain=event.records[arm].brains[p.id]
          return match(a,b,seed,first,[brain,null],[p.id,target],pilot,false).score
        })
        if(t===0)assert.ok(points.every(x=>x===points[0]))
        byMatch.push([j,s,first,draw,a.lead,a.mode,...points])
      }
    }
  }
  assert.equal(JSON.stringify(event),before)
  put('eval-'+i+'-'+t,byMatch)
  console.log('evaluated',i,t,byMatch.length*4)
}
if(isMainThread){
  const items=times.filter(t=>t<=Number(process.argv[3]||500)).flatMap(t=>Array.from({length:8},(_,i)=>[i,t])).filter(([i,t])=>!exists('eval-'+i+'-'+t))
  await pool(new URL(import.meta.url),items,Number(process.argv[2]||4))
}else{
  const [i,t]=workerData
  for(let j=0;!exists(path(i,t))&&j<300;j++)await new Promise(r=>setTimeout(r,1000))
  await evaluate(i,t)
}