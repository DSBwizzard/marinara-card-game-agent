import {opponents,knownOpponents,regulars} from './decks.js'

// Each character occupies one seat, even when both of her lists are open.
// The High Roller keeps her own table. Classic Mari hosts the Club separately.
export const venues=['club','diamond','vesper','hearts']
export const haunts={
  M1:['hearts','diamond'],M2:['diamond','club'],M3:['hearts','club'],
  M4:['vesper','diamond'],M5:['club','diamond'],M6:['hearts','vesper'],
  M7:['diamond','vesper'],F19:['diamond','vesper'],F20:['club','hearts'],
  DL:['vesper','diamond'],F22:['vesper','hearts'],F24:['hearts','club'],F26:['vesper','diamond']
}
export const firstMessageGuests=Object.keys(haunts).filter(id=>id.startsWith('F'))
export function preference(id,place,profiles=haunts){
  if(id==='L1'||(id==='M1'&&place==='club'))return 0
  const rank=profiles[id].indexOf(place)
  return rank===0?5:rank===1?3:1
}

export const periods=['morning','afternoon','evening','night']
// At their usual hour, regulars favor a particular table. All twelve stay playable.
const routines={
  morning:{M1:'hearts',F20:'club',F26:'diamond'},
  afternoon:{M3:'hearts',M5:'club',F24:'hearts'},
  evening:{M2:'hearts',M4:'diamond',F19:'diamond'},
  night:{DL:'vesper',M6:'vesper',M7:'vesper',F22:'vesper'}
}
// Imported seats own their lists, records and collections. Keep them out
// of the official card pools, generator benchmarks and free-play roster.
export function registerPlan(id,base){
  if(!/^U[a-f0-9]{16}$/.test(id)||!firstMessageGuests.includes(base))throw Error('Unknown player')
  const plan={...regulars[base],guest:id}
  for(const target of [opponents,knownOpponents,regulars])
    Object.defineProperty(target,id,{configurable:true,value:plan})
}
export function clearLocals(){
  for(const id of Object.getOwnPropertyNames(opponents)){
    if(/^U[a-f0-9]{16}$/.test(id)){
      for(const target of [opponents,knownOpponents,regulars,haunts,...Object.values(routines)])delete target[id]
    }
  }
}
export function registerLocals(locals){
  for(const [id,g] of Object.entries(locals)){
    registerPlan(id,g.base)
    if(!venues.includes(g.home)||!periods.includes(g.period))throw Error('Invalid haunt')
    Object.defineProperty(haunts,id,{configurable:true,value:[g.home,venues[(venues.indexOf(g.home)+1)%4]]})
    for(const p of periods)delete routines[p][id]
    Object.defineProperty(routines[g.period],id,{configurable:true,value:g.home})
  }
}
export function attachLocals(city,locals){
  Object.defineProperty(city,'guests',{configurable:true,value:Object.keys(locals)})
}
export const periodAt=time=>periods[time%periods.length]
export const dayAt=time=>Math.floor(time/periods.length)
const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<Number.MAX_SAFE_INTEGER-8
export function inviteGuest({list}){
  const r=Object.hasOwn(opponents,list)&&opponents[list]
  return r?.guest||r?.mari||r?.form
}
function invitation(note){
  if(!note||typeof note.list!=='string'||!validTime(note.at)||!venues.includes(note.room))return null
  const id=inviteGuest(note)
  return Object.hasOwn(haunts,id)&&preference(id,note.room)?{list:note.list,room:note.room,at:note.at}:null
}
export function cityState(data){
  const seed=Number.isInteger(data?.seed)&&data.seed>=0&&data.seed<=0xffffffff?
    data.seed:crypto.getRandomValues(new Uint32Array(1))[0]
  const time=validTime(data?.time)?data.time:0
  return {
    seed,time,
    invite:data?.invite?.at>=time?invitation(data.invite):null,
    untilInvite:[1,2,3,4,5].includes(data?.untilInvite)?data.untilInvite:3,
    played:Number.isSafeInteger(data?.played)&&data.played>=0?data.played:0,
    room:venues.includes(data?.room)?data.room:'city',
    match:['pickup','desk','practice'].includes(data?.match)?data.match:null
  }
}
// Waiting only moves the clock. Only a settled Collection pickup earns an invitation.
export function advancePeriod(city){
  city.time++
  if(city.invite&&city.time>city.invite.at)city.invite=null
}
export function finishVisit(city,g,rated){
  const winner=g.result?.winner
  if(g.practice||g.terms?.kind==='trial'||city.match==='practice'||![0,1,-1].includes(winner))return
  advancePeriod(city)
  if(city.match!=='pickup')return
  city.played++
  if(!rated||g.generated||winner===-1||city.invite)return
  const note=invitation({list:g.list,room:city.room,at:city.time+2})
  if(!note||--city.untilInvite)return
  // Meet at the same table in two to five periods. Save the actual variant,
  // time and venue once, independent of subsequent visits or clock changes.
  const id=inviteGuest(note)
  const hour=periods.findIndex(p=>Object.hasOwn(routines[p],id))
  if(hour>=0)note.at+=(hour+periods.length-note.at%periods.length)%periods.length
  if(g.rival)note.offer=g.rival
  city.invite=note
  city.untilInvite=3+((city.seed^Math.imul(city.played,0x9e3779b9))>>>0)%3
}

// Weight complete seatings, so the last guest gets the same consideration as
// the first. Cache totals by the remaining seat counts (4^4 states today).
export function seating(profiles,regulars={},reserved=null){
  const people=Object.keys(profiles).filter(k=>k!=='L1')
  const weights=people.map(id=>venues.map(v=>{
    if(reserved?.id===id&&reserved.room!==v)return 0
    const weight=preference(id,v,profiles)
    return weight&&regulars[id]===v?12:weight
  }))
  const cache=new Map()
  function options(i,seats){
    const key=seats.join(',')
    if(cache.has(key))return cache.get(key)
    let total=0
    const choices=[]
    for(const [v,n] of seats.entries()){
      if(!n||!weights[i][v])continue
      const next=seats.slice()
      next[v]--
      const weight=weights[i][v]*(i+1===people.length?1:options(i+1,next).total)
      if(weight)choices.push({v,next,until:total+=weight})
    }
    const result={total,choices}
    cache.set(key,result)
    return result
  }
  return function deal(random){
    const result=Object.fromEntries(venues.map(v=>[v,[]]))
    let seats=venues.map(()=>Math.floor(people.length/venues.length))
    const extra=Math.floor(random()*venues.length)
    for(let i=0;i<people.length%venues.length;i++)seats[(extra+i)%venues.length]++
    for(const [i,id] of people.entries()){
      const {choices,total}=options(i,seats)
      const draw=random()*total
      const {v,next}=choices.find(c=>draw<c.until)
      result[venues[v]].push(id)
      seats=next
    }
    return result
  }
}
const tables=Object.fromEntries(periods.map(p=>[p,seating(haunts,routines[p])]))
export function visitors(city){
  const time=city.time??0,period=periodAt(time)
  const note=city.invite
  const reserved=note&&time===note.at?{id:inviteGuest(note),room:note.room}:null
  let profiles=haunts
  if(city.guests?.length){
    // Keep the twelve-seat search constant in size. Rotate through everyone
    // and reserve a seat only for the period of a confirmed invitation.
    const pool=[...Object.keys(haunts),...city.guests]
    const start=(city.seed+time)%pool.length
    const row=Array.from({length:12},(_,i)=>pool[(start+i)%pool.length])
    if(reserved&&!row.includes(reserved.id))row[11]=reserved.id
    profiles=Object.fromEntries(row.map(id=>[id,haunts[id]]))
  }
  const deal=reserved||profiles!==haunts?seating(profiles,routines[period],reserved):tables[period]
  let state=city.seed^Math.imul(time,0x85ebca6b)
  // Separate from duel, pack and deck randomness. Reopening a room changes nothing.
  return deal(()=>{
    state=(state+0x6d2b79f5)|0
    let t=Math.imul(state^(state>>>15),1|state)
    t^=t+Math.imul(t^(t>>>7),61|t)
    return ((t^(t>>>14))>>>0)/4294967296
  })
}
