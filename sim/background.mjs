import {Worker,workerData,isMainThread,parentPort} from 'node:worker_threads'
import {availableParallelism} from 'node:os'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {opponents} from '../src/decks.js'
import {cards} from '../src/cards.js'
import {makeRival} from '../src/rival-generator.js'
import {validEntry} from '../src/generated-list.js'
import {mechanics} from '../src/mechanics.js'
const guest={key:'guest-librarian',name:'Visiting Librarian',suit:'♠♥',type:'Character',legendary:true,hp:110,
  trigger:'closeUp',passive:'Watch the room',moves:[
    {kind:'Roll call',cost:'♥',amount:20,effect:'protect'},
    {kind:'Open stacks',cost:'♠☆',amount:40,effect:''}]}
if(isMainThread){
  const tasks=[...Object.keys(opponents).map(id=>({id})),{id:guest.key,guest}]
  const groups=Array.from({length:Math.min(6,availableParallelism())},()=>[])
  tasks.forEach((t,i)=>groups[i%groups.length].push({...t,seed:668135+i*15373}))
  const rows=(await Promise.all(groups.map(group=>new Promise((resolve,reject)=>{
    new Worker(new URL(import.meta.url),{workerData:group}).on('message',resolve).on('error',reject)
  })))).flat()
  mkdirSync('output/battles/seven-maris/generated',{recursive:true})
  writeFileSync('output/battles/seven-maris/generated/screen.json',JSON.stringify(rows,null,2))
  console.log(rows.length,'requests',rows.filter(r=>r.final.list).length,'accepted',
    rows.flatMap(r=>r.trials).reduce((n,r)=>n+r.played,0),'games')
  for(const {final:r,trials} of rows)console.log(r.id,trials.length,r.reason||'accepted',r.check?.wins)
}else parentPort.postMessage(workerData.map(task=>{
  const trials=[]
  for(let attempt=0;attempt<3;attempt++){
    const r=makeRival({...task,seed:task.seed+attempt*1000000})
    assert.equal(r.check.games,(Object.keys(opponents).length-Number(!task.guest))*10)
    assert.equal(cards[guest.key],undefined)
    assert.equal(mechanics[guest.key],undefined)
    trials.push(r)
    if(r.list){
      if(task.guest)assert.ok(r.list[guest.key])
      else assert.ok(validEntry(task.id,r))
      break
    }
  }
  return {trials,final:trials.at(-1)}
}))
