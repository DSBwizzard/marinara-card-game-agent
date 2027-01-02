import test from 'node:test'
import assert from 'node:assert/strict'
import {starter,opponents,strategies,variants,previousRoster,currentId,deckFor,previousLists,rivals} from '../src/decks.js'
import {cards,validDeck,expansion,setOf,retired} from '../src/cards.js'
import {collection,canCraft,firstReward,recordResult,openRival,earned,dustOne} from '../src/collection.js'
import {createGame,perform,legal,unit,damage,duelCard} from '../src/duel.js'
import {openProgress} from '../src/progress.js'
import {pools} from '../src/booster.js'
function duel(a,b){
  const g=createGame('instructor',null,4733,'relay')
  perform(g,{type:'deal',first:0})
  perform(g,{type:'play',key:'S4',to:0})
  perform(g,{type:'play',key:'L1',to:1})
  perform(g,{type:'ready'})
  g.turn=3
  for(const [i,k] of [a,b].entries()){
    g.players[0].b[i]={...unit(k),energy:['♥','♣','♠','♥'],id:100+i}
    g.players[1].b[i]={...unit('S4'),id:200+i}
  }
  return g
}
function use(g,from,n){
  const a=legal(g).find(a=>a.type==='move'&&a.from===from&&a.n===n&&(a.to==null||a.to===0))
  assert.ok(a)
  perform(g,a)
}
test('One shared roster entry, two 60-card decks, distinct names, no C',()=>{
  assert.equal(rivals.filter(k=>k==='M7').length,1)
  assert.deepEqual(variants,['A','B'])
  assert.equal(strategies.M7B.title,'Five More Minutes')
  assert.equal(cards[strategies.M7B.form].name,'After-Party Mari')
  assert.ok(!opponents.M7C)
  for(const k of ['M7A','M7B']){
    const d=opponents[k]
    assert.equal(d.mari,'M7')
    assert.ok(validDeck(d.list)&&d.list[d.form])
  }
})
test('A grants one Standard, B opens, no B gift or new unlock after dusting',()=>{
  const state=collection({free:false,wins:{}})
  const win=list=>recordResult(state,{list,playerDeck:starter,result:{winner:0}},()=>.3)
  assert.ok(openRival(state,'M7A')&&!openRival(state,'M7B'))
  assert.throws(()=>win('M7B'))
  win('M7A')
  assert.equal(earned(state,'M7'),1)
  assert.ok(openRival(state,'M7B'))
  dustOne(state,'M7')
  win('M7A');win('M7B')
  assert.equal(state.dust,850)
  assert.equal(earned(state,'M7'),0)
  assert.equal(earned(state,'M7B'),0)
  assert.deepEqual(firstReward('M7B'),[])
  assert.equal(state.last.packs.flat().length,10)
  const saved=collection(JSON.parse(JSON.stringify(state)))
  assert.equal(saved.wins.M7B,1)
  assert.ok(openRival(saved,'M7B')&&!openRival(saved,'M7C'))
})
test('Third Cheer empowers DJ for 80. Multi-hit attacks count once',()=>{
  const g=duel('M7','S9'),[p,q]=g.players
  p.b[0].cheers=2
  use(g,0,0)
  assert.equal(p.b[0].cheers,0)
  assert.ok(p.b[1].status.includes('Empowered'))
  assert.equal(damage(g,1,1,0),80)
  use(g,1,1)
  assert.equal(q.b[0].hp,30)
  assert.equal(p.b[0].cheers,1)
  const h=duel('M7','S4')
  use(h,1,2)
  assert.equal(h.players[0].b[0].cheers,1)
})
test('Fireworks splashes only while Empowered',()=>{
  for(const boosted of [true,false]){
    const g=duel('M7','S1')
    if(boosted)g.players[0].b[0].status.push('Empowered')
    use(g,0,1)
    assert.equal(g.players[1].b[1].hp,boosted?120:130)
  }
})
test('Rest requires one attack. A support action still allows rest',()=>{
  for(const count of [0,1,2]){
    const g=duel('M7B','H3'),[p]=g.players
    p.b[1].hp-=30
    if(count===1)use(g,1,0)
    if(count===2)use(g,1,1)
    assert.equal(damage(g,0,1,0),count===2?40:60)
    if(count)use(g,0,1)
    perform(g,{type:'end'})
    assert.equal(p.b[1].hp,cards.H3.hp-(count===1?10:30))
  }
})
test('Coffee removes one chosen negative and can let After-Party Mari rest on a later turn',()=>{
  const g=duel('M7B','S1'),[p]=g.players
  p.b[0].status.push('Protected','Poisoned','Locked')
  const options=legal(g).filter(a=>a.type==='move'&&a.from===0&&a.n===0&&a.to===0)
  assert.deepEqual(options.map(a=>a.clear),['Poisoned','Locked'])
  perform(g,options[1])
  assert.deepEqual(p.b[0].status,['Protected','Poisoned'])
  const h=duel('M7B','H1'),rest=h.players[0].b[0]
  rest.hp-=30
  use(h,1,0)
  perform(h,{type:'end'})
  assert.equal(rest.hp,cards.M7B.hp-10)
})

test('Each rival has exactly two distinct leads. Unbound stays out of the authored decks',()=>{
  assert.equal(Object.keys(opponents).length,21)
  assert.equal(Object.keys(strategies).length,14)
  assert.deepEqual(rivals.map(k=>strategies[k+'B'].form),['M1C','M2B','M3C','M4B','M5C','M6C','M7B'])
  assert.equal(new Set(Object.values(strategies).map(d=>d.form)).size,14)
  assert.equal(pools[expansion].filter(k=>cards[k].legendary).length,16)
  assert.deepEqual(new Set(Object.values(strategies).flatMap(d=>Object.keys(d.list).filter(k=>setOf(k)===expansion))),new Set(pools[expansion].filter(k=>k!=='RQ2')))
  for(const k of retired){
    assert.ok(!pools[expansion].includes(k))
    assert.ok(!canCraft(collection({free:false,wins:{},dust:5000}),k))
  }
})
test('Retained support effects work without fielding a retired Mari',()=>{
  const g=duel('P1B1','S9')
  use(g,0,0)
  assert.ok(g.players[0].b[1].status.includes('Empowered'))
  for(const [n,bonus] of [[1,0],[2,10],[3,20],[4,20]]){
    const b=duel('PT','S9')
    b.players[0].b[0].energy=Array(n).fill('♣')
    assert.equal(damage(b,1,1,0),40+bonus)
    const s=duel('SD','S9')
    s.players[0].discard=Array(n).fill('G2')
    assert.equal(damage(s,0,0,0),10+10*Math.min(3,n))
  }
  const h=duel('TN','H1')
  h.players[0].b[1].hp-=30
  perform(h,legal(h).find(a=>a.type==='move'&&a.from===0&&a.n===0&&a.to===1))
  assert.equal(h.choice.title,'First Response')
  perform(h,{type:'activate'})
  assert.ok(h.players[0].b[1].status.includes('Empowered'))
  const s=duel('M7','H1'),v=s.players[1].b[0]
  s.players[1].b[1]=unit('SC')
  v.status.push('Protected')
  v.hp-=40
  use(s,0,0)
  assert.equal(v.hp,cards[v.key].hp-20)
})
function saved(data){
  const storage={raw:JSON.stringify(data),getItem(){return this.raw},setItem(k,v){this.raw=v}}
  const load=()=>openProgress(()=>storage)
  const state=load()
  assert.equal(state.problem,undefined)
  state.write({g:state.game,stats:state.stats,book:state.book})
  const next=load()
  assert.equal(next.problem,undefined)
  assert.deepEqual(next.game,state.game)
  assert.deepEqual(next.collection,state.collection)
  return next
}
const stats={wins:0,losses:0,draws:0,fast:false}
test('Each old A, B and C match resumes its exact list in either starting order, including generated lists',()=>{
  for(const [id,d] of Object.entries(previousRoster))for(const first of [0,1])for(const generated of [false,true]){
    const book={rival:id,decks:[{title:'Original',list:d.list}],selected:0}
    const game={list:id,initialSeed:31,playerDeck:d.list,practice:false,plays:[{type:'deal',first}]}
    if(generated)game.generated=d.list
    const state=saved({rules:9,game,stats,book})
    assert.equal(state.game.list,currentId(id))
    assert.equal(state.book.rival,retired.has(d.form)?d.mari+'A':currentId(id))
    assert.deepEqual(state.book.decks,book.decks)
    const q=state.game.players[1]
    assert.deepEqual([...q.hand,...q.deck].sort(),deckFor(d.list).sort())
    assert.equal(duelCard(state.game,'P1B1').trigger,undefined)
    assert.ok(duelCard(state.game,'P3BX').boost)
  }
  const game={list:'M4C',initialSeed:31,playerDeck:starter,practice:false,plays:[{type:'deal',first:1}]}
  const state=saved({rules:7,game,stats,book:{rival:'M4C',decks:[],selected:-1}})
  const q=state.game.players[1]
  assert.deepEqual([...q.hand,...q.deck].sort(),deckFor(previousLists.M4C).sort())
  assert.ok(state.game.previousTraining)
})
test('Previous B and C wins, first gifts, saved decks and receipts keep their identities',()=>{
  for(const [id,d] of Object.entries(previousRoster).filter(([,d])=>d.variant!=='A')){
    const a=d.mari+'A',b=d.mari+'B',c=d.mari+'C'
    const wins={[a]:2,[b]:id===b?1:3,[c]:id===c?1:3}
    const pack=['M1B','M2C','M3B','M4C','M5B']
    const last={id,packs:[pack,pack],dust:150}
    const copies={[d.form]:1}
    const book={rival:id,selected:-1,decks:[{title:'Keep',list:d.list}]}
    const state=saved({rules:9,game:null,stats,book,collection:{wins,copies,last,dust:720,free:false}})
    assert.deepEqual(state.collection.copies,copies)
    assert.equal(state.collection.dust,720)
    assert.equal(state.collection.wins[currentId(b)],wins[b])
    assert.equal(state.collection.wins[currentId(c)],wins[c])
    assert.equal(state.collection.last.originalGift,d.form)
    assert.deepEqual(state.collection.last.packs,last.packs)
    assert.equal(state.collection.last.id,currentId(id))
    assert.equal(state.collection.wins[b],wins[retired.has(previousRoster[b].form)?c:b])
  }
})

test('A failed attack spends the action, does not earn a Cheer and prevents the attacker from resting',()=>{
  const party=duel('M7','H1')
  party.seed=1
  party.players[0].b[0].status.push('Confused')
  use(party,0,0)
  assert.ok(party.spent[0])
  assert.equal(party.players[0].b[0].cheers||0,0)
  const g=duel('M7B','S1')
  const partner=g.players[0].b[1]
  partner.hp-=30
  partner.status.push('Confused')
  g.seed=1
  use(g,1,0)
  assert.equal(damage(g,0,1,0),40)
  use(g,0,1)
  perform(g,{type:'end'})
  assert.equal(partner.hp,cards.S1.hp-30)
})
