import {spawn} from 'node:child_process'
import {readFileSync,mkdirSync} from 'node:fs'
const [rounds='12',seed='219134']=process.argv.slice(2)
mkdirSync('.playtest',{recursive:true})
const jobs=4
const summaries=await Promise.all(Array.from({length:jobs},(_,i)=>new Promise((resolve,reject)=>{
  const task=spawn(process.execPath,['sim/foundations.mjs',rounds,seed,'all',jobs,i],{stdio:'inherit',windowsHide:true})
  task.on('exit',code=>code?reject(new Error(String(code))):resolve(JSON.parse(readFileSync('.playtest/table-'+i+'.json'))))
})))
const results={}
const played=new Set()
for(const {rows,used} of summaries){
  for(const k of used)played.add(k)
  for(const {id,first,second,games,turns,early,missing} of rows){
    if(missing)throw Error('Unsupported '+id)
    const r=results[id]??={games:0,first:0,second:0,turns:0,early:0}
    for(const [key,n] of Object.entries({games,first,second,turns,early}))r[key]+=n
  }
}
console.log('Rounds',rounds,'Seed',seed,'Games',Object.values(results).reduce((a,r)=>a+r.games/2,0),'Distinct cards played',played.size)
console.log('Deck        Overall First Second Turns Games <=5')
for(const [id,r] of Object.entries(results)){
  console.log(id.padEnd(12),...[(r.first+r.second)*100/r.games,r.first*200/r.games,r.second*200/r.games,r.turns/r.games].map(v=>v.toFixed(1).padStart(5)),r.games,r.early)
}
