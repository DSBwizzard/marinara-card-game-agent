import {cityMemories} from './life.js'
import {rememberGame,publish} from './history.js'
import {witnessed} from './discovery.js'
import {visitors} from './visitors.js'
import {stream} from './residents.js'
import {policy,matchNotes} from './learning.js'
import {createWorker} from './rival-cache.js'

export function scheduleRound(league,city,g,free,history){
  if(!g.rival||g.generated||g.practice||g.terms?.kind==='trial'||free||![-1,0,1].includes(g.result?.winner))return
  const {id,lead}=g.rival,round=league.round+league.pending.length+1
  const seed=(city.seed^Math.imul(round,0x734785db))>>>0
  const rng=stream(seed)
  const rooms=Object.values(visitors(city)),tables=[]
  const take=items=>items.splice(Math.floor(rng()*items.length),1)[0]
  for(let i=0;i<3;i++){
    const row=take(rooms).filter(k=>k!==id)
    tables.push([take(row),take(row)])
  }
  const result=matchNotes(g).report(g.result.winner)
  if(history)rememberGame(history,g,city.time,[...witnessed(g),...result.sides[1].plays])
  league.pending.push({round,id,lead,seed,tables,result,time:city.time})
  return result
}

// Keep using the same policy if the previous round settles mid-duel.
const pilots=new WeakMap()
export function rivalMove(g,league){
  if(!pilots.has(g))pilots.set(g,policy(league.people[g.rival.id],'player'))
  return pilots.get(g)(g)
}

// Save the result and its pending round together. On reload, retry from
// that snapshot. Only replace the population, never the rest of the save.
export function leagueWorker(state,save,launch=createWorker){
  let current
  function stop(){
    const prior=current
    current=null
    if(prior){clearTimeout(prior.timeout);prior.worker.terminate()}
  }
  function resume(){
    const league=state.league,job=league.pending[0]
    if(!job||current||state.problem)return
    let worker
    try{
      worker=launch()
      const active=current={worker}
      const fail=()=>{
        if(current!==active)return
        stop()
        console.warn('Aces High could not finish the city round. It will retry on the next visit.')
      }
      active.timeout=setTimeout(fail,180000)
      worker.onerror=worker.onmessageerror=fail
      worker.onmessage=({data})=>{
        if(current!==active)return
        if(!data.people||data.round!==job.round)return fail()
        stop()
        if(state.league!==league||league.pending[0]!==job||state.problem)return
        if(state.history)publish(state.history,job,data.results,league.people,data.people,cityMemories(state.life,job,data.results))
        league.people=data.people
        league.round=job.round
        league.pending.shift()
        save()
        resume()
      }
      worker.postMessage({job,people:league.people})
    }catch{
      stop()
      console.warn('Aces High could not start the city worker. Progress is queued.')
    }
  }
  return {resume,stop}
}
