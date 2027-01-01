// One throwaway Character in this Node process only. No import, app or save edits.
// Run from the Aces High root with node sim/interaction-lab.mjs.
import assert from 'node:assert/strict'
import {cards,setOf} from '../src/cards.js'
import {cards as originals} from '../src/printings.js'
import {createGame,perform,legal,moveFor,unit} from '../src/duel.js'
import {think} from '../src/mari.js'
import {describe,mechanics} from '../src/mechanics.js'
import {borrowedMoves} from '../src/generator.js'
import {guest} from './guest.mjs'

const pool=Object.values(cards)
const find=(g,test)=>legal(g).find(test)
function play(g,test){
  const a=find(g,test)
  assert.ok(a,'No legal action for '+test)
  perform(g,a)
  while(g.choice){
    const next=find(g,a=>a.type==='decline')??think(g)
    perform(g,next)
  }
  assert.ok(!g.fault)
}
function board(keys){
  const g=createGame('M1A',undefined,237)
  perform(g,{type:'deal',first:0})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
  play(g,a=>a.type==='play'&&a.to===0)
  play(g,a=>a.type==='ready')
  g.turn=5
  const [p,q]=g.players
  p.b=[...keys.map(unit),null,null]
  q.b=[unit('H1'),unit('H1'),null,null,null]
  p.hand=[]
  p.deck=['♠','♥','♠','♥','♠']
  return g
}

// The guest occupies one Active slot and wears Spark. Try each teacher
// beside a fixed borrower, then compare with the guest attacking directly.
function probe(teacher,energy,source,n,second='open'){
  const g=board([guest.key,'S6',teacher]),[p,q]=g.players
  const direct=source==='guest'
  if(second==='protected')q.b[1].status.push('Protected')
  if(second==='empty')q.b[1]=null
  p.b[direct?0:source==='wrongPayer'?2:1].energy=[...energy]
  p.hand=['G3']
  play(g,a=>a.key==='G3'&&a.to===0)
  const test=a=>a.type==='move'&&a.from===(direct?0:1)&&a.n===n&&
    a.borrow===(direct?undefined:2)&&moveFor(g,a).move.amount>0
  if(!find(g,test))return null
  const enemyHP=()=>q.b[0].hp+(q.b[1]?.hp??0)
  const before=enemyHP()
  play(g,test)
  assert.equal(g.spent[direct?0:1],true)
  return {draw:p.hand.length,damage:before-enemyHP()}
}
function search(){
  const results=[]
  for(const c of pool){
    if(!c.hp||c.legendary||c.limb||c.key==='S6'||![...c.suit].every(s=>guest.suit.includes(s)))continue
    for(const [n,m] of c.moves.entries()){
      const energy=['♠','♥','♠♥','♠♠','♥♥'].find(cost=>probe(c.key,cost,'borrow',n)?.draw===1)
      if(!energy)continue
      const exposed=probe(c.key,energy,'borrow',n),protectedFoe=probe(c.key,energy,'borrow',n,'protected')
      results.push({card:c.name,set:setOf(c.key),move:m.kind,energy,damage:exposed.damage,
        stillDraws:protectedFoe.draw===1,inOldPool:!!originals[c.key]})
    }
  }
  return results
}

assert.ok(!cards[guest.key])
cards[guest.key]=guest
try{
  assert.deepEqual(probe('S1','♠♥','guest',0),{draw:1,damage:50})
  assert.deepEqual(probe('S1','♠♥','guest',0,'protected'),{draw:0,damage:20})
  assert.deepEqual(probe('S1','♠♥','borrow',2),{draw:0,damage:40})
  assert.equal(probe('S1','♠♥','wrongPayer',2),null)
  assert.deepEqual(probe('S9','♠','borrow',0),{draw:1,damage:30})
  assert.deepEqual(probe('S9','♠','borrow',0,'empty'),{draw:1,damage:30})
  assert.deepEqual(probe('F05','♠♥','borrow',1,'empty'),{draw:0,damage:10})
  assert.deepEqual(probe('F05','♠♥','borrow',1),{draw:1,damage:30})
  assert.deepEqual(probe('F05','♠♥','borrow',1,'protected'),{draw:0,damage:10})
  const results=search()
  // Independently predict the eligible teachers from the mechanical records.
  // The check above ran the underlying duel engine for every eligible move.
  const lender=describe(guest)
  const predicted=Object.values(mechanics).filter(c=>c.type==='Character'&&!c.legendary&&
    !c.offers.includes('win')&&c.key!=='S6'&&[...c.suit].every(s=>guest.suit.includes(s)))
    .flatMap(teacher=>borrowedMoves({lender,teacher}).filter(m=>m.cost.length<=2&&m.amount&&m.draw===1)
      .map(m=>({card:teacher.name,move:m.label,stillDraws:m.drawIf!=='damagedBoth'})))
  assert.deepEqual(predicted,results.map(({card,move,stillDraws})=>({card,move,stillDraws})))
  for(const key of ['F03','F05','S9','P1A1'])assert.ok(results.some(r=>r.card===cards[key].name))
  console.table(results)

  // Both routes move the injury to the Bench. Only one leaves a Utility.
  for(const rotate of [true,false]){
    const g=board(['M2','H1','H3']),p=g.players[0]
    p.b[1].hp-=30
    p.hand=['E3','P2AU']
    const holiday=a=>a.key==='P2AU'&&a.from===2&&a.to===0
    assert.ok(!find(g,holiday))
    play(g,a=>(rotate?a.key==='E3':a.type==='swap')&&a.from===1&&a.to===2)
    if(!rotate)play(g,a=>a.type==='prep2')
    assert.equal(!!find(g,holiday),!rotate)
    if(!rotate){
      play(g,holiday)
      assert.ok(p.b[0].status.includes('Protected'))
    }
  }
  console.log('Passed payer, partner, protection, Spark, and Utility timing checks.')
}finally{
  delete cards[guest.key]
}
