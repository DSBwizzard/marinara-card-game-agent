import {cards,setOf,golden,collectorKeys} from './cards.js'
import {starterGrant} from './decks.js'
import {hasFullArt} from './rarity.js'

export const pages=collectorKeys
export const pageKeys=set=>pages.filter(k=>setOf(k)===set)
export const discovered=(state,k,full=false)=>(full?state.foils:state.seen).includes(k)
export const progress=(state,set)=>pageKeys(set).filter(k=>discovered(state,k)).length
export function notice(state,k,full=false){
  if(!Object.hasOwn(cards,k))return
  if(!state.seen.includes(k))state.seen.push(k)
  if(full&&hasFullArt(k)&&!state.foils.includes(k))state.foils.push(k)
}
export function journal(data){
  const initial=[...new Set([...Object.keys(starterGrant(data.starter)),...pages.filter(k=>cards[k].type==='Ace'),...(data.legacySpark?['G3']:[]),...Object.keys(data.copies||{})])]
  const {seen=initial,foils=Object.keys(data.fullArt||{}),recent=initial.slice().sort((a,b)=>Number(cards[a].type==='Ace')-Number(cards[b].type==='Ace')),pinned=[]}=data
  for(const list of [seen,foils,recent,pinned]){
    if(!Array.isArray(list)||new Set(list).size!==list.length||list.some(k=>typeof k!=='string'||!Object.hasOwn(cards,k)||!seen.includes(k)))throw Error('Invalid collection journal')
  }
  if(foils.some(k=>!hasFullArt(k)))throw Error('Invalid Full Art journal')
  return {seen:[...new Set([...seen,...initial])],foils:[...new Set([...foils,...Object.keys(data.fullArt||{})])],recent,pinned}
}
const glimpses=new WeakMap()
export function witnessed(game){return [...(glimpses.get(game)||[])]}
// Only public faces count. Never traverse a hand, deck, prize or replay log.
export function observeTable(state,g,action){
  if(state?.free||!g.turn||g.practice||g.generated||g.terms?.kind==='trial')return
  let shown=glimpses.get(g)
  if(g.rival&&!shown)glimpses.set(g,shown=new Set())
  function reveal(k){
    if(state)notice(state,k)
    if(shown&&Object.hasOwn(cards,k))shown.add(k)
  }
  function observe(p){
    for(const u of p.b)if(u){
      reveal(u.key)
      for(const k of u.energy||[])reveal(k)
      if(u.gear)reveal(u.gear)
    }
    for(const k of p.discard)reveal(k)
    if(p.revealed)for(const k of golden)reveal(k)
  }
  for(const e of action?.events||[]){
    observe(e.frame.players[1])
    if(e.side===1&&e.reveal)reveal(e.reveal)
    if(e.side===1&&['place','equip','utility','discard','return','recover','club'].includes(e.kind))reveal(e.key)
  }
  observe(g.players[1])
}
