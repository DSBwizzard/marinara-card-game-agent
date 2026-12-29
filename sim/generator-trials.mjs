// Isolated lists. Each challenger faces the unchanged 23 other opponents.
// Three versions share each match's seed, seat, turn order and bot policy.
import {availableParallelism} from 'node:os'
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {review,change} from '../src/generator.js'
import {beforeReview,seven} from './before-review.mjs'

import {cards,validDeck,foundation,setOf,suits} from '../src/cards.js'
import {think} from '../src/mari.js'
import {metrics,signaturePlay} from './signature.mjs'
import {foil} from './foil.mjs'
import {battle} from './duel.mjs'

const joint=isMainThread?process.argv.includes('--joint'):workerData.joint
// The original generator trials and seven-swap field predate Training Partner v8.
const opponents=joint?seven:beforeReview
const ids=Object.keys(opponents)
const single=isMainThread?process.argv.includes('--single'):workerData.single

const signature=['S6','GS4','S3','D1','GD2','B2','D8','S9','ED5','C10','B4','C3','C8','B5','GC4','EC2','B6','ED4']
function candidates(id){
  const d=opponents[id],base=d.list
  if(joint)return {id,metric:metrics[id][0],changes:[],decks:[base]}
  const keep={E2:2,E6:2,PX:3,RQ:3}
  if(d.variant){
    const key=signature[3*(+id[1]-1)+'ABC'.indexOf(d.variant)]
    keep[key]=1
    for(const k of Object.keys(base))if(/^P\d/.test(k))keep[k]=1
    if(id==='M4B')keep.B4=3
  }
  const trials=review(d,{keep})
  const first=trials[0],second=trials.find(t=>cards[t.to].type!==cards[first.to].type)
  assert.ok(second,id)
  const changes=[first,second].map(t=>single?{...t,count:1}:t)
  const decks=[base,...changes.map(t=>change(base,t.from,t.to,t.count))]
  for(const deck of decks){
    assert.ok(validDeck(deck))
    assert.equal(deck[d.form],base[d.form])
    for(const s of suits)assert.equal(deck[s],base[s])
    if(!d.variant)assert.ok(Object.keys(deck).every(k=>setOf(k)===foundation))
    for(const [k,n] of Object.entries(keep))if(base[k])assert.ok(deck[k]>=Math.min(n,base[k]))
  }
  return {id,metric:metrics[id][0],changes,decks}
}
const options=Object.fromEntries(ids.map(id=>[id,candidates(id)]))
function match(task,deck,first){
  const {id,op,seat,seed,other}=task,opp=opponents[op].list
  const signal=signaturePlay(id,seat)
  const pilot=g=>{
    if(id==='M4C'||op==='M4C')g.previousTraining=true
    const a=(other?foil:think)(g)
    if(g.side===seat)signal.watch(g,a)
    return a
  }
  const r=battle(seat?[opp,deck]:[deck,opp],seed,first,pilot,true)
  const special=signal.result(r)
  const plays=r.sides[seat].plays
  return {win:+(r.winner===seat),draw:+(r.winner<0),special:+special,turns:r.turns,
    used:options[id].changes.map(t=>+plays.includes(t.to))}
}
if(isMainThread){
  const confirm=process.argv.includes('--confirm')
  const tasks=[]
  for(const [id,data] of Object.entries(options)){
    console.log(id,data.changes.map(t=>t.count+' '+t.from+' -> '+t.to).join(' / '))
    for(const op of ids)if(op!==id)for(let i=0;i<12;i++){
      const seed=(Math.imul((confirm?9125001:8125001)+tasks.length,2654435761)*2+1)>>>0
      tasks.push({id,op,seed,seat:i%2,other:i>=8})
    }
  }
  if(!process.argv.includes('--lists')){
    const n=Math.min(7,availableParallelism())
    const groups=Array.from({length:n},()=>[])
    tasks.forEach((t,i)=>groups[i%n].push(t))
    const rows=(await Promise.all(groups.map((group,i)=>new Promise((resolve,reject)=>{
      new Worker(new URL(import.meta.url),{workerData:{group,i,single,joint}}).on('message',resolve).on('error',reject)
    })))).flat().sort((a,b)=>a.seed-b.seed)
    assert.equal(rows.length,tasks.length)
    for(const id of ids)assert.ok(rows.some(r=>r.id===id&&r.results[0].some(g=>g.special)),id+' had no recorded signature plays')
    if(joint&&process.argv.includes('--verify')){
      const file=confirm?'confirmation':'games'
      const previous=readFileSync('output/battles/seven/official-'+file+'.json.gz')
      assert.deepEqual(JSON.parse(gunzipSync(previous)),{options,rows})
      console.log('Reproduced archived',file,rows.length*2,'games')
    }else{
      const dir=joint?'.playtest/seven-official':'output/battles/generator'
      mkdirSync(dir,{recursive:true})
      writeFileSync(dir+'/'+(single?'single-':'')+(confirm?'confirmation':'games')+'.json.gz',gzipSync(JSON.stringify({options,rows})))
      console.log(rows.length*(joint?2:6),'games')
    }
  }
}else{
  const rows=[]
  for(const task of workerData.group){
    const results=options[task.id].decks.map(deck=>[0,1].map(i=>match(task,deck,i^task.seat)))
    rows.push({...task,results})
    if(workerData.i===0&&rows.length%100===0)console.log(rows.length,'of',workerData.group.length,'groups on worker 1')
  }
  parentPort.postMessage(rows)
}
