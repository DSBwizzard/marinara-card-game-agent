import test from 'node:test'
import assert from 'node:assert/strict'
import {openProgress,progressKey} from '../src/progress.js'
import {createGame,perform,legal,mariOpening,duelCard} from '../src/duel.js'
import {starter,strategies,regulars,opponents,previousRoster,currentId,previousLists,preReviewLists,deckFor} from '../src/decks.js'
import {collection,openRival,owned,available,missing,canUse,recordResult,craft,dustOne,surplus,dustExtras} from '../src/collection.js'
import {cards,limit,golden,casino,suits,foundation,expansion,setOf} from '../src/cards.js'
import {messages} from '../src/locale.js'
import {think} from '../src/mari.js'
import {price,rarity} from '../src/rarity.js'
import {change} from '../src/deck-swap.js'

test('Rules 14 restores the exact two-set opponent before and after a fresh save',()=>{
  for(const id of ['F19','M1A','M2B']){
    const {open,storage}=profile()
    const state=open(),g=createGame(id,starter,77)
    state.collection.free=true
    state.book.rival=id
    g.priorSets=true
    perform(g,{type:'deal',first:1})
    save(state,g)
    const snapshot=JSON.parse(storage.value)
    snapshot.rules=14
    delete snapshot.game.priorSets
    storage.value=JSON.stringify(snapshot)
    const restored=open()
    assert.deepEqual(restored.game,g)
    save(restored,restored.game)
    assert.deepEqual(open().game,g)
  }
})
function profile(choice='roller'){
  const calls=[]
  const storage={
    value:null,
    getItem(key){calls.push(key);return this.value},
    setItem(key,value){calls.push(key);this.value=value}
  }
  const open=()=>{
    const s=openProgress(()=>storage)
    if(storage.value===null&&choice)s.chooseStarter(choice)
    return s
  }
  return {storage,calls,open}
}
function save(state,g=null){
  state.write({stats:state.stats,book:state.book,g})
}

test('A two-set save preserves earned and purchased packs across repeated loads',()=>{
  const {open,storage}=profile()
  const state=open()
  save(state)
  const data=JSON.parse(storage.value),c=data.collection
  data.rules=14
  const pack=['L1','S1','S4','H1','H2']
  c.wins.L1=1
  c.last={id:'L1',packs:[pack,pack]}
  c.shop.receipt={set:foundation,pack,full:null}
  storage.value=JSON.stringify(data)
  for(let i=0;i<2;i++){
    const restored=open()
    assert.ok(!restored.problem)
    assert.deepEqual(restored.collection.last.packs,[pack,pack])
    assert.deepEqual(restored.collection.shop.receipt.pack,pack)
    save(restored)
  }
})

test('A fresh profile saves the deck, draft, selection and record alongside a deterministic game',()=>{
  const {storage,calls,open}=profile()
  const s=open()
  assert.deepEqual(calls,[progressKey])
  assert.equal(s.game,null)
  assert.deepEqual(s.book.decks,[])
  assert.equal(s.collection.free,false)
  s.collection.free=true
  s.stats.wins=3
  s.stats.fast=true
  const list=strategies.M4A.list
  s.book={decks:[{title:'My golden deck',list},{title:'Draft',list:{H1:2}}],selected:0,rival:'M1B'}
  const g=createGame(s.book.rival,list,47)
  perform(g,{type:'deal',first:1})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
  perform(g,legal(g).find(a=>a.type==='play'&&a.to===0))
  perform(g,{type:'ready'})
  for(let i=0;i<12&&!g.result;i++)perform(g,think(g))
  save(s,g)
  const loaded=open()
  assert.equal(loaded.problem,undefined)
  assert.deepEqual(loaded.stats,s.stats)
  assert.deepEqual(loaded.book,s.book)
  assert.deepEqual(loaded.game,g)
  assert.equal(JSON.parse(storage.value).game.players,undefined)
  assert.ok(calls.every(k=>k===progressKey))
  save(loaded)
  assert.equal(open().game,null)
})

test('Rules 11 keeps the original Golden deck, unlimited hands and instant win after another save',()=>{
  const {storage,open}=profile()
  const state=open(),g=createGame('M4A',starter,3)
  g.previousFinish=true
  perform(g,{type:'deal',first:0})
  save(state,g)
  const snapshot=JSON.parse(storage.value)
  snapshot.rules=11
  delete snapshot.game.previousFinish
  storage.value=JSON.stringify(snapshot)
  const loaded=open()
  assert.deepEqual(loaded.game,g)
  assert.match(duelCard(loaded.game,'M4').passive,/at the same time/)
  assert.deepEqual([...g.players[1].hand,...g.players[1].deck].sort(),deckFor(previousRoster.M4A.list).sort())
  save(loaded,g)
  assert.deepEqual(open().game,g)
  const fresh=createGame('M4A',starter,3)
  perform(fresh,{type:'deal',first:0})
  assert.notDeepEqual(fresh.players[1],g.players[1])
  assert.match(duelCard(fresh,'RL').passive,/next turn starts/)
})
test('A saved game can resume at a discard choice and in the response turn after a reveal',()=>{
  const {open}=profile(),state=open()
  let trim=false,reveal=false
  for(let seed=1;seed<80&&!(trim&&reveal);seed+=2){
    const g=createGame('M4A',starter,seed)
    perform(g,{type:'deal',first:0})
    if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
    perform(g,legal(g).find(a=>a.type==='play'&&a.to===0))
    perform(g,{type:'ready'})
    for(let i=0;i<400&&!g.result;i++){
      if(!trim&&g.choice?.actions[0].type==='trim'||!reveal&&g.players[1].revealed){
        save(state,g)
        const loaded=open()
        assert.deepEqual(loaded.game,g)
        assert.deepEqual(legal(loaded.game),legal(g))
        if(g.players[1].revealed)reveal=true
        if(g.choice?.actions[0].type==='trim')trim=true
      }
      perform(g,think(g))
    }
  }
  assert.ok(trim&&reveal)
})
test('Rules 10 duels keep direct placement and free Prep promotions across resaves',()=>{
  for(const promote of [true,false]){
    const {storage,open}=profile()
    const state=open(),g=createGame('M1A',starter,3)
    g.priorSets=true
    g.previousFinish=true;g.previousFieldRules=true
    perform(g,{type:'deal',first:0})
    if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
    perform(g,{type:'play',key:'S1',to:0})
    perform(g,{type:'ready'})
    perform(g,{type:'play',key:'S2',to:promote?2:1})
    if(promote)perform(g,{type:'promote',from:2,to:1})
    save(state,g)
    const snapshot=JSON.parse(storage.value)
    snapshot.rules=10
    delete snapshot.game.previousFinish;delete snapshot.game.previousFieldRules
    storage.value=JSON.stringify(snapshot)
    const resumed=open()
    assert.equal(resumed.problem,undefined)
    assert.deepEqual(resumed.game,g)
    save(resumed,resumed.game)
    assert.deepEqual(open().game,g)
    const fresh=createGame('M1A',starter,3)
    for(const a of g.plays.slice(0,g.plays.findIndex(a=>a.type==='ready')+1))perform(fresh,a)
    assert.ok(!legal(fresh).some(a=>a.key==='S2'&&a.to===1))
  }
})

test('Save and reload between two promotions without drawing early or twice',()=>{
  const {open}=profile(),state=open(),g=createGame('M1A',starter,25)
  perform(g,{type:'deal',first:1})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
  for(const [to,key] of mariOpening(g.players[0]).entries())perform(g,{type:'play',key,to})
  perform(g,{type:'ready'})
  for(let step=0;step<250&&!g.result;step++){
    if(g.phase==='promote'&&legal(g).length>=4)break
    perform(g,think(g))
  }
  assert.equal(g.phase,'promote')
  const p=g.players[g.side],size=p.hand.length
  perform(g,think(g))
  assert.equal(g.phase,'promote')
  assert.equal(p.hand.length,size)
  save(state,g)
  const resumed=open()
  assert.deepEqual(resumed.game,g)
  const pick=think(g)
  perform(g,pick)
  perform(resumed.game,pick)
  assert.equal(g.phase,'prep')
  assert.equal(p.hand.length,size+1)
  save(resumed,resumed.game)
  assert.deepEqual(open().game,g)
})

test('Fresh players have two protected Surges and no Spark, even after reloading',()=>{
  const {open}=profile()
  const state=open()
  state.collection.free=false
  save(state)
  const {collection:c}=open()
  assert.equal(owned(c,'G4'),2)
  assert.equal(owned(c,'G3'),0)
  assert.ok(canUse(c,starter))
  assert.throws(()=>dustOne(c,'G4'))
})

test('Earlier profiles keep Sparks, custom decks, earned editions and exact live duel through repeated saves',()=>{
  const {open,storage}=profile()
  const old=change(starter,'G4','G3',2)
  const state=open(),g=createGame('M1A',old,13)
  state.book={decks:[{title:'My original',list:old}],selected:0,rival:'M1A'}
  state.collection=collection({free:false,wins:{},dust:1000,copies:{L1:1,G4:1},fullArt:{L1:1}})
  perform(g,{type:'deal',first:0})
  save(state,g)
  const data=JSON.parse(storage.value)
  delete data.collection.legacySpark
  storage.value=JSON.stringify(data)
  for(let i=0;i<2;i++){
    const loaded=open(),c=loaded.collection
    assert.equal(loaded.problem,undefined)
    assert.deepEqual(loaded.game,g)
    assert.deepEqual(loaded.book,state.book)
    assert.ok(canUse(c,old)&&canUse(c,starter))
    assert.equal(owned(c,'G3'),2)
    assert.equal(owned(c,'G4'),3)
    assert.deepEqual(c.copies,state.collection.copies)
    assert.deepEqual(c.fullArt,{L1:1})
    assert.equal(c.dust,1000)
    assert.throws(()=>dustOne(c,'G3'))
    save(loaded,loaded.game)
  }
  const c=open().collection
  craft(c,'G3')
  craft(c,'G3')
  assert.throws(()=>craft(c,'G3'))
  dustOne(c,'G3')
  dustOne(c,'G3')
  assert.throws(()=>dustOne(c,'G3'))
  assert.ok(canUse(c,old))
})

test('Both lessons save a deal and reopen independently of the selected rival',()=>{
  const {open}=profile()
  for(const [seed,lesson] of [[207081,true],[4733,'relay']]){
    const s=open(),g=createGame('instructor',null,seed,lesson)
    perform(g,{type:'deal',first:0})
    save(s,g)
    assert.deepEqual(open().game,g)
  }
})

test('Start fresh replaces the entire current profile and prevents other tabs from restoring it',()=>{
  const {storage,open}=profile()
  const s=open()
  s.stats.wins=8
  s.stats.fast=true
  s.city.room='club'
  s.city.played=6
  s.book.decks.push({title:'My draft',list:{S4:1}})
  s.book.rival='M1B'
  recordResult(s.collection,victory('M1A'),()=>.5)
  s.collection.pinned=['S4']
  s.collection.free=true
  save(s,createGame('M1A',starter,21))
  storage.value=JSON.stringify({...JSON.parse(storage.value),archivedGame:{plays:[]}})
  const a=open(),b=open(),fresh=profile(null).open()
  assert.equal(a.problem,undefined)
  assert.equal(a.game.list,'M1A')
  assert.ok(a.collection.last)
  assert.equal(a.reset(),true)
  for(const state of [a,open()]){
    for(const field of ['game','book','stats','collection'])assert.deepEqual(state[field],fresh[field])
    assert.deepEqual({...state.city,seed:0},{...fresh.city,seed:0})
  }
  assert.equal('archivedGame' in JSON.parse(storage.value),false)
  assert.equal(b.reset(),false)
  assert.equal(b.problem,'stale')
  save(b,b.game)
  assert.deepEqual(open().collection,fresh.collection)
  assert.ok(a.chooseStarter('house'))
  a.city.room='hearts'
  save(a)
  assert.equal(open().city.room,'hearts')
  assert.equal('archivedGame' in JSON.parse(storage.value),false)
})

test('Start fresh can replace an unreadable save but refuses changed or inaccessible storage',()=>{
  const {storage,open}=profile()
  storage.value='broken'
  const a=open()
  assert.equal(a.problem,'unreadable')
  storage.value='another tab'
  assert.equal(a.reset(),false)
  assert.equal(storage.value,'another tab')
  const b=open()
  assert.equal(b.reset(),true)
  assert.equal(b.problem,undefined)
  assert.ok(b.chooseStarter('roller'))
  b.stats.wins=5
  save(b)
  const before=storage.value
  storage.setItem=()=>{throw Error('quota')}
  assert.equal(b.reset(),false)
  assert.equal(storage.value,before)
  assert.equal(b.stats.wins,5)
  assert.equal(openProgress(()=>{throw Error('denied')}).reset(),false)
})

test('A stale tab cannot overwrite progress from another tab',()=>{
  const {open}=profile()
  const a=open(),b=open()
  a.collection.free=true
  a.book.rival='M2B'
  save(a)
  save(b)
  assert.equal(b.problem,'stale')
  assert.equal(open().book.rival,'M2B')
})

test('Malformed data and illegal actions never get replaced with a new game',()=>{
  const {open,storage}=profile()
  const s=open()
  save(s,createGame())
  const snapshot=JSON.parse(storage.value)
  for(const bad of ['{',JSON.stringify({...snapshot,book:{...snapshot.book,selected:12}}),
    JSON.stringify({...snapshot,game:{...snapshot.game,plays:[{type:'end'}]}})]){
    storage.value=bad
    const state=open()
    assert.equal(state.problem,'unreadable')
    save(state)
    assert.equal(storage.value,bad)
  }
})

test('Rebuilt opponents deal the new 60 cards and resume pre-rebuild matches with the original lists',()=>{
  for(const id of ['F20','F24','F19','M1A','M2A'])for(const first of [0,1]){
    const {storage,open}=profile()
    const state=open()
    state.collection.free=true
    state.book.rival=id
    state.book.decks.push({title:'Original',list:previousLists[id]})
    const deal={type:'deal',first}
    const g=createGame(id,starter,31)
    perform(g,deal)
    const dealt=game=>{
      const q=game.players[1]
      return [...q.deck,...q.hand,...q.prizes,...q.b.filter(Boolean).map(u=>u.key)].sort()
    }
    assert.equal(dealt(g).length,60)
    assert.deepEqual(dealt(g),deckFor(opponents[id].list).sort())
    save(state,g)
    assert.deepEqual(open().game,g)
    const old=JSON.parse(storage.value)
    old.rules=['F20','F24'].includes(id)?2:5
    storage.value=JSON.stringify(old)
    const resumed=open()
    assert.equal(resumed.problem,undefined)
    assert.deepEqual(dealt(resumed.game),deckFor(previousLists[id]).sort())
    assert.notDeepEqual(dealt(resumed.game),dealt(g))
    assert.deepEqual(resumed.book.decks,state.book.decks)
    const match=resumed.game
    if(match.phase==='bonus')perform(match,{type:'bonus',count:0})
    perform(match,legal(match).find(a=>a.type==='play'&&a.to===0))
    perform(match,{type:'ready'})
    for(let i=0;i<15&&!match.result;i++)perform(match,think(match))
    save(resumed,match)
    assert.deepEqual(open().game,match)
    const next=open()
    save(next,g)
    assert.deepEqual(open().game,g)
  }
})

test('All seven version 6 opponents resume their ordered deal through resaves, including the middle Office A list',()=>{
  for(const [id,list] of Object.entries(preReviewLists))for(const first of [0,1]){
    const {storage,open}=profile()
    const state=open(),g=createGame(id,starter,31)
    state.collection.free=true
    state.book.rival=id
    state.book.decks.push({title:'Saved list',list})
    if(previousRoster[id])g.previousRoster=id
    g.preReview=true
    g.previousFinish=true;g.previousFieldRules=true
    perform(g,{type:'deal',first})
    if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
    perform(g,legal(g).find(a=>a.type==='play'&&a.to===0))
    perform(g,{type:'ready'})
    for(let i=0;i<25&&!g.result;i++)perform(g,think(g))
    save(state,g)
    const old=JSON.parse(storage.value)
    old.rules=6
    delete old.game.previousFinish;delete old.game.previousFieldRules
    delete old.game.previousRoster
    delete old.game.preReview
    g.list=currentId(id)
    storage.value=JSON.stringify(old)
    const loaded=open()
    assert.deepEqual(loaded.game,g)
    save(loaded,loaded.game)
    assert.deepEqual(open().game,g)
    assert.deepEqual(open().book.decks,state.book.decks)
    const fresh=createGame(loaded.book.rival,starter,31)
    perform(fresh,{type:'deal',first})
    save(loaded,fresh)
    assert.deepEqual(open().game,fresh)
  }
})
test('Earlier rules keep the affected replay and owned copies without substituting a new duel',()=>{
  for(const key of ['F19','F20','F22','F24','F26','L1']){
    const {storage,open}=profile(),state=open()
    state.collection.free=true
    state.stats.wins=7
    state.collection.copies.F26=2
    state.book.decks.push({title:'Keep',list:regulars.F26.list})
    const game=createGame(key,starter,31)
    save(state,game)
    assert.deepEqual(open().game,game)
    const old=JSON.parse(storage.value)
    delete old.rules
    storage.value=JSON.stringify(old)
    const restored=open()
    assert.equal(restored.problem,undefined)
    assert.deepEqual(restored.game,key==='L1'?{...game,previousRulings:true,previousFieldRules:true,previousFinish:true}:null)
    assert.equal(restored.stats.wins,7)
    assert.equal(restored.collection.copies.F26,2)
    assert.deepEqual(restored.book.decks,state.book.decks)
    assert.equal(storage.value,JSON.stringify(old))
    save(restored,game)
    assert.deepEqual(JSON.parse(storage.value).archivedGame,key==='L1'?undefined:old.game)
    assert.deepEqual(open().game,game)
  }
})
test('An owned Gym Leader keeps her original effect across v7 replay and resave',()=>{
  const {open,storage}=profile()
  const state=open(),g=createGame('M1A',previousRoster.M4C.list,35)
  state.collection.free=true
  perform(g,{type:'deal',first:0})
  save(state,g)
  const old=JSON.parse(storage.value)
  old.rules=7
  storage.value=JSON.stringify(old)
  const loaded=open()
  assert.equal(loaded.game.previousTraining,true)
  assert.match(duelCard(loaded.game,'M4C').passive,/at least three/)
  save(loaded,loaded.game)
  assert.deepEqual(open().game,loaded.game)
  assert.match(duelCard(g,'M4C').passive,/two Aces/)
})
test('Rules 4 keeps its combat rules through multiple saves without falling back to earlier decks or Utility effects',()=>{
  const {storage,open}=profile()
  const state=open(),g=createGame('F20',strategies.M2A.list,3)
  g.priorSets=true
  state.collection.free=true
  perform(g,{type:'deal',first:0})
  save(state,g)
  const old=JSON.parse(storage.value)
  assert.equal(old.rules,15)
  old.rules=4
  storage.value=JSON.stringify(old)
  const resumed=open()
  assert.deepEqual(resumed.game,{...g,previousRulings:true,previousFieldRules:true,previousFinish:true})
  assert.equal(duelCard(resumed.game,'P2AU').play.target,'benchShield')
  save(resumed,resumed.game)
  const restored=open()
  assert.deepEqual(restored.game,resumed.game)
  save(restored,g)
  assert.deepEqual(open().game,g)
})
test('Pre-revision battles keep their moves and Utility text across reloads without affecting new games',()=>{
  const {storage,open}=profile()
  const state=open()
  state.collection.free=true
  const g=createGame('F19',strategies.M2A.list,3)
  g.previousList=true
  g.previousText=true
  g.previousRulings=true
  g.previousFinish=true;g.previousFieldRules=true
  perform(g,{type:'deal',first:1})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
  perform(g,legal(g).find(a=>a.type==='play'&&a.to===0))
  perform(g,{type:'ready'})
  for(let step=0;step<40&&!g.result;step++)perform(g,think(g))
  save(state,g)
  const snapshot=JSON.parse(storage.value)
  snapshot.rules=3
  delete snapshot.game.previousFinish;delete snapshot.game.previousFieldRules
  delete snapshot.game.previousList
  delete snapshot.game.previousText
  delete snapshot.game.previousRulings
  storage.value=JSON.stringify(snapshot)
  const restored=open()
  assert.deepEqual(restored.game,g)
  assert.equal(duelCard(restored.game.players[0],'P2AU').play.target,'ally')
  assert.equal(duelCard(restored.game.players[1],'F05').moves[1].amount,20)
  save(restored,restored.game)
  const next=open()
  assert.deepEqual(next.game,g)
  const fresh=createGame('F19',strategies.M2A.list,3)
  perform(fresh,{type:'deal',first:1})
  save(next,fresh)
  assert.equal(duelCard(open().game.players[0],'P2AU').play.target,'benchShield')
  assert.equal(duelCard(open().game.players[1],'F05').moves[1].amount,10)
})
test('A denied read or full browser store leaves the game usable in memory',()=>{
  const denied=()=>{throw Error('blocked')}
  assert.equal(openProgress(denied).problem,'unavailable')
  const {storage,open}=profile()
  storage.setItem=denied
  const s=open()
  s.book.rival='M3B'
  save(s)
  assert.equal(s.problem,'unavailable')
  assert.equal(s.book.rival,'M3B')
})

test('Language selection accepts regional variants and falls back to English',()=>{
  assert.equal(messages('ES_mx').build,'Crear mazos')
  assert.equal(messages('fr-FR'),messages('en'))
  assert.deepEqual(Object.keys(messages('es')),Object.keys(messages()))
})

test('Grand Opening supplies the starter. Regulars stay on theme. Mari mixes sets and leaves Unbound to discover',()=>{
  const keys=Object.keys(cards)
  const additions=keys.filter(k=>setOf(k)===expansion)
  assert.equal(additions.length,125)
  assert.equal(keys.filter(k=>setOf(k)===foundation).length,125)
  assert.ok(Object.keys(starter).every(k=>setOf(k)===casino))
  assert.equal(Object.keys(regulars).length,7)
  for(const d of Object.values(regulars)){
    assert.ok(d.list[d.form]&&cards[d.form].legendary)
    assert.ok(Object.keys(d.list).every(k=>suits.includes(k)||setOf(k)===setOf(d.form)))
  }
  for(const d of Object.values(strategies)){
    assert.equal(setOf(d.form),expansion)
    assert.ok(Object.keys(d.list).some(k=>k!==d.form&&setOf(k)===expansion))
    assert.ok(Object.keys(d.list).some(k=>!suits.includes(k)&&setOf(k)!==expansion))
  }
  assert.deepEqual(additions.filter(k=>!Object.values(strategies).some(d=>d.list[k])),['RQ2'])
})

test('Actual copies limit Collection decks. Alternate lists can share a copy and unlimited basic Aces',()=>{
  const state=collection({free:true,wins:{}})
  assert.ok(canUse(state,strategies.M4A.list))
  assert.equal(owned(state,'M4'),0)
  state.free=false
  assert.ok(canUse(state,starter))
  assert.equal(available(state,'S4'),2)
  assert.equal(available(state,'♦'),60)
  assert.equal(missing(state,{S4:3,M1:2}),3)
  assert.equal(canUse(state,{S4:3,'♠':57}),false)
  assert.equal(canUse(state,strategies.M4A.list),false)
  for(const [id,{form,variant}] of Object.entries(strategies)){
    assert.equal(openRival(state,id),true)
    if(variant==='A')assert.equal(openRival(state,id.slice(0,2)+'B'),false)
    const game={list:id,playerDeck:starter,result:{winner:0}}
    const before=owned(state,form)
    recordResult(state,game)
    assert.equal(owned(state,form),before+Number(variant==='A')+state.last.packs.flat().filter(k=>k===form).length)
    assert.equal(state.last.packs.flat().length,10)
    assert.ok(state.last.packs.flat().every(k=>setOf(k)===expansion))
    assert.equal(canUse(state,{[form]:1,'♠':59}),owned(state,form)>0)
    assert.equal(canUse(state,{[form]:1,...starter,S1:2}),owned(state,form)>0)
    assert.equal(available(state,form),Math.min(owned(state,form),limit(form)))
    const after=owned(state,form)
    recordResult(state,game)
    assert.equal(state.wins[id],2)
    assert.equal(owned(state,form),after+state.last.packs.flat().filter(k=>k===form).length)
  }
  assert.deepEqual(collection(state),state)
})

const victory=id=>({list:id,playerDeck:starter,result:{winner:0}})
test('Regular opponents award their own set’s packs. Two packs may contain the exact same cards',()=>{
  const state=collection()
  state.free=false
  for(const id of Object.keys(regulars)){
    assert.ok(openRival(state,id))
    recordResult(state,victory(id),()=>.5)
    assert.deepEqual(state.last.packs[0],state.last.packs[1])
    for(const pack of state.last.packs){
      assert.equal(new Set(pack).size,5)
      assert.deepEqual(pack.map(rarity),['Common','Common','Common','Uncommon','Uncommon'])
      for(const k of pack){
        assert.notEqual(cards[k].type,'Ace')
        assert.equal(setOf(k),setOf(regulars[id].form))
      }
    }
  }
  assert.ok(surplus(state)>0)
  const before=state.dust+surplus(state)
  dustExtras(state)
  assert.equal(state.dust,before)
  assert.equal(surplus(state),0)
  for(const key of Object.keys(state.copies))assert.ok(owned(state,key)<=4)
  assert.ok(canUse(state,starter))
})
test('Dust spans sets. Starter and Aces stay safe even after dusting all earned copies',()=>{
  const state=collection()
  state.free=false
  for(const k of Object.keys(starter))assert.throws(()=>dustOne(state,k))
  assert.throws(()=>craft(state,'M1'))
  recordResult(state,victory('L1'),()=>.96)
  const first=state.last.packs[0]
  for(const k of state.last.packs.flat())dustOne(state,k)
  assert.equal(state.dust,150+2*(3*10+25+400))
  recordResult(state,victory('L1'),()=>.96)
  assert.deepEqual(state.last.packs[0],first)
  for(const k of state.last.packs.flat())dustOne(state,k)
  assert.equal(state.dust,1820+300)
  assert.equal(owned(state,first[0]),starter[first[0]]||0)
  assert.deepEqual(collection(JSON.parse(JSON.stringify(state))),state)
  assert.throws(()=>craft(state,'RQ'))
  state.seen.push('RQ')
  craft(state,'RQ')
  assert.equal(state.dust,1820+300-price('RQ').craft)
  assert.ok(canUse(state,{RQ:1,'♠':59}))
  assert.throws(()=>craft(state,'♣'))
  state.free=true
  for(const f of [craft,dustOne,dustExtras])assert.throws(()=>f(state,'RQ'))
  state.free=false
  dustOne(state,'RQ')
  assert.ok(!canUse(state,{RQ:1,'♠':59}))
  assert.ok(canUse(state,starter))
})
test('Golden A first win grants all five. Extra Restricted cards are dustable and rematches still pay ten cards',()=>{
  const state=collection()
  state.free=false
  for(let i=0;i<65;i++)recordResult(state,victory('M4A'),()=>.96)
  assert.equal(Object.values(state.copies).reduce((a,b)=>a+b),655)
  assert.ok(Object.keys(state.copies).length<=10)
  dustExtras(state)
  for(const k of golden){
    assert.equal(owned(state,k),1)
    assert.throws(()=>craft(state,k))
    dustOne(state,k)
    assert.equal(owned(state,k),0)
    craft(state,k)
    assert.equal(owned(state,k),1)
  }
  assert.deepEqual(collection(state),state)
})
test('Wins pay 150. Completed losses pay 25 and leave boosters and unlocks intact',()=>{
  const state=collection({free:false,wins:{}})
  const loss={...victory('M1A'),result:{winner:1}}
  const never=()=>assert.fail('Loss rolled a booster')
  assert.equal(recordResult(state,loss,never),25)
  assert.deepEqual(state,collection({free:false,wins:{},dust:25,shop:{played:1}}))
  assert.equal(openRival(state,'M1B'),false)
  assert.equal(recordResult(state,victory('M4A')),150)
  const prior=structuredClone(state)
  assert.equal(prior.dust,175)
  assert.equal(prior.last.dust,150)
  recordResult(state,loss,never)
  assert.deepEqual(state,{...prior,dust:200,shop:{...prior.shop,played:3}})
  assert.equal(recordResult(state,victory('M4A')),150)
  assert.equal(state.dust,350)
  assert.throws(()=>recordResult(state,{...loss,list:'M1B'}))
  assert.equal(state.dust,350)
})

test('Unfinished games, draws, no contests, practice and free play never pay rewards',()=>{
  const state=collection({free:true,wins:{}})
  const game={list:'M1A',playerDeck:starter,result:{winner:0}}
  for(const winner of [0,1])assert.equal(recordResult(state,{...game,result:{winner}}),0)
  assert.deepEqual(state,collection({free:true,wins:{}}))
  state.free=false
  for(const result of [null,undefined,{winner:-2},{winner:-1}])assert.equal(recordResult(state,{...game,result}),0)
  for(const practice of [true,'relay'])for(const winner of [0,1]){
    assert.equal(recordResult(state,{...game,practice,result:{winner}}),0)
  }
  assert.throws(()=>recordResult(state,{...game,list:'M1B'}))
  assert.throws(()=>recordResult(state,{...game,playerDeck:strategies.M1A.list}))
  assert.deepEqual(state,collection({free:false,wins:{}}))
})

test('A real Collection win resumes without double counting or letting a stale tab erase the unlock',()=>{
  const {open,storage}=profile()
  const a=open(),b=open()
  a.collection.free=false
  let g
  for(let seed=1;seed<40;seed+=2){
    g=createGame('M1A',starter,seed)
    perform(g,{type:'deal',first:0})
    if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
    mariOpening(g.players[0]).forEach((key,to)=>perform(g,{type:'play',key,to}))
    perform(g,{type:'ready'})
    while(!g.result)perform(g,think(g))
    if(g.result.winner===0)break
  }
  assert.equal(g.result.winner,0)
  recordResult(a.collection,g)
  save(a,g)
  save(b)
  assert.equal(b.problem,'stale')
  const loaded=open()
  assert.equal(loaded.problem,undefined)
  assert.deepEqual(loaded.game.result,g.result)
  assert.deepEqual(loaded.collection,a.collection)
  assert.equal(loaded.collection.dust,150)
  assert.deepEqual(loaded.collection.wins,{M1A:1})
  assert.ok(openRival(loaded.collection,'M1B'))
  assert.ok(!openRival(loaded.collection,'M2B'))
  save(loaded,loaded.game)
  const snapshot=JSON.parse(storage.value)
  for(const bad of [{free:1,wins:{}},{free:false,wins:{M2B:1}},{free:true,wins:{bad:2}},{free:false,wins:{M1A:-1}},{free:false,wins:{},dust:-1},{free:false,wins:{},copies:{M1:-1}},{free:false,wins:{},copies:{"♥":3}},{free:false,wins:{},last:{id:"M1A",packs:[]}}]){
    storage.value=JSON.stringify({...snapshot,collection:bad})
    const prior=storage.value,s=open()
    assert.equal(s.problem,'unreadable')
    save(s)
    assert.equal(storage.value,prior)
  }
})
