// Exercise the actual worker function with a synthetic player in both seats.
// node sim/city-live.mjs [rounds] [seed]
import assert from 'node:assert/strict'
import {starter,houseEdge} from '../src/decks.js'
import {leagueState,ids,offers,usable,anchor,ratings,special,stream} from '../src/residents.js'
import {opponents} from '../src/decks.js'
import {seat,levelName} from '../src/encounter.js'
import {cityState,advancePeriod} from '../src/visitors.js'
import {policy,matchNotes} from '../src/learning.js'
import {battle} from '../src/sparring.js'
import {think} from '../src/mari.js'
import {scheduleRound} from '../src/league.js'
import {runRound} from '../src/careers.js'

const seed=Number(process.argv[3]||8642),rng=stream(seed)
const city=cityState({seed}),times=[],byLevel={}
let league=leagueState(seed),alternates=0
const wins={}
for(let i=0;i<Number(process.argv[2]||100);i++){
  const id=ids[Math.floor(rng()*ids.length)],p=league.people[id]
  const d=offers(league,id,wins,i*37).chosen
  const list=anchor(id,d),g={rival:d},pilot=policy(p,'player')
  const {winner}=battle([[starter,houseEdge][(i>>1)%2],d.list],(Math.floor(rng()*4294967296)|1)>>>0,i%2,
    x=>x.side===1?pilot(x):think(x),false,false,undefined,matchNotes(g).commit,[seat(),seat(opponents[list],d.difficulty)])
  g.result={winner}
  if(!winner&&d.key)wins[list]=1
  if(!d.key)alternates++
  const level=levelName(d.difficulty)
  byLevel[level]??=[0,0]
  byLevel[level][0]+=Number(winner===1)
  byLevel[level][1]++
  scheduleRound(league,city,g,false)
  advancePeriod(city)
  const job=league.pending.shift()
  assert.equal(new Set([id,...job.tables.flat()]).size,7)
  const time=performance.now()
  league.people=runRound(league.people,job)
  times.push(performance.now()-time)
  league.round++
  league=leagueState(seed,JSON.parse(JSON.stringify(league)))
  const rows=Object.values(league.people)
  const sum=f=>rows.reduce((n,p)=>n+f(p),0)
  assert.equal(sum(p=>p.games),(i+1)*7)
  for(const p of rows)assert.ok(p.decks.length<=4&&p.decks.every(d=>usable(p,d)))
  const decks=rows.flatMap(p=>p.decks),modes=ratings(league.people)
  for(const d of decks)if(special(d))assert.ok(!d.rated&&modes.get(d)==='Hard')
  if([9,24,49,99,199].includes(i)||i===Number(process.argv[2])-1){
    const sorted=times.slice().sort((a,b)=>a-b)
    console.log(JSON.stringify({seed,round:i+1,playerByLevel:byLevel,alternates,decks:decks.length,
      edits:sum(p=>p.edits),attempts:sum(p=>p.attempts),learned:sum(p=>p.pairedEdits),
      bought:sum(p=>p.bought),crafted:sum(p=>p.crafted),distinct:sum(p=>Object.values(p.c.copies).filter(Boolean).length)/12,
      bands:['Easy','Medium','Hard'].map(k=>[...modes.values()].filter(x=>levelName(x)===k).length),
      bytes:Buffer.byteLength(JSON.stringify(league)),ms:[.5,.95,1].map(q=>Math.round(sorted[Math.ceil(q*sorted.length)-1]))}))
  }
}
