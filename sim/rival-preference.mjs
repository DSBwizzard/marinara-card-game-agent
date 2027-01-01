// Bounded mechanical preferences from the rival's original decks.
// Give each tactic zero, four or ten evaluation points of extra weight.
// This is a separate what-if test. It cannot update the saved learners.
import {tasks,brains,roster,read} from './rival-audit.mjs'
import {studyLesson} from './review-learning.mjs'
import {tastes} from './rival-habits.mjs'
import {stream,odd,starts,ids,select,match} from './tactical-study.mjs'
import {get} from './review-pool.mjs'
import {mechanics} from '../src/mechanics.js'
import {cards} from '../src/cards.js'
import {legal} from '../src/duel.js'
import {think} from '../src/mari.js'
import {seat} from '../src/encounter.js'
import {opponents} from '../src/decks.js'
import {battle} from '../src/sparring.js'
import assert from 'node:assert/strict'
const affinities=new WeakMap()
function leaning(profile,effect){
  if(!effect)return 0
  if(!affinities.has(profile))affinities.set(profile,new WeakMap())
  const memo=affinities.get(profile)
  if(!memo.has(effect)){
    let w=0
    for(const t of [...effect.needs,...effect.offers])w=Math.max(w,profile[t]||0)
    memo.set(effect,w)
  }
  return memo.get(effect)
}
function favor(pilot,profile,size){
  const run=(g,f)=>{
    const prefer=(s,a,m,base)=>{
      const value=f(s,a,m,base)
      if(!(base>0))return value
      const p=s.players[s.side]
      let bias=0
      if(m){
        const k=p.b[a.borrow??a.from].key
        const line=mechanics[k].lines.find(x=>x.kind==='move'&&x.index===a.n)
        bias=leaning(profile,line)
      }else if(a.type==='play'){
        const item=mechanics[a.key],u=p.b[a.to]
        if(item.type==='Ace')bias=leaning(profile,mechanics[u.key])
        if(item.type==='Equipment')bias=.5*(leaning(profile,item)+leaning(profile,mechanics[u.key]))
        if(item.type==='Utility')bias=leaning(profile,item)
      }
      return value+Math.min(size*bias,base*.25)
    }
    prefer.prep=f.prep
    return pilot(g,prefer)
  }
  run.lesson=studyLesson
  return run
}
async function compare(i,pilot){
  const b=brains(i),group=roster(i),canonical=roster(i,0)
  const tastesById=Object.fromEntries(canonical.map(p=>[p.id,tastes(p.decks)]))
  const all=[4,10].map(size=>ids.map(k=>favor(pilot,tastesById[k],size)))
  const decide=all.map(arm=>ids.map((k,n)=>studyLesson([b[k],null],[k,'player'],arm[n],true).pilot))
  const observations=read('style-'+i),r=stream(847748+i*70032)
  const play=[],rows=[]
  for(const [j,p] of group.entries()){
    assert.equal(ids[j],p.id)
    for(const [index,d] of [p.decks[0],p.decks.at(-1)].entries()){
      const seed=odd(r)
      for(const first of [0,1]){
        const s=(i+j+index+first)%2
        function choose(g){
          const baseline=think(g)
          if(g.side!==0||g.choice||!['prep','prep2','action'].includes(g.phase))return baseline
          const key=a=>a.type==='play'&&cards[a.key].hp?a.key:JSON.stringify(a)
          if(new Set(legal(g).filter(a=>a.type!=='end'&&a.type!=='prep2').map(key)).size<2)return baseline
          const old=observations[play.length]
          assert.ok(old.j===j&&old.index===index&&old.s===s&&old.first===first)
          const series=group=>{
            const v=group.map(fn=>key(fn(g)))
            const pair=v.reduce((n,x)=>n+v.filter(y=>x!==y).length,0)/132
            return [pair,+!!(new Set(v).size===1)]
          }
          play.push([old.cat,...decide.map(series)])
          return baseline
        }
        battle([d.list,starts[s]],seed,first,choose,false,false,undefined,undefined,[seat(opponents[d.key],'Hard'),seat()])
      }
    }
  }
  assert.equal(play.length,observations.length)
  for(let rep=0;rep<3;rep++){
    const old=get('lean-eval-'+i+'-500-'+rep)
    let pos=0
    for(const [j,p] of group.entries()){
      const rng=stream(738913+129781*i+j*379+rep*1833221)
      for(let draw=0;draw<6;draw++){
        const a=select(p,rng),rival=group[(j+1+((i*3+draw*5+j+7*rep)%11))%12],enemy=select(rival,rng)
        const seed=odd(rng)
        for(const s of draw<4?[0,1]:[2])for(const first of [0,1]){
          const target=s===2?rival.id:'player',d=s===2?enemy:{list:starts[s]}
          const cmp=old[pos++]
          assert.deepEqual(cmp.slice(0,6),[j,s,first,draw,a.lead,a.mode])
          const scores=all.map(arr=>match(a,d,seed,first,[b[p.id],null],[p.id,target],arr[j],false).score)
          rows.push({i,j,s,first,rep,draw,points:[cmp[6],...scores]})
        }
      }
    }
  }
  return [play,rows]
}
await tasks(import.meta.url,'flavor',compare)
