import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame,perform,openingTeam,unit,legal} from '../src/duel.js'
import {think} from '../src/mari.js'
import {cards} from '../src/cards.js'
import {knownOpponents} from '../src/decks.js'
import {recordAction,TurnReplay} from '../src/duel-events.js'
import {opponentDelay,TableMotion} from '../src/table-motion.js'

test('Normal pacing slows the opponent, keeps player input responsive and preserves Fast',()=>{
  const table={stats:{fast:false},main:{querySelector:()=>null}}
  const motion=new TableMotion(table,false)
  assert.equal(motion.speed,1)
  motion.opponent=true
  assert.equal(motion.speed,1.25)
  assert.equal(opponentDelay(false,false),375)
  assert.equal(opponentDelay(false,true),1200)
  table.stats.fast=true
  assert.equal(motion.speed,.51)
  assert.equal(opponentDelay(true,false),65)
  assert.equal(opponentDelay(true,true),240)
  const replay=new TableMotion(table,true)
  replay.opponent=true
  assert.equal(replay.speed,1.25)
})

function start(id='L1',seed=5,first=0){
  const g=createGame(id,undefined,seed)
  perform(g,{type:'deal',first})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:g.bonus})
  openingTeam(g.players[0],k=>cards[k].legendary?10:1).forEach((key,to)=>perform(g,{type:'play',key,to}))
  perform(g,{type:'ready'})
  return g
}
function move(g,n){
  const a=legal(g).find(a=>a.type==='move'&&a.from===0&&a.n===n&&(a.to===0||a.to==null))
  assert.ok(a)
  return recordAction(g,a,perform).events
}
function field(){
  const g=start()
  g.turn=3
  const [p,q]=g.players
  p.b=[{...unit('S4'),energy:['♠','♠','♠']},unit('H1'),null,null,null]
  q.b=[unit('S3'),unit('S2'),null,null,null]
  return g
}

test('Recording a full game preserves every result and RNG state for both starting orders',()=>{
  const ids=Object.keys(knownOpponents).filter(k=>!k.startsWith('retired'))
  assert.equal(ids.length,21)
  for(const id of ids)for(const first of [0,1]){
    const live=start(id,17,first),plain=structuredClone(live),tape=new TurnReplay()
    for(let n=0;!live.result&&n<500;n++){
      const a=think(live)
      const action=recordAction(live,a,perform)
      tape.append(live,action)
      perform(plain,a)
      if(action)for(const frame of [action.before,action.after,...action.events.map(e=>e.frame)]){
        assert.deepEqual(Object.keys(frame.players[1].hand),['length'])
        for(const p of frame.players){
          assert.deepEqual(Object.keys(p.prizes),['length'])
          assert.deepEqual(Object.keys(p.deck),['length'])
        }
        assert.equal(frame.choice,undefined)
      }
    }
    assert.ok(live.result,id)
    assert.deepEqual(live,plain)
  }
})
test('One-two strikes twice and Sweep strikes both targets together',()=>{
  const g=field()
  let hits=move(g,2).filter(e=>e.kind==='damage')
  assert.deepEqual(hits.map(e=>e.items[0].amount),[10,10])
  assert.equal(hits[0].frame.players[1].b[0].hp,100)
  const sweep=field()
  sweep.players[0].b[0]={...unit('S1'),energy:['♠','♠','♥','♣']}
  hits=move(sweep,2).filter(e=>e.kind==='damage')
  assert.equal(hits.length,1)
  assert.deepEqual(hits[0].items.map(e=>e.at),['1-0','1-1'])
})
test('Equipment blocks, saved knockouts, and coin flips retain the actual outcomes',()=>{
  const g=field()
  g.players[1].b[0].gear='G2'
  g.players[1].b[0].status=['Protected']
  const events=move(g,0)
  assert.equal(events.find(e=>e.kind==='damage').items[0].amount,0)
  assert.ok(events.some(e=>e.kind==='discardGear'&&e.key==='G2'))
  const lucky=field()
  Object.assign(lucky.players[1].b[0],{gear:'G5',hp:10})
  const survival=move(lucky,0)
  assert.equal(survival.find(e=>e.kind==='save').amount,10)
  assert.equal(survival.some(e=>e.kind==='ko'),false)
  const sides=new Set()
  for(let i=1;i<30&&sides.size<2;i++){
    const coin=field()
    coin.seed=i*1250011
    coin.players[0].b[0].status=['Confused']
    const cut=move(coin,0)
    const {heads}=cut.find(e=>e.kind==='coin')
    sides.add(heads)
    assert.equal(cut.some(e=>e.kind==='damage'),heads)
  }
  assert.equal(sides.size,2)
})
test('The High Roller takes one Prize and draws two, preserving the wager and hidden draws',()=>{
  const g=start(),tape=new TurnReplay()
  while(g.turn<17&&!g.result)tape.append(g,recordAction(g,think(g),perform))
  const shots=tape.actions.flatMap(a=>a.events)
  assert.equal(tape.turn,16)
  const prize=shots.findIndex(e=>e.kind==='prize')
  assert.ok(prize>0&&shots.slice(0,prize).some(e=>e.kind==='stake'))
  assert.deepEqual(shots.slice(prize,prize+3).map(e=>e.kind),['prize','trigger','draw'])
  assert.equal(shots[prize+1].label,'Call Your Shot')
  assert.equal(shots[prize+2].count,2)
  assert.equal(shots[prize+2].reveal,undefined)
  assert.equal(shots[prize+2].frame.players[1].hand.length,5)
  const copy=structuredClone(tape.actions)
  perform(g,think(g))
  assert.deepEqual(tape.actions,copy)
})
