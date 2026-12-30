import test from 'node:test'
import assert from 'node:assert/strict'
import {cards} from '../src/cards.js'
import {createGame,perform,unit,damage,legal} from '../src/duel.js'

function start(first=0){
  const g=createGame('M2A',undefined,37)
  perform(g,{type:'deal',first})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
  perform(g,legal(g).find(a=>a.type==='play'&&a.to===0))
  perform(g,{type:'ready'})
  return g
}
function board(key){
  const g=start()
  g.turn=3
  const [p,q]=g.players
  p.b=[{...unit(key,p),energy:['♠','♠','♥','♦','♣','♣']},unit('S2',p),null,null,null]
  q.b=[unit('S4',q),unit('H7',q),null,null,null]
  return g
}

test('In either seat a second player low on Aces gets one extra turn card',()=>{
  for(const first of [0,1])for(const count of [0,1,2,3]){
    const g=start(first),p=g.players[1-first]
    p.hand=Array(count).fill('♣')
    p.deck=['♥','♥','♦','♠','♠']
    p.b[0].gear='G4'
    const total=count<=1?3:2
    assert.equal(g.players[first].drawn,1)
    perform(g,{type:'end'})
    assert.equal(p.hand.length,count+total)
    assert.equal(p.drawn,total)
    assert.deepEqual(p.b[0].status,[])
    p.hand=[]
    perform(g,{type:'end'})
    while(g.choice?.actions[0].type==='trim')perform(g,legal(g)[0])
    perform(g,{type:'end'})
    while(g.choice?.actions[0].type==='trim')perform(g,legal(g)[0])
    assert.equal(p.drawn,1)
  }
})
test('Opening bonus is a turn draw even with a draw trigger already present',()=>{
  const g=start()
  const q=g.players[1]
  q.hand=['♠','♣']
  q.b[0].gear='G4'
  perform(g,{type:'end'})
  assert.equal(q.drawn,2)
  assert.deepEqual(q.b[0].status,[])
  assert.equal(g.choice,null)
})
test('Spade changes preserve recoil, finishing attacks and the two-action payoff',()=>{
  for(const [key,n,current] of [['S1',0,20],['S7',0,10],['S7',1,20],['S7',2,80],['S8',0,30],['S9',0,20]]){
    assert.equal(damage(board(key),0,n,0),current)
  }
  const g=board('S7')
  g.spent[1]=true
  assert.equal(damage(g,0,1,0),40)
  const h=board('S8')
  perform(h,{type:'move',from:0,n:0,to:0})
  assert.equal(h.players[0].b[0].hp,90)
})
test('Tool Belt rewards equipping a second ally, even on the Bench',()=>{
  const g=board('C1'),p=g.players[0]
  p.b[0].gear='GC2'
  assert.equal(damage(g,0,1,0),40)
  p.b[2]={...unit('C4'),gear:'GC3'}
  assert.equal(damage(g,0,1,0),70)
  p.b[2]=null
  assert.equal(damage(g,0,1,0),40)
})
test('Diamond mill moves and Lost Context discard the printed number from the opposing deck',()=>{
  for(const [key,n] of [['D2',1],['D3',0],['B6',0]]){
    const g=board(key),[p,q]=g.players
    const top=q.deck.slice()
    p.hand=['ED2']
    perform(g,{type:'play',key:'ED2'})
    assert.deepEqual(q.discard,top.slice(0,4))
    perform(g,{type:'move',from:0,n,to:0})
    assert.deepEqual(q.discard,top.slice(0,4+cards[key].moves[n].mill))
  }
})
test('Guard commits two Hearts for damage but one Heart still protects a partner',()=>{
  const g=board('H3'),p=g.players[0]
  p.b[0].energy=['♥','♠']
  const moves=()=>legal(g).filter(a=>a.type==='move'&&a.from===0)
  assert.deepEqual(moves().map(a=>a.n),[0])
  p.b[0].energy.push('♥')
  assert.ok(moves().some(a=>a.n===1))
})
