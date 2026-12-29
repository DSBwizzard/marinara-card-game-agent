// Each worker changes a single card in its own copy of the duel engine.
// Reuse both seats and the same deal for every control / proposal pair.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cards} from '../src/cards.js'
import {opponents,starter} from '../src/decks.js'
import {moveFor,utilityDraw} from '../src/duel.js'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'
import {battle} from './duel.mjs'

const changes={
  P2A1:{home:'M2A',move:1,patch:{amount:20}},
  P5C2:{home:'M5C',move:1,patch:{effect:'restore',text:cards.F14.moves[0].text}},
  P6C2:{home:'M6C',move:0,patch:{amount:10,effect:'strip',text:cards.F26.moves[0].text}},
  P1AU:{home:'M1A',drawIf:'both'},
  P3AU:{home:'M3A',drawIf:'anotherCondition'}
}
const field={Starter:{list:starter},...opponents}
const run=(id,policy,deals)=>{
  const {home,move,patch,drawIf}=changes[id],base=cards[id],trial=structuredClone(base)
  if(patch)Object.assign(trial.moves[move],patch)
  else trial.play.drawIf=drawIf
  const rows=[0,1].map(()=>({wins:[0,0],draws:0,used:0,qualifying:0,actions:0}))
  let games=0,gains=0,losses=0
  assert.deepEqual(Object.keys(field).filter(k=>field[k].list[id]),[home])
  for(const [i,[k,other]] of Object.entries(field).entries()){
    if(k===home)continue
    for(let d=0;d<deals;d++)for(const first of [0,1]){
      const seat=d%2,lists=[field[home].list,other.list]
      if(seat)lists.reverse()
      const seed=194831+2*(i*64+d+(policy===foil?32:0))
      const outcomes=[base,trial].map((card,j)=>{
        cards[id]=card
        const row=rows[j]
        let used=false,qualified=false
        function observe(g){
          const a=policy(g)
          if(g.side!==seat)return a
          const [p,q]=[g.players[seat],g.players[1-seat]]
          if(drawIf&&a.type==='play'&&a.key===id){
            used=true
            row.actions++
            qualified||=utilityDraw(trial.play,p,q,a.to)>0
          }
          if(patch&&a.type==='move'&&moveFor(g,a).move===card.moves[move]){
            used=true
            row.actions++
            if(id==='P6C2')qualified||=!!q.b[a.to].gear
            else if(id==='P5C2'){
              const partner=p.b[1-a.from]
              qualified||=!!partner&&partner.hp<cards[partner.key].hp
            }else qualified||=p.b.slice(0,2).some(u=>u&&u.hp<cards[u.key].hp)
          }
          return a
        }
        const {winner}=battle(lists,seed,first^seat,observe)
        if(used)row.used++
        if(qualified)row.qualifying++
        if(winner===seat)row.wins[first]++
        if(winner<0)row.draws++
        return winner===seat
      })
      games++
      if(outcomes[0]&&!outcomes[1])losses++
      if(!outcomes[0]&&outcomes[1])gains++
    }
  }
  cards[id]=base
  return {home,games,control:rows[0],trial:rows[1],gains,losses}
}
if(isMainThread){
  const results=await Promise.all(Object.keys(changes).map(id=>new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:id})
    worker.on('message',result=>resolve([id,result])).on('error',reject)
  })))
  writeFileSync(new URL('five-trials.json',import.meta.url),JSON.stringify(Object.fromEntries(results),null,2)+'\n')
  for(const [id,r] of results)console.log(id,r.live,r.second)
}else{
  const result={live:run(workerData,think,16),second:run(workerData,foil,8)}
  if(workerData==='P2A1'){
    // Compare a smaller reduction on the same deals when 20 leaves the
    // healing move competing with a one-Ace shield for identical damage.
    changes.P2A1.patch.amount=30
    result.at30={live:run(workerData,think,16),second:run(workerData,foil,8)}
  }
  parentPort.postMessage(result)
}
