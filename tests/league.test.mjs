import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,golden} from '../src/cards.js'
import {opponents,starter,houseEdge} from '../src/decks.js'
import {cityState,visitors,finishVisit} from '../src/visitors.js'
import {openProgress} from '../src/progress.js'
import {learn,matchNotes,policy,recordPlay} from '../src/learning.js'
import {scheduleRound,leagueWorker} from '../src/league.js'
import {runRound} from '../src/careers.js'
import {ratings,leagueState,offers,ids,legalList,usable,stream,selectDeck,validOffer} from '../src/residents.js'
import {battle} from '../src/sparring.js'
import {seat} from '../src/encounter.js'
import {createGame} from '../src/duel.js'
import {think} from '../src/mari.js'
import {collection,recordResult} from '../src/collection.js'

const clone=x=>JSON.parse(JSON.stringify(x))
function storage(){
  let raw=null
  const db={getItem:()=>raw,setItem:(_,v)=>raw=v}
  return ()=>db
}
function play(league,id,first=0){
  const rival=offers(league,id,{},3).chosen
  const game={rival},pilot=policy(league.people[id],'player')
  const {winner,actions}=battle([starter,rival.list],453,first,g=>g.side?pilot(g):think(g),
    true,false,undefined,matchNotes(game).commit,[seat(),seat(opponents[rival.key],rival.difficulty)])
  game.result={winner}
  return {game,actions}
}

test('Independent collections share their own copies across signatures and store personal preferences',()=>{
  const league=leagueState(52)
  assert.deepEqual(leagueState(52,clone(league)),league)
  assert.equal(ids.length,13)
  assert.ok(!league.people.L1)
  const likes=new Set()
  for(const p of Object.values(league.people)){
    assert.equal(p.c.starter,'pending')
    assert.equal(p.c.dust,0)
    assert.equal(p.brain.games,0)
    likes.add(JSON.stringify(p.likes))
    for(const d of p.decks)assert.ok(usable(p,d))
    assert.equal(Object.values(p.c.copies).reduce((a,b)=>a+b,0),
      15+Object.keys(cards).filter(k=>cards[k].type!=='Ace').reduce((a,k)=>a+Math.max(...p.decks.map(d=>d.list[k]||0)),0))
  }
  assert.equal(likes.size,13)
  assert.equal(Object.values(league.people).flatMap(p=>p.decks).length,20)
  assert.deepEqual(league.people.M4.decks[0].list,opponents.M4A.list)
  assert.notEqual(league.people.M4.decks[0].list,opponents.M4A.list)
})

test('One completed duel teaches seven different rivals, with three same-room games and no player results in ratings',()=>{
  const league=leagueState(637),city=cityState({seed:637}),roster=Object.values(visitors(city))
  const {game}=play(league,'M6')
  scheduleRound(league,city,game,true)
  for(const change of [{practice:true},{generated:{}},{result:{winner:-2}},{result:null},{rival:null}])
    scheduleRound(league,city,{...game,...change},false)
  assert.equal(league.pending.length,0)
  scheduleRound(league,city,game,false)
  const job=league.pending.shift()
  const played=[job.id,...job.tables.flat()]
  assert.equal(new Set(played).size,7)
  assert.equal(new Set(job.tables.map(pair=>roster.find(row=>pair.every(id=>row.includes(id))))).size,3)
  assert.ok(!/playerDeck|"hand"|"deck"|"prizes"/.test(JSON.stringify(job)))
  const people=runRound(league.people,job)
  const p=people.M6
  assert.equal(p.c.dust>=25,true)
  assert.ok(p.brain.profiles['npc:player'])
  assert.ok(p.brain.counts.some(n=>n>0))
  assert.equal(p.decks[0].rated,undefined)
  for(const id of ids){
    const expected=Number(played.includes(id))
    assert.equal(people[id].games,expected)
    assert.equal(people[id].brain.games,expected)
    assert.equal(people[id].decks.reduce((n,d)=>n+d.games,0),expected)
  }
  for(const [a,b] of job.tables){
    assert.ok(people[a].brain.profiles['npc:'+b])
    assert.ok(people[b].brain.profiles['npc:'+a])
    const decks=[a,b].map(k=>people[k].decks.find(d=>d.games))
    const ranked=decks.every(d=>!opponents[d.key].conditions)
    assert.ok(decks.every(d=>(d.rated||0)===Number(ranked)))
    if(ranked)assert.equal(decks[0].points+decks[1].points,1)
  }
})

test('Replaying a save reconstructs only public observations and freezes the encounter in either starting order',()=>{
  for(const first of [0,1]){
    const db=storage(),s=openProgress(db)
    s.chooseStarter('roller')
    const {game,actions}=play(s.league,'M4',first)
    const g=createGame('M4A',starter,453)
    g.rival=game.rival
    g.difficulty=g.rival.difficulty
    for(const a of actions)recordPlay(g,a)
    s.write({...s,g})
    const restored=openProgress(db)
    assert.equal(restored.problem,undefined)
    assert.equal(restored.game.seats[1].prizes,0)
    assert.equal(restored.game.difficulty,'Hard')
    assert.deepEqual(restored.game.rival,g.rival)
    assert.deepEqual(clone(matchNotes(restored.game).report(g.result.winner)),clone(matchNotes(game).report(game.result.winner)))
    assert.equal(restored.league.pending.length,0)
    assert.ok(!validOffer({...g.rival,difficulty:'Casual'},'M4A'))
    assert.ok(!legalList('M4',{...g.rival,list:{...g.rival.list,[golden[0]]:0}}))
  }
})

test('Rank ordinary lists separately, discount weak evidence, keep Golden A at Hard and count ties together',()=>{
  const league=leagueState(321)
  const [x,y]=league.people.M1.decks,[z]=league.people.M2.decks
  const [a,b]=league.people.M4.decks
  for(const [d,points] of [[x,0],[y,15],[z,30],[a,0],[b,15]])Object.assign(d,{rated:30,points})
  const mode=ratings(league.people)
  assert.deepEqual([x,y,z,a,b,league.people.M3.decks[0]].map(d=>mode.get(d)),
    ['Casual','Standard','Hard','Hard','Standard','Standard'])
})

test('Alternates rotate after signature wins, never grant first-win gifts or count as B, and remain playable on invitation',()=>{
  const league=leagueState(12),p=league.people.M4,r=stream(345)
  const alt={lead:'L1',list:starter,won:0,games:0,edits:0}
  p.decks.push(alt)
  assert.equal(offers(league,'M4',{},5).chosen.key,'M4A')
  const chosen=offers(league,'M4',{M4A:1},5).options[2]
  assert.ok(validOffer(chosen,'M4B'))
  assert.ok(!validOffer(chosen,'M4A'))
  const times=Array.from({length:3000},()=>selectDeck(p.decks,r)).filter(d=>d.key).length
  assert.ok(times>1850&&times<2050)
  const c=collection({free:false,wins:{M4A:1},starter:'house'})
  const g={rival:chosen,list:'M4B',result:{winner:0},playerDeck:houseEdge}
  assert.equal(recordResult(c,g,r),150)
  assert.deepEqual(c.wins,{M4A:1})
  assert.equal(c.extraWins.M4B,1)
  assert.equal(collection(clone(c)).last.alternate,true)
  assert.equal(c.last.packs.length,2)
  const city=cityState({seed:7,room:'vesper',match:'pickup',untilInvite:1})
  finishVisit(city,g,true)
  p.decks.pop()
  assert.deepEqual(offers(league,'M4',c.wins,9,city.invite.offer).chosen,chosen)
})

test('One worker commits each saved round once and cannot revive a reset profile or replace player progress',()=>{
  const db=storage(),state=openProgress(db)
  state.chooseStarter('roller')
  const {game}=play(state.league,'M1')
  scheduleRound(state.league,state.city,game,false)
  const save=()=>state.write({...state,g:null})
  save()
  assert.equal(openProgress(db).league.pending.length,1)
  const workers=[]
  const runner=leagueWorker(state,save,()=>{
    const w={postMessage(data){this.request=structuredClone(data)},terminate(){}}
    workers.push(w)
    return w
  })
  runner.resume()
  runner.resume()
  assert.equal(workers.length,1)
  state.collection.dust=287
  const finish=()=>workers[0].onmessage({data:{round:1,people:workers[0].request.people}})
  finish()
  finish()
  assert.equal(openProgress(db).league.round,1)
  assert.equal(openProgress(db).collection.dust,287)
  scheduleRound(state.league,state.city,game,false)
  runner.resume()
  assert.ok(state.reset())
  workers[1].onmessage({data:{round:2,people:workers[1].request.people}})
  assert.equal(openProgress(db).league.round,0)
  assert.equal(state.collection.dust,0)
})

test('Starting preferences can change a real decision on the same board without reading hidden opposing cards',()=>{
  const people=leagueState(58).people
  const classic=policy(people.M1,'player'),golden=policy(people.M4,'player')
  let compared=false
  battle([starter,opponents.F19.list],37,0,g=>{
    if(g.side===1&&!compared){
      const a=classic(g),b=golden(g)
      if(a.type==='play'&&b.type==='play'&&a.key!==b.key){
        const alternate=structuredClone(g)
        const hidden=alternate.players[0]
        for(const pile of [hidden.hand,hidden.prizes,hidden.deck])pile.fill('S4')
        assert.deepEqual(classic(alternate),a)
        assert.deepEqual(golden(alternate),b)
        compared=true
      }
    }
    return think(g)
  })
  assert.ok(compared)
})

test('Memory ages, caps individual profiles and weights observed actions less than personal experience',()=>{
  const {brain}=leagueState(28).people.F20
  const sample={reward:1,context:[1,[true,false,false,false,false],8]}
  learn(brain,'player',[sample],[sample],1)
  assert.equal(brain.counts[8],1.5)
  for(let i=0;i<20;i++)learn(brain,'guest-'+i,[],[],0)
  assert.ok(brain.counts[8]>0&&brain.counts[8]<1.5)
  assert.equal(Object.keys(brain.profiles).length,16)
  assert.ok(!brain.profiles['npc:player'])
})
