// node sim/review-eval.mjs [workers] [max checkpoint]
// Rescore the matched deals and freeze all memory during testing.
import assert from 'node:assert/strict'
import {isMainThread,workerData} from 'node:worker_threads'
import {load,path,match,select,starts,source,stream,odd} from './tactical-study.mjs'
import {pilotForStudy} from './review-learning.mjs'
import {get,put,workers,arms,exists} from './review-pool.mjs'
const marks=[0,50,200,500]
async function evaluate(i,t,rep){
  const pilot=await pilotForStudy(),group=source(i).life[Math.min(t,200)]
  const old=load(path(i,t)).records,fresh=get(path(i,t)).records
  const previous=load('eval-'+i+'-'+t),rows=[]
  const before=JSON.stringify([old,fresh])
  for(const [j,p] of group.entries()){
    const r=stream(738913+129781*i+j*379+rep*1833221)
    const d=old.D.brains[p.id]
    const policies=[null,d,...arms.map(x=>fresh[x].brains[p.id]),{...d,variant:'P'}]
    for(let draw=0;draw<6;draw++){
      const a=select(p,r),rival=group[(j+1+((i*3+draw*5+j+7*rep)%11))%12],enemy=select(rival,r)
      const seed=odd(r)
      for(const s of draw<4?[0,1]:[2])for(const first of [0,1]){
        const target=s===2?rival.id:'player',b=s===2?enemy:{list:starts[s]}
        const oldRow=previous[rows.length],meta=[j,s,first,draw,a.lead,a.mode]
        if(!rep)assert.deepEqual(meta,oldRow.slice(0,6))
        const scores=policies.map((brain,k)=>{
          if(!rep&&k<2&&draw!==0)return oldRow[k===0?6:9]
          const score=match(a,b,seed,first,[brain,null],[p.id,target],pilot,false).score
          if(!rep&&k<2)assert.equal(score,oldRow[k===0?6:9])
          return score
        })
        if(t===0)assert.ok(scores.every(x=>x===scores[0]))
        rows.push([...meta,...scores])
      }
    }
  }
  assert.equal(JSON.stringify([old,fresh]),before)
  put(file(i,t,rep),rows)
  console.log('scored',i,t,rep)
}
function file(i,t,rep){return 'eval-'+i+'-'+t+'-'+rep}
if(isMainThread){
  const items=marks.filter(t=>t<=Number(process.argv[3]||500)).flatMap(t=>(t===500?[0,1,2]:[0]).flatMap(rep=>Array.from({length:8},(_,i)=>[i,t,rep]))).filter(x=>!exists(file(...x)))
  await workers(new URL(import.meta.url),items,Number(process.argv[2]||6))
}else{
  const [i,t,rep]=workerData
  for(let j=0;!exists(path(i,t))&&j<600;j++)await new Promise(r=>setTimeout(r,1000))
  await evaluate(i,t,rep)
}
