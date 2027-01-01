// Controlled careers use the same champion pool snapshots and schedules
// for all four policies. No game apps, saves, or online services involved.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {Worker,isMainThread,workerData} from 'node:worker_threads'
import {starter,houseEdge,opponents} from '../src/decks.js'
import {seat} from '../src/encounter.js'
import {battle} from '../src/sparring.js'
import {visitors,haunts} from '../src/visitors.js'
import {drawRotation} from './rival-habits.mjs'
import {mind,lesson,loadPilot} from './tactical-learning.mjs'
import assert from 'node:assert/strict'
export const arms=['A','B','C','D'],times=[0,10,25,50,100,200,500],ids=Object.keys(haunts)
export const folder='.playtest/tactics',starts=[starter,houseEdge]
export const load=(f)=>JSON.parse(readFileSync(join(folder,f+'.json')))
export const source=i=>JSON.parse(readFileSync('.playtest/city-habits/life-'+i+'.json'))
export const put=(f,data)=>writeFileSync(join(folder,f+'.json'),JSON.stringify(data))
export const exists=f=>existsSync(join(folder,f+'.json'))
export const path=(i,t)=>'year-'+i+'-'+t
export function stream(seed){
  let s=seed>>>0
  return ()=>{s=(s+0x6d2b79f5)|0
    let x=Math.imul(s^s>>>15,s|1)
    x^=x+Math.imul(x^x>>>7,x|61)
    return ((x^x>>>14)>>>0)/4294967296}
}
const pick=(a,r)=>a[Math.floor(r()*a.length)]
export const odd=r=>(Math.floor(r()*4294967296)|1)>>>0
const mix=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function select(p,rng){
  const dice=rng(),roll=dice<.65?rng():0
  const choice=drawRotation(p,dice,roll)
  if(choice)return choice
  if(dice<.65)return p.decks[Math.floor(roll*p.decks.length)]
  return p.decks.reduce((a,b)=>(a.won+2)/(a.games+4)>=(b.won+2)/(b.games+4)?a:b)
}
export function match(a,b,seed,first,brains,names,pilot,train,overrides){
  const m=(pilot.lesson||lesson)(brains,names,pilot,!train,overrides)
  const result=battle([a.list,b.list],seed,first,m.pilot,false,false,undefined,train?m.commit:undefined,
    [seat(opponents[a.key],a.mode),seat(opponents[b.key],b.mode)])
  if(train)m.settle(result.winner)
  return {score:result.winner===0?1:result.winner===1?0:.5,end:result.end,turns:result.turns,samples:m.samples}
}
export async function pool(url,items,workers){
  mkdirSync(folder,{recursive:true})
  async function work(){
    while(items.length){
      const data=items.shift()
      await new Promise((ok,fail)=>{
        const w=new Worker(url,{workerData:data})
        w.on('error',fail)
        w.on('exit',code=>code?fail(Error('worker '+code)):ok())
      })
    }
  }
  await Promise.all(Array.from({length:workers},work))
}
export async function city(i,options={}){
  return simulate(i,options.arms||arms,options.pilot||await loadPilot(),options.mind||mind,options.put||put)
}
function simulate(i,arms,withBias,mind,put){
  const base=source(i)
  const profiles=t=>Object.fromEntries(base.life[Math.min(t,200)].map(p=>[p.id,p]))
  const caps=profiles(200),r=stream(73001+i*917),seed=odd(r)
  let pool=profiles(0)
  const players=Object.fromEntries(ids.map(id=>[id,{n:0}]))
  const records=Object.fromEntries(arms.map(a=>[a,{brains:Object.fromEntries(ids.map(id=>[id,mind(a)])),points:0,
    received:0,viewed:0,public:0,byRival:Object.fromEntries(ids.map(id=>[id,blank()]))}]))
  function blank(){return {games:0,plays:0,attack:0,wide:0,exposed:0,charged:0,injured:0,aces:0,stack:0,reserve:0}}
  function log(z,samples){
    z.games++
    z.plays+=samples.length
    for(const {context:[type,flags]} of samples){
      if(type===0){z.attack++;z.wide+=+flags[2];z.exposed+=+flags[7];z.charged+=+flags[1];z.injured+=+flags[0]}
      if(type===1){z.aces++;z.stack+=+flags[1];z.reserve+=+flags[2]}
    }
  }
  const start=performance.now(),games={}
  function save(t){
    for(const id of ids){
      const n=players[id].n
      if(t<=200)assert.equal(n,profiles(t)[id].games)
      for(const arm of arms)if(arm!=='A')assert.equal(records[arm].brains[id].games,n)
    }
    if(t===200)assert.deepEqual(games,base.pairings)
    put(path(i,t),{records,t,i,elapsed:performance.now()-start,players,games})
    console.log('checkpoint',i,t,Math.round((performance.now()-start)/1000)+'s')
  }
  function current(id){
    const d=select(pool[id],r)
    const level=players[id].n,cap=caps[id].decks.find(x=>x.key!=='M4A').mode
    const mode=cap==='Expert'&&level>=60?'Expert':d.initial==='Hard'||(cap!=='Standard'&&level>=20)?'Hard':'Standard'
    return {...d,mode}
  }
  for(const id of ids)odd(r)
  save(0)
  for(let t=1;t<=500;t++){
    const roster=visitors({seed,time:t-1}),playerFace=pick(ids,r)
    const rooms=mix(Object.values(roster),r).slice(0,3)
    const lineup=[[playerFace,null],...rooms.map(row=>mix(row.filter(id=>id!==playerFace),r).slice(0,2))]
    assert.equal(new Set(lineup.flat().filter(Boolean)).size,7)
    for(const [id,other] of lineup){
      const a=current(id),b=other?current(other):{list:starts[(t+i)%2]}
      const deal=odd(r),first=Number(r()<.5)
      if(other){const k=[id,other].sort().join('-');games[k]=(games[k]||0)+1}
      for(const arm of arms){
        const z=records[arm],left=z.brains[id],right=other?z.brains[other]:null
        const data=match(a,b,deal,first,[left,right],[id,other||'player'],withBias,true)
        if(!other)z.points+=data.score
        log(z.byRival[id],data.samples[0])
        if(other)log(z.byRival[other],data.samples[1])
        z.received+=data.samples[0].length+(other?data.samples[1].length:0)
        z.viewed+=data.samples[1].length+(other?data.samples[0].length:0)
        if(!other)z.public+=data.samples[1].length
      }
      players[id].n++
      if(other)players[other].n++
    }
    if(times.includes(t)){save(t);pool=profiles(t)}
  }
}
