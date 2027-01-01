// Read-only experiments on frozen J careers. Keep all snapshots and the app intact.
import fs from 'node:fs'
import {isMainThread,workerData} from 'node:worker_threads'
import {pathToFileURL} from 'node:url'
import {workers,get} from './review-pool.mjs'
import {source,starts,stream,odd,match} from './tactical-study.mjs'
import {pilotForStudy} from './review-learning.mjs'
import {levels,seat} from '../src/encounter.js'
import {opponents} from '../src/decks.js'
import assert from 'node:assert/strict'
export const dir='.playtest/rival-audit/'
export const read=k=>JSON.parse(fs.readFileSync(dir+k+'.json'))
export const write=(k,v)=>fs.writeFileSync(dir+k+'.json',JSON.stringify(v))
export const cities=Array.from({length:8},(_,i)=>i)
export const modes=Object.keys(levels).slice(0,3)
export const brains=(i,t=500)=>get('lean-year-'+i+'-'+t).records.J.brains
export const roster=(i,t=200)=>source(i).life[t]
export async function tasks(url,tag,run,items=cities,threads=8){
  if(isMainThread){
    fs.mkdirSync(dir,{recursive:true})
    await workers(new URL(url),items.filter(k=>!fs.existsSync(dir+tag+'-'+k+'.json')),Number(process.argv[2]||threads))
  }else{
    const r=await run(workerData,await pilotForStudy())
    write(tag+'-'+workerData,r)
    console.log(tag,workerData,r.length)
  }
}
async function sweep(i,pilot){
  const book=brains(i),before=JSON.stringify(book),out=[]
  for(const [j,p] of roster(i).entries())for(const [slot,d] of p.decks.entries()){
    const special=seat(opponents[d.key]).prizes===0
    const rng=stream(2713388+i*348294+j*2703+slot*39097)
    const rows=[]
    for(let draw=0;draw<8;draw++){
      const seed=odd(rng)
      for(const [s,list] of starts.entries())for(const first of [0,1]){
        const scores=modes.map((mode,n)=>{
          if(special&&n<2)return null
          const m=match({...d,mode},{list},seed,first,[book[p.id],null],[p.id,'player'],pilot,false)
          assert.ok(!(special&&m.end==='prizes'&&m.score===1))
          return m.score
        })
        rows.push({draw,seed,s,first,scores})
      }
    }
    out.push({i,id:p.id,slot,key:d.key,lead:d.lead,mode:d.mode,special,rows})
  }
  assert.equal(JSON.stringify(book),before)
  return out
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)await tasks(import.meta.url,'levels',sweep)
