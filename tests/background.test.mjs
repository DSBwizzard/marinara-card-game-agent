import test from 'node:test'
import assert from 'node:assert/strict'
import {cards} from '../src/cards.js'
import {opponents,starter,deckFor} from '../src/decks.js'
import {generate} from '../src/random-deck.js'
import {priorities,findPartner} from '../src/generator.js'
import {mechanics,describe} from '../src/mechanics.js'
import {makeRival} from '../src/rival-generator.js'
import {validEntry,accepted} from '../src/generated-list.js'
import {rivalCache} from '../src/rival-cache.js'
import {createGame,perform} from '../src/duel.js'
import {openProgress} from '../src/progress.js'
import {recordResult} from '../src/collection.js'
const result={id:'M3A',target:.5,list:opponents.M3A.list,check:{first:50,second:50,wins:100,games:200}}

test('A renamed lead and partner are discovered from their lines with the originals removed',()=>{
  for(const [a,b] of [['M3','RQ'],['M4B','B4']]){
    const book={...mechanics}
    delete book[a];delete book[b]
    for(const [key,source] of [['custom',a],['ally',b]])
      book[key]=describe({...cards[source],name:key,key,themes:[]})
    assert.deepEqual(priorities(book.custom),priorities(mechanics[a]))
    assert.equal(findPartner(book.custom,Object.values(book)).key,'ally')
    const draft=generate({lead:'custom',book,seed:7})
    assert.equal(draft.list.ally,3)
    const available=Object.fromEntries(Object.keys(book).map(k=>[k,k==='ally'?0:4]))
    assert.ok(!generate({lead:'custom',book,available}).list.ally)
  }
})
test('A novel effect relationship changes priorities without a named recipe',()=>{
  const c={...cards.M3,key:'test',name:'Player',trigger:'onHeal'}
  assert.ok(priorities(describe(c)).heal)
  assert.ok(!priorities(describe({...c,trigger:'learn'})).heal)
  assert.ok(priorities(describe({...c,trigger:'learn'})).recoil)
})
test('Targets are configurable, order dominance and mismatched rivals fail validation',()=>{
  assert.equal(accepted({games:200,first:60,second:60,wins:120}),false)
  assert.equal(accepted({games:200,first:60,second:60,wins:120},.60),true)
  assert.equal(accepted({games:200,first:75,second:25,wins:100}),false)
  assert.ok(validEntry('M3A',result))
  assert.ok(!validEntry('M3A',result,.6))
  assert.ok(!validEntry('M3A',{...result,list:starter}))
  assert.ok(!validEntry('F19',{...result,id:'F19'}))
})
test('Worker cancellation, stale replies, blocked storage and retries preserve the last good list',()=>{
  const workers=[]
  const cache=rivalCache(()=>{},()=>{
    const w={postMessage(){},terminate(){this.stopped=true}}
    workers.push(w)
    return w
  },'test')
  cache.start('M3A')
  cache.start('M7B')
  assert.ok(workers[0].stopped)
  workers[0].onmessage({data:{done:true,result}})
  assert.equal(cache.read('M3A'),undefined)
  cache.stop()
  cache.start('M3A')
  workers[2].onmessage({data:{done:true,result}})
  assert.equal(cache.read('M3A'),result)
  cache.start('M3A')
  workers[3].onerror()
  assert.equal(cache.read('M3A'),result)
  assert.equal(cache.problem.error,'workerUnavailable')
  assert.equal(cache.job,null)
})
test('Generated Free play retains exact deck order after cache eviction, cannot award and rejects invalid saves',()=>{
  const store={value:null,getItem(){return this.value},setItem(k,v){this.value=v}}
  const open=()=>openProgress(()=>store)
  const state=open(),g=createGame('M3A',starter,5)
  state.chooseStarter('roller')
  state.collection.free=true
  g.generated=generate({lead:'M3',seed:123}).list
  perform(g,{type:'deal',first:1})
  state.write({...state,g})
  const restored=open()
  assert.equal(restored.problem,undefined)
  assert.deepEqual(restored.game,g)
  const q=g.players[1]
  assert.deepEqual([...q.hand,...q.deck,...q.prizes,...q.b.filter(Boolean).map(u=>u.key)].sort(),deckFor(g.generated).sort())
  assert.equal(recordResult({...state.collection,free:false},{...g,result:{winner:0}}),0)
  const raw=JSON.parse(store.value)
  raw.game.generated=starter
  store.value=JSON.stringify(raw)
  assert.equal(open().problem,'unreadable')
})
test('A guest with a restricted pool can fail safely without mutating either catalogue',()=>{
  const guest={key:'guest-solo',name:'Solo',suit:'♣',hp:110,type:'Character',moves:[{kind:'Look',cost:'♣',amount:10,effect:'draw'}]}
  const r=makeRival({guest,id:guest.key,seed:12,available:{[guest.key]:1}})
  assert.equal(r.reason,'pool')
  assert.ok(!cards[guest.key]&&!mechanics[guest.key])
  assert.throws(()=>makeRival({guest:{...guest,key:'M3'},seed:1}))
  assert.equal(cards.M3.key,'M3')
})
