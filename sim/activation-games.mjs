// Collect events on the real duel only. Bot evaluations also resolve moves
// on copies, so recording all calls to perform would overcount activations.
import {battle} from '../src/sparring.js'
import {damage,perform} from '../src/duel.js'
import {observeEffects} from '../src/duel-events.js'
import {mechanics} from '../src/mechanics.js'
import {cards,negatives,validDeck} from '../src/cards.js'
import {opponents,starter} from '../src/decks.js'
import {change} from '../src/deck-swap.js'

export const trials=[
  ['M2B','G4','G3',1],['M2B','G4','G1',1],
  ['M3A','S6','B3',2],['M3A','S6','P3B1',2],['M3A','S6','S9',3],
  ['M7A','P3C1','P3B1',1]
]
export const lists={original:change(starter,'G4','G3',2),starter,
  ...Object.fromEntries(Object.entries(opponents).map(([id,d])=>[id,d.list]))}
for(const [id,from,to,n] of trials){
  const list=change(lists[id],from,to,n)
  if(!validDeck(list))throw Error('Invalid test swap '+id+' '+to)
  lists[id+'-'+to]=list
}

function stats(list){
  const rows={}
  for(const k of Object.keys(list)){
    const c=mechanics[k]
    if(c.type==='Ace')continue
    rows[k]={plays:0,played:0,uses:0,games:0,moves:0}
  }
  return {games:0,wins:[0,0],golden:0,rows}
}

function match(ids,seed,first,results){
  const uses=[{},{}]
  const hit=(side,key)=>uses[side][key]=(uses[side][key]||0)+1
  function commit(g,a){
    observeEffects(g,(kind,e)=>{
      const {side,key,unit}=e
      if(kind==='trigger'){
        // End Scene is a move bonus, independent of Close-Up.
        if(e.ability!=='endScene')hit(side,key)
      }
      if(kind==='archive')hit(side,unit.key)
      if(kind==='return'&&e.equipment)hit(side,g.players[side].b[a.from].key)
      if(kind==='save')hit(g.players.findIndex(p=>p.b.includes(unit)),key)
      if(kind==='discardGear'&&mechanics[key].lines.some(l=>l.event==='nextAttackHit'))hit(side,key)
      if(kind==='move'){
        const p=g.players[side],partner=p.b[1-a.from]
        if(a.borrow!=null)hit(side,partner.key)
        const source=a.borrow==null?unit:p.b[a.borrow]
        if(a.n===0&&cards[source.gear]?.replace)hit(side,source.gear)
        else if(results[ids[side]])results[ids[side]].rows[source.key].moves++
        // Check whether this attack would actually lose damage without
        // the bonus. This leaves the live state and RNG untouched.
        if(!e.attack)return
        function changesDamage(index,update){
          const players=g.players.slice(),team=players[index]
          players[index]={...team,b:team.b.map((u,i)=>u&&update(u,i))}
          const shadow={...g,players}
          return e.targets.some(at=>{
            const to=Number(at.at(-1))
            const amount=state=>damage(state,a.from,a.n,to,a.borrow)
            return amount(g)!==amount(shadow)
          })
        }
        if(unit.gear&&mechanics[unit.gear].lines.some(l=>l.kind==='wear'&&l.offers.includes('attackBonus'))&&
          changesDamage(side,u=>u===unit?{...u,gear:null}:u))hit(side,unit.gear)
        if(['team','training'].includes(cards[partner?.key]?.trigger)&&
          changesDamage(side,u=>u===partner?{...u,key:undefined}:u))hit(side,partner.key)
        if(cards[unit.key].trigger==='trash'&&p.discard.some(k=>cards[k].type==='Equipment'))hit(side,unit.key)
        for(const v of g.players[1-side].b.slice(0,2)){
          if(v?.gear&&mechanics[v.gear].lines.some(l=>l.target==='partner'&&l.perHit)&&
            changesDamage(1-side,u=>u===v?{...u,gear:null}:u))hit(1-side,v.gear)
        }
        if(!cards[unit.key].passive&&['viral','punish'].includes(e.tag)){
          // Count the condition itself, regardless of damage prevention.
          const afflicted=u=>u?.status.some(s=>negatives.includes(s))
          if(e.tag==='viral'?[unit,partner].some(afflicted):
            e.targets.some(at=>afflicted(g.players[1-side].b[Number(at.at(-1))])))hit(side,unit.key)
        }
      }
    },()=>perform(g,a))
  }
  const game=battle(ids.map(id=>lists[id]),seed,first,undefined,false,false,undefined,commit)
  for(const [side,id] of ids.entries()){
    const stats=results[id]
    if(!stats)continue
    stats.games++
    if(game.winner===side)stats.wins[side^first]++
    if(game.winner===side&&game.end==='golden')stats.golden++
    const seen=new Set()
    for(const k of game.sides[side].plays){
      const row=stats.rows[k]
      if(!row)continue
      row.plays++
      if(!seen.has(k))row.played++
      seen.add(k)
    }
    for(const [k,count] of Object.entries(uses[side])){
      const row=stats.rows[k]
      row.uses+=count
      row.games++
    }
  }
}

export function measure(rounds=10){
  const ids=Object.keys(opponents)
  const run=(a,b,stats)=>{
    for(let n=0;n<rounds;n++)for(const first of [0,1])match([a,b],2*n+1,first,stats)
  }
  const results={}
  for(const id of ['original','starter']){
    results[id]=stats(lists[id])
    for(const b of ids)if(b!=='L1')run(id,b,results)
  }
  for(const id of ids)results[id]=stats(lists[id])
  for(const [i,a] of ids.entries())for(const b of ids.slice(i+1))run(a,b,results)
  // Retain the same shuffle seat as each original head-to-head match.
  for(const [id,,to] of trials){
    const trial=id+'-'+to,record={[trial]:stats(lists[trial])}
    for(const b of ids)if(id!==b){
      if(ids.indexOf(id)<ids.indexOf(b))run(trial,b,record)
      else run(b,trial,record)
    }
    results[trial]=record[trial]
  }
  return results
}
