// Held-out stress tests. Run after the 200-duel snapshots exist.
import {isMainThread,workerData} from 'node:worker_threads'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {loadPilot,tendencies,mind} from './tactical-learning.mjs'
import {pool,arms,load,put,match,path,exists,source,stream,odd,select,starts} from './tactical-study.mjs'
import {withGuest} from '../src/rival-generator.js'
import {cards,validDeck} from '../src/cards.js'
import {moveFor,legal,damage} from '../src/duel.js'
import {generate} from '../src/random-deck.js'
import {auditDeck} from '../src/activation.js'

// Control player only. Policies differ in how they distribute Aces and
// select targets. Keep the chosen attack, its costs and any easy knockout.
export function preference(pile){
  return (g,a)=>{
    if(g.choice)return a
    const me=g.players[g.side],other=g.players[1-g.side]
    const prefer=(x,y)=>pile?x>y:x<y
    if(a.type==='play'&&cards[a.key].type==='Ace'){
      const placements=legal(g).filter(b=>b.type==='play'&&a.key===b.key&&b.to<2)
      return placements.reduce((top,b)=>prefer(me.b[b.to].energy.length,me.b[top.to].energy.length)?b:top,a)
    }
    if(a.type==='move'&&a.to!=null&&moveFor(g,a).move.amount){
      const target=other.b[a.to]
      if(!target||damage(g,a.from,a.n,a.to,a.borrow)>=target.hp)return a
      const otherSide=other.b[1-a.to]
      if(!otherSide)return a
      const priority=u=>Number(u.hp<cards[u.key].hp)*2+Number(u.energy.length>=2)
      if(prefer(priority(otherSide),priority(target))){
        const candidate={...a,to:1-a.to}
        if(legal(g).some(b=>Object.keys(candidate).length===Object.keys(b).length&&Object.entries(candidate).every(([k,v])=>b[k]===v)))return candidate
      }
    }
    return a
  }
}
function switchTest(i,pilot){
  const group=source(i).life[200],record=load(path(i,200)).records
  const rows=[]
  for(const [j,p] of group.entries()){
    const r=stream(27696+i*73123+j*323)
    const a=select(p,r),b={list:starts[(i+j)%2]},initial=(i+Math.floor(j/2))%2===0
    const brains=arms.map(k=>record[k].brains[p.id])
    const names=[p.id,'player']
    const train=(x,seed,first,pile,live)=>match(a,b,seed,first,[x,null],names,pilot,live,[null,preference(pile)]).score
    const events=[]
    for(let u=0;u<=18;u++){
      if([0,10,11,13,18].includes(u)){
        const d=brains[3],memory=tendencies(d.profiles['npc:player'])
        // Identical player, deals and new style at every checkpoint.
        // Also compare with exactly the same trained D pilot, withholding
        // just the opponent's profile for the duration of these games.
        const row={u,memory,scores:[]}
        for(const first of [0,1]){
          const seed=39287001+i*58034+j*834
          const scores=[...brains,{...d,profiles:{}}].map(x=>train(x,seed,first,!initial,false))
          row.scores.push(scores)
        }
        events.push(row)
      }
      if(u===18)break
      const seed=odd(r)
      for(const x of brains)train(x,seed,u%2,u<10?initial:!initial,true)
    }
    rows.push({id:p.id,initial,events})
  }
  put('switch-'+i,rows)
}
const guests=[
  ['guest-courier','relay','restore','♠♥'],
  ['guest-host','crowd','protect','♠♥'],
  ['guest-restorer','onHeal','cycle','♥♣']
]
export function guestTest(i,pilot,config={}){
  return guestGames(i,pilot,config.record||load(path(i,200)).records,config.arms||arms,config.mind||mind,config.put||put)
}
function guestGames(i,pilot,record,arms,mind,put){
  const group=source(i).life[200]
  const rows=[]
  for(const [n,[key,trigger,effect,suit]] of guests.entries()){
    const c={key,name:key,trigger,suit,type:'Character',hp:110,legendary:true,passive:'Guest ability',
      moves:[{kind:'One',cost:suit[0],amount:20,effect},{kind:'Two',cost:suit[1]+'☆',amount:40,effect:''}]}
    assert.ok(!Object.values(cards).some(x=>x.trigger===trigger&&x.moves?.some(m=>m.effect===effect)))
    withGuest(c,()=>{
      const draft=generate({lead:key,seed:57301+i*327+93*n,explore:(i+n)%3})
      assert.ok(validDeck(draft.list)&&draft.list[key])
      assert.deepEqual(auditDeck(draft.list).missing,[])
      const guest={list:draft.list,mode:'Standard'}
      const r=stream(287945+i*879+n*173),rookies=arms.map(arm=>mind(arm))
      // Brand-new opponents test skills transferred from ordinary games.
      for(const p of group){
        const d=select(p,r),seed=odd(r)
        for(const first of [0,1]){
          const scores=arms.map(k=>match(d,guest,seed,first,[record[k].brains[p.id],null],[p.id,key],pilot,false).score)
          rows.push({key,id:p.id,type:'face',first,scores})
        }
      }
      // Give the imported character its own history, then score it
      // against fresh starters, without training on the test matches.
      for(let t=0;t<24;t++){
        const rival=group[(i+n+t)%group.length],d=select(rival,r),seed=odd(r)
        for(const x of rookies)match(guest,d,seed,t%2,[x,null],[key,rival.id],pilot,true)
      }
      for(const x of rookies.slice(1))assert.equal(x.games,24)
      for(let j=0;j<4;j++)for(const [s,list] of starts.entries()){
        const seed=odd(r)
        for(const first of [0,1]){
          const scores=rookies.map(x=>match(guest,{list},seed,first,[x,null],[key,'player'],pilot,false).score)
          rows.push({key,id:s,type:'pilot',first,scores})
        }
      }
    })
    assert.ok(!cards[key])
  }
  put('guest-'+i,rows)
}
// Isolate misleading history. Use the exact same D values for general
// play in all three arms. Vary only the stored profile for the player.
function baitTest(i,pilot){
  const group=source(i).life[200],record=load(path(i,200)).records
  const rows=[]
  for(const [j,p] of group.entries()){
    const r=stream(27696+i*73123+j*323)
    const a=select(p,r),b={list:starts[(i+j)%2]},initial=(i+Math.floor(j/2))%2===0
    const base=record.D.brains[p.id]
    const honest=structuredClone(base),bait=structuredClone(base)
    const meet=(x,seed,first,style,live)=>match(a,b,seed,first,[x,null],[p.id,'player'],pilot,live,[null,preference(style)]).score
    for(let u=0;u<10;u++){
      const seed=odd(r)
      meet(honest,seed,u%2,!initial,true)
      meet(bait,seed,u%2,initial,true)
    }
    const profile=x=>({'npc:player':x.profiles['npc:player']})
    const arms=[{...base,profiles:profile(honest)},{...base,profiles:profile(bait)},{...base,profiles:{}}]
    for(let d=0;d<2;d++){
      const seed=odd(r)
      for(const first of [0,1]){
        const scores=arms.map(x=>meet(x,seed,first,!initial,false))
        rows.push({id:p.id,first,initial,scores})
      }
    }
  }
  put('bait-'+i,rows)
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
if(isMainThread){
  const items=['guest','switch','bait'].flatMap(type=>Array.from({length:8},(_,i)=>[type,i])).filter(([k,i])=>!exists(k+'-'+i))
  await pool(new URL(import.meta.url),items,Number(process.argv[2]||3))
}else{
  const [type,i]=workerData
  const pilot=await loadPilot()
  if(type==='guest')guestTest(i,pilot)
  else if(type==='bait')baitTest(i,pilot)
  else switchTest(i,pilot)
  console.log(type,i)
}
}