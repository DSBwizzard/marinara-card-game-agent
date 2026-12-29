import {validEntry} from './generated-list.js'
import {opponents} from './decks.js'

// One disposable job per table. Cache only confirmed lists, separately
// from progress. The build derives the revision from the whole worker.
export function rivalCache(notify,launch=createWorker,revision=__RIVAL_REVISION__){
  let job=null,problem=null
  const ready=new Map()
  const key=id=>'marinara.cards.rival.'+id
  function read(id){
    if(ready.has(id))return ready.get(id)
    try{
      const data=JSON.parse(localStorage.getItem(key(id)))
      if(data?.revision===revision&&validEntry(id,data.entry))ready.set(id,data.entry)
    }catch{} // A private browser may still play from memory.
    return ready.get(id)
  }
  function stop(){
    const old=job
    job=null
    if(old){clearTimeout(old.timeout);old.worker?.terminate()}
  }
  function start(id){
    if(!Object.hasOwn(opponents,id))return
    stop()
    problem=null
    const current=job={id,attempt:1,played:0}
    const finish=(result,error)=>{
      if(job!==current)return
      stop()
      if(validEntry(id,result)){
        ready.set(id,result)
        try{localStorage.setItem(key(id),JSON.stringify({revision,entry:result}))}catch{}
      }else problem={id,error:error==='noMatch'?'noMatch':'workerUnavailable'}
      notify(id)
    }
    try{
      const worker=current.worker=launch()
      current.timeout=setTimeout(()=>finish(),180000)
      worker.onerror=()=>finish()
      worker.onmessage=({data})=>{
        if(job!==current)return
        if(data.done)return finish(data.result,data.error)
        current.played=data.played
        current.attempt=data.attempt
        notify(id)
      }
      worker.postMessage({id,seed:crypto.getRandomValues(new Uint32Array(1))[0]})
    }catch{finish()}
  }
  return {read,start,stop,get job(){return job},get problem(){return problem}}
}
function createWorker(){
  const url=URL.createObjectURL(new Blob([__RIVAL_WORKER__],{type:'text/javascript'}))
  try{
    const worker=new Worker(url)
    const terminate=worker.terminate.bind(worker)
    worker.terminate=()=>{terminate();URL.revokeObjectURL(url)}
    return worker
  }catch(e){URL.revokeObjectURL(url);throw e}
}
