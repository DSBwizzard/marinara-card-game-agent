// A second independent estimate for every list outside the original band
// in the audit. Never use these post-selection results to change a deck.
import {Worker,isMainThread,parentPort} from 'node:worker_threads'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {battle} from '../src/sparring.js'
import {withGuest} from '../src/rival-generator.js'
import {opponents} from '../src/decks.js'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'
function check({id,index,selected,guest}){
  const data=[]
  for(const [i,other] of Object.keys(opponents).entries())if(other!==id){
    for(let j=0;j<16;j++){
      const seed=2*(950000000+index*1000+i*32+j)+1
      const seat=j%2,decks=[selected.list,opponents[other].list]
      if(seat)decks.reverse()
      for(let order=0;order<2;order++){
        const g=battle(decks,seed,order^seat,j<8?think:foil)
        data.push({other,order,seed,regular:j<8,win:g.winner===seat})
      }
    }
  }
  return data
}
if(!isMainThread)parentPort.on('message',t=>parentPort.postMessage({index:t.index,data:withGuest(t.guest,()=>check(t))}))
else{
  const [out,workers='3']=process.argv.slice(2)
  const read=f=>JSON.parse(readFileSync(out+'/'+f+'.json','utf8'))
  const path=i=>out+'/recheck-'+i+'.json'
  const queue=read('jobs').filter(t=>existsSync(out+'/job-'+t.index+'.json')&&!existsSync(path(t.index))).map(t=>read('job-'+t.index)).filter(t=>{
    if(!t.selected)return false
    const a=t.selected.data
    const w=a.filter(x=>x.win).length/a.length
    return w<.41||w>.59
  })
  await Promise.all(Array.from({length:Math.min(queue.length,+workers)},()=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url))
    const next=()=>queue.length?w.postMessage(queue.shift()):w.terminate().then(resolve)
    w.on('error',reject).on('message',r=>{
      writeFileSync(path(r.index),JSON.stringify(r.data))
      console.log(r.index,r.data.filter(g=>g.win).length,r.data.length)
      next()
    })
    next()
  })))
}
