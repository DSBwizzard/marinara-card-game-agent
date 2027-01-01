// Validate three bands from ordinary background games on new deals.
// No part of these new games can affect membership in a bracket.
import {read,tasks,roster,brains,modes} from './rival-audit.mjs'
import {stream,match,starts,odd,select} from './tactical-study.mjs'
import assert from 'node:assert/strict'
async function run(i,pilot){
  const group=roster(i),book=brains(i),before=JSON.stringify(book)
  const history=read('history-'+i)
  const ranked=read('levels-'+i).filter(x=>!x.special).map(x=>{
    let n=0,points=0
    for(const e of history){
      if(e.id===x.id&&e.a===x.slot){n++;points+=e.score}
      if(e.other===x.id&&e.b===x.slot){n++;points+=1-e.score}
    }
    return {...x,estimate:(points+3)/(n+6)}
  }).sort((a,b)=>a.estimate-b.estimate||a.slot-b.slot||a.id.localeCompare(b.id))
  const out=[]
  for(const [j,x] of ranked.entries()){
    const p=group.find(v=>v.id===x.id),d=p.decks[x.slot],fraction=(j+.5)/ranked.length
    const mode=modes[Math.floor(fraction*3)]
    const seat={...d,mode}
    const r=stream(8471935+i*82374+group.indexOf(p)*14123+x.slot*789)
    const key={i,rank:j,fraction,estimate:x.estimate,id:x.id,lead:x.lead,slot:x.slot,mode}
    for(let draw=0;draw<8;draw++){
      const seed=odd(r)
      for(const [s,list] of starts.entries())for(const first of [0,1]){
        const m=match(seat,{list},seed,first,[book[x.id],null],[x.id,'player'],pilot,false)
        out.push({...key,s,first,score:m.score})
      }
    }
    const others=group.filter(v=>v.id!==x.id)
    for(let draw=0;draw<4;draw++){
      const q=others[(j+draw*3+i)%others.length]
      const enemy={...select(q,r)},seed=odd(r)
      if(enemy.mode==='Expert')enemy.mode='Hard'
      for(const first of [0,1]){
        const m=match(seat,enemy,seed,first,[book[x.id],book[q.id]],[x.id,q.id],pilot,false)
        out.push({...key,s:2,first,score:m.score})
      }
    }
  }
  assert.equal(JSON.stringify(book),before)
  return out
}
await tasks(import.meta.url,'verify3',run)
