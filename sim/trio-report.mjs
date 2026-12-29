// Compare the two full audits, then replay just the affected matchups on
// independent deals with both versions. The old Director also covers FU5.
import assert from 'node:assert/strict'
import {availableParallelism} from 'node:os'
import {isMainThread,Worker,workerData,parentPort} from 'node:worker_threads'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {field,coverageControl} from './field.mjs'
import {beforeReview} from './before-review.mjs'
import {previousLists} from '../src/decks.js'
import {moveFor} from '../src/duel.js'
import {cards} from '../src/cards.js'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'
import {battle} from './duel.mjs'

const names={F19:'Narrative Director',M1A:'Classic Mari A',M2A:'Office Mari A'}
const ids=Object.keys(names)
const pick=(id,old)=>old&&ids.includes(id)?previousLists[id]:(beforeReview[id]??field[id]).list
function replay({a,b,other,seed},old,first){
  const pair=[a,b],flags=[{},{}]
  const pilot=g=>{
    if(old)g.previousList=true
    const action=(other?foil:think)(g)
    const p=g.players[g.side],f=flags[g.side]
    if(action.type==='closeUp')f.close=true
    if(action.type==='move'){
      const m=moveFor(g,action).move
      if(action.borrow!=null){
        f.borrow=true
        if(m.each)f.sweep=true
      }
      if(m.file)f.file=true
      if(p.b[action.from].key==='M2'&&m===cards.P2AG.replace)f.dayOff=true
      if(m.effect==='draw'&&p.b.slice(0,2).some(u=>u?.gear==='G3'))f.drawSpark=true
    }
    if(action.type==='play'){
      if(action.key==='P2AG'&&p.b[action.to].key==='M2')f.calendar=true
      if(action.key==='FU5')f.reception=true
      if(action.key==='P2AU')f.holiday=true
    }
    return action
  }
  const {winner,turns}=battle(pair.map(id=>pick(id,old)),seed,first,pilot)
  return {first,winner,turns,flags}
}

const pct=x=>(100*x).toFixed(1)+'%'
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length
const margin=xs=>1.96*Math.sqrt((mean(xs.map(x=>x*x))-mean(xs)**2)/(xs.length-1))
function report(rows,extra,matched){
  const lines=['# Three opponent changes together','',
    'Narrative Director trades two Bad Reception for two Small Print. Classic Mari A trades two Echo Announcer for two Music DJ. Office Mari A trades two Paid Holiday for two Refill. Both pilots prefer to put Desk Calendar on Office Mari when they choose to equip. Card effects and Ace counts stay the same.','',
    '## Matched games','',
    'All '+matched.toLocaleString('en-US')+' games outside these opponents exactly matched the [prior audits](../rulings/COMPARISON.md). Each row compares the same opponents, seats, seeds and starting orders. Four fifths of the deals use the game bot and one fifth use the alternate bot. Intervals are approximate 95% margins in percentage points on the change, grouping each pair of turn orders together. Draws count as neither player winning.','']
  const affected=rows.filter(r=>ids.includes(r.a)||ids.includes(r.b))
  for(const [title,data] of [['Both samples, affected pairings',affected.concat(extra)],['Full field',rows],['Fresh deals against the same field',extra]]){
    lines.push('### '+title+' · '+(data.length*2).toLocaleString('en-US')+' match outcomes per version','',
      '| Deck | Games | Overall before → after | First | Second | Change ± margin | Game bot Δ | Alternate Δ |',
      '|---|---:|---:|---:|---:|---:|---:|---:|')
    for(const id of ids){
      const pairs=data.filter(r=>[r.a,r.b].includes(id))
      const rate=(r,k,first)=>mean(r[k].filter(g=>first==null||first===(g.first===Number(r.b===id))).map(g=>Number(g.winner===Number(r.b===id))))
      const comparison=first=>['old','now'].map(k=>pct(mean(pairs.map(r=>rate(r,k,first))))).join(' → ')
      const diff=pairs.map(r=>rate(r,'now')-rate(r,'old'))
      const delta=d=>(d>0?'+':'')+(100*d).toFixed(1)
      const byPilot=other=>delta(mean(diff.filter((d,i)=>pairs[i].other===other)))
      lines.push('| '+[names[id],pairs.length*2,comparison(),comparison(true),comparison(false),delta(mean(diff))+' ± '+(100*margin(diff)).toFixed(1),byPilot(false),byPilot(true)].join(' | ')+' |')
    }
    lines.push('')
  }
  lines.push('## Which plays happen on the fresh deals?','',
    'Share of games with at least one such play. These are choices, so an attack later stopped by Confused still counts. The tests establish frequency, not how much any single play causes a win.','',
    '| Deck | Play | Before | After |','|---|---|---:|---:|')
  for(const [id,actions] of Object.entries({
    F19:{close:'Choose Close-Up',reception:'Play Bad Reception'},
    M1A:{borrow:'Borrow any move',sweep:'Borrow a wide attack',drawSpark:'Use a draw attack with Spark Active'},
    M2A:{calendar:'Equip Office Mari with Desk Calendar',dayOff:'Use Day off on Office Mari',holiday:'Play Paid Holiday',file:'Spend a File with Red Tape'}
  })){
    const pairs=extra.filter(r=>[r.a,r.b].includes(id))
    for(const [flag,label] of Object.entries(actions)){
      const freq=k=>mean(pairs.flatMap(r=>r[k].map(g=>Number(!!g.flags[Number(r.b===id)][flag]))))
      if(flag==='reception')assert.ok(freq('old')>0&&freq('now')===0)
      lines.push('| '+[names[id],label,pct(freq('old')),pct(freq('now'))].join(' | ')+' |')
    }
  }
  lines.push('','The full field contains 38 decks. The follow-up covers only pairings involving at least one revised opponent. It uses new seeds distinct from both the full field and the individual design trials. The former Director deck exercises Bad Reception separately so that removing it from the field does not change the opponent pool.','',
    'See [simulation instructions](../../../sim/README.md) and [individual trials](../three-decks/REPORT.md).','')
  return lines.join('\n')
}
if(isMainThread){
  const dir='output/battles/three-live'
  const read=path=>JSON.parse(gunzipSync(readFileSync(path)))
  const rows=[],files=[],seen=new Set()
  let matched=0
  for(const [before,after] of [['games','three-live'],['confirmation','three-confirm']]){
    const a=read('output/battles/rulings/'+before+'.json.gz'),path='.playtest/'+after+'/games.json.gz',b=read(path)
    files.push([path,dir+'/'+before+'.json.gz'])
    assert.deepEqual(a.ids,b.ids)
    assert.equal(a.rows.length,b.rows.length)
    assert.equal(JSON.stringify(coverageControl),JSON.stringify(a.field.F19.list))
    for(const id of b.ids)for(const old of [true,false]){
      assert.deepEqual(Object.entries(pick(id,old)),Object.entries((old?a:b).field[id].list))
    }
    for(const [i,r] of a.rows.entries()){
      const n=b.rows[i]
      const {a:left,b:right,seed,other}=r
      assert.deepEqual([n.a,n.b,n.seed,n.other],[left,right,seed,other])
      assert.deepEqual(n.games.map(g=>g.first),[0,1])
      assert.deepEqual(r.games.map(g=>g.first),[0,1])
      seen.add(seed)
      if(![left,right].some(id=>ids.includes(id))){
        assert.deepEqual(n,r)
        matched+=2
      }
      rows.push({a:left,b:right,other,old:r.games,now:n.games})
    }
  }
  const tasks=[]
  for(const i of rows.keys())seen.add((Math.imul(3387149+i,2654435761)*2+1)>>>0)
  for(const [i,{a,b,other}] of rows.entries()){
    if(![a,b].some(id=>ids.includes(id)))continue
    const seed=(Math.imul(5155793+i,2654435761)*2+1)>>>0
    assert.ok(!seen.has(seed))

    seen.add(seed)
    tasks.push({a,b,seed,other})
  }
  const n=Math.min(7,availableParallelism())
  const fresh=(await Promise.all(Array.from({length:n},(_,j)=>new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:tasks.filter((t,i)=>i%n===j)})
    worker.on('message',resolve).on('error',reject)
  })))).flat().sort((a,b)=>a.seed-b.seed)
  const output=report(rows,fresh,matched)
  mkdirSync(dir,{recursive:true})
  for(const [src,dest] of files)copyFileSync(src,dest)
  writeFileSync(dir+'/fresh.json.gz',gzipSync(JSON.stringify(fresh)))
  writeFileSync(dir+'/REPORT.md',output)
  console.log(output)
}else{
  const run=(r,old)=>[0,1].map(first=>replay(r,old,first))
  parentPort.postMessage(workerData.map(r=>({...r,old:run(r,true),now:run(r,false)})))
}
