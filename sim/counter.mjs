// Paired progression study. No user profiles or game saves.
import {cards,limit,setOf,foundation,expansion} from '../src/cards.js'
import {starter,strategies,regulars} from '../src/decks.js'
import {firstMessageGuests} from '../src/visitors.js'
import {firstReward,winDust,lossDust} from '../src/collection.js'
import {booster} from '../src/booster.js'
import {price} from '../src/rarity.js'
import {sets,stock,selection,requests,quote} from '../src/offers.js'

function stream(seed){
  let x=seed>>>0
  return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
}
const runs=Number(process.argv[2]||2000),rate=Number(process.argv[3]||.5)
const lists={...strategies,...regulars}
const guests=[firstMessageGuests,Object.keys(strategies)]
const offList=stock.filter(k=>!starter[k]&&!guests.flat().some(id=>lists[id].list[k]))
const roll=(pool,r)=>pool[Math.floor(r()*pool.length)]
const trials=Array.from({length:runs},(_,i)=>{
  const r=stream((i+1)*119397),wins=new Set()
  return Array.from({length:60},(_,t)=>{
    const side=t%2,id=roll(guests[side].filter(id=>!id.endsWith('B')||wins.has(id.slice(0,-1)+'A')),r)
    const win=r()<rate,bonus=win&&!wins.has(id)?firstReward(id):[]
    if(win)wins.add(id)
    // Six different non-basic faces per duel is a proxy, not a bot simulation.
    const pool=Object.keys(lists[id].list).filter(k=>cards[k].type!=='Ace')
    const faces=Array.from({length:6},()=>pool.splice(Math.floor(r()*pool.length),1)[0])
    return {faces,bonus,won:win?[booster(sets[side],r),booster(sets[side],r)]:[]}
  })
})
function play(events,i,{pack,shop,late}){
  const offers=stream(93159*i+627),extra=stream(73913*i+333),help=stream(3637*i+98)
  const known=new Set(),names=new Set(),owned={...starter},seen=[0,0],rows=[]
  let dust=0,bought=0,asked=0,lastDay=-1
  const see=k=>{
    if(known.has(k))return
    known.add(k)
    seen[Number(setOf(k)===expansion)]++
  }
  for(const k in starter){see(k);names.add(k)}
  function add(k,full=false){
    see(k);names.add(k)
    owned[k]=(owned[k]||0)+1
    // Sell only surplus Standard copies. Never cash in Full Art.
    if(owned[k]>limit(k)&&!full){owned[k]--;dust+=price(k).dust}
  }
  const open=({pack,full})=>pack.forEach(k=>add(k,k===full))
  for(const [t,{faces,won,bonus}] of events.entries()){
    dust+=won.length?winDust:lossDust
    faces.forEach(see);bonus.forEach(k=>add(k));won.forEach(open)
    if(pack)while(dust>=pack){
      dust-=pack;open(booster(sets[bought++%2],extra))
    }
    if(shop!=null&&(t+1)%3===0){
      const items=selection(k=>known.has(k),null,offers)
      items.forEach(({k})=>see(k))
      const day=Math.floor(t/6)
      if(late!=null&&day>lastDay&&Math.max(...seen)>=100&&Math.min(...seen)<125){
        const side=seen[0]===125||seen[1]>=100&&seen[1]<125&&seen[0]<seen[1]?1:0
        const desk=requests(sets[side],k=>known.has(k),help)
        if(desk.length){
          asked++;lastDay=day
          desk.forEach(({k})=>see(k))
          const item=desk.sort((a,b)=>quote(a)-quote(b))[0]
          if(dust>=quote(item,late)){dust-=quote(item,late);add(item.k)}
        }
      }
      for(const it of items.sort((a,b)=>quote(a)-quote(b))){
        if(!names.has(it.k)&&dust>=quote(it,shop)){
          dust-=quote(it,shop);add(it.k,it.full);bought++
        }
      }
    }
    if([12,30,60].includes(t+1))rows.push([known.size,names.size,offList.filter(k=>known.has(k)).length,offList.filter(k=>names.has(k)).length,dust,bought,asked,Number(known.size===250)*100])
  }
  return rows
}
console.log('profiles',runs,'win rate',rate,'outside lists',offList.length)
for(const set of [foundation,expansion]){
  const rng=stream(9642),n=50000
  const totals=Array.from({length:n},()=>{
    const {pack,full}=booster(set,rng)
    return pack.reduce((v,k)=>v+price(k,k===full).dust,0)
  })
  console.log(set,'average if liquidated',totals.reduce((a,b)=>a+b)/n)
}
console.log('policy after 12/30/60 duels: seen, owned, off-list seen, off-list owned, Dust, buys, requests, % seen all')
for(const policy of [{},{pack:150},{pack:200},{pack:250},{shop:0},{shop:.2},{shop:.25},{shop:.25,late:0},{shop:.25,late:.25}]){
  const rows=trials.map((events,i)=>play(events,i,policy))
  console.log(JSON.stringify(policy),rows[0].map((row,j)=>row.map((_,k)=>(rows.reduce((n,r)=>n+r[j][k],0)/runs).toFixed(1)).join(' ')).join(' / '))
}
