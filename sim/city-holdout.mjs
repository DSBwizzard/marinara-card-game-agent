// Equal exposure to every active new list, independent of rotations.
// Each list gets four fresh deals, both turn orders and both starters.
// node sim/city-holdout.mjs [last checkpoint] [workers] [output folder] [base folder]
import fs from 'node:fs'
import {join} from 'node:path'
import {Worker,isMainThread,workerData} from 'node:worker_threads'
import assert from 'node:assert/strict'
import {starter,houseEdge} from '../src/decks.js'
import {battle} from '../src/sparring.js'
import {seat} from '../src/encounter.js'
const [end='200',workers='4',folder='.playtest/city-habits',base='.playtest/city-study']=process.argv.slice(2)
const times=[25,50,100,200].filter(t=>t<=+end)
const deals=4
const arms=process.argv.includes('--base-only')?['base']:['base','habits']
function score(i,side,t){
  const path=join(folder,'check-'+side+'-'+t+'-'+i+'.json')
  if(fs.existsSync(path))return
  const dir=side==='base'?base:folder
  const life=join(dir,'life-'+i+'.json')
  const people=JSON.parse(fs.readFileSync(fs.existsSync(life)?life:join(dir,'current-'+i+'.json'))).life[t]
  assert.ok(people,'Missing checkpoint '+t)
  const scores=[]
  for(const [j,p] of people.entries()){
    for(const [q,d] of p.decks.filter(d=>!d.key).entries()){
      const results=[]
      for(let m=0;m<deals;m++){
        const seed=(Math.imul(1+i*100000+j*1000+q*100+m+1000000*t,2654435761)|1)>>>0
        for(const [s,starterDeck] of [starter,houseEdge].entries()){
          for(const first of [0,1]){
            const {winner}=battle([d.list,starterDeck],seed,first,undefined,false,false,undefined,undefined,[seat(),seat()])
            results.push({s,first,value:winner===0?1:winner===1?0:.5})
          }
        }
      }
      scores.push({id:p.id,lead:d.lead,results})
    }
  }
  fs.writeFileSync(path,JSON.stringify(scores))
}
if(isMainThread){
  const queue=Array.from({length:8},(_,i)=>i)
  async function group(){
    while(queue.length){
      const i=queue.shift()
      await new Promise((yes,no)=>{
        const w=new Worker(new URL(import.meta.url),{workerData:i,argv:process.argv.slice(2)})
        w.on('error',no)
        w.on('exit',code=>code?no(Error('Test failed '+code)):yes())
      })
    }
  }
  await Promise.all(Array.from({length:Number(workers)},group))
  for(const t of times)for(const side of arms){
    const rows=Array.from({length:8},(_,i)=>JSON.parse(fs.readFileSync(join(folder,'check-'+side+'-'+t+'-'+i+'.json')))).flat()
    const tests=rows.flatMap(r=>r.results)
    console.log(t,side,rows.length,'decks',tests.length,'games',100*tests.reduce((s,r)=>s+r.value,0)/tests.length)
  }
}else{
  for(const t of times)for(const side of arms)score(workerData,side,t)
}