// Paired deals for the seven A/B rivals and the six First Message rivals.
import {availableParallelism} from 'node:os'
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cards,setOf,expansion,foundation,validDeck} from '../src/cards.js'
import {opponents,starter,strategies} from '../src/decks.js'
import {battle} from '../src/sparring.js'

const ids=Object.keys(opponents),lists={...opponents,Starter:{list:starter}}
const run=({a,b,i,seed})=>{
  const seat=i%2
  const pair=[lists[a].list,lists[b].list]
  if(seat)pair.reverse()
  return [0,1].map(first=>{
    const result=battle(pair,seed,first^seat)
    return result.winner<0?-1:result.winner^seat
  })
}
if(!isMainThread)parentPort.postMessage(workerData.map(run))
else{
  const rounds=Number(process.argv[2]||64),base=Number(process.argv[3]||7700021)
  assert.equal(ids.length,20)
  for(const d of Object.values(lists))assert.ok(validDeck(d.list))
  for(const set of [foundation,expansion])assert.equal(Object.keys(cards).filter(k=>setOf(k)===set).length,125)
  const usage=Object.keys(cards).filter(k=>setOf(k)===expansion).map(k=>[k,cards[k].name, ...Object.keys(strategies).filter(id=>strategies[id].list[k])])
  assert.ok(usage.every(row=>row.length>2))
  const jobs=[]
  for(const [j,a] of [...ids,'Starter'].entries())for(const b of ids.slice(0,j))
    for(let i=0;i<rounds;i++)jobs.push({a,b,i,seed:(Math.imul(base+jobs.length,2654435761)*2+1)>>>0})
  const count=Math.min(6,availableParallelism())
  const scores=Object.fromEntries(Object.keys(lists).map(k=>[k,[0,0,0,0]])),matches=[]
  const chunks=Array.from({length:count},(_,index)=>jobs.filter((_,j)=>j%count===index))
  await Promise.all(chunks.map(chunk=>new Promise((resolve,reject)=>{
    new Worker(new URL(import.meta.url),{workerData:chunk}).on('error',reject).on('message',data=>{
      for(const [j,{a,b}] of chunk.entries()){
        const outcomes=data[j]
        matches.push({a,b,seed:chunk[j].seed,outcomes})
        for(const [order,win] of outcomes.entries())for(const [seat,id] of [a,b].entries()){
          if(a==='Starter'&&seat===1)continue
          scores[id][3]++
          if(win===seat)scores[id][order^seat]++
          if(win===-1)scores[id][2]++
        }
      }
      resolve()
    })
  })))
  const rate=(a,n)=>(100*a/n).toFixed(1)+'%'
  const rows=Object.entries(scores).map(([id,[f,s,d,n]])=>[id,id==='Starter'?'Starter':cards[lists[id].form].name,n,rate(f+s,n),rate(f,n/2),rate(s,n/2),d])
  const field=matches.filter(r=>r.a!=='Starter')
  const cross=field.filter(r=>strategies[r.a]&&!strategies[r.b])
  const outcomes=field.flatMap(r=>r.outcomes)
  const first=outcomes.filter((w,i)=>w===i%2).length
  const draws=outcomes.filter(w=>w<0).length
  const mixedWins=cross.flatMap(r=>r.outcomes).filter(w=>w===0).length
  console.table(rows)
  const folder=base===7700021?'output/battles/seven-maris':'.playtest/seven-maris/'+base
  mkdirSync(folder,{recursive:true})
  writeFileSync(folder+'/REPORT.md',`# Seven Maris · Official opponents

Each pairing played ${rounds} deals twice with opposite starting orders. Player seats alternate by deal. Each side used the regular Aces High pilot. Draws are included in the denominator. Starter results are separate from opponent standings. The seed is ${base}.

The official field played ${outcomes.length.toLocaleString('en-US')} games. The first player won ${first.toLocaleString('en-US')}, the second won ${(outcomes.length-first-draws).toLocaleString('en-US')}, and ${draws} were draws. The 14 mixed decks won ${rate(mixedWins,cross.length*2)} of their ${(cross.length*2).toLocaleString('en-US')} games against the six First Message decks.

| Deck | Lead | Games | Wins | First | Second | Draws |
|---|---|---:|---:|---:|---:|---:|
${rows.map(row=>'| '+row.join(' | ')+' |').join('\n')}

All 125 Professor Mari cards appear in the 14 mixed-set decks. [Card coverage](coverage.csv)
`)
  writeFileSync(folder+'/coverage.csv','ID,Card,Decks\n'+usage.map(([k,n,...decks])=>k+',"'+n.replaceAll('"','""')+'",'+decks.join(' ')).join('\n')+'\n')
  writeFileSync(folder+'/results.json',JSON.stringify(matches.sort((a,b)=>a.seed-b.seed)))
}
