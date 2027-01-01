// Isolate why the two Safari signatures respond to learning. Every policy
// sees the same opposing starter, seed and seat. All pilots play at Hard.
import {tasks,brains,roster} from './rival-audit.mjs'
import {studyLesson} from './review-learning.mjs'
import {stream,odd,starts} from './tactical-study.mjs'
import {student} from './review-learning.mjs'
import {battle} from '../src/sparring.js'
import {cards} from '../src/cards.js'
import {moveFor,perform} from '../src/duel.js'
import {seat} from '../src/encounter.js'
import {opponents} from '../src/decks.js'
import {observeEffects} from '../src/duel-events.js'
import assert from 'node:assert/strict'
const playType=a=>a.type==='move'?'attack':a.type==='play'?cards[a.key].type:'other'
function mute(pilot,group){
  if(!group)return pilot
  return (g,f)=>{
    const alt=(board,a,m,base)=>playType(a)===group?0:f(board,a,m,base)
    alt.prep=f.prep
    return pilot(g,alt)
  }
}
function play(d,seed,first,s,pilot,brain,off){
  const run=studyLesson([brain,null],['M5','player'],mute(pilot,off),true)
  const counts={ace:0,bench:0,stack:0,gear:0,gearBench:0,turns:0,hit:0,two:0,wide:0,knock:0,ownKO:0,
    leadHits:0,leadBig:0,bonus:0,benchBig:0,swapBig:0,tracker:0,trackerBig:0,activeDraw:0,
    earlyHits:0,earlyDamage:0,earlyTwo:0,earlyKO:0,earlyKnocked:0,earlyLead:0,earlyAce:0,earlyBench:0,earlyGear:0,earlySwap:0,earlySeat:0}
  let last,early=false,action
  function record(g,a){
    if(g.turn>0&&g.turn!==last&&g.turnSide===0){
      last=g.turn
      counts.turns++
      early=counts.turns<=4
      if(early)counts.earlySeat++
    }
    const ours=g.turnSide===0
    if(!g.choice)action=null
    if(ours&&g.side===0&&!g.choice){
      const p=g.players[0]
      if(a.type==='play'){
        const type=playType(a)
        if(type==='Ace'){
          counts.ace++;counts.bench+=+(a.to>1);counts.stack+=+(p.b[a.to].energy.length>0)
          if(early){counts.earlyAce++;counts.earlyBench+=+(a.to>1)}
        }
        if(type==='Equipment'){
          counts.gear++;counts.gearBench+=+(a.to>1)
          if(early)counts.earlyGear+=+(a.to<2)
        }
      }
      if(a.type==='move'){
        const m=moveFor(g,a).move,u=p.b[a.from]
        if(m.amount){
          action={u,m}
          const lead=u.key===d.lead
          counts.hit++;counts.wide+=+!!m.each
          counts.two+=+(m.cost.length>=2)
          counts.leadHits+=+lead
          counts.tracker+=+(u.key==='C4')
          if(early){
            counts.earlyHits++;counts.earlyTwo+=+(m.cost.length>=2)
            counts.earlyLead+=+lead
          }
        }
      }
    }
    return observeEffects(g,(kind,data)=>{
      if(kind==='swap'&&data.side===0&&early)counts.earlySwap++
      if(kind==='ko'){
        const target=Number(data.at[0])
        if(target===1){counts.knock++;if(early)counts.earlyKO++}
        else {counts.ownKO++;if(early)counts.earlyKnocked++}
      }
      if(!ours)return
      if(kind==='draw'&&data.side===0&&!data.opening)counts.activeDraw+=data.count
      if(kind==='damage'&&data.attack&&action&&g.players[1].b.includes(data.unit)){
        if(early)counts.earlyDamage+=data.amount
        if(data.amount>=50){
          counts.bonus++
          counts.leadBig+=+(action.u.key===d.lead)
          counts.trackerBig+=+(action.u.key==='C4')
          if(['C5','C8','P5A1','P5A2'].includes(action.u.key))counts.benchBig++
          if(action.m.effect==='relayBonus')counts.swapBig++
        }
      }
    },()=>perform(g,a))
  }
  const r=battle([d.list,starts[s]],seed,first,run.pilot,false,false,undefined,record,[seat(opponents[d.key],'Hard'),seat()])
  return {score:r.winner===0?1:r.winner<0?.5:0,...counts}
}
async function audit(i,pilot){
  const profiles=brains(i),b=profiles.M5,others=Object.entries(profiles).filter(([k])=>k!=='M5').map(([,v])=>v)
  const old=roster(i,0).find(x=>x.id==='M5'),fresh=roster(i).find(x=>x.id==='M5')
  const snapshot=JSON.stringify(profiles)
  const out=[]
  for(const [k,d] of fresh.decks.filter(d=>d.key).entries()){
    const initial=old.decks.find(x=>x.key===d.key)
    const r=stream(1983171+i*95813+8741*k)
    for(let draw=0;draw<16;draw++){
      const seed=odd(r),guest=others[(draw+i*3+k*7)%others.length]
      for(const [s] of starts.entries())for(const first of [0,1]){
        const context={i,draw,seed,first,s,key:d.key}
        for(const [policy,brain,off,start] of [
          ['regular',null],['full',b],['foreign',guest],['noPersonal',{...b,profiles:{}}],
          ['noPrep',{...b,variant:'E'}],['prepOnly',{...student('P'),games:b.games}],
          ['noAttack',b,'attack'],['noAce',b,'Ace'],['noGear',b,'Equipment'],['noUtility',b,'Utility'],
          ['original',null,null,true],['originalFull',b,null,true]
        ]){
          const row=play(start?initial:d,seed,first,s,pilot,brain,off)
          assert.ok(Object.values(row).every(Number.isFinite))
          out.push({...context,policy,...row})
        }
      }
    }
  }
  assert.equal(JSON.stringify(profiles),snapshot)
  return out
}
await tasks(import.meta.url,'safari',audit,undefined,4)
