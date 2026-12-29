import {makeRival} from './rival-generator.js'

// The worker receives a leader ID and seed. It has no player state.
self.onmessage=({data:{id,seed}})=>{
  try{
    for(let attempt=1;attempt<=3;attempt++){
      const result=makeRival({id,seed:(seed+(attempt-1)*1000000)>>>0},
        played=>self.postMessage({attempt,played}))
      if(result.list){self.postMessage({done:true,result});return}
      if(result.reason==='pool')break
    }
    self.postMessage({done:true,error:'noMatch'})
  }catch{self.postMessage({done:true,error:'unavailable'})}
}
