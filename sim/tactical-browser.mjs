// Local Chromium probe. Needs the same Playwright setup as the city tests.
// Output is CPU-throttled desktop data. It cannot certify a physical phone.
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {resolve,dirname} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {instrument} from './tactical-learning.mjs'
import {inject} from './review-learning.mjs'
import * as review from './review-pool.mjs'
const second=process.argv.includes('--review')
import {load,source,path,put} from './tactical-study.mjs'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'../.playtest/pw')
const pilot=resolve('src/mari.js')
const hooked=(second?inject:instrument)(fs.readFileSync(pilot,'utf8'))
const run=()=>{
  const quant=a=>{
    a.sort((a,b)=>a-b)
    const v=p=>a[Math.floor(a.length*p)]
    return {n:a.length,p50:v(.5),p95:v(.95),p99:v(.99),mean:a.reduce((s,n)=>s+n,0)/a.length,over16:a.filter(v=>v>16.67).length}
  }
  window.measure=({records,people,multiplier,cycles})=>{
    const modes=Object.keys(records)
    const clock=modes.map(()=>[]),matchMS=modes.map(()=>[]),updates=modes.map(()=>[])
    const changed=modes.map(()=>modes.map(()=>0)),prep=modes.map(()=>modes.map(()=>0))
    const now=()=>performance.now()
    const decisive=modes.map(()=>0)
    let n=0
    for(let j=-1;j<cycles;j++)for(let k=0;k<people.length;k++){
      const p=people[k],q=people[(k+5)%12]
      const a=p.decks[(k+j+1)%p.decks.length],b=q.decks[(j+1)%q.decks.length]
      const seats=[a,b].map(d=>seat(opponents[d.key],d.mode))
      const pilot=modes.map(arm=>lesson([records[arm].brains[p.id],records[arm].brains[q.id]],[p.id,q.id],withBias,true).pilot)
      function score(g){
        const original=[]
        for(let l=0;l<modes.length;l++){
          const i=(l+n)%modes.length,before=now()
          const move=pilot[i](g),dt=now()-before
          original[i]=move
          if(j>=0)clock[i].push(dt)
        }
        if(j>=0)for(let i=1;i<modes.length;i++)for(let v=0;v<i;v++)if(JSON.stringify(original[i])!==JSON.stringify(original[v])){
          if(!v)decisive[i]++
          changed[i][v]++
          if(!g.choice&&(g.phase==='prep'||g.phase==='prep2'))prep[i][v]++
        }
        n++
        return original[0]
      }
      const deal=[a.list,b.list]
      const seed=9210107+k*806+(j+1)*17184
      battle(deal,seed,(k+j+1)%2,score,false,false,undefined,undefined,seats)
      const size=modes.includes('G')?modes.length:2
      for(let x=0;x<size;x++){
        const arm=((k+j+1)+x)%size,record=records[size===2?'D':modes[arm]]
        const brains=arm?structuredClone([record.brains[p.id],record.brains[q.id]]):[null,null]
        const start=now()
        const m=lesson(brains,[p.id,q.id],withBias,false)
        const r=battle(deal,seed,(k+j+1)%2,m.pilot,false,false,undefined,arm?m.commit:undefined,seats)
        const done=now()
        m.settle(r.winner)
        const finish=now()
        if(j>=0){
          if(arm)updates[arm].push(finish-done)
          matchMS[arm].push(finish-start)
        }
      }
    }
    return {multiplier,decisions:clock.map(quant),decisive,changed,prep,games:matchMS.filter(x=>x.length).map(quant),update:quant(updates[1]),updates:updates.map(x=>x.length?quant(x):null)}
  }
}
const code=await build({
  write:false,bundle:true,platform:'browser',target:'es2022',
  stdin:{contents:(second?"import {studyLesson as lesson} from './sim/review-learning.mjs';":"import {lesson} from './sim/tactical-learning.mjs';")+"import {withBias} from 'study-pilot';import {battle} from './src/sparring.js';import {seat} from './src/encounter.js';import {opponents} from './src/decks.js';("+run.toString()+")()",resolveDir:process.cwd()},
  plugins:[{name:'local-study',setup(b){
    b.onResolve({filter:/^study-pilot$/},()=>({path:'study-pilot',namespace:'study'}))
    b.onLoad({filter:/.*/,namespace:'study'},()=>({contents:hooked,resolveDir:dirname(pilot)}))
    b.onLoad({filter:/review-learning\.mjs$/},({path})=>({
      contents:fs.readFileSync(path,'utf8').replace(',loadPilot,instrument','').replace(/export function inject[\s\S]*?const experience=/,'const experience='),
      resolveDir:dirname(path)}))
    b.onLoad({filter:/tactical-learning\.mjs$/},({path})=>({
      contents:fs.readFileSync(path,'utf8').replace(/^import .* from 'node:.*'$/gm,'').replace(/export async function loadPilot[\s\S]*?const clamp=/,'const clamp='),
      resolveDir:dirname(path)}))
  }}]
})
const browser=await chromium.launch({headless:true})
try{
  const results=[]
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const session=await page.context().newCDPSession(page)
  await page.addScriptTag({content:code.outputFiles[0].text})
  const year=existsYear(),{A,D}=load(path(0,year)).records
  const records=second?{A,D,...review.get(path(0,year)).records,...review.get('lean-'+path(0,year)).records}:load(path(0,year)).records
  for(const multiplier of [1,4]){
    await session.send('Emulation.setCPUThrottlingRate',{rate:multiplier})
    const data=await page.evaluate(opts=>window.measure(opts),{records,people:source(0).life[200],multiplier,cycles:3})
    assert.ok(data.decisions.every(s=>s.n===data.decisions[0].n))
    results.push(data)
    console.log('CPU x'+multiplier,JSON.stringify(data))
  }
  const save=second?review.put:put
  save(process.argv.includes('--busy')?'browser-busy':'browser',{year,results})
}finally{await browser.close()}
function existsYear(){return fs.existsSync('.playtest/tactics/year-0-500.json')?500:200}
