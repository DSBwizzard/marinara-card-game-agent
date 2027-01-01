// node --test sim/rival-habits.test.mjs
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {withGuest} from '../src/rival-generator.js'
import {mechanics} from '../src/mechanics.js'
import {cards,validDeck} from '../src/cards.js'
import {generate} from '../src/random-deck.js'
import {auditDeck} from '../src/activation.js'
import {battle} from '../src/sparring.js'
import {starter,houseEdge,opponents} from '../src/decks.js'
import {initialize,metrics,observe,observer,weight,drawRotation,swapBonus} from './rival-habits.mjs'

function rival(lead,list){
  const p={decks:[{lead,list,key:'own',games:10,won:5}]}
  initialize(p)
  return p
}
test('rotation gives 65% to signatures and all four lists can play',()=>{
  const p=rival('M2',opponents.M2A.list)
  assert.equal(drawRotation(p,.8,0),null)
  p.decks.push({key:'second',games:10,won:5},{games:0,won:0},{games:5,won:0})
  const picks=Array.from({length:1000},(_,i)=>drawRotation(p,i/1000,(i%100)/100))
  assert.equal(new Set(picks).size,4)
  assert.equal(picks.filter(d=>d.key).length,650)
})
test('only observed winning pairs change the swap preference',()=>{
  const p=rival('M6',opponents.M6A.list)
  const d={list:{M6:3}},from=Object.keys(cards).find(k=>cards[k].type==='Equipment')
  const to=Object.keys(cards).find(k=>k!==from&&cards[k].type==='Equipment')
  const t={to,from,count:1}
  const shown=new Map([['fixture',{from:to,to:'M6',jobs:['gear']}]])
  const initial=swapBonus(p,d,t)
  observe(p,shown,false,[to])
  assert.equal(swapBonus(p,d,t),initial)
  observe(p,shown,true,[to])
  assert.ok(swapBonus(p,d,t)>initial)
  assert.equal(swapBonus(p,{list:{}},t),initial)
})
test('taking a snapshot never backdates a retirement',()=>{
  const p=rival('M1',opponents.M1A.list)
  const early=metrics(p)
  p.archive.push({retired:45})
  assert.equal(early.archive.length,0)
  assert.equal(metrics(p).archive.length,1)
})
test('watching a duel leaves the decisions and result alone',()=>{
  const lists=[opponents.F19.list,opponents.M7A.list]
  let witnesses=0
  for(const first of [0,1]){
    const watch=observer()
    const a=battle(lists,3899,first)
    const b=battle(lists,3899,first,undefined,false,false,undefined,watch.commit)
    assert.deepEqual(a,b)
    for(const [i,side] of watch.pairs.entries()){
      for(const pair of side.values()){
        assert.ok(a.sides[i].plays.includes(pair.from)&&a.sides[i].plays.includes(pair.to))
        witnesses++
      }
    }
  }
  assert.ok(witnesses)
})
// Three synthetic imported Characters share the same attacks and suits.
// Changing only the ability should produce different preferences.
for(const [trigger,topic] of [['onHeal','heal'],['crowd','wideAttack'],['shiny','benchGear']]){
  test('guest ability '+trigger+' informs preferences, drafting and play',()=>{
    const key='guest-example'
    const card={key,type:'Character',legendary:true,hp:110,name:'Guest',suit:'♠♥',passive:'Fixture',
      trigger,moves:[{kind:'Tap',cost:'♠',amount:20,effect:''},{kind:'Press',cost:'♥☆',amount:40,effect:''}]}
    withGuest(card,()=>{
      const p=rival(key,{[key]:3})
      assert.equal(Object.keys(p.likes)[0],topic)
      assert.ok(weight(p,'M1')[topic]>0)
      const draft=generate({lead:key,weights:weight(p,key),seed:174717,explore:1})
      assert.ok(validDeck(draft.list)&&draft.list[key])
      assert.deepEqual(auditDeck(draft.list).missing,[])
      const learned=rival(key,draft.list)
      assert.ok(learned.likes[topic])
      const extra=generate({lead:'M1',weights:weight(learned,'M1'),seed:6595455,explore:0})
      assert.ok(validDeck(extra.list)&&extra.list.M1)
      for(const deck of [draft.list,extra.list])for(const other of [starter,houseEdge])for(const first of [0,1]){
        const result=battle([deck,other],123457,first)
        assert.ok([-1,0,1].includes(result.winner))
      }
    })
    assert.equal(cards[key],undefined)
    assert.equal(mechanics[key],undefined)
  })
}
