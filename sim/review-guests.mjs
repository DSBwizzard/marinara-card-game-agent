// Test unfamiliar supported mechanical combinations as in the first study.
import {workerData,isMainThread} from 'node:worker_threads'
import {guestTest} from './tactical-transfer.mjs'
import {get,put,workers,exists,arms} from './review-pool.mjs'
import {student,pilotForStudy} from './review-learning.mjs'
const lean=process.argv.includes('--lean')||workerData?.lean
const prefix=lean?'lean-':''
if(isMainThread){
  await workers(new URL(import.meta.url),Array.from({length:8},(_,i)=>i).filter(i=>!exists(prefix+'guest-'+i)).map(i=>({i,lean})),Number(process.argv[2]||3))
}else{
  const {i}=workerData
  for(let j=0;!exists(prefix+'year-'+i+'-200')&&j<600;j++)await new Promise(r=>setTimeout(r,1000))
  guestTest(i,await pilotForStudy(),{arms:lean?['J']:arms,mind:lean?()=>student('P'):student,put:(key,v)=>put(prefix+key,v),record:get(prefix+'year-'+i+'-200').records})
  console.log('guest',i)
}
