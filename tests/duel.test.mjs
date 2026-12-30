import test from 'node:test'
import assert from 'node:assert/strict'
import {deckFor,starter,strategies} from '../src/decks.js'
import {cards, pays} from '../src/cards.js'
import {openingTeam,legal,createGame,perform,unit,damage} from '../src/duel.js'
import {think} from '../src/mari.js'

function game(first=0,seed=1,list='M1A'){
  const g=createGame(list,undefined,seed)
  perform(g,{type:'deal',first})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:g.bonus})
  const keys=openingTeam(g.players[0],k=>Number(cards[k].legendary))
  keys.forEach((key,to)=>{if(to<5)perform(g,{type:'play',key,to})})
  perform(g,{type:'ready'})
  return g
}
function board(){
  const g=game()
  g.turn=3
  g.players[0].b=['M1','S1','H1',null,null].map(k=>k&&unit(k))
  g.players[1].b=['H3','S2','H4',null,null].map(k=>k&&unit(k))
  for(const u of g.players[0].b)if(u)u.energy=['♠','♥']
  return g
}
test('Paper decks, independent costs and first turn',()=>{
  for(const deck of [starter,...Object.values(strategies).map(s=>s.list)]){
    const list=deckFor(deck)
    assert.equal(list.length,60)
  }
  assert.equal(pays(['♠'],'♠☆'),false)
  assert.equal(pays(['♥','♠'],'♠☆'),true)
  assert.equal(pays(['♠','♠'],'♠♥'),false)
  const g=game()
  g.players[0].hand=['E1','♠','♥','G2',g.players[0].b[0].key]
  assert.ok(!legal(g).some(m=>m.type==='move'||m.type==='swap'||m.key==='E1'))
  perform(g,{type:'play',key:'♠',to:0})
  assert.throws(()=>perform(g,{type:'play',key:'♥',to:0}))
  perform(g,{type:'play',key:'G2',to:0})
})
test('Mari finds both two-Prize lines, and cannot see a secret hand',()=>{
  for(const [low,high,n] of [[20,60,1],[30,40,0]]){
    const g=board()
    g.players[0].b[1]={...unit('S4'),energy:['♠','♠']}
    g.players[1].b[0]=unit('H1')
    g.players[1].b[0].hp=low
    g.players[1].b[1].hp=high
    g.phase='action'
    const choice=think(g)
    g.players[1].hand=['S4']
    assert.deepEqual(think(g),choice)
    perform(g,choice)
    while(g.choice)perform(g,think(g))
    const second=think(g)
    assert.equal([choice,second].find(a=>a.from===0).n,n)
    perform(g,second)
    while(g.choice)perform(g,think(g))
    assert.equal(g.players[0].prizes.length,2)
    assert.equal(g.result,null)
    perform(g,{type:'end'})
    while(g.choice?.actions[0].type==='trim')perform(g,think(g))
    assert.equal(g.phase,'promote')
    assert.ok(legal(g).every(a=>a.type==='promote'))
  }
})
test('Swaps spend slots, Rotate preserves them and bench clears boosts',()=>{
  const g=board(),p=g.players[0]
  p.hand=['E3','E1']
  p.b[0].status=['Protected']
  perform(g,{type:'play',key:'E3',from:0,to:2})
  assert.deepEqual(p.b[2].status,[])
  assert.ok(!g.spent[0])
  assert.ok(!legal(g).some(a=>a.key==='E1'))
  perform(g,{type:'swap',from:0,to:2})
  assert.ok(g.spent[0]&&p.b[0].energy.length===2)
  assert.ok(!legal(g).some(m=>m.from===0||m.type==='play'))
})
test('Prevention stacks and is consumed even when damage is zero',()=>{
  const g=board(),u=g.players[1].b[0]
  u.gear='G2';u.status.push('Protected')
  assert.equal(damage(g,0,0,0),0)
  perform(g,{type:'move',from:0,n:0,to:0})
  assert.equal(u.gear,null)
  assert.equal(u.status.length,0)
  assert.equal(damage(g,1,1,0),40)
})
test('Recoil and last prizes resolve together. Mandatory draw failure ends a match.',()=>{
  const g=board()
  for(const p of g.players)p.prizes=['♠']
  g.players[0].b[0]={...unit('S5'),energy:['♠','♠'],hp:10}
  g.players[1].b[0].hp=10
  perform(g,{type:'move',from:0,n:1,to:0})
  assert.equal(g.result.winner,-1)
  const v=board()
  v.players[1].deck=[]
  perform(v,{type:'end'})
  assert.equal(v.result.winner,0)
})
test('Full matches keep all 120 cards, including after reload, across all lists and both seats',()=>{
  const counts={}
  for(const list of ['M1A','M1B','M7A','M7B']){
    const wins=[0,0,0]
    for(let i=0;i<80;i++){
      let g=game(i%2,i*2+1,list)
      for(let m=0;!g.result;m++){
        assert.ok(m<600)
        if(m===9)g=JSON.parse(JSON.stringify(g))
        for(const p of g.players){
          const field=p.b.filter(Boolean)
          const legends=field.filter(u=>cards[u.key].legendary).map(u=>cards[u.key].name)
          assert.equal(new Set(legends).size,legends.length)
          assert.equal(p.deck.length+p.prizes.length+p.hand.length+p.discard.length+field.reduce((n,u)=>n+1+u.energy.length+Number(!!u.gear),0),60)
        }
        perform(g,think(g))
      }
      wins[g.result.winner+1]++
      assert.deepEqual(legal(g),[])
    }
    counts[list]=wins
  }
  console.log('draw, starter, Mari',counts)
})
