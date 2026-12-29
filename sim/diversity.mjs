// node sim/diversity.mjs <new output folder> [guests.json|-] [rounds] [workers]
// Each trial exactly follows the Free play retry policy. No validation or
// audit deals enter candidate construction. Guest profiles stay local.
import {Worker,isMainThread,parentPort} from 'node:worker_threads'
import {availableParallelism} from 'node:os'
import {mkdirSync,readFileSync,writeFileSync,appendFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {opponents} from '../src/decks.js'
import {battle} from '../src/sparring.js'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'
import {cards,validDeck} from '../src/cards.js'
import {makeRival,withGuest} from '../src/rival-generator.js'
import {validEntry} from '../src/generated-list.js'
import {generate} from '../src/random-deck.js'
const field=Object.keys(opponents)
function audit({id,index,guest,lead},list){
  assert.ok(validDeck(list)&&list[lead])
  const data=[]
  for(const [i,other] of field.entries()){
    if(id===other)continue
    for(let j=0;j<8;j++){
      const deal=2*(500000000+index*1000+i*16+j)+1
      const seat=(i+j)%2
      const decks=[list,opponents[other].list]
      if(seat)decks.reverse()
      for(const order of [0,1]){
        const r=battle(decks,deal,seat^order,j<4?think:foil)
        const s=r.sides[seat]
        data.push({other,order,pilot:j<4?'regular':'greedy',win:Number(r.winner===seat),tie:Number(r.winner===-1),
          turns:r.turns,end:r.end,front:Number(s.front.includes(lead)),early:s.early,dry:s.dry})
      }
    }
  }
  return {list,data}
}
function run(t){
  const {id,seed,guest,lead}=t
  const attempts=[]
  for(let j=0;j<3;j++){
    const r=makeRival({id,guest,seed:seed+j*1000000})
    assert.equal(r.check.games,guest?200:190)
    if(guest)assert.equal(cards[guest.key],undefined)
    attempts.push(r)
    if(r.list){
      if(!guest)assert.ok(validEntry(id,r))
      break
    }
  }
  const last=attempts.at(-1)
  return withGuest(guest,()=>{
    const original=generate({lead,seed,baseOnly:!guest&&!opponents[id].variant}).list
    return {...t,attempts,raw:audit(t,original),selected:last.list?audit(t,last.list):null,
      official:guest?null:audit(t,opponents[id].list)}
  })
}
if(!isMainThread)parentPort.on('message',t=>parentPort.postMessage(run(t)))
else{
  const [out,source='-',rounds='6',workers='10']=process.argv.slice(2)
  const guests=source==='-'?[]:JSON.parse(readFileSync(source,'utf8'))
  const roster=[...field.map(id=>({id,lead:opponents[id].form})),...guests.map(guest=>({id:guest.key,lead:guest.key,guest}))]
  assert.equal(new Set(roster.map(x=>x.id)).size,roster.length)
  assert.ok(Number.isInteger(+rounds)&&+rounds>1&&+rounds<=50)
  const queue=Array.from({length:+rounds},(_,round)=>roster.map(t=>({...t,round}))).flat()
    .map((t,index)=>({...t,index,seed:1200017+index*7001}))
  const n=queue.length
  mkdirSync(out,{recursive:true})
  writeFileSync(out+'/jobs.json',JSON.stringify(queue,null,2),{flag:'wx'})
  let done=0
  await Promise.all(Array.from({length:Math.min(+workers,availableParallelism(),n)},()=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url))
    function next(){
      if(queue.length)w.postMessage(queue.shift())
      else w.terminate().then(resolve)
    }
    w.on('error',reject).on('message',r=>{
      writeFileSync(out+'/job-'+r.index+'.json',JSON.stringify(r))
      appendFileSync(out+'/progress.log',[++done,n,r.id,r.round,r.attempts.length,r.selected?r.attempts.at(-1).style:'failed'].join(' ')+'\n')
      next()
    })
    next()
  })))
  console.log(done,'jobs complete')
}
