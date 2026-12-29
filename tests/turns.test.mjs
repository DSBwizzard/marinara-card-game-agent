import test from 'node:test'
import assert from 'node:assert/strict'
import {deckFor,starter,strategies} from '../src/decks.js'
import {cards} from '../src/cards.js'
import {legal,createGame,perform,unit,openingTeam} from '../src/duel.js'

function start(){
  const g=createGame('instructor',null,4733,'relay')
  perform(g,{type:'deal',first:0})
  return g
}
function play(g,key,to,extra={}){perform(g,{type:'play',key,to,...extra})}
function duel(){
  const g=start()
  play(g,'S4',0);play(g,'L1',1)
  perform(g,{type:'ready'})
  g.turn=3
  g.players[0].b[0].energy=['♠','♥']
  g.players[0].b[1].energy=['♠','♥']
  return g
}
test('Starter and opponent lists include a Legendary centerpiece without exceeding four copies',()=>{
  for(const list of [starter,...Object.values(strategies).map(s=>s.list)]){
    const deck=deckFor(list)
    assert.equal(deck.length,60)
    assert.ok(deck.some(k=>cards[k].legendary))
    for(const k of new Set(deck))if(cards[k].type!=='Ace')assert.ok(deck.filter(v=>v===k).length<=4)
  }
})
test('Setup, Active slots, Bench and opponent enforce only each player’s Legendary restriction',()=>{
  const g=start(),[p,q]=g.players
  p.hand=['S4','S4','L1','L1','M1','M1']
  q.hand=['M1','M1','S1','S1']
  assert.deepEqual(openingTeam(p,()=>0),['S4','S4','L1','M1'])
  play(g,'S4',0);play(g,'S4',1);play(g,'L1',2)
  assert.throws(()=>play(g,'L1',3),/Illegal/)
  play(g,'M1',3)
  perform(g,{type:'ready'})
  assert.deepEqual(q.b.map(u=>u?.key),['M1','S1','S1',undefined,undefined])
  assert.ok(!legal(g).some(a=>a.type==='prep2'||a.key==='M1'||a.key==='L1'))
  assert.notEqual(p.b[0].id,p.b[1].id)
})
test('An ordinary can return alongside its twin. Recall cannot bypass a Legendary or reset once per duel.',()=>{
  const g=duel(),[p]=g.players
  p.b[0]={...unit('H4'),energy:['♥']}
  p.b[2]=unit('S4')
  p.discard=['L1','S4']
  const recall=legal(g).filter(a=>a.n===2&&a.pick)
  assert.deepEqual([...new Set(recall.map(a=>a.pick))],['S4'])
  perform(g,recall[0])
  assert.deepEqual(p.b.slice(2,4).map(u=>u.key),['S4','S4'])
  assert.deepEqual(p.discard,['L1'])
  assert.deepEqual(p.once,['H4-2'])
})
test('Prep 2 waits on the final action’s Prize, permits the Ace and never grants a third action',()=>{
  const g=duel(),[p,q]=g.players
  p.b[1]={...unit('M5C'),energy:['♥','♣']}
  p.hand=['S4','E3','G2'];p.prizes=['♥','♠']
  p.b[0].energy=['♠','♠','♥']
  q.b[1].hp=60
  perform(g,{type:'move',from:0,n:0,to:1})
  assert.equal(g.phase,'action')
  assert.ok(!legal(g).some(a=>a.type==='play'))
  perform(g,{type:'move',from:1,n:0,to:1})
  assert.equal(g.phase,'action')
  assert.ok(legal(g).every(a=>a.type==='claim'))
  perform(g,{type:'claim',index:0})
  assert.equal(g.phase,'prep2')
  play(g,'S4',2);play(g,'♥',2);play(g,'G2',2)
  play(g,'E3',2,{from:0})
  assert.equal(g.choice.title,'Trail Guide')
  perform(g,{type:'transfer',pay:'♠'})
  assert.deepEqual(p.b[2].energy,['♠','♥'])
  assert.deepEqual(p.b[0].energy,['♥','♠'])
  assert.ok(g.event&&g.attached)
  assert.ok(legal(g).every(a=>a.type==='end'))
})
test('Moving to Prep 2 early closes the remaining slot and keeps both spent allowances',()=>{
  const g=duel(),[p]=g.players
  p.hand=['♠','♥','E1','ES1','S4','G2']
  play(g,'♠',0);play(g,'ES1',0)
  perform(g,{type:'move',from:0,n:0,to:1})
  perform(g,{type:'prep2'})
  assert.deepEqual(g.spent,[true,false])
  assert.deepEqual([...new Set(legal(g).map(a=>a.key))],['S4','G2',undefined])
  assert.throws(()=>perform(g,{type:'move',from:1,n:0,to:1}),/Illegal/)
  assert.throws(()=>perform(g,{type:'prep2'}),/Illegal/)
  perform(g,{type:'end'})
  assert.equal(g.phase,'prep')
  assert.ok(!g.event&&!g.attached)
})
test('Relay only transfers on acceptance, works on the Bench and is independent of normal attachment',()=>{
  const g=duel(),[p]=g.players
  p.b[1]={...unit('M5C'),energy:['♥','♣']}
  p.b[2]=unit('S4');p.hand=['E3','♥']
  play(g,'E3',2,{from:0})
  perform(g,{type:'decline'})
  assert.deepEqual(p.b[2].energy,['♠','♥'])
  perform(g,{type:'swap',from:1,to:2})
  perform(g,{type:'transfer',pay:'♥'})
  assert.equal(p.b[2].key,'M5C')
  assert.equal(p.b[2].relayUsed,g.turn)
  assert.ok(!g.attached)
  perform(g,{type:'prep2'})
  play(g,'♥',0)
  assert.ok(g.attached)
})
test('Two identical passives see the same recoil, choose independently and resolve in order',()=>{
  const g=duel(),[p]=g.players
  p.b[0]={...unit('S5'),energy:['♠','♠']}
  p.b[1]=unit('S5')
  const n=p.hand.length
  perform(g,{type:'move',from:0,n:1,to:1})
  assert.deepEqual(g.choice.labels,['Lucky break · Daredevil · Active 1','Lucky break · Daredevil · Active 2'])
  perform(g,{type:'order',index:1})
  perform(g,{type:'activate'})
  perform(g,{type:'activate'})
  assert.equal(p.hand.length,n+2)
  assert.deepEqual(g.log.filter(l=>l.text.startsWith('Lucky break')).map(l=>l.text.slice(-1)),['2','1'])
})
