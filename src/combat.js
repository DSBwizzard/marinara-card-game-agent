import {cards,suits,pays,validDeck,foundation,setOf,limit} from './cards.js'
import {mechanics as book}from './mechanics.js'
import {legal,damage,unit,moveFor,perform}from './duel.js'
import {aceSplit}from './decks.js'
const table=(k,energy=[])=>({...unit(k),energy})
const player=(a,b)=>({b:[a,b,null,null,null],once:[],deck:[...suits],hand:[],prizes:[...suits],discard:[]})
// A generic incoming hit measures how much the actual move protects the lead.
const foe=Object.values(cards).filter(c=>!c.legendary&&c.hp&&c.moves.some(m=>m.amount&&!m.effect&&!m.each)).sort((a,b)=>b.hp-a.hp)[0]
const strike=foe.moves.findIndex(m=>m.amount&&!m.effect&&!m.each)
function pressure(c,lead){
  const values=[]
  for(const count of [1,2])for(const hurt of [false,true])for(const second of [true,false]){
    let best=0
    const energy=[...new Set(c.moves.filter(m=>m.cost.length<=count).map(m=>m.cost.replaceAll('☆',c.suit[0])))]
    for(const cost of energy){
      const a=table(c.key,[...cost]),b=table(lead.key,[...lead.suit]),t=table(foe.key),other=table(foe.key)
      if(hurt){a.hp-=30;b.hp-=30;t.hp=50;b.hit=4}
      const g={phase:'action',turn:5,side:0,turnSide:0,spent:[false,second],serial:0,log:[],result:null,seed:123,players:[player(a,b),player(t,other)]}
      const incoming=x=>damage({...x,side:1},0,strike,1)
      for(const action of legal(g).filter(m=>m.type==='move'&&m.from===0&&m.to!==1)){
        const m=moveFor(g,action).move
        if(!m.amount)continue
        const next=structuredClone(g)
        perform(next,action)
        const [p,q]=next.players
        const net=(t.hp-(q.b[0]?.hp||0))+(other.hp-(q.b[1]?.hp||0))+(p.b[0]?.hp||0)-a.hp+(p.b[1]?.hp||0)-b.hp
        const cover=q.b[0]&&p.b[1]?incoming(g)-incoming(next):0
        best=Math.max(best,net+cover)
      }
    }
    values.push(best)
  }
  return values.reduce((a,b)=>a+b,0)/values.length
}

// Each guest gets its own cache row even after a key is reused.
const cache=new WeakMap()
function score(c,lead){
  if(!cache.has(lead))cache.set(lead,new WeakMap())
  const row=cache.get(lead)
  if(!row.has(c))row.set(c,pressure(c,lead))
  return row.get(c)
}
function usable(d){
  const rows=Object.keys(d).map(k=>book[k])
  const allies=rows.filter(c=>c.type==='Character'&&!c.offers.includes('win'))
  const aces=suits.flatMap(s=>Array(d[s]||0).fill(s))
  return validDeck(d)&&rows.every(c=>c.lines.every(l=>l.phase!=='action'||pays(aces,l.cost))&&
    (!['Utility','Equipment'].includes(c.type)||allies.some(u=>u.suit.includes(c.suit)&&
      (!c.lines[0].needsFirstMove||u.offers.includes('benchMove')))))
}

// This is a challenger, never a forced upgrade. Leave protected partners
// and hand-only victories alone. Keep the copy counts of each swapped name.
export function combatVariation({list,lead,baseOnly,available,reasons={}}){
  if(book[lead].offers.includes('win'))return
  const palette=suits.filter(k=>list[k])
  const pool=Object.values(cards).filter(c=>c.hp&&!c.legendary&&!c.golden&&c.key!==lead&&
    (!baseOnly||setOf(c.key)===foundation)&&[...c.suit].every(s=>palette.includes(s)))
  const byScore=(a,b)=>score(b,cards[lead])-score(a,cards[lead])
  const choices=pool.filter(c=>!list[c.key]).sort(byScore)
  let next=list,count=0
  for(const old of pool.filter(c=>list[c.key]&&!reasons[c.key]?.includes('partner')).sort(byScore).reverse()){
    for(const c of choices){
      if(byScore(c,old)>=0)break
      const n=list[old.key]
      if(next[c.key]||limit(c.key)<n||available&&!(available[c.key]>=n))continue
      const trial={...next,[c.key]:n}
      delete trial[old.key]
      if(!usable(trial))continue
      next=trial
      count++
      break
    }
    if(count===4)break
  }
  if(!count)return
  const split=aceSplit(next,palette.reduce((sum,s)=>sum+list[s],0))
  const adjusted={...next,...split}
  return palette.every(s=>split[s])&&usable(adjusted)?adjusted:next
}
