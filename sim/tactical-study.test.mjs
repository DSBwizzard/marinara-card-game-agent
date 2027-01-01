import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadPilot,mind,lesson,weights,tune,tendencies} from './tactical-learning.mjs'
import {battle} from '../src/sparring.js'
import {starter,houseEdge,opponents} from '../src/decks.js'
import {cards} from '../src/cards.js'
import {unit} from '../src/duel.js'
import {seat} from '../src/encounter.js'
const pilot=await loadPilot()
const duel=(l,d,f,p)=>battle(l,91537,f,p?.pilot,false,false,undefined,p?.commit,[seat(undefined,d),seat()])
test('all zero-weight policies reproduce the full baseline duel in either order',()=>{
  for(const f of [0,1])for(const diff of ['Standard','Hard','Expert']){
    const lists=[opponents.M6A.list,houseEdge]
    const original=duel(lists,diff,f)
    for(const arm of ['B','C','D']){
      const m=lesson([mind(arm),mind(arm)],['left','right'],pilot)
      const played=duel(lists,diff,f,m)
      assert.deepEqual(played,original)
      assert.ok(m.samples.every(a=>a.length>5))
    }
  }
})
test('learning records only settled matches and keeps memory bounded',()=>{
  const x=mind('D')
  for(let i=0;i<18;i++){
    const m=lesson([x,null],['me','other'+i],pilot)
    const outcome=duel([starter,houseEdge],'Standard',i%2,m)
    assert.equal(x.games,i)
    m.settle(outcome.winner)
    assert.equal(x.games,i+1)
  }
  assert.equal(Object.keys(x.profiles).length,16)
  assert.equal(x.profiles['npc:other0'],undefined)
  assert.ok(weights(x).some(v=>Math.abs(v)>.001))
  assert.ok(weights(x).every(v=>Math.abs(v)<=.55))
  const before=structuredClone(x)
  const m=lesson([x,null],['me','other17'],pilot,true)
  m.settle(duel([starter,houseEdge],'Standard',1,m).winner)
  assert.deepEqual(x,before)
})
test('B and C get different public evidence but no personal profiles',()=>{
  const a=mind('B'),b=mind('C')
  for(const x of [a,b]){
    const m=lesson([x,null],['me','other'],pilot)
    m.settle(duel([starter,houseEdge],'Standard',0,m).winner)
    assert.deepEqual(x.profiles,{})
  }
  assert.ok(b.total.reduce((a,b)=>a+b)>a.total.reduce((a,b)=>a+b))
})
test('the scoring layer works on visible information alone',()=>{
  const mark=()=>{throw Error('hidden field accessed')}
  const side=b=>({b,get hand(){return mark()},get deck(){return mark()},get prizes(){return mark()}})
  const a=unit('M1'),target=unit('M2')
  target.energy=['♠','♠']
  target.hp-=10
  const g={side:0,players:[side([a,null]),side([target,null])]}
  const b=mind('D')
  b.profiles['npc:friend']={v:[2,2,-1,0,1],n:[3,3,3,3,3]}
  const scoring=tune(b,'friend')
  assert.ok(tendencies(b.profiles['npc:friend'])[1]>0)
  assert.ok(scoring(g,{type:'move',from:0,to:0,n:0},cards.M1.moves[0],33)>0)
  assert.ok(Number.isFinite(scoring(g,{type:'play',key:'♠',to:0},null,11)))
  assert.equal(tune(b,'other')(g,{type:'move',from:0,to:0,n:0},cards.M1.moves[0],33),0)
})