// Keep a draft's Characters, suit split and setup
// cards. Redraft support in several styles without any named-card rules.
import {mechanics} from './mechanics.js'
import {foundation,pays} from './cards.js'
import {auditDeck,preservesSupport} from './activation.js'
export function supportOptions({list,seed,available,baseOnly,book=mechanics,extended=false}){
  let state=seed>>>0
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  const entries=Object.entries(list)
  const allies=entries.map(([k])=>book[k]).filter(c=>c.type==='Character'&&!c.offers.includes('win'))
  const energy=entries.flatMap(([k,n])=>book[k].type==='Ace'?Array(n).fill(k):[])
  const cap=c=>Math.min(c.limit,available?available[c.key]??0:c.limit)
  const pool=Object.values(book).filter(c=>['Utility','Equipment'].includes(c.type)&&cap(c)>0&&
    (!baseOnly||c.set===(allies.find(x=>x.legendary)?.set??foundation))&&allies.some(u=>u.suit.includes(c.suit)&&
      (!c.lines[0].needsFirstMove||u.offers.includes('benchMove')))&&
    c.lines.every(l=>l.phase!=='action'||pays(energy,l.cost)))
  const setup=c=>c.offers.some(t=>t.startsWith('search')||t==='prizeExchange')
  const needs=new Set(allies.flatMap(a=>a.needs))
  function roll(utilities,style){
    const next={...list}
    for(const type of utilities?['Equipment','Utility']:['Equipment']){
      let left=0
      for(const [k,n] of entries)if(book[k].type===type&&!setup(book[k])){
        left+=n
        delete next[k]
      }
      const rank=c=>{
        // Explore easy-to-use effects, direct support and unrestricted draws
        // from the legal pool. Keep different mixes available for a given lead.
        const unconditional=!c.needs.length&&!c.lines[0].requires
        const supplies=c.offers.some(t=>needs.has(t))
        // Favor widely wearable Equipment with an immediate effect or a
        // benefit that stays useful without attacking from the Bench.
        const reach=allies.filter(a=>a.suit.includes(c.suit)).length/allies.length
        const reliable=c.offers.some(t=>['playGearDraw','prevent','survive','attackBonus','damage','singleDraw','multiDraw'].includes(t))
        const weight=style===0?1:style===1?(unconditional?5:1):
          style===2?(supplies?4:1):style===3?(c.suit===''?6:1):
          1+reach*(reliable?6:1)*(unconditional?2:1)
        return -Math.log(1-rand())/weight
      }
      const choices=pool.filter(c=>c.type===type&&!setup(c)).map(c=>[c,rank(c)]).sort((a,b)=>a[1]-b[1])
      for(const [c] of choices){
        if(!left)break
        const n=Math.min(left,cap(c),c.lines[0].requires?1:rand()<.5?2:3)
        next[c.key]=n
        left-=n
      }
      if(left)return list
    }
    return next
  }
  const before=auditDeck(list,book)
  const result=[list],seen=new Set([JSON.stringify(Object.entries(list).sort())])
  for(const utility of [false,true])for(let style=0;style<(extended?5:4);style++){
    const d=roll(utility,style),id=JSON.stringify(Object.entries(d).sort())
    if(!seen.has(id)&&preservesSupport(before,auditDeck(d,book))){seen.add(id);result.push(d)}
  }
  return result
}

// Use paired game results only. Keep a draft already near the target.
export function select(scores){
  const distance=x=>Math.abs(.5-x)
  if(distance(scores[0])<=.05)return 0
  return scores.reduce((i,x,j)=>distance(x)<distance(scores[i])?j:i,0)
}
