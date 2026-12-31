import test from 'node:test'
import {legacyPrints} from './prior-starters.mjs'
import assert from 'node:assert/strict'
import {cards} from '../src/cards.js'
import {createGame,perform,legal,unit} from '../src/duel.js'
import {think} from '../src/mari.js'

function board(key='B4'){
  const g=createGame('M1A',undefined,37)
  perform(g,{type:'deal',first:0})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
  perform(g,legal(g).find(a=>a.type==='play'&&a.to===0))
  perform(g,{type:'ready'})
  g.turn=3
  for(const [i,p] of g.players.entries()){
    p.b=[unit(i?'S1':key,p),unit('H7',p),unit('C1',p),null,null]
    p.b[0].energy=['♣','♠','♥','♦']
    p.hand=[]
    p.discard=[]
  }
  return g
}
const recover=(g,pick)=>perform(g,{type:'recover',pick})
const attack=(g,n=0)=>perform(g,{type:'move',from:0,n,to:0})
const choices=g=>legal(g).map(a=>a.pick)
const utility=(g,key,extra={})=>{
  g.players[0].hand.push(key)
  perform(g,{type:'play',key,...extra})
}

test('Card text uses Active and Bench. Pick effects never require tracking card or condition order',()=>{
  for(const c of Object.values(cards)){
    const text=[c.passive,c.text,...(c.moves||[]).map(m=>m.text)].join(' ')
    assert.doesNotMatch(text,/\bfront\b|most recent|oldest|topmost|last (?:other|attached|discarded)/i,c.name)
  }
})
test('Chalk up offers every eligible suit once and can recover an earlier Ace',()=>{
  for(const pile of [['♠','G3','♣','♣'],['♣','♣','G3','♠']]){
    const g=board(),[p]=g.players
    p.discard=pile.slice()
    attack(g)
    assert.deepEqual(choices(g),['♠','♣'])
    assert.throws(()=>recover(g,'G3'),/Illegal/)
    const restored=structuredClone(g)
    for(const match of [restored,g])recover(match,'♠')
    assert.deepEqual(restored,g)
    assert.deepEqual(p.hand,['♠'])
    assert.equal(g.choice,null)
    assert.deepEqual(g.spent,[true,false])
  }
})
test('No eligible cards and identical copies cause no extra tap',()=>{
  for(const pile of [[],['G3'],['♠','♠']]){
    const g=board()
    g.players[0].discard=pile
    attack(g)
    assert.equal(g.choice,null)
    assert.equal(g.players[0].hand.length,pile.includes('♠')?1:0)
  }
})
test('Workshop permits two distinct choices or two copies and consumes one Utility',()=>{
  const g=board(),[p]=g.players
  p.discard=['G4','G2','G4','S3']
  utility(g,'EC5')
  assert.deepEqual(choices(g),['G2','G4'])
  const split=structuredClone(g)
  recover(split,'G2')
  assert.equal(split.choice,null)
  assert.deepEqual(split.players[0].hand,['G2','G4'])
  recover(g,'G4')
  assert.deepEqual(choices(g),['G2','G4'])
  recover(g,'G4')
  assert.deepEqual(p.hand,['G4','G4'])
  assert.deepEqual(p.discard,['G2','S3','EC5'])
  assert.ok(g.event)
  assert.equal(g.choice,null)
})
test('Cache offers Aces milled by the Utility as well as older ones. Restore Backup keeps the regular attachment',()=>{
  const g=board(),[p]=g.players
  p.discard=['♥']
  p.deck=['♣','C1','G2','♠']
  utility(g,'EC4')
  assert.deepEqual(choices(g),['♣','♥'])
  recover(g,'♥')
  assert.deepEqual(p.hand,['♥'])
  const h=board(),q=h.players[0]
  q.discard=['♦','♣']
  utility(h,'EC1',{to:2})
  assert.equal(think(h).pick,'♣')
  recover(h,'♦')
  assert.deepEqual(q.b[2].energy,['♦'])
  assert.ok(!h.attached)
})
test('Regenerate recovers before drawing and resolving Spark',()=>{
  const g=board(),[p]=g.players
  p.discard=['G7','G2']
  p.deck=['♦','♣']
  p.b[0].gear='G3'
  utility(g,'E7')
  assert.deepEqual(p.hand,[])
  recover(g,'G7')
  assert.deepEqual(p.hand,['G7','♦'])
  assert.equal(g.choice.title,'Spark')
  perform(g,legal(g)[0])
  assert.equal(g.choice,null)
})
test('Charge, Keepsake and Welcome Back use the chosen card',()=>{
  const g=board('C2'),[p]=g.players
  p.discard=['♣','♥']
  p.b[0].energy=[]
  attack(g)
  recover(g,'♣')
  assert.deepEqual(p.b[0].energy,['♣'])
  for(const viaUtility of [false,true]){
    const h=board('H9'),q=h.players[0]
    q.discard=['H1','S3','G2']
    q.b[0].energy=['♥','♥']
    if(viaUtility)utility(h,'EH4')
    else attack(h,1)
    assert.deepEqual(choices(h),['H1','S3'])
    recover(h,'H1')
    assert.deepEqual(q.hand,['H1'])
  }
})
test('Memory Nag excludes itself and Bookmark only offers the knocked-out wearer’s Aces',()=>{
  const g=board(),[,q]=g.players
  q.b[0]={...unit('H6',q),hp:10,gear:'G7',energy:['♠','♣']}
  q.discard=['S3','S4','♦']
  attack(g)
  perform(g,{type:'claim',index:1})
  assert.equal(g.side,1)
  assert.match(g.choice.labels[0],/Bookmark/)
  perform(g,{type:'order',index:0})
  assert.deepEqual(choices(g),['♠','♣'])
  recover(g,'♠')
  assert.deepEqual(choices(g),['S3','S4'])
  recover(g,'S3')
  assert.deepEqual(q.hand,['♠','S3'])
  assert.equal(g.side,0)
  assert.equal(g.choice,null)
})
test('Multiple negative conditions give a choice, and one transfers automatically',()=>{
  const g=legacyPrints(board('M3C')),[p,q]=g.players
  p.b[0].status=['Weakened','Poisoned','Protected']
  attack(g,1)
  assert.deepEqual(legal(g).map(a=>a.tag),['Poisoned','Weakened'])
  perform(g,{type:'share',tag:'Poisoned'})
  assert.deepEqual(p.b[0].status,['Weakened','Protected'])
  assert.deepEqual(q.b[0].status,['Poisoned'])
  const h=legacyPrints(board('M3C'))
  h.players[0].b[0].status=['Poisoned']
  attack(h,1)
  assert.equal(h.choice,null)
  assert.deepEqual(h.players[1].b[0].status,['Poisoned'])
})

test('Going viral checks either Active Character, ignores Benched conditions and does not multiply the bonus',()=>{
  for(const [statuses,amount] of [[[[],[],['Locked']],20],[[[],['Poisoned'],[]],30],[[['Poisoned'],['Locked'],[]],30]]){
    const g=board('B3'),[p,q]=g.players
    for(let i=0;i<3;i++)p.b[i].status=statuses[i]
    const hp=q.b.slice(0,3).map(u=>u.hp)
    perform(g,{type:'move',from:0,n:1})
    assert.deepEqual(q.b.slice(0,3).map((u,i)=>hp[i]-u.hp),[amount,amount,0])
  }
})
test('Chalk up reloads Break shot in Prep 2 after the other slot has acted',()=>{
  const g=board(),[p,q]=g.players
  p.b[0].energy=['♣','♠']
  q.b[0]=unit('C1',q)
  perform(g,{type:'move',from:0,n:1,to:0,pay:'♠'})
  assert.equal(q.b[0].hp,60)
  assert.deepEqual(p.b[0].energy,['♣'])
  perform(g,{type:'end'})
  perform(g,{type:'end'})
  p.discard.push('♦')
  p.b[1].energy=['♥']
  perform(g,{type:'move',from:1,n:0,to:1})
  attack(g)
  recover(g,'♠')
  assert.equal(g.phase,'prep2')
  perform(g,{type:'play',key:'♠',to:0})
  assert.deepEqual(p.b[0].energy,['♣','♠'])
  assert.ok(!legal(g).some(a=>a.type==='move'))
})
