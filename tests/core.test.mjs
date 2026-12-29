import {previousRoster} from '../src/decks.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,countList,validDeck} from '../src/cards.js'
import {strategies,starter,aceSplit} from '../src/decks.js'
import {createGame,perform,legal,unit,damage,openingTeam} from '../src/duel.js'
import {think} from '../src/mari.js'

function duel(id='M1A',list=starter,seed=3,first=0){
  const g=createGame(id,list,seed)
  perform(g,{type:'deal',first})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:g.bonus})
  openingTeam(g.players[0],k=>cards[k].legendary?10:1).forEach((key,to)=>perform(g,{type:'play',key,to}))
  perform(g,{type:'ready'})
  return g
}
function board(a,b,c='S1',d='H7'){
  const g=duel()
  g.turn=3
  for(const [i,p] of g.players.entries()){
    p.b=(i?[c,d]:[a,b]).map(key=>key?{...unit(key),energy:['♠','♥','♦','♣']}:null).concat([null,null,null])
    p.discard=[]
    p.hand=[]
  }
  return g
}
test('Training Partner scales once per target, stops at +20 and never applies from the Bench',()=>{
  const g=board('M4C','F02'),p=g.players[0],gym=p.b[0]
  const {list}=previousRoster.M4C
  assert.equal(list.GS1,1)
  assert.equal(list.G5,2)
  for(const [n,bonus] of [0,0,10,20,20].entries()){
    gym.energy=Array(n).fill('♠')
    assert.equal(damage(g,1,0,0),30+bonus)
    assert.equal(damage(g,1,1,0),40+bonus)
    assert.equal(damage(g,0,0,0),30)
  }
  gym.energy=['♠','♣']
  g.previousTraining=true
  assert.equal(damage(g,1,1,0),40)
  delete g.previousTraining
  p.b[1].gear='P4CG'
  assert.equal(damage(g,1,1,0),50)
  gym.energy.push('♣')
  assert.equal(damage(g,1,1,0),70)
  p.b[2]=gym
  p.b[0]=unit('S1')
  assert.equal(damage(g,1,1,0),40)
})
test('Gym Leader receives the third Ace only when her partner can already attack',()=>{
  const g=board('M4C','S2'),p=g.players[0]
  g.phase='prep'
  g.turnSide=g.side=0
  p.b[0].energy=['♠','♣']
  p.hand=['♠']
  p.b[1].energy=[]
  assert.equal(think(g).to,1)
  p.b[1].energy=['♠']
  assert.deepEqual(think(g),{type:'play',key:'♠',to:0})
  g.previousTraining=true
  assert.equal(think(g).to,1)
})
test('Basic Aces keep their suit keys and The High Roller is a Character',()=>{
  for(const [suit,label] of Object.entries({'♠':'Spades','♥':'Hearts','♦':'Diamonds','♣':'Clubs'})){
    assert.equal(cards[suit].name,'Ace of '+label)
    assert.equal(cards[suit].type,'Ace')
    assert.ok(validDeck({L1:1,[suit]:59}))
  }
  assert.equal(cards.L1.name,'The High Roller')
  assert.equal(cards.L1.type,'Character')
  assert.equal(cards.L1.legendary,true)
  assert.equal(validDeck({L1:5,'♥':55}),false)
  for(const c of Object.values(cards)){
    const text=[c.name,c.text,c.passive,...(c.moves||[]).flatMap(m=>[m.kind,m.text])]
    assert.doesNotMatch(text.join(' '),/\benerg(?:y|ies)\b/i)
  }
})
test('250 legal, distinct designs and 14 distinct Mari decks',()=>{
  const all=Object.values(cards)
  assert.deepEqual(countList(Object.fromEntries(all.map(c=>[c.key,1]))),{total:250,Character:129,Equipment:52,Utility:65,Ace:4})
  assert.equal(new Set(all.map(c=>c.name)).size,250)
  for(const c of all.filter(c=>c.hp))assert.ok(c.moves.length+Number(!!c.passive)<=3)
  assert.equal(new Set(Object.values(strategies).map(({list})=>JSON.stringify(Object.entries(list).sort()))).size,14)
  for(const {mari,list,form} of Object.values(strategies)){
    assert.ok(validDeck(list)&&list[form]>=1)
    if(form!=='M4')for(const key of Object.keys(list))assert.ok([...cards[key].suit].every(s=>cards[form].suit.includes(s)))
  }
  assert.ok(validDeck(starter))
  assert.ok(validDeck({H6:1,'♥':59}))
  for(const bad of [{'♣':60},{H6:5,'♥':55},{H6:1},{bogus:1,'♣':59},{toString:1,'♣':59},null])assert.equal(validDeck(bad),false)
  assert.deepEqual(aceSplit({D1:4,C2:4},24),{'♦':14,'♣':10})
})
test('Promote one before draw ONLY when empty, and for free in either Prep',()=>{
  for(const empty of [true,false]){
    const g=board('M1','S4'),q=g.players[1]
    q.b[0]=null
    if(empty)q.b[1]=null
    q.b[2]=unit('D2');q.b[3]=unit('C8')
    perform(g,{type:'end'})
    assert.equal(g.phase,empty?'promote':'prep')
    assert.equal(q.hand.length,empty?0:1)
    perform(g,{type:'promote',from:2,to:0})
    assert.equal(q.hand.length,1)
    assert.equal(g.phase,'prep')
    assert.deepEqual(g.spent,[false,false])
    if(empty){
      q.b[0].energy=['♦']
      perform(g,{type:'move',from:0,n:0,to:0})
      assert.equal(g.phase,'prep2')
      perform(g,{type:'promote',from:3,to:1})
      assert.equal(g.phase,'prep2')
      assert.equal(q.hand.length,1)
      assert.ok(!legal(g).some(a=>a.type==='move'))
    }
  }
})
test('Dottore Mari shares poison, Office protects, Safari draws, Chad boosts and Raccoon salvages',()=>{
  const g=board('M3C','D7')
  perform(g,{type:'move',from:1,n:0,to:1})
  assert.equal(g.players[0].hand.length,1)
  perform(g,{type:'move',from:0,n:1,to:0})
  assert.ok(g.players[1].b.slice(0,2).every(u=>u.status.includes('Poisoned')))
  assert.deepEqual(g.players[0].b[0].status,[])
  const o=board('S4','S1','M2C','H3')
  o.players[0].b[0].energy=['♠','♠']
  o.players[1].b[1].status.push('Protected')
  perform(o,{type:'move',from:0,n:0,to:1})
  assert.equal(o.players[1].b[1].hp,cards.H3.hp)
  const s=board('M5','S3'),p=s.players[0]
  p.hand=['C5','C5']
  for(const to of [2,3])perform(s,{type:'play',key:'C5',to})
  assert.equal(p.hand.length,1)
  assert.equal(damage(s,0,1,0),40)
  p.b[4]=unit('C4')
  assert.equal(damage(s,0,1,0),50)
  p.b[2]=unit('H7')
  assert.equal(damage(s,0,1,0),60)
  p.b[0]=unit('C5')
  p.b[2]=unit('C5')
  assert.equal(damage(s,0,1,0),60)
  const r=board('M4C','M6B')
  r.players[0].discard=['G2','G3']
  assert.equal(damage(r,1,0,0),50)
  r.players[0].b[1]=unit('M5C');r.players[0].b[1].energy=['♣']
  perform(r,{type:'move',from:1,n:0,to:0})
  assert.deepEqual(legal(r).map(a=>a.pick),['G2','G3'])
  perform(r,{type:'recover',pick:'G3'})
  assert.deepEqual(r.players[0].hand,['G3'])
})
test('All strategies finish in both seats, conserve every card and replay from deck and seed',()=>{
  const keys=Object.keys(strategies)
  for(const [n,key] of keys.entries()){
    const wins=[0,0,0]
    for(let i=0;i<12;i++){
      const list=i<6?starter:strategies[keys[(n+i)%keys.length]].list
      const seed=1001+n*100+i*2
      const g=duel(key,list,seed,i%2)
      for(let j=0;!g.result;j++){
        assert.ok(j<700,key)
        perform(g,think(g))
      }
      assert.ok(g.result.winner>=-1)
      wins[1+g.result.winner]++
      for(const [side,p] of g.players.entries()){
        const expected=side?strategies[key].list:list
        const actual=[...p.deck,...p.hand,...p.prizes,...p.discard,...p.b.filter(Boolean).flatMap(u=>[u.key,...u.energy,...(u.gear?[u.gear]:[])])]
        assert.deepEqual(actual.sort(),Object.entries(expected).flatMap(([k,n])=>Array(n).fill(k)).sort())
      }
      if(i===0){
        const replay=createGame(key,list,seed)
        for(const a of g.plays)perform(replay,a)
        assert.deepEqual(replay,g)
      }
    }
    console.log(key,wins)
  }
})
