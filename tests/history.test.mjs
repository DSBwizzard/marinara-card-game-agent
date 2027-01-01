import test from 'node:test'
import assert from 'node:assert/strict'
import {historyState,edition,rememberGame,publish} from '../src/history.js'
import {greeting} from '../src/players.js'
import {messages} from '../src/locale.js'
import {observeTable,witnessed} from '../src/discovery.js'
import {leagueState,offers} from '../src/residents.js'
import {scheduleRound,leagueWorker} from '../src/league.js'
import {runRound} from '../src/careers.js'
import {cityState,advancePeriod} from '../src/visitors.js'
import {openProgress} from '../src/progress.js'
import {matchNotes} from '../src/learning.js'
import {battle} from '../src/sparring.js'
import {starter} from '../src/decks.js'

test('Profiles only remember public cards, and no result comes from waiting, practice, Free play or leaving',()=>{
  const history=historyState(),city=cityState({seed:8}),league=leagueState(8)
  const rival=offers(league,'M6',{},1).chosen
  const hidden={hand:['M2'],deck:['M3'],prizes:['M4'],discard:['S1'],b:[{key:'M6',energy:['♠']}]}
  const g={rival,turn:3,result:{winner:1},players:[{},hidden]}
  const collection={seen:[]}
  observeTable(collection,g,{events:[{side:1,kind:'draw',frame:g}]})
  assert.deepEqual(witnessed(g),['M6','♠','S1'])
  scheduleRound(league,city,g,true,history)
  for(const extra of [{practice:true},{generated:{}},{result:{winner:-2}},{result:null},{rival:null}])
    scheduleRound(league,city,{...g,...extra},false,history)
  advancePeriod(city)
  assert.deepEqual(history,historyState())
  scheduleRound(league,city,g,false,history)
  assert.deepEqual(history.duels.M6.decks.M6.shown,collection.seen)
  assert.equal(history.duels.M6.recent[0].at,1)
  assert.equal(history.duels.M6.wins,0)
  assert.deepEqual(history.news,[])
})

test('One person keeps their score and streak across distinct builds, with separate sightings and brief dialogue',()=>{
  const h=historyState(),t=messages('en'),[a,b]=offers(leagueState(2),'M7',{},1).options
  const play=(rival,winner,at)=>rememberGame(h,{rival,result:{winner},turn:8,appointment:at===1},at,[rival.lead])
  const line=offer=>greeting(t,h,'M7',offer,'hello')
  assert.equal(line(a),'hello')
  play(a,1,0)
  assert.equal(line(a),t.greeting.M7[1])
  assert.equal(line(b),'hello')
  play(b,1,1)
  play(a,0,2)
  assert.equal(line(a),t.breakLine)
  assert.equal(h.duels.M7.recent[1].invited,true)
  assert.deepEqual(h.duels.M7.decks[a.lead].shown,[a.lead])
  assert.deepEqual(h.duels.M7.decks[b.lead].shown,[b.lead])
  assert.equal(line({...a,edits:1}),t.changeLine)
  play(b,-1,3)
  assert.equal(line(b),t.tieLine)
  for(let n=4;n<20;n++)play(a,0,n)
  assert.equal(h.duels.M7.run,16)
  assert.equal(h.duels.M7.games,20)
  assert.equal(h.duels.M7.recent.length,5)
  assert.deepEqual(historyState(structuredClone(h)),h)
  assert.deepEqual(historyState({...h,duels:{bad:4}}),historyState())
})

test('Dated headlines follow actual pairs, deck changes, draws, favorites and streaks independent of seating order',()=>{
  const h=historyState(),before=leagueState(11).people
  function record(winner,time,reverse=false,after=before){
    const row=reverse?['M2','M1']:['M1','M2']
    const job={round:time+1,time,tables:[row,['M3','M4'],['M5','M6']],id:'M7',lead:'M7'}
    const results=job.tables.map((pair,i)=>({winner:i?-1:winner,turns:12,end:'field',leads:pair}))
    publish(h,job,results,before,after)
  }
  record(0,0)
  record(1,1,true)
  record(0,2,true)
  assert.equal(edition(h,0)[0].kind,'streak')
  assert.equal(edition(h,0)[0].a,'M2')
  assert.equal(edition(h,0)[0].n,2)
  assert.equal(h.pairs['M1|M2'].wins,2)
  assert.equal(h.pairs['M3|M4'].draws,3)
  record(1,3)
  assert.ok(edition(h,0).some(e=>e.kind==='series'))
  const after=structuredClone(before)
  after.M2.decks[0].edits++
  after.M3.decks.push({lead:'F19'})
  record(1,5,false,after)
  assert.equal(edition(h,1)[0].kind,'new')
  assert.equal(edition(h,1).length,5)
  h.favorites.push('M2')
  assert.equal(edition(h,1)[0].kind,'edit')
  for(let n=6;n<=70;n++)record(0,n)
  assert.equal(h.news.length,96)
  assert.deepEqual(edition(h,0),[])
  assert.deepEqual(historyState(structuredClone(h)),h)
})

test('An actual round commits one player result and three city stories once, even after reload or a stale worker callback',()=>{
  let data=null
  const open=()=>openProgress(()=>({getItem:()=>data,setItem:(_,v)=>data=v}))
  const state=open()
  state.chooseStarter('roller')
  const rival=offers(state.league,'M4',{},5).chosen
  const g={rival}
  g.result=battle([starter,rival.list],53,1,undefined,false,false,undefined,matchNotes(g).commit)
  scheduleRound(state.league,state.city,g,false,state.history)
  state.write({...state,g:null})
  const next=open()
  let done
  const run=leagueWorker(next,()=>next.write({...next,g:null}),()=>({
    postMessage(request){
      const {job,people}=structuredClone(request),results=[]
      runRound(people,job,results)
      done=()=>this.onmessage({data:{people,round:job.round,results}})
    },terminate(){}
  }))
  run.resume()
  next.history.favorites.push('M5')
  done();done()
  const restored=open()
  assert.equal(restored.problem,undefined)
  assert.equal(restored.history.duels.M4.games,1)
  assert.equal(restored.history.news.filter(e=>e.b).length,3)
  assert.ok(restored.history.news.every(e=>e.turns>0&&e.end))
  assert.deepEqual(restored.history.favorites,['M5'])
  assert.equal(restored.league.round,1)
  assert.ok(restored.reset())
  assert.deepEqual(open().history,historyState())
})
