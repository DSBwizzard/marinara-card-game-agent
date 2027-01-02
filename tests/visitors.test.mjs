import test from 'node:test'
import assert from 'node:assert/strict'
import {cityState,advancePeriod,periodAt,dayAt,finishVisit,haunts,preference,seating,venues,visitors} from '../src/visitors.js'
import {rivals,regulars} from '../src/decks.js'
import {openProgress} from '../src/progress.js'
import {createGame} from '../src/duel.js'


test('Each of the thirteen pickup rivals gets one seat and keeps her own preferences',()=>{
  assert.deepEqual(Object.keys(haunts).sort(),[...rivals,...Object.keys(regulars).filter(k=>k!=='L1')].sort())
  const counts=Object.fromEntries(Object.keys(haunts).map(k=>[k,Object.fromEntries(venues.map(v=>[v,0]))]))
  for(let seed=0;seed<2000;seed++)for(let time=0;time<4;time++){
    const list=visitors({seed,time})
    assert.deepEqual(Object.values(list).flat().sort(),Object.keys(haunts).sort())
    assert.ok(!list.club.includes('M1'))
    for(const v of venues){
      assert.ok([3,4].includes(list[v].length))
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
test('Duel results, never elapsed wall time, drive the weekday and four periods',()=>{
  const city=cityState({seed:811,match:'pickup'})
  const lineup=visitors(city)
  for(const g of [{},{result:{winner:-2}},{practice:true,result:{winner:1}}])finishVisit(city,g)
  assert.equal(city.time,0)
  assert.deepEqual(visitors(cityState(JSON.parse(JSON.stringify(city)))),lineup)
  for(const [i,match] of ['pickup','desk',null,'pickup'].entries()){
    assert.equal(periodAt(city.time),['morning','afternoon','evening','night'][i])
    city.match=match
    finishVisit(city,{result:{winner:[1,0,-1,0][i]}},false)
    assert.equal(city.time,i+1)
    assert.notDeepEqual(visitors(city),lineup)
  }
  assert.equal(city.played,2)
  assert.equal(dayAt(city.time),1)
  assert.equal(periodAt(city.time),'morning')
  assert.equal(city.invite,null)
})
test('Waiting shifts the tables without earning opportunities or changing shop offers or rewards',()=>{
  const state=openProgress(()=>({getItem:()=>null,setItem:()=>{}}))
  state.chooseStarter('roller')
  const city=state.city
  const prior=structuredClone(state.collection),start=structuredClone(city)
  for(let n=0;n<28*52;n++)advancePeriod(city)
  assert.equal(dayAt(city.time),364)
  assert.deepEqual(city,{...start,time:28*52})
  assert.deepEqual(state.collection,prior)
})
test('An invitation changes nothing about a rival’s life until the exact meeting period',()=>{
  const city=cityState({seed:42,match:'pickup',room:'hearts'})
  const actual={list:'M7B',result:{winner:0}}
  for(const winner of [0,1,0])finishVisit(city,{...actual,result:{winner}},true)
  const note={list:'M7B',at:7,room:'hearts'}
  assert.deepEqual(city.invite,note)
  assert.deepEqual(cityState(city),city)
  for(;city.time<note.at;){
    assert.deepEqual(visitors(city),visitors({...city,invite:null}))
    assert.deepEqual(city.invite,note)
    if(city.time===3)finishVisit(city,actual,true)
    else advancePeriod(city)
  }
  const now=visitors(city)
  assert.ok(now.hearts.includes('M7'))
  assert.equal(Object.values(now).flat().filter(id=>id==='M7').length,1)
  assert.deepEqual(Object.values(now).map(t=>t.length).sort(),[3,3,3,4])
  assert.deepEqual(visitors(cityState(city)),now)
  advancePeriod(city)
  assert.equal(city.invite,null)
  assert.deepEqual(visitors(city),visitors({seed:42,time:8}))
  assert.equal(cityState({...city,invite:note}).invite,null)
})
test('Only completed Collection pickups earn invitations and a duel can pass a meeting',()=>{
  const c=cityState({seed:42,match:'pickup',room:'club',untilInvite:1})
  const g={list:'F19',result:{winner:1}}
  finishVisit(c,{...g,generated:{}},true)
  finishVisit(c,{...g,practice:true},true)
  finishVisit(c,{...g,result:{winner:-1}},true)
  finishVisit(c,g,false)
  finishVisit(c,{...g,list:'L1'},true)
  assert.equal(c.invite,null)
  assert.equal(c.untilInvite,1)
  finishVisit(c,g,true)
  assert.equal(c.invite.list,'F19')
  while(c.time<c.invite.at)advancePeriod(c)
  finishVisit(c,g,true)
  assert.equal(c.invite,null)
  for(const list of ['L1','M1A','unknown','__proto__']){
    assert.equal(cityState({invite:{list,room:'club',at:2}}).invite,null)
  }
})
test('Profile extensions can join the rotation without editing the official visitors',()=>{
  const next=seating({...haunts,L1:['vesper','club'],guest:['club','hearts']})
  const tables=next(()=>.55)
  assert.deepEqual(Object.values(tables).flat().sort(),[...Object.keys(haunts),'guest'].sort())
  assert.deepEqual(Object.values(tables).map(arr=>arr.length).sort(),[3,3,4,4])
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
