// Isolate deckbuilding choices on the six outlier drafts from the set study.
// The two IDs select a study population only. No generation logic lives here.
import {availableParallelism} from 'node:os'
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {cards,validDeck,limit} from '../src/cards.js'
import {opponents} from '../src/decks.js'
import {battle} from './duel.mjs'
import {foil} from './foil.mjs'
import {think} from '../src/mari.js'
const root='output/battles/drafts/'
const ids=['M3A','M6C']
const sum=d=>Object.values(d).reduce((s,n)=>s+n,0)
const part=(list,type)=>Object.fromEntries(Object.entries(list).filter(([k])=>cards[k].type===type))
// Preserve the number of slots of each type. Scale the source proportions
// by largest remainder without adding extra copies of a Legendary.
function transplant(list,source,type){
  const old=part(list,type),pack=part(source,type)
  const goal=sum(old),amount=sum(pack),keys=Object.keys(pack)
  const want=k=>cards[k].legendary?pack[k]:pack[k]*goal/amount
  const next=Object.fromEntries(keys.map(k=>[k,Math.floor(want(k))]))
  while(sum(next)!==goal){
    const dir=Math.sign(goal-sum(next))
    const eligible=keys.filter(k=>!cards[k].legendary&&(dir>0?next[k]<limit(k):next[k]>0))
    eligible.sort((a,b)=>dir*((want(b)-next[b])-(want(a)-next[a])))
    assert.ok(eligible.length)
    next[eligible[0]]+=dir
  }
  const out={}
  for(const [k,n] of Object.entries(list)){
    if(old[k]){
      if(k===Object.keys(old)[0])for(const key of keys)if(next[key])out[key]=next[key]
    }else out[k]=n
  }
  return out
}
const drafts=JSON.parse(gunzipSync(readFileSync('output/battles/training/open.json.gz'))).lists
function versions(id,d){
  const original=opponents[id].list
  const test={generated:d,official:original}
  for(const type of ['Character','Utility','Equipment','Ace'])test[type]=transplant(d,original,type)
  test.support=transplant(test.Utility,original,'Equipment')
  test.noAbility=d
  test.noOfficialAbility=original
  if(id==='M3A')test.noQuillAbility=d
  for(const list of Object.values(test))assert.ok(validDeck(list))
  return test
}
if(isMainThread){
  const tasks=[],lists={}
  for(const id of ids){
    lists[id]=drafts[id].map(d=>versions(id,d))
    for(const [index] of lists[id].entries())for(const op of Object.keys(opponents))if(op!==id)for(let j=0;j<6;j++){
      tasks.push({id,index,op,other:j>=4,seat:j%2,seed:(Math.imul(20101001+tasks.length,2654435761)*2+1)>>>0})
    }
  }
  const groups=Array.from({length:Math.min(7,availableParallelism())},()=>[])
  tasks.forEach((t,i)=>groups[i%groups.length].push(t))
  const rows=(await Promise.all(groups.map(group=>new Promise((resolve,reject)=>{
    new Worker(new URL(import.meta.url),{workerData:{group,lists}}).on('message',resolve).on('error',reject)
  })))).flat()
  mkdirSync(root,{recursive:true})
  writeFileSync(root+'diagnosis.json.gz',gzipSync(JSON.stringify({lists,rows})))
  for(const id of ids)for(const key of Object.keys(lists[id][0])){
    const games=rows.filter(t=>t.id===id).flatMap(t=>t.results[key])
    console.log(id,key,games.length,...['win','special','active','two','gear','early'].map(k=>(games.filter(g=>g[k]).length*100/games.length).toFixed(1)))
  }
}else{
  const {group,lists}=workerData
  parentPort.postMessage(group.map(t=>{
    const {id,index,op,other,seat,seed}=t,lead=opponents[id].form
    const results={}
    for(const [key,list] of Object.entries(lists[id][index])){
      const off=key==='noQuillAbility'?'RQ':key.startsWith('no')?lead:null
      const enemy=opponents[op].list
      if(off)assert.ok(!enemy[off])
      const trigger=cards[off]?.trigger
      if(off)cards[off].trigger=''
      try{
        results[key]=[0,1].map(order=>{
          const s={}
          const pilot=g=>{
            const a=(other?foil:think)(g)
            if(g.side===seat){
              const p=g.players[seat],u=p.b.slice(0,2).find(u=>u?.key===lead)
              if(u)s.active=1
              if(p.b.filter(u=>u?.gear).length>=3)s.gear=1
              if(a.type==='move'&&p.b[a.from].key===lead&&a.n===1)s.two=1
              if(g.turn<=6&&a.type==='move')s.early=1
            }
            return a
          }
          const r=battle(seat?[enemy,list]:[list,enemy],seed,seat^order,pilot,true)
          const prefix=cards[lead].passive.split(' · ')[0]+' · '
          const special=r.log.some(l=>l.side===seat&&l.text.replace(/^↳ /,'').startsWith(prefix))
          return {...s,win:+(r.winner===seat),special:+special}
        })
      }finally{if(off)cards[off].trigger=trigger}
    }
    return {...t,results}
  }))
}
