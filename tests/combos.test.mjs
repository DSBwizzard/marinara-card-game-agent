import test from 'node:test'
import assert from 'node:assert/strict'
import {deckFor,practice} from '../src/decks.js'
import {cards} from '../src/cards.js'
import {createGame,unit,perform,legal,attackTargets} from '../src/duel.js'
import {think} from '../src/mari.js'

function table(){
  const g=createGame('instructor',null,16465,true)
  perform(g,{type:'deal',first:0})
  for(const [to,key] of ['M1','S4','S1'].entries())perform(g,{type:'play',key,to})
  perform(g,{type:'ready'})
  g.turn=3
  g.players[0].b[1].energy=['♠','♥']
  return g
}
function choose(g,props){
  const action=legal(g).find(a=>Object.entries(props).every(([k,v])=>a[k]===v))
  assert.ok(action,'Expected '+JSON.stringify(props)+' among '+JSON.stringify(legal(g)))
  perform(g,action)
}
function clear(g){while(g.choice)perform(g,think(g))}
function hit(g,n,details={}){choose(g,{type:'move',from:1,n,...details})}
test('Practice is a real 60-card list and gives the promised opening without setup effects',()=>{
  const deck=deckFor(practice)
  assert.equal(deck.length,60)
  for(const k of new Set(deck))if(cards[k].type!=='Ace')assert.ok(deck.filter(v=>v===k).length<=4)
  const g=table()
  assert.equal(g.log.length,1)
  assert.equal(g.log[0].text,'You drew Rotate.')
  assert.ok(['E1','G3','♥','♠'].every(k=>g.players[0].hand.includes(k)))
})
test('Borrowed Sweep bypasses Taunt, counts Empowered once per recipient and leaves the Bench alone',()=>{
  const g=table(),[p,q]=g.players
  q.b[0]=unit('H3');q.b[1]=unit('S3')
  q.b[1].status=['Protected']
  p.b[1].status=['Empowered']
  assert.deepEqual(attackTargets(q),[0])
  assert.ok(legal(g).every(a=>a.type!=='move'||a.to!==1))
  const reserve=structuredClone(q.b[2])
  hit(g,2,{borrow:2})
  assert.deepEqual(q.b.slice(0,2).map(u=>u.hp),[cards.H3.hp-40,90])
  assert.deepEqual(reserve,q.b[2])
  assert.deepEqual(g.spent,[false,true])
  assert.deepEqual(p.b[2].energy,[])
  assert.equal(p.b[0].lent,g.turn)
})
test('Borrower pays recoil and costs, borrows replacement moves and owns cooldowns',()=>{
  const g=table(),[p]=g.players
  p.b[2]=unit('S5')
  p.b[1].energy=['♠','♠']
  hit(g,1,{borrow:2,to:0})
  assert.equal(p.b[1].hp,120)
  assert.equal(p.b[2].hp,cards.S5.hp)
  choose(g,{type:'decline'})
  assert.equal(g.choice,null)
  const a=table()
  a.players[0].b[2].gear='G6'
  hit(a,0,{borrow:2,to:0})
  assert.ok(a.players[1].b[0].status.includes('Vulnerable'))
  const h=table()
  h.players[0].b[2]=unit('H2')
  h.players[0].b[1].energy=[]
  h.players[0].b[0].hp=50
  hit(h,2,{borrow:2})
  assert.equal(h.players[0].b[1].cooldowns['H2-2'],7)
  assert.equal(h.players[0].b[2].cooldowns,undefined)
  assert.equal(h.players[0].b[0].hp,60)
})
test('A successful multi-hit consumes Empowered and Protected just once, tracking separate hits',()=>{
  const g=table(),[p,q]=g.players
  p.b[1].status=['Empowered']
  q.b[0].status=['Protected']
  hit(g,2,{to:0,borrow:undefined})
  assert.equal(q.b[0].hp,cards.M1.hp-20)
  assert.equal(g.log.filter(l=>l.text.includes(' hit ')).length,2)
})
test('Only an effect drawing exactly one triggers Spark. The turn draw still counts as a draw.',()=>{
  const g=table(),[p]=g.players
  assert.equal(cards.G3.suit,'')
  assert.equal(cards.G4.suit,'')
  p.b[0].gear='G3';p.b[1].gear='G4'
  choose(g,{type:'end'});choose(g,{type:'end'})
  assert.equal(g.choice,null)
  assert.equal(p.drawn,1)
  assert.deepEqual(p.b[1].status,[])
  // Count the actual draw even when Refill runs out of cards.
  p.deck=['♠']
  choose(g,{key:'E1'})
  assert.equal(p.drawn,2)
  assert.equal(g.choice.title,'Spark')
  choose(g,{type:'aim',to:1})
  assert.equal(g.choice,null)
  assert.deepEqual(p.b[1].status,[])
})
test('Two Sparks order and choose targets before either resolves. A KO makes the second hit fizzle.',()=>{
  const g=table(),[p,q]=g.players
  p.b[0].gear='G3';p.b[1].gear='G3'
  p.hand=['E7'];p.discard=['G2']
  q.b[0].hp=10
  const otherHP=q.b[1].hp
  choose(g,{key:'E7'})
  assert.equal(g.choice.actions.length,2)
  choose(g,{type:'order',index:1})
  choose(g,{type:'aim',to:0})
  assert.equal(q.b[0].hp,10)
  choose(g,{type:'aim',to:0})
  assert.equal(q.b[0],null)
  assert.equal(p.prizes.length,4)
  const prize=p.prizes[1]
  choose(g,{type:'claim',index:1})
  assert.equal(p.hand.at(-1),prize)
  assert.equal(p.prizes.length,3)
  assert.ok(g.log.some(l=>l.text.includes('fizzled')))
  assert.equal(q.b[1].hp,otherHP)
})
test('Surge rewards a multi-card draw only while Active and refreshes a single Empowered',()=>{
  const g=table(),[p,q]=g.players
  p.b[0].gear='G3';p.b[1].gear='G4';p.b[2].gear='G4'
  p.b[1].status=['Empowered']
  choose(g,{key:'E1'})
  assert.equal(g.choice,null)
  assert.deepEqual(p.b[1].status,['Empowered'])
  assert.ok(g.log.some(l=>l.text.endsWith('Empowered refreshed')))
  assert.deepEqual(p.b[2].status,[])
  assert.equal(q.b[0].hp,cards.M1.hp)
})
test('Separate single-card draws keep triggering Spark on the same turn',()=>{
  const g=table(),[p,q]=g.players
  p.b[0]=unit('S9');p.b[0].energy=['♠'];p.b[0].gear='G3';p.b[1].gear='G4'
  p.hand=['E7'];p.discard=['G2']
  choose(g,{key:'E7'})
  choose(g,{type:'aim',to:0})
  choose(g,{type:'move',from:0,n:0,to:0})
  choose(g,{type:'aim',to:0})
  assert.equal(q.b[0].hp,cards.M1.hp-40)
  assert.deepEqual(p.b[1].status,[])
})
test('Hot Streak into recoil and Lucky break trades Prizes while preserving Daredevil’s action',()=>{
  const g=table(),[p,q]=g.players
  p.b[0]=unit('S5');p.b[0].energy=['♠'];p.b[0].gear='G3'
  p.b[1]=unit('S8');p.b[1].hp=10;p.b[1].energy=['♠'];p.b[1].gear='G4'
  q.b[0].hp=60
  p.hand=['ES4']
  choose(g,{key:'ES4'})
  assert.deepEqual(p.b[1].status,['Empowered'])
  assert.equal(g.choice,null)
  hit(g,0,{to:0})
  assert.equal(q.b[0].hp,10)
  assert.equal(p.b[1],null)
  assert.equal(g.side,1)
  choose(g,{type:'claim'})
  choose(g,{type:'activate'})
  assert.equal(g.choice.title,'Spark')
  choose(g,{type:'aim',to:0})
  choose(g,{type:'claim'})
  assert.equal(q.b[0],null)
  assert.equal(p.prizes.length,3)
  assert.equal(q.prizes.length,3)
  assert.ok(legal(g).some(a=>a.type==='move'&&a.from===0))
})
test('Reserve pack draws after the Prize and Empowers the opposing Surge wearer during the player turn',()=>{
  const g=table(),[p,q]=g.players
  q.b[0].hp=20;q.b[0].gear='G1';q.b[1].gear='G4'
  const size=q.hand.length
  hit(g,0,{to:0})
  assert.equal(q.hand.length,size)
  choose(g,{type:'claim'})
  assert.equal(q.hand.length,size+2)
  choose(g,{type:'decline'})
  assert.equal(g.choice,null)
  assert.deepEqual(q.b[1].status,['Empowered'])
  assert.equal(p.b[1].hp,130)
  assert.equal(g.side,0)
  assert.equal(g.phase,'action')
})
test('Last Prize wins before death triggers. A replacement saves the wearer and awards no Prize.',()=>{
  for(const gear of ['G1','G5']){
    const g=table(),[p,q]=g.players
    q.b[0].hp=10;q.b[0].gear=gear
    p.prizes=['♥']
    const size=q.hand.length
    hit(g,0,{to:0})
    assert.equal(q.hand.length,size)
    if(gear==='G5'){assert.equal(q.b[0].hp,10);assert.equal(q.b[0].gear,null);assert.equal(g.result,null)}
    else assert.equal(g.result.winner,0)
  }
})
test('Midturn records healing and damage at 10 HP without a KO. Optional triggers can interrupt the other player.',()=>{
  const g=table(),[p]=g.players
  p.b[0]=unit('H1');p.b[1].hp=10
  p.b[1].status=['Poisoned','Regenerating']
  choose(g,{type:'end'})
  assert.equal(p.b[1].hp,10)
  assert.equal(g.choice.title,'Second wind')
  choose(g,{type:'decline'})
  assert.equal(p.b[0].healUsed,undefined)
  choose(g,{type:'end'})
  assert.equal(g.side,0)
  choose(g,{type:'activate'})
  assert.ok(p.b[1].status.includes('Empowered'))
  assert.equal(g.turn,5)
  assert.ok(g.log.filter(x=>x.text.includes('poison damage')).length===2)
})
test('Confused tails keeps boosts and spends the Ace discard. Locked prevents voluntary swaps.',()=>{
  const g=table(),[p,q]=g.players
  g.seed=0;p.b[1].status=['Confused','Locked','Empowered'];p.b[1].energy=['♠','♠','♥']
  assert.ok(!legal(g).some(a=>a.type==='swap'&&a.from===1))
  hit(g,1,{to:0,pay:'♥'})
  assert.equal(q.b[0].hp,cards.M1.hp)
  assert.equal(p.b[1].hp,130)
  assert.ok(p.b[1].status.includes('Empowered'))
  assert.deepEqual(p.b[1].energy,['♠','♠'])
  assert.ok(g.spent[1])
})
test('Recall returns a fresh Character only to the named row and shares its once-per-duel use',()=>{
  const g=table(),[p]=g.players
  p.b[2]=unit('H4');p.discard=['H2','♠']
  hit(g,2,{pick:'H2',borrow:2,to:4})
  choose(g,{type:'decline'})
  assert.equal(p.b[4].hp,100)
  assert.deepEqual(p.b[4].status,[])
  assert.deepEqual(p.once,['H4-2'])
  assert.deepEqual(p.discard,['♠'])
  choose(g,{type:'end'});choose(g,{type:'end'})
  assert.ok(!legal(g).some(a=>a.borrow===2&&a.n===2))
  clear(g)
})
test('Mandatory search with no match still uses the Utility, and a found card is not a draw',()=>{
  for(const deck of [['♠','♥'],['H2','♠','♥']]){
    const g=table(),p=g.players[0]
    p.b[0].gear='G3';p.hand=['E2'];p.deck=deck.slice()
    choose(g,{key:'E2'})
    assert.deepEqual(p.hand,deck.length===3?['H2']:[])
    assert.equal(g.choice,null)
    assert.ok(g.event)
  }
})
test('Choose a condition to remove and keep positive effects. Temporary effects expire at turn end.',()=>{
  const g=table(),[p,q]=g.players
  p.hand=['E4']
  choose(g,{key:'E4',tag:'Locked',to:1})
  choose(g,{type:'end'})
  assert.ok(!legal(g).some(a=>a.type==='swap'&&a.from===1))
  choose(g,{type:'end'})
  assert.ok(!q.b[1].status.includes('Locked'))
  p.b[0].status=['Protected','Poisoned','Confused']
  p.hand=['EH2']
  choose(g,{key:'EH2',to:0,clear:'Poisoned'})
  assert.deepEqual(p.b[0].status,['Protected','Confused'])
})
test('A shared 32-trigger budget rolls back a voluntary play and ends an unavoidable automatic chain without a winner',()=>{
  // Inflate a synthetic pending group after the first prompt to exercise the cap in isolation.
  for(const automatic of [true,false]){
    const g=table(),p=g.players[0]
    if(automatic){
      p.b[0]=unit('H1')
      p.b[1].hp=90;p.b[1].status=['Regenerating']
      choose(g,{type:'end'})
      assert.equal(g.choice.actions[0].type,'activate')
    }else{
      p.b[0].gear='G3';p.hand=['E7'];p.discard=['G2']
      choose(g,{key:'E7'})
      assert.equal(g.choice.actions[0].type,'aim')
    }
    g.chainCount=32
    clear(g)
    if(automatic)assert.equal(g.result.winner,-2)
    else{
      assert.ok(g.players[0].hand.includes('E7'))
      assert.equal(g.event,false)
      assert.ok(!legal(g).some(a=>a.key==='E7'))
      assert.ok(legal(g).some(a=>a.type==='move'))
    }
  }
})
test('Save replay reproduces moves, choices, public logs, hidden piles and the final result',()=>{
  for(const list of ['M1A','M1B','M7A','M7B']){
    for(const seed of [1,13,47,531,2091]){
      const g=createGame(list,practice,seed)
      perform(g,{type:'deal',first:1})
      if(g.phase==='bonus')choose(g,{type:'bonus'})
      for(const to of [0,1,2,3,4]){
        const a=legal(g).find(m=>m.type==='play'&&m.to===to)
        if(a)perform(g,a)
      }
      choose(g,{type:'ready'})
      for(let i=0;i<750&&!g.result;i++)perform(g,think(g))
      assert.ok(g.result)
      const replay=createGame(list,practice,seed)
      for(const a of JSON.parse(JSON.stringify(g.plays)))perform(replay,a)
      assert.deepEqual(replay,g)
    }
  }
})
