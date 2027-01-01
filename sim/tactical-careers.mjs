// node sim/tactical-careers.mjs
import {isMainThread,workerData} from 'node:worker_threads'
import {pool,exists,city,path} from './tactical-study.mjs'
if(isMainThread){
  await pool(new URL(import.meta.url),Array.from({length:8},(_,i)=>i).filter(i=>!exists(path(i,500))),8)
}else await city(workerData)