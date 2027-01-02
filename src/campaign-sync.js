import {engine} from './marinara.js'

export async function campaigns(slot='',body){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),18000)
  try{
    return await engine('cards/campaigns'+(slot?'/'+slot:''),controller.signal,body)
  }finally{clearTimeout(timer)}
}

export function transaction(base,data){
  const request=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
  return {base,request,data,...(data===null?{erase:true}:{})}
}

// One writer per open table. Keep the exact transaction until the host
// acknowledges it, even if newer actions arrive while the POST is in flight.
export function campaignSession(slot,{version,data},notify,post=campaigns){
  let raw=data&&JSON.stringify(data),next,pending,working,error,closed=false
  const session={
    slot,
    storage:{
      getItem:()=>raw,
      setItem(key,value){
        if(closed)return
        raw=next=value
        flush()
      }
    },
    get dirty(){return !!(pending||next)},
    get error(){return error},
    flush,
    retry(){
      if(error!=='conflict')error=null
      return flush()
    },
    stop(){closed=true}
  }
  function flush(){
    if(closed||error)return Promise.resolve(false)
    if(!working&&session.dirty){
      working=drain().then(ok=>{
        working=null
        if(ok&&session.dirty)return flush()
        if(!closed)notify(error||'synced')
        return ok
      })
      notify('saving')
    }
    return working||Promise.resolve(true)
  }
  async function drain(){
    try{
      while(!closed&&session.dirty){
        if(!pending){
          const state=JSON.parse(next)
          state.stats.fast=false
          pending=transaction(version,state)
          next=null
        }
        const result=await post(slot,pending)
        if(result.version!==version+1)throw Error('Missing save receipt')
        version=result.version
        pending=null
      }
      return !closed
    }catch(e){
      error=e.status===409?'conflict':'unsaved'
      return false
    }
  }
  return session
}
