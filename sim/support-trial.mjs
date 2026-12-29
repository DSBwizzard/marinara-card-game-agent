// Split both the opponents and deals. Final evaluation cannot choose a list.
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {availableParallelism} from 'node:os'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {opponents} from '../src/decks.js'
import {generate} from '../src/random-deck.js'
import {cards,validDeck,foundation,setOf} from '../src/cards.js'
import {supportOptions,select} from './support-options.mjs'
import {battle} from './duel.mjs'
import {signaturePlay} from './signature.mjs'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'

const ids=Object.keys(opponents)
const confirm=isMainThread?process.argv.includes('--confirm'):workerData.confirm
const focus=['M3A','M6C']
function split(id,seed){
  let n=seed
  const rand=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)
  const order=ids.filter(k=>k!==id).map(k=>[k,rand()]).sort((a,b)=>a[1]-b[1]).map(([k])=>k)
  return [order.slice(0,8),order.slice(8)]
}
function trial({id,index,seed,list,serial}){
  const baseOnly=!opponents[id].variant
  const drafts=supportOptions({list,seed,baseOnly,extended:confirm})
  const [screen,test]=split(id,seed)
  for(const d of drafts){
    assert.ok(validDeck(d))
    for(const k in d){
      if(baseOnly)assert.equal(setOf(k),foundation)
      if(['Character','Ace'].includes(cards[k].type))assert.equal(d[k],list[k])
    }
  }
  function evaluate(d,group,check,offset=0){
    let games=0,wins=0,signal=0,firstWins=0,gameWins=0
    for(const [i,op] of group.entries())for(let j=0;j<(check?6:4);j++){
      const seat=j%2,bot=j>=(check?4:2)?foil:think
      const deal=(Math.imul((confirm?22101001:21101001)+serial*256+(check?128:offset)+i*6+j,2654435761)*2+1)>>>0
      for(const order of [0,1]){
        const marker=signaturePlay(id,seat,2)
        const pilot=g=>{
          const a=bot(g)
          if(g.side===seat)marker.watch(g,a)
          return a
        }
        const enemy=opponents[op].list
        const r=battle(seat?[enemy,d]:[d,enemy],deal,seat^order,pilot,true)
        const won=+(r.winner===seat)
        wins+=won
        if(bot===think)gameWins+=won
        if(!order)firstWins+=won
        signal+=marker.result(r)
        games++
      }
    }
    return {games,wins,signal,firstWins,gameWins}
  }
  const scores=drafts.map(d=>evaluate(d,screen,false))
  let chosen=select(scores.map(t=>t.wins/t.games))
  // Use additional deals for the original and two strongest alternatives
  // when choosing between noisy small samples. No access to the test field.
  const reruns=[]
  if(confirm&&chosen){
    const nearest=scores.map((v,i)=>[i,Math.abs(v.wins/v.games-.5)]).slice(1).sort((a,b)=>a[1]-b[1])
    const shortlist=[0,...nearest.slice(0,2).map(t=>t[0])]
    for(const index of shortlist)reruns.push(evaluate(drafts[index],screen,false,64))
    chosen=shortlist[select(reruns.map((r,i)=>(r.wins+scores[shortlist[i]].wins)/(r.games+scores[shortlist[i]].games)))]
  }
  const before=evaluate(drafts[0],test,true)
  const after=chosen?evaluate(drafts[chosen],test,true):before
  return {id,index,seed,serial,screen,test,drafts,scores,reruns,chosen,before,after}
}
if(isMainThread){
  const source=JSON.parse(gunzipSync(readFileSync('output/battles/training/open.json.gz'))).lists
  const tasks=[]
  for(const [i,id] of ids.entries()){
    const target=focus.includes(id)
    const start=confirm?20:target?0:6,end=confirm?(target?30:21):target?10:8
    for(let index=start;index<end;index++){
      const seed=index<6?88815+index*24+i:1988815+index*24+i
      const list=index<6?source[id][index]:generate({seed,lead:opponents[id].form,baseOnly:!opponents[id].variant}).list
      tasks.push({id,index,seed,list,serial:tasks.length})
    }
  }
  const groups=Array.from({length:Math.min(7,availableParallelism())},()=>[])
  tasks.forEach((t,i)=>groups[i%groups.length].push(t))
  const results=(await Promise.all(groups.map(group=>new Promise((resolve,reject)=>{
    new Worker(new URL(import.meta.url),{workerData:{group,confirm}}).on('message',resolve).on('error',reject)
  })))).flat().sort((a,b)=>a.serial-b.serial)
  const root='output/battles/drafts/'
  mkdirSync(root,{recursive:true})
  writeFileSync(root+(confirm?'confirm':'support')+'.json.gz',gzipSync(JSON.stringify(results)))
  console.log(results.length,'drafts checked')
}else parentPort.postMessage(workerData.group.map(trial))
