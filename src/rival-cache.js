import {validEntry} from './generated-list.js'
import {opponents} from './decks.js'
import {levels,seat} from './encounter.js'

const prefix='marinara.cards.rival.'
export function clearRivalCache(storage){
  for(let i=storage.length-1;i>=0;i--){
    const slot=storage.key(i)
    if(slot?.startsWith(prefix))storage.removeItem(slot)
  }
}

// One disposable job per table. Cache only confirmed lists, separately
// from progress. The build derives the revision from the whole worker.
export function rivalCache(notify,launch=createWorker,revision=__RIVAL_REVISION__){
  let job=null,problem=null
  const ready=new Map()
  const key=(id,level)=>prefix+id+'.'+level
  function read(id,difficulty=seat(opponents[id]).difficulty){
    const slot=key(id,difficulty)
    if(ready.has(slot))return ready.get(slot)
    try{
      const data=JSON.parse(localStorage.getItem(slot))
      if(data?.revision===revision&&validEntry(id,data.entry,difficulty))ready.set(slot,data.entry)
    }catch{} // A private browser may still play from memory.
    return ready.get(slot)
  }
  function stop(){
    const old=job
    job=null
    if(old){clearTimeout(old.timeout);old.worker?.terminate()}
  }
  function start(id,difficulty=seat(opponents[id]).difficulty){
    if(!Object.hasOwn(opponents,id)||!Object.hasOwn(levels,difficulty))return
    const slot=key(id,difficulty)
    stop()
    problem=null
    const current=job={id,difficulty,attempt:1,played:0}
    const finish=(result,error)=>{
      if(job!==current)return
      stop()
      if(validEntry(id,result,difficulty)){
        ready.set(slot,result)
        try{localStorage.setItem(slot,JSON.stringify({revision,entry:result}))}catch{}
      }else problem={id,difficulty,error:error==='noMatch'?'noMatch':'workerUnavailable'}
      notify(id)
    }
    try{
      const worker=current.worker=launch()
      const heartbeat=()=>{clearTimeout(current.timeout);current.timeout=setTimeout(()=>finish(),180000)}
      heartbeat()
      worker.onerror=()=>finish()
      worker.onmessage=({data})=>{
        if(job!==current)return
        if(data.done)return finish(data.result,data.error)
        heartbeat()
        current.played=data.played
        current.attempt=data.attempt
        notify(id)
      }
      worker.postMessage({id,difficulty,seed:crypto.getRandomValues(new Uint32Array(1))[0]})
    }catch{finish()}
  }
  return {read,start,stop,get job(){return job},get problem(){return problem}}
}
export function createWorker(){
  const url=URL.createObjectURL(new Blob([__RIVAL_WORKER__],{type:'text/javascript'}))
  try{
    const worker=new Worker(url)
    const terminate=worker.terminate.bind(worker)
    worker.terminate=()=>{terminate();URL.revokeObjectURL(url)}
    return worker
  }catch(e){URL.revokeObjectURL(url);throw e}
}
