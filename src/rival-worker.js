import {registerPlan} from './visitors.js'
import {runRound} from './careers.js'
import {makeRival} from './rival-generator.js'
import {levels} from './encounter.js'

// Rank by the requested strength. A fallback already passed an independent
// check with its own pilot. Never present it as the requested difficulty.
self.onmessage=({data:{id,seed,difficulty,job,people}})=>{
  if(job){
    for(const p of Object.values(people))if(p.baseKey)registerPlan(p.id,p.baseKey)
    const results=[]
    const updated=runRound(people,job,results)
    self.postMessage({round:job.round,people:updated,results})
    return
  }
  try{
    let closest
    const distance=r=>Math.abs(r.target-levels[difficulty].target)
    for(let attempt=1;attempt<=3;attempt++){
      const result=makeRival({id,difficulty,seed:(seed+(attempt-1)*1000000)>>>0},
        played=>self.postMessage({attempt,played}))
      if(result.list){
        if(!closest||distance(result)<distance(closest))closest=result
        if(result.difficulty===difficulty)break
      }
      if(result.reason==='pool')break
    }
    self.postMessage(closest?{done:true,result:closest}:{done:true,error:'noMatch'})
  }catch{self.postMessage({done:true,error:'unavailable'})}
}
