import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame,perform,legal,mariOpening,unit} from '../src/duel.js'
import {levels,normal,seat,conditions,band} from '../src/encounter.js'
import {verified,fitsOpponent} from '../src/generated-list.js'
import {opponents,starter} from '../src/decks.js'
import {think} from '../src/mari.js'
import {rivalCache} from '../src/rival-cache.js'
import {openProgress} from '../src/progress.js'
import {generate} from '../src/random-deck.js'
import {golden,suits} from '../src/cards.js'

function begin(id='M4A',extra={},first=0,player=starter){
  const g=Object.assign(createGame(id,player,13),extra)
  perform(g,{type:'deal',first})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
  mariOpening(g.players[0]).forEach((key,to)=>perform(g,{type:'play',key,to}))
  perform(g,{type:'ready'})
  return g
}
test('Only the opposing A encounter changes the Prize rules, even with a copied list or alternate pilot',()=>{
  for(const first of [0,1])for(const difficulty of Object.keys(levels)){
    const list={...opponents.M4A.list}
    const g=begin('M4A',{difficulty,generated:list},first,list)
    assert.deepEqual(g.players.map(p=>p.prizes.length),[4,0])
    assert.deepEqual(g.seats,[normal,{...normal,difficulty,prizes:0}])
  }
  assert.equal(begin().seats[1].difficulty,'Hard')
  assert.deepEqual(begin('M4B').seats,[normal,normal])
  assert.deepEqual(begin('M4B').players.map(p=>p.prizes.length),[4,4])
  assert.equal(Object.values(opponents).filter(p=>!seat(p).prizes).length,1)
  assert.equal(fitsOpponent('M4A',opponents.M4A.prior),false)
  assert.equal(fitsOpponent('M4A',opponents.M4A.list),true)
  assert.equal(fitsOpponent('M4A',opponents.M4A.prior,true),true)
})
function knockout(side,alone=false){
  const g=begin()
  g.turn=5;g.side=g.turnSide=side;g.phase='action'
  const p=g.players[side],q=g.players[1-side]
  if(side===0)p.prizes=['♥']
  p.b=[{...unit('S4'),energy:['♠','♠']},null,null,null,null]
  q.b=[{...unit('H3'),hp:10},alone?null:unit('H4'),null,null,null]
  const move=think(g)
  assert.equal(move.type,'move')
  perform(g,move)
  while(g.choice&&!g.result)perform(g,think(g))
  return g
}
test('A rival with no Prizes can knock out, clear the field and lose to the fourth Prize',()=>{
  const g=knockout(1)
  assert.equal(g.result,null)
  assert.equal(g.players[0].b[0],null)
  assert.deepEqual(g.players.map(p=>p.prizes.length),[4,0])
  const clear=knockout(1,true)
  assert.equal(clear.result.winner,1)
  assert.match(clear.result.reason,/field/)
  const last=knockout(0)
  assert.equal(last.result.winner,0)
  assert.match(last.result.reason,/Prizes/)
})
test('A new scenario can declare independent rules and pilot without a new card, id or case',()=>{
  const side=seat({conditions:{prizes:2,handLimit:5},difficulty:'Expert'})
  const g=begin('M1A',{seats:[normal,side]},1)
  assert.equal(conditions(side).length,2)
  assert.deepEqual(conditions(normal),[])
  assert.deepEqual(g.players.map(p=>p.prizes.length),[4,2])
  g.players[1].hand=Array(6).fill('♠')
  perform(g,{type:'end'})
  assert.equal(g.side,1)
  assert.ok(legal(g).some(a=>a.type==='trim'))
  perform(g,think(g))
  assert.equal(g.players[1].hand.length,5)
  assert.throws(()=>seat({conditions:{prizes:-1}}))
  assert.throws(()=>seat({},'legend'))
})
test('Reload pins the pilot, while older four-Prize Golden saves survive another save and reload',()=>{
  for(const previousEncounter of [true,false]){
    const store={getItem(){return this.data??null},setItem(k,v){this.data=v}}
    const open=()=>openProgress(()=>store)
    const state=open()
    state.chooseStarter('roller')
    state.collection.free=true
    state.book.rival='M4A'
    const g=begin('M4A',previousEncounter?{previousEncounter:true,generated:opponents.M4A.prior}:{difficulty:'Expert'})
    for(let i=0;i<16&&!g.result;i++)perform(g,think(g))
    state.write({...state,g})
    if(previousEncounter){
      const old=JSON.parse(store.data)
      old.rules=12
      delete old.game.previousEncounter
      store.data=JSON.stringify(old)
    }
    const loaded=open()
    assert.deepEqual(loaded.game,g)
    loaded.write({...loaded,g:loaded.game})
    assert.deepEqual(open().game,g)
  }
})
test('Hard and Expert answer a public reveal without knowing which card they will hit',()=>{
  const g=begin('M4A')
  const [p,q]=g.players
  p.b=[unit('D1'),unit('D3'),null,null,null]
  p.hand=['E1','ED1']
  q.hand=[...golden,'E2','♠']
  q.revealed=true
  g.phase='prep';g.turn=3
  assert.equal(think(g).key,'E1')
  for(const difficulty of ['Hard','Expert']){
    g.seats=[seat({},difficulty),seat(opponents.M4A)]
    const choice=think(g)
    assert.equal(choice.key,'ED1')
    q.hand.reverse()
    q.deck.reverse()
    g.seed+=29
    assert.deepEqual(think(g),choice)
  }
})

test('Difficulty requests keep independent cache entries and only offer a verified pilot',()=>{
  let worker
  const cache=rivalCache(()=>{},()=>worker={postMessage(m){this.m=m},terminate(){}},'levels')
  const id='M4A'
  cache.start(id)
  assert.equal(worker.m.difficulty,'Hard')
  const check={games:190,wins:93,first:45,second:48}
  assert.equal(verified(check,'Hard'),false)
  assert.equal(band(93/190),'Standard')
  const result={id,list:opponents[id].list,check,requested:'Hard',difficulty:'Standard',target:.5}
  worker.onmessage({data:{done:true,result}})
  assert.equal(cache.read(id,'Hard'),result)
  assert.equal(cache.read(id,'Standard'),undefined)
  cache.start(id,'Expert')
  worker.onmessage({data:{done:true,result}})
  assert.equal(cache.read(id,'Expert'),undefined)
  assert.equal(cache.read(id,'Hard'),result)
})
test('A hand objective explores every suit pair, keeps each piece and omits unusable Prize effects',()=>{
  const pairs=new Set()
  for(let i=0;i<6;i++){
    const {list}=generate({lead:opponents.M4A.form,prizes:0,explore:i,seed:713+i})
    assert.ok(golden.every(k=>list[k]===1))
    assert.equal(list.PX,undefined)
    pairs.add(suits.filter(k=>list[k]).join(''))
  }
  assert.equal(pairs.size,6)
})
