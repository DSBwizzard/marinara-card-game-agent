// Post-selection validation. No result from this run changes a deck.
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {availableParallelism} from 'node:os'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cards} from '../src/cards.js'
import {opponents} from '../src/decks.js'
import {battle} from '../src/sparring.js'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'
import {validEntry} from '../src/generated-list.js'
const root='output/battles/seven-maris/generated/'
const records=JSON.parse(readFileSync(root+'screen.json'))
const entries=Object.fromEntries(records.map(({final:r})=>[r.id,r]))
const field=Object.keys(opponents)
const ids=field.filter(id=>entries[id].list)
const failed=field.filter(id=>!entries[id].list)
if(isMainThread){
  const tasks=[]
  for(const [i,id] of ids.entries()){
    assert.ok(validEntry(id,entries[id]))
    for(const mirror of [false,true])for(const op of mirror?ids.slice(i+1):field)if(op!==id){
      for(let j=0;j<12;j++){
        const seed=(Math.imul(25105271+tasks.length,2654435761)*2+1)>>>0
        tasks.push({id,op,mirror,seat:j%2,other:j>=8,seed})
      }
    }
  }
  const groups=Array.from({length:Math.min(6,availableParallelism())},()=>[])
  tasks.forEach((t,i)=>groups[i%groups.length].push(t))
  const rows=(await Promise.all(groups.map(group=>new Promise((resolve,reject)=>{
    new Worker(new URL(import.meta.url),{workerData:group}).on('message',resolve).on('error',reject)
  })))).flat()
  const summary={}
  for(const id of ids){
    const all=rows.filter(r=>r.id===id||r.mirror&&r.op===id).flatMap(r=>r.games.map((winner,order)=>({
      mirror:r.mirror,win:winner===(r.id===id?r.seat:1-r.seat),first:order===+(r.op===id),other:r.other
    })))
    const pct=xs=>+(100*xs.filter(x=>x.win).length/xs.length).toFixed(1)
    const games=all.filter(x=>!x.mirror)
    assert.equal(games.length,(field.length-1)*24)
    summary[id]={official:pct(games),first:pct(games.filter(x=>x.first)),second:pct(games.filter(x=>!x.first)),
      game:pct(games.filter(x=>!x.other)),alternate:pct(games.filter(x=>x.other)),generated:pct(all.filter(x=>x.mirror))}
  }
  const md=['# Generated opponents · Local Free play','',
    'The background worker drafts three teams, compares original, support and combat variations against the whole field, then gives the closest two a second screen. One finalist plays 190 fresh games against all 19 other opponents. The current trial targets 50% wins, accepts results within nine percentage points and rejects a starting-order gap over 20 points. These are experimental screening thresholds. Up to three batches are allowed. An unsuccessful request leaves the official opponent and any previously approved cache entry available.','',
    'The sample covers all 20 official leaders and a temporary guest using an existing trigger. The lead and its partner are selected from the effects they need and supply. No external profile or live save was used. The guest was tested inside the worker’s game registry. Importing a player’s actual Character through the app is still planned.','',
    ids.length+' of '+field.length+' official leaders produced a qualifying draft. '+failed.map(id=>id+' · '+cards[opponents[id].form].name+' missed in three batches ('+records.find(x=>x.final.id===id).trials.map(t=>t.check.wins+'/190 wins').join(', ')+'). Its official deck remained available.').join(' '),'',
    '## Fresh games after selection','',
    'The worker played '+records.flatMap(r=>r.trials).reduce((n,r)=>n+r.played,0).toLocaleString('en-US')+' games to prepare this sample. The results below use '+(rows.length*2).toLocaleString('en-US')+' additional games. Each accepted draft played '+(field.length-1)+' official opponents and '+(ids.length-1)+' other generated lists, with 24 games per opponent. Each deal was played in both orders. Two thirds used the game bot on both sides and one third used the alternate bot. First, second and pilot splits refer to official opponents. Fresh results had no effect on selection.','',
    '| Generated leader | Batches | Screen | Official | First | Second | Game bot | Alternate | Generated |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |']
  for(const id of ids){
    const t=summary[id],r=entries[id]
    md.push('| '+[id+' · '+cards[opponents[id].form].name,records.find(x=>x.final.id===id).trials.length,
      ...[100*r.check.wins/r.check.games,t.official,t.first,t.second,t.game,t.alternate,t.generated].map(n=>n.toFixed(1)+'%')].join(' | ')+' |')
  }
  const guest=entries['guest-librarian']
  md.push('','Visiting Librarian passed with '+guest.check.wins+'/200 wins. Its live registry entries were removed after the trial. The guest was excluded from the fresh comparison.','',
    'This is one sample per qualifying leader. A screening result is a noisy estimate and cannot guarantee a fair game. The Free play feature is suitable for trying new opponents. Collect multiple fresh samples before deciding on mission or tournament difficulty.','',
    '[Candidate lists and checks](screen.json) · [Per-deck results](fresh.json) · [Playtest checklist](../../../../PLAYTEST_CHECKLIST.md)')
  writeFileSync(root+'REPORT.md',md.join('\n')+'\n')
  console.log(rows.length*2,'fresh games')
  console.table(summary)
  writeFileSync(root+'fresh.json',JSON.stringify(summary,null,2))
}else parentPort.postMessage(workerData.map(t=>{
  const {id,op,mirror,seat,other,seed}=t
  const a=entries[id].list,b=mirror?entries[op].list:opponents[op].list
  return {...t,games:[0,1].map(order=>battle(seat?[b,a]:[a,b],seed,order^seat,other?foil:think).winner)}
}))
