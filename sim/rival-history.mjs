// Replay the final 300 duels of J, starting at the exact 200 checkpoint.
// Extract only ordinary NPC-vs-NPC results to rank each opponent+deck.
import {roster,brains,tasks} from './rival-audit.mjs'
import {stream,odd,ids,select,starts,match} from './tactical-study.mjs'
import {visitors} from '../src/visitors.js'
import {seat} from '../src/encounter.js'
import {opponents} from '../src/decks.js'
import assert from 'node:assert/strict'
const mix=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
async function collect(i,pilot){
  const pool=Object.fromEntries(roster(i).map(p=>[p.id,p]))
  const book=brains(i,200),rng=stream(73001+i*917),seed=odd(rng),out=[]
  for(const id of ids)odd(rng)
  // Advance the fixture generator to the checkpoint. Earlier rosters use
  // identical counts of RNG draws even when deck lists differ.
  for(let t=1;t<=500;t++){
    const table=visitors({seed,time:t-1}),player=ids[Math.floor(rng()*ids.length)]
    const rooms=mix(Object.values(table),rng).slice(0,3)
    const pairs=[[player,null],...rooms.map(row=>mix(row.filter(id=>id!==player),rng).slice(0,2))]
    for(const [id,other] of pairs){
      const a=select(pool[id],rng),b=other?select(pool[other],rng):{list:starts[(t+i)%2]}
      const deal=odd(rng),first=Number(rng()<.5)
      if(t<=200)continue
      const m=match(a,b,deal,first,[book[id],other?book[other]:null],[id,other||'player'],pilot,true)
      if(!other||[a,b].some(d=>seat(opponents[d.key]).prizes===0))continue
      out.push({t,id,other,a:pool[id].decks.indexOf(a),b:pool[other].decks.indexOf(b),score:m.score})
    }
  }
  assert.deepEqual(JSON.parse(JSON.stringify(book)),brains(i))
  return out
}
await tasks(import.meta.url,'history',collect)
