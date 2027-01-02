import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,setOf,casino,validDeck,countList} from '../src/cards.js'
import {pools} from '../src/booster.js'
import {price,rarity} from '../src/rarity.js'
import {starter,houseEdge,opponents,deckFor} from '../src/decks.js'
import {canUse,protectedCopies,collection,grant,dustOne,recordResult} from '../src/collection.js'
import {createGame,perform,legal,mariOpening,damage,unit,duelCard} from '../src/duel.js'
import {openProgress} from '../src/progress.js'
import {think} from '../src/mari.js'
import {recordAction} from '../src/duel-events.js'

function table(left,right){
  const g=createGame('F19',starter,7)
  perform(g,{type:'deal',first:0})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
  mariOpening(g.players[0]).forEach((key,to)=>perform(g,{type:'play',key,to}))
  perform(g,{type:'ready'})
  g.turn=5
  for(const [i,p] of g.players.entries()){
    p.hand=[]
    p.deck=['S2','D4','H3','E1','♠','♦','G4']
    p.discard=[]
    p.b=[...(!i?[left,right]:['S4','H1']).map((k,j)=>({...unit(k),id:20+2*i+j,energy:['♠','♦','♣']})),null,null,null]
  }
  return g
}
const hit=(from,n=0,to=0)=>({type:'move',from,n,to})
const review={type:'review',from:1}
test('Unbound turns the first forced swap into a discard and draw, with or without Superfan',()=>{
  for(const partner of ['M3','D1']){
    const g=table(partner,'RQ2'),[p,q]=g.players
    q.b[2]={...unit('H3'),id:24}
    perform(g,hit(1))
    if(g.side===1)perform(g,{type:'bringIn',to:2})
    assert.equal(q.b[0].key,'H3')
    if(partner==='D1')perform(g,{type:'order',index:1})
    assert.deepEqual(p.discard,['S2'])
    assert.deepEqual(p.hand,['D4'])
    if(partner==='M3'){
      perform(g,{type:'souvenir',pick:'S2'})
      assert.deepEqual(p.hand,['D4','S2'])
    }else{
      perform(g,hit(0,1))
      if(g.side===1)perform(g,{type:'bringIn',to:2})
      assert.equal(q.b[0].key,'S4')
      assert.deepEqual(p.hand,['D4'])
      assert.equal(p.deck.length,5)
    }
  }
  const g=table('M3','RQ2')
  perform(g,hit(1))
  assert.deepEqual(g.players[0].hand,[])
  assert.deepEqual(g.players[0].discard,[])
  assert.ok(Object.values(opponents).every(d=>!d.list.RQ2))
})
test('Echo Announcer and Lab Photographer both let Superfan keep one of the two discards',()=>{
  for(const [id,suit] of [['S6','♠'],['P3A2','♦']]){
    const g=table('M3',id),p=g.players[0]
    p.b[1].energy=[suit]
    perform(g,hit(1))
    assert.equal(g.players[1].b[0].hp,110)
    assert.deepEqual(p.discard,['S2','D4'])
    assert.deepEqual(legal(g).map(a=>a.pick),['S2','D4',undefined])
    perform(g,{type:'souvenir',pick:'S2'})
    assert.deepEqual(p.hand,['S2'])
    assert.deepEqual(p.discard,['D4'])
    assert.equal(damage(g,0,1,0),50)
  }
})
test('Peer Review orders the exact remainder, saves only its discard, and spends each ability once',()=>{
  const g=table('M3','RQ'),p=g.players[0]
  p.discard=['G1']
  perform(g,review)
  assert.deepEqual(legal(g).map(a=>a.pick),['S2','D4','H3'])
  assert.throws(()=>perform(g,{type:'study',pick:'E1'}))
  perform(g,{type:'study',pick:'D4'})
  perform(g,{type:'arrange',pick:'H3'})
  assert.throws(()=>perform(g,{type:'souvenir',pick:'G1'}))
  perform(g,{type:'souvenir',pick:'D4'})
  assert.deepEqual(p.deck.slice(0,3),['H3','S2','E1'])
  assert.deepEqual(p.discard,['G1'])
  assert.deepEqual(p.hand,['D4'])
  assert.equal(damage(g,0,1,0),50)
  assert.ok(!legal(g).some(a=>a.type==='review'))
  perform(g,hit(1))
  assert.deepEqual(p.discard,['G1','H3','S2'])
  assert.equal(g.choice,null)
})
test('Declining one souvenir leaves a later discard eligible, including a different partner',()=>{
  const g=table('M3','RQ')
  perform(g,review)
  perform(g,{type:'study',pick:'S2'})
  perform(g,{type:'arrange',pick:'D4'})
  perform(g,{type:'decline'})
  perform(g,hit(1))
  assert.deepEqual(legal(g).map(a=>a.pick),['D4','H3',undefined])
  perform(g,{type:'souvenir',pick:'D4'})
  const h=table('M3','P3A2')
  perform(h,hit(1))
  perform(h,{type:'souvenir',pick:'S2'})
  assert.deepEqual(h.players[0].hand,['S2'])
})
test('Superfan can cycle by herself and still gain the discard bonus the same turn',()=>{
  const g=table('M3','S2'),p=g.players[0]
  assert.equal(damage(g,0,1,0),30)
  p.hand=['G1']
  perform(g,hit(0))
  assert.deepEqual(p.hand,['G1','S2'])
  assert.throws(()=>perform(g,{type:'decline'}))
  perform(g,{type:'cycle',pick:'G1'})
  assert.deepEqual(p.hand,['S2'])
  assert.deepEqual(p.discard,['G1'])
  assert.equal(damage(g,0,1,0),50)
  g.turn+=2
  assert.equal(damage(g,0,1,0),30)
})
test('Research works alone. Short piles, identical cards and the eight-card threshold are exact',()=>{
  for(const deck of [[],['S1'],['S1','S1'],['S1','S1','S1']]){
    const g=table('S4','RQ'),p=g.players[0]
    p.deck=[...deck];p.discard=Array(7).fill('♠')
    assert.equal(damage(g,1,1,0),40)
    assert.equal(legal(g).some(a=>a.type==='review'),!!deck.length)
    if(!deck.length)continue
    perform(g,review)
    perform(g,{type:'study',pick:'S1'})
    assert.equal(g.choice,null)
    assert.equal(p.deck.length,deck.length-1)
    assert.equal(damage(g,1,1,0),60)
  }
})
test('Official Fan Club reveals and bottoms the matching copy, once per attack and once per foe',()=>{
  const g=table('M3C','S1'),p=g.players[0],q=g.players[1]
  p.hand=['S1','S1','H3']
  perform(g,hit(1))
  assert.equal(q.b[0].hp,130)
  assert.match(g.choice.text,/\+10 damage/)
  assert.throws(()=>perform(g,{type:'member',pick:'H3'}))
  const tape=recordAction(g,{type:'member',pick:'S1'},perform)
  assert.ok(tape.events.some(e=>e.kind==='club'&&e.key==='S1'))
  assert.deepEqual(p.hand,['S1','H3'])
  assert.equal(p.deck.at(-1),'S1')
  assert.equal(q.b[0].hp,100)
  assert.match(cards.M3C.passive,/10 more damage/)
  assert.ok(g.log.some(e=>e.text.includes('for +10 damage.')))
  assert.equal(damage(g,0,1,0),50)
  const h=table('M3C','S1')
  h.players[0].hand=['S1']
  perform(h,{type:'move',from:1,n:2})
  perform(h,{type:'member',pick:'S1'})
  assert.deepEqual(h.players[1].b.slice(0,2).map(u=>u.hp),[100,90])
  const v=table('M3C','S1')
  v.players[0].hand=['S1']
  perform(v,hit(1));perform(v,{type:'decline'})
  assert.deepEqual(v.players[0].hand,['S1'])
  assert.equal(v.players[1].b[0].hp,110)
})
test('One for You cares only about a manual attachment to the other Active',()=>{
  for(const to of [0,1,2]){
    const g=table('DL','D4'),p=g.players[0]
    p.hand=['♦'];p.b[2]=unit('H1')
    perform(g,{type:'play',key:'♦',to})
    assert.deepEqual(p.hand,to===1?['S2']:[])
    assert.equal(damage(g,0,1,0),30)
    perform(g,hit(1))
    assert.equal(damage(g,0,1,0),50)
  }
})
test('Existing collections retain both protected lists and their shared allocation',()=>{
  const c=collection({free:false,wins:{}})
  assert.equal(protectedCopies(c,'E2'),3)
  for(const deck of [starter,houseEdge]){
    assert.ok(validDeck(deck)&&canUse(c,deck))
    assert.deepEqual(countList(deck),{Character:18,Utility:13,Equipment:7,Ace:22,total:60})
    assert.ok(Object.keys(deck).every(k=>setOf(k)===casino))
    const copies=deckFor(deck)
    assert.deepEqual(['Common','Uncommon','Rare','Legendary'].map(r=>copies.filter(k=>rarity(k)===r).length),[33,2,0,3])
  }
  assert.throws(()=>dustOne(c,'DL'))
  grant(c,'DL');dustOne(c,'DL')
  assert.equal(c.dust,price('DL').dust)
  assert.ok(canUse(c,houseEdge))
  assert.ok(!pools[casino].includes('F27')&&pools[casino].includes('DL'))
  assert.ok(cards.F27)
})
test('Choose once, collect the other deck, then reset to a new choice',()=>{
  for(const [id,deck,other,leader] of [['roller',starter,houseEdge,'DL'],['house',houseEdge,starter,'L1']]){
    const store={getItem(){return this.s??null},setItem(k,v){this.s=v}}
    const open=()=>openProgress(()=>store)
    const s=open()
    assert.equal(s.collection.starter,'pending')
    assert.equal(s.chooseStarter('both'),false)
    assert.ok(s.chooseStarter(id))
    assert.equal(s.chooseStarter(id==='roller'?'house':'roller'),false)
    const c=s.collection
    assert.ok(canUse(c,deck)&&!canUse(c,other))
    assert.ok(!c.seen.includes(leader))
    assert.equal(c.seen.length,id==='roller'?20:19)
    assert.equal(protectedCopies(c,leader),0)
    assert.equal(protectedCopies(c,'E2'),3)
    assert.throws(()=>dustOne(c,id==='roller'?'L1':'DL'))
    s.write({...s,g:null})
    assert.deepEqual(open().collection,c)
    let needed=0
    for(const [k,n] of Object.entries(other)){
      if(cards[k].type==='Ace')continue
      assert.ok(pools[casino].includes(k))
      for(let i=protectedCopies(c,k);i<n;i++){
        grant(c,k)
        needed++
      }
    }
    assert.equal(needed,25)
    assert.ok(canUse(c,other))
    dustOne(c,leader)
    assert.ok(!canUse(c,other)&&canUse(c,deck))
    assert.ok(s.reset())
    const fresh=open()
    assert.equal(fresh.collection.starter,'pending')
    assert.ok(fresh.chooseStarter(id==='roller'?'house':'roller'))
    assert.ok(canUse(fresh.collection,other)&&!canUse(fresh.collection,deck))
  }
})
test('Both tutorial directions use the opposite full deck, resume and award nothing',()=>{
  for(const [lesson,seed,opponent,team] of [['house',83,starter,['DL','D4']],['roller',387,houseEdge,['S4','L1']]]){
    const store={getItem(){return this.s??null},setItem(k,v){this.s=v}},s=openProgress(()=>store)
    const g=createGame('instructor',null,seed,lesson)
    perform(g,{type:'deal',first:0})
    assert.deepEqual([...g.players[1].deck,...g.players[1].hand].sort(),deckFor(opponent).sort())
    team.forEach((key,to)=>perform(g,{type:'play',key,to}))
    perform(g,{type:'ready'})
    assert.ok(s.chooseStarter(lesson))
    s.write({...s,g})
    const resumed=openProgress(()=>store)
    assert.deepEqual(resumed.game,g)
    assert.equal(resumed.book.selected,lesson==='house'?-2:-1)
    assert.equal(recordResult(s.collection,{...g,result:{winner:0}}),0)
  }
})
test('Current builds replay Research, Fan Club and Quartermaster with the live recipes',()=>{
  for(const id of ['M3A','M3B','F26']){
    const store={getItem(){return this.s??null},setItem(k,v){this.s=v}},s=openProgress(()=>store)
    s.chooseStarter('roller')
    s.collection.free=true
    grant(s.collection,'DL',true)
    const g=createGame(id,starter,51)
    perform(g,{type:'deal',first:0})
    assert.deepEqual([...g.players[1].hand,...g.players[1].deck].sort(),deckFor(opponents[id].list).sort())
    if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
    mariOpening(g.players[0]).forEach((key,to)=>perform(g,{type:'play',key,to}))
    perform(g,{type:'ready'})
    for(let i=0;i<30&&!g.result;i++)perform(g,think(g))
    s.write({...s,g})
    const h=openProgress(()=>store)
    assert.deepEqual(h.game,g)
    assert.equal(h.collection.fullArt.DL,1)
    assert.equal(duelCard(h.game,'RQ').trigger,'review')
  }
})
