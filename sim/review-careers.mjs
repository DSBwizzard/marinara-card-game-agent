import {isMainThread,workerData} from 'node:worker_threads'
import {workers,exists,train} from './review-pool.mjs'
if(isMainThread){
  await workers(new URL(import.meta.url),Array.from({length:8},(_,i)=>i).filter(i=>!exists('year-'+i+'-500')),Number(process.argv[2]||8))
}else await train(workerData)
