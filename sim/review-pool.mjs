import {readFileSync,existsSync,writeFileSync,mkdirSync} from 'node:fs'
import {isMainThread,Worker,workerData} from 'node:worker_threads'
import {city,path} from './tactical-study.mjs'
import {student,pilotForStudy} from './review-learning.mjs'
export const arms=['E','F','G']
export const folder='.playtest/review'
export const get=f=>JSON.parse(readFileSync(folder+'/'+f+'.json'))
export const put=(f,data)=>writeFileSync(folder+'/'+f+'.json',JSON.stringify(data))
export const exists=f=>existsSync(folder+'/'+f+'.json')
export async function workers(script,tasks,n){
  mkdirSync(folder,{recursive:true})
  async function run(){
    while(tasks.length){
      const w=new Worker(script,{workerData:tasks.shift()})
      await new Promise((ok,fail)=>{w.on('error',fail);w.on('exit',n=>n?fail(Error('worker '+n)):ok())})
    }
  }
  await Promise.all(Array.from({length:n},run))
}
export async function train(i){
  await city(i,{arms,pilot:await pilotForStudy(),mind:student,put})
}