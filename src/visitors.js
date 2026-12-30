// Each character occupies one seat, even when both of her lists are open.
// The High Roller keeps her own table. Classic Mari hosts the Club separately.
export const venues=['club','diamond','vesper','hearts']
export const haunts={
  M1:['hearts','diamond'],M2:['diamond','club'],M3:['hearts','club'],
  M4:['vesper','diamond'],M5:['club','diamond'],M6:['hearts','vesper'],
  M7:['diamond','vesper'],F19:['diamond','vesper'],F20:['club','hearts'],
  F22:['vesper','hearts'],F24:['hearts','club'],F26:['vesper','diamond']
}
export const firstMessageGuests=Object.keys(haunts).filter(id=>id.startsWith('F'))
export function preference(id,place,profiles=haunts){
  if(id==='L1'||(id==='M1'&&place==='club'))return 0
  const rank=profiles[id].indexOf(place)
  return rank===0?5:rank===1?3:1
}

export function cityState(data){
  const seed=data?.seed
  return {
    seed:Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff?seed:crypto.getRandomValues(new Uint32Array(1))[0],
    played:Number.isSafeInteger(data?.played)&&data.played>=0?data.played:0,
    room:venues.includes(data?.room)?data.room:'city',
    match:['pickup','desk','practice'].includes(data?.match)?data.match:null
  }
}
export function finishVisit(city,g){
  if(city.match==='pickup'&&!g.practice&&[0,1,-1].includes(g.result?.winner))city.played++
}

// Weight complete seatings, so the last guest gets the same consideration as
// the first. Cache totals by the remaining seat counts (4^4 states today).
export function seating(profiles){
  const people=Object.keys(profiles).filter(k=>k!=='L1')
  const weights=people.map(id=>venues.map(v=>preference(id,v,profiles)))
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
const deal=seating(haunts)
export function visitors(city,now=new Date()){
  const day=now.getFullYear()*10000+(now.getMonth()+1)*100+now.getDate()
  let state=city.seed^Math.imul(day,0x85ebca6b)^Math.imul(Math.floor(city.played/3),0x9e3779b9)
  // Separate from duel, pack and deck randomness. Reopening a room changes nothing.
  return deal(()=>{
    state=(state+0x6d2b79f5)|0
    let t=Math.imul(state^(state>>>15),1|state)
    t^=t+Math.imul(t^(t>>>7),61|t)
    return ((t^(t>>>14))>>>0)/4294967296
  })
}
