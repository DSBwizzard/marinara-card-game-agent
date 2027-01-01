// Independent deals. Measure use of an attached Ace in actual play.
// On the same decision, suppress the review or flexible Prep rule without
// resetting the same rival's other weights. No observations feed training.
import {isMainThread,workerData} from 'node:worker_threads'
import assert from 'node:assert/strict'
import {get,exists,workers,put} from './review-pool.mjs'
import {load,source,starts,stream,odd,select} from './tactical-study.mjs'
import {pilotForStudy,studyLesson,student} from './review-learning.mjs'
import {battle} from '../src/sparring.js'
import {seat} from '../src/encounter.js'
import {opponents} from '../src/decks.js'
import {cards} from '../src/cards.js'
import {moveFor} from '../src/duel.js'
async function probe(i){
  const pilot=await pilotForStudy()
  const rows=[],group=source(i).life[200]
  const {D}=load('year-'+i+'-500').records,{E,F,G}=get('year-'+i+'-500').records
  const J=lean?get('lean-year-'+i+'-500').records.J:null
  const r=stream(69885+i*254)
  for(const p of group){
    const deal=select(p,r)
    const d=D.brains[p.id],e=E.brains[p.id],f=F.brains[p.id],g=G.brains[p.id],j=J?.brains[p.id]
    for(const [s,list] of starts.entries()){
      const seed=odd(r)
      const ids=[p.id,'player']
      for(const first of [0,1])for(const [arm,brain,without] of (lean?[['J',j,{...j,variant:'E'}]]:[['A',null],['D',d],['E',e,d],['F',f,{...f,variant:'E'}],['G',g,{...g,variant:'F'}]])){
        const seats=[seat(opponents[deal.key],deal.mode),seat()]
        const where={i,id:p.id,arm,first,s,seed,key:deal.key}
        const row={...where,decisions:0,changes:0,ace:0,effective:0,damage:0,hits:0,choices:{}}
        const m=studyLesson([brain,null],ids,pilot,true)
        const compare=without?studyLesson([without,null],ids,pilot,true):null
        const meter=studyLesson([student('E'),null],ids,pilot,true)
        function decide(state){
          const chosen=m.pilot(state)
          if(state.side===0&&!state.choice){
            row.decisions++
            if(compare){
              const original=compare.pilot(state)
              if(JSON.stringify(chosen)!==JSON.stringify(original)){
                row.changes++
                const kind=x=>x.type==='play'?cards[x.key].type:x.type
                const key=kind(original)+' to '+kind(chosen)
                row.choices[key]=(row.choices[key]||0)+1
                if(!row.example){
                  const label=a=>a.type==='move'?cards[state.players[0].b[a.from].key].name+' · '+moveFor(state,a).move.kind:
                    a.key?cards[a.key].name:a.type
                  const subject=a=>a.to!=null?state.players[+(a.type==='move'&&!!moveFor(state,a).move.amount)].b[a.to]:null
                  const act=a=>{
                    const u=subject(a)
                    return {play:label(a),to:u&&cards[u.key].name,hp:u?.hp,slot:a.to,from:a.from}
                  }
                  row.example={turn:state.turn,old:act(original),now:act(chosen)}
                }
              }
            }
          }
          return chosen
        }
        const result=battle([deal.list,list],seed,first,decide,false,false,undefined,meter.commit,seats)
        for(const x of meter.samples[0]){
          if(x.kind===1){row.ace++;row.effective+=+!!x.used}
          if(x.kind===0){row.hits++;row.damage+=x.immediate}
        }
        assert.ok(row.effective<=row.ace)
        row.score=result.winner===0?1:result.winner<0?.5:0
        rows.push(row)
      }
    }
  }
  put(prefix+'probe-'+i,rows)
  console.log('diagnostics',i)
}
const lean=process.argv.includes('--lean')||workerData?.lean
const prefix=lean?'lean-':''
if(isMainThread){
  await workers(new URL(import.meta.url),Array.from({length:8},(_,i)=>i).filter(i=>!exists(prefix+'probe-'+i)).map(i=>({i,lean})),Number(process.argv[2]||3))
}else{
  const {i}=workerData
  for(let j=0;!exists('year-'+i+'-500')&&j<600;j++)await new Promise(r=>setTimeout(r,1000))
  await probe(i)
}