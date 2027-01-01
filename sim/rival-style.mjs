// Hold the actual deck, legal moves, table, opponent and seat constant.
// Everyone gives a recommendation before the original pilot plays.
import {tasks,brains,roster} from './rival-audit.mjs'
import {studyLesson} from './review-learning.mjs'
import {ids,stream,odd,starts} from './tactical-study.mjs'
import {cards} from '../src/cards.js'
import {think} from '../src/mari.js'
import {seat} from '../src/encounter.js'
import {opponents} from '../src/decks.js'
import {battle} from '../src/sparring.js'
import {legal} from '../src/duel.js'
import assert from 'node:assert/strict'
async function recommendations(i,pilot){
  const r=stream(847748+i*70032)
  const sets=[50,200,500].map(t=>brains(i,t)),outside=brains((i+1)%8)
  const start=JSON.stringify(sets)
  const make=x=>studyLesson([x,null],['rival','player'],pilot,true).pilot
  const opinions=sets.map(set=>ids.map(k=>make(set[k])))
  const general=ids.map(k=>make({...sets[2][k],profiles:{}}))
  const foreign=ids.map(k=>make(outside[k]))
  const rows=[]
  for(const [j,p] of roster(i).entries())for(const [index,d] of [p.decks[0],p.decks.at(-1)].entries()){
    const seed=odd(r)
    for(const first of [0,1]){
      const s=(i+j+index+first)%2
      const choose=g=>{
        const baseline=think(g)
        if(g.side!==0||g.choice||!['prep','prep2','action'].includes(g.phase))return baseline
        // Exclude pass/end and indistinguishable Bench positions when
        // counting whether at least two distinct non-pass plays exist.
        const key=a=>a.type==='play'&&cards[a.key].hp?a.key:JSON.stringify(a)
        const feasible=new Set(legal(g).filter(a=>a.type!=='end'&&a.type!=='prep2').map(key))
        if(feasible.size<2)return baseline
        const hash=new Map()
        const encode=a=>{
          const k=key(a)
          if(!hash.has(k))hash.set(k,hash.size)
          return hash.get(k)
        }
        encode(baseline)
        const predict=group=>group.map(p=>encode(p(g)))
        const v=opinions.map(predict)
        const clean=predict(general),peer=predict(foreign)
        rows.push({j,index,s,first,cat:baseline.type==='play'?cards[baseline.key].type:baseline.type,
          v,clean,peer})
        return baseline
      }
      battle([d.list,starts[s]],seed,first,choose,false,false,undefined,undefined,[seat(opponents[d.key],'Hard'),seat()])
    }
  }
  assert.equal(JSON.stringify(sets),start)
  return rows
}
await tasks(import.meta.url,'style',recommendations,undefined,4)
