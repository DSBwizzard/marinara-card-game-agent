import test from 'node:test'
import assert from 'node:assert/strict'
import {cityState,finishVisit,haunts,preference,seating,venues,visitors} from '../src/visitors.js'
import {rivals,regulars} from '../src/decks.js'
import {openProgress} from '../src/progress.js'
import {createGame} from '../src/duel.js'

const date=new Date(2026,11,28,12)
test('Each of the twelve pickup rivals gets one seat and keeps her own preferences',()=>{
  assert.deepEqual(Object.keys(haunts).sort(),[...rivals,...Object.keys(regulars).filter(k=>k!=='L1')].sort())
  const counts=Object.fromEntries(Object.keys(haunts).map(k=>[k,Object.fromEntries(venues.map(v=>[v,0]))]))
  for(let seed=0;seed<2000;seed++){
    const list=visitors({seed,played:0},date)
    assert.deepEqual(Object.values(list).flat().sort(),Object.keys(haunts).sort())
    assert.ok(!list.club.includes('M1'))
    for(const v of venues){
      assert.equal(list[v].length,3)
      for(const k of list[v])counts[k][v]++
    }
  }
  for(const [id,[primary,secondary]] of Object.entries(haunts)){
    assert.equal(preference(id,primary),5)
    assert.equal(preference(id,secondary),3)
    assert.ok(counts[id][primary]>counts[id][secondary],id)
    for(const v of venues.filter(v=>v!==primary&&v!==secondary)){
      const allowed=!(id==='M1'&&v==='club')
      assert.equal(counts[id][v]>0,allowed)
      assert.ok(counts[id][secondary]>counts[id][v],id+' '+v)
    }
  }
})
test('Local dates and groups of three results control the lineup, never visits or concessions',()=>{
  const city=cityState({seed:811,match:'pickup'})
  const lineup=visitors(city,date)
  for(const g of [{},{result:{winner:-2}},{practice:true,result:{winner:1}}])finishVisit(city,g)
  for(const match of ['desk','practice',null]){city.match=match;finishVisit(city,{result:{winner:0}})}
  assert.equal(city.played,0)
  city.match='pickup'
  for(const winner of [1,0])finishVisit(city,{result:{winner}})
  city.room='hearts'
  assert.deepEqual(visitors(city,new Date(2026,11,28,23,59)),lineup)
  assert.notDeepEqual(visitors(city,new Date(2026,11,29,0,0)),lineup)
  finishVisit(city,{result:{winner:-1}})
  assert.equal(city.played,3)
  assert.notDeepEqual(visitors(city,date),lineup)
})
test('Profile extensions can join the rotation without editing the official visitors',()=>{
  const next=seating({...haunts,L1:['vesper','club'],guest:['club','hearts']})
  const tables=next(()=>.55)
  assert.deepEqual(Object.values(tables).flat().sort(),[...Object.keys(haunts),'guest'].sort())
  assert.deepEqual(Object.values(tables).map(arr=>arr.length).sort(),[3,3,3,4])
})
test('City metadata survives save and replay and safely defaults for previous saves',()=>{
  let snapshot
  const storage={getItem:()=>snapshot??null,setItem:(_,data)=>{snapshot=data}}
  const original=openProgress(()=>storage)
  original.chooseStarter('roller')
  Object.assign(original.city,{played:2,match:'pickup',room:'vesper'})
  original.write({...original,g:createGame('M1A',undefined,13)})
  const reopened=openProgress(()=>storage)
  assert.deepEqual(original.city,reopened.city)
  assert.equal(reopened.game.list,'M1A')
  const record=JSON.parse(snapshot)
  delete record.city
  snapshot=JSON.stringify(record)
  const old=openProgress(()=>storage)
  assert.equal(old.city.room,'city')
  assert.deepEqual(old.game,reopened.game)
  assert.equal(old.problem,undefined)
})
