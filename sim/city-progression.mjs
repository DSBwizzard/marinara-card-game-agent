// Run with Node 24 from the Aces High repository root. Offline, synthetic profiles only.
// node sim/city-progression.mjs [number of cities] [output directory] [workers] [probe batch, 0 or 1]
// Run both batches in the same directory. Choose a fresh directory if the rules change.
// Each branch of a checkpoint uses the same fresh deals and both starting orders.
import {Worker,isMainThread,workerData} from 'node:worker_threads'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {cards,validDeck,foundation,expansion,golden} from '../src/cards.js'
import {opponents,starter,houseEdge} from '../src/decks.js'
import {collection,grant,firstReward,winDust,lossDust,dustExtras,canUse,canCraft,craft} from '../src/collection.js'
import {notice} from '../src/discovery.js'
import {price} from '../src/rarity.js'
import {visit,buy,canBuy,buyPack} from '../src/counter.js'
import {booster} from '../src/booster.js'
import {haunts,visitors} from '../src/visitors.js'
import {generate} from '../src/random-deck.js'
import {review,change} from '../src/generator.js'
import {mechanics} from '../src/mechanics.js'
import {auditDeck,preservesSupport} from '../src/activation.js'
import {battle} from '../src/sparring.js'
import {seat} from '../src/encounter.js'
import * as habits from './rival-habits.mjs'
// Add "habits" as the last argument for the comparison arm. Keep runs separate.
const personal=workerData?.variant==='habits'
const ids=Object.keys(haunts),starts=[starter,houseEdge],times=[0,10,25,50,100,200]
const rivals=Object.keys(opponents).filter(k=>k!=='L1')
const skill=['Casual','Standard','Hard','Expert']
const levels={M1:2,M2:3,M3:2,M4:3,M5:2,M6:1,M7:1,F19:3,F20:2,F22:2,F24:1,F26:2}
const style={M1:1,M2:0,M3:0,M4:0,M5:1,M6:2,M7:2,F19:1,F20:0,F22:1,F24:1,F26:2}
function stream(seed){
  let s=seed>>>0
  return ()=>{
    s=(s+0x6d2b79f5)|0
    let x=Math.imul(s^s>>>15,s|1)
    x^=x+Math.imul(x^x>>>7,x|61)
    return ((x^x>>>14)>>>0)/4294967296
  }
}
const pick=(a,r)=>a[Math.floor(r()*a.length)]
const odd=r=>(Math.floor(r()*4294967296)|1)>>>0
const mix=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const level=(p,d,age=p.games)=>skill[Math.max(seat(opponents[d.key]).difficulty==='Hard'?2:1,Math.min(levels[p.id],1+(age>=20)+(age>=60)))]
const info=(d,mode)=>seat(opponents[d.key],mode)
const legal=(p,d)=>validDeck(d.list)&&canUse(p.c,d.list)&&!!d.list[d.lead]
const entries=d=>Object.entries(d.list).filter(([k])=>cards[k].type!=='Ace')
const shared=(a,b)=>entries(a).reduce((v,[k,n])=>v+Math.min(n,b.list[k]||0),0)
const size=d=>entries(d).reduce((v,[,n])=>v+n,0)
const apart=(a,b)=>Math.max(size(a),size(b))-shared(a,b)
const signature=k=>({key:k,lead:opponents[k].form,list:opponents[k].list,won:0,games:0,edits:0})
function pack(p,set){
  const {pack,full}=booster(set,p.rng)
  for(const k of pack)grant(p.c,k,full===k)
}
function person(id,seed){
  // Pending starter provides only the four free Aces. The authored cards
  // replace the human starter, sharing copies across this NPC's lists.
  const c=collection({free:false,wins:{},starter:'pending'})
  const decks=opponents[id]?[signature(id)]:['A','B'].map(v=>signature(id+v))
  const p={id,c,decks,rng:stream(seed),games:0,wins:0,gifts:new Set(),observed:{},fromAI:new Set(),
    sets:opponents[id]?foundation:expansion,edits:0,attempts:0,builds:0,failed:0,
    bought:0,paidPacks:0,crafted:0,experiment:style[id],used:[],trade:0}
  for(const d of decks)for(const [k,n] of entries(d)){
    while((c.copies[k]||0)<n)grant(c,k)
  }
  for(const d of decks)assert.ok(legal(p,d))
  pack(p,foundation);pack(p,expansion)
  if(personal)habits.initialize(p)
  return p
}
function select(p,rng){
  // Keep regular opponents in circulation and give new decks table time.
  const dice=rng(),roll=dice<.65?rng():0
  const choice=personal&&habits.drawRotation(p,dice,roll)
  if(choice)return choice
  if(dice<.65)return p.decks[Math.floor(roll*p.decks.length)]
  return p.decks.reduce((a,b)=>(a.won+2)/(a.games+4)>=(b.won+2)/(b.games+4)?a:b)
}
let career=0,checks=0
function play(a,b,seed,first,levelA,levelB,observe=false){
  const watcher=observe&&personal?habits.observer():null
  const result=battle([a.list,b.list],seed,first,undefined,false,false,undefined,watcher?.commit,[info(a,levelA),info(b,levelB)])
  if(watcher)result.pairs=watcher.pairs
  return result
}
const opponent=d=>seat(opponents[d.key]).difficulty
function settle(p,d,other,otherDeck,result,i){
  const c=p.c,r=p.rng
  p.games++;d.games++
  const won=result.winner===i
  p.used.push([d.lead,!!d.key,d.edits,won])
  if(personal&&other)habits.observe(p,result.pairs[1-i],result.winner===1-i,result.sides[1-i].plays)
  // The simulator records public plays only, including the starting team.
  for(const k of new Set(result.sides[1-i].plays)){
    if(!cards[k]||!price(k))continue
    notice(c,k)
    if(other){
      p.fromAI.add(k)
      p.observed[k]=(p.observed[k]||0)+(won?1:2)
    }
  }
  if(result.winner<0)return
  c.shop.played++
  c.dust+=won?winDust:lossDust
  if(won){
    p.wins++;d.won++
    if(other&&otherDeck.key&&!p.gifts.has(otherDeck.key)){
      for(const k of firstReward(otherDeck.key))grant(c,k)
      p.gifts.add(otherDeck.key)
    }
    const set=other?.sets??foundation
    pack(p,set);pack(p,set)
  }
  dustExtras(c)
  if(c.shop.played>=3){
    visit(c,1,r)
    const candidates=c.shop.stock.filter(i=>canBuy(c,i)&&!c.copies[i.k]&&!i.full)
    const score=k=>(p.observed[k]||0)+(cards[k].legendary?3:0)
    candidates.sort((a,b)=>score(b.k)-score(a.k))
    if(candidates.length&&buy(c,candidates[0]))p.bought++
    if(c.dust>=[1700,900,300][p.experiment]&&buyPack(c,r()<.5?foundation:expansion,r))p.paidPacks++
  }
}
function screen(p,d,old,n=3){
  // Small candidate screen, disjoint from starter reporting. Prefer a tie
  // on a targeted mechanical change. No simulated trial generates rewards.
  const mode=level(p,d),r=p.rng
  const sample=mix(rivals.filter(k=>k!==d.key),r).slice(0,n)
  let w=0,base=0
  for(const k of sample){
    const enemy=signature(k),seed=odd(r)
    for(const first of [0,1]){
      const win=list=>{checks++;return Number(play(list,enemy,seed,first,mode,opponent(enemy)).winner===0)}
      w+=win(d)
      if(old)base+=win(old)
    }
  }
  return old?w>=base:w>=Math.ceil(n*2*.375)
}
// Matched comparisons against ordinary and special rivals, independent
// of the starter benchmarks. Stop only when passing is impossible.
function qualify(p,d,ref,kind){
  const edit=kind==='edit',n=edit?3:6,delta=kind==='add'?0:1
  const sample=mix(rivals.filter(k=>k!==ref.key),p.rng).slice(0,n)
  let count=0,gain=0
  const wins=[0,0]
  for(const k of sample){
    const enemy=signature(k),seed=odd(p.rng)
    for(const first of [0,1]){
      const test=x=>{
        checks++
        const outcome=play(x,enemy,seed,first,level(p,x),opponent(enemy)).winner
        return outcome===0?1:outcome<0?.5:0
      }
      const score=test(d)
      wins[first]+=score
      gain+=score-test(ref)
      count++
    }
    const remaining=2*n-count
    if(gain+remaining<delta||(!edit&&(wins[0]+wins[1]+remaining<n||Math.min(...wins)+remaining/2<2)))return false
  }
  return true
}
function adjust(p,d){
  const c=p.c
  const options=review({form:d.lead,list:d.list},{baseOnly:false,weights:personal?habits.weight(p,d.lead):undefined})
    .filter(t=>c.seen.includes(t.to)&&(!d.key||info(d).prizes||!mechanics[t.to].offers.includes('prizeExchange')))
  const value=t=>t.score+(personal?habits.swapBonus(p,d,t):Math.min(3,(p.observed[t.to]||0)*.5))
  options.sort((a,b)=>value(b)-value(a))
  for(const t of options.slice(0,10)){
    const n=Math.min(t.count,1+Number(p.experiment===2)),need=Math.max(0,(d.list[t.to]||0)+n-(c.copies[t.to]||0))
    if(need&&(!canCraft(c,t.to)||price(t.to).craft*need>c.dust))continue
    const trial={...d,list:change(d.list,t.from,t.to,n)}
    if(!preservesSupport(auditDeck(d.list),auditDeck(trial.list)))continue
    for(let i=0;i<need;i++){craft(c,t.to);p.crafted++}
    assert.ok(legal(p,trial))
    p.attempts++
    if(personal?qualify(p,trial,d,'edit'):screen(p,trial,d)){
      d.list=trial.list;d.edits++;p.edits++
      if(personal)habits.recordSwap(p,d,t)
      if(p.fromAI.has(t.to))p.trade++
    }
    break
  }
}
function build(p){
  if(!personal&&p.decks.length>=4)return
  const r=p.rng,c=p.c
  const eligible=Object.keys(c.copies).filter(k=>c.copies[k]&&cards[k].legendary&&cards[k].hp&&
    !golden.includes(k)&&!p.decks.some(d=>d.lead===k))
  if(!eligible.length)return
  if(personal)return habits.explore(p,eligible,{apart,legal,seed:()=>odd(r),judge:(d,ref,kind)=>qualify(p,d,ref,kind)})
  p.builds++
  const score=k=>Math.min(3,c.copies[k])+.55*Math.min(6,p.observed[k]||0)+r()*3
  const ranking=eligible.map(k=>[k,score(k)]).sort((a,b)=>b[1]-a[1])
  for(const [lead] of ranking.slice(0,2)){
    if(c.copies[lead]===1&&canCraft(c,lead)){craft(c,lead);p.crafted++}
    const draft=generate({seed:odd(r),available:c.copies,lead,explore:Math.floor(3*r())})
    if(draft.warnings.length)continue
    const d={lead,list:draft.list,won:0,games:0,edits:0}
    assert.ok(legal(p,d))
    if(p.decks.some(other=>apart(d,other)<12))continue
    if(!screen(p,d,null,4))continue
    p.decks.push(d)
    return
  }
  p.failed++
}
function snapshot(p){
  for(const d of p.decks)assert.ok(legal(p,d))
  const keys=Object.keys(p.c.copies).filter(k=>p.c.copies[k])
  const total=o=>Object.values(o).reduce((a,b)=>a+b,0)
  return {id:p.id,games:p.games,wins:p.wins,seen:p.c.seen.length,own:keys.length+4,copies:total(p.c.copies),legends:keys.filter(k=>cards[k].legendary).length,art:total(p.c.fullArt),
    dust:p.c.dust,edits:p.edits,attempts:p.attempts,builds:p.builds,failed:p.failed,bought:p.bought,paidPacks:p.paidPacks,
    crafted:p.crafted,aiSeen:p.fromAI.size,seenEdits:p.trade,recent:p.used.slice(-12),
    ...personal?habits.metrics(p):{},
    decks:p.decks.map(d=>({...d,mode:level(p,d),initial:level(p,d,0)}))}
}
function simulate(run,folder){
  const file=join(folder,'life-'+run+'.json')
  if(existsSync(file))return
  const r=stream(73001+run*917),seed=odd(r)
  const city=Object.fromEntries(ids.map(id=>[id,person(id,odd(r))]))
  const life={},pairings={}
  let playerWins=0
  const start=performance.now()
  function snapshotAll(t){
    life[t]=Object.values(city).map(snapshot)
    writeFileSync(join(folder,'current-'+run+'.json'),JSON.stringify({life,playerWins,pairings,career,checks,ms:performance.now()-start}))
  }
  snapshotAll(0)
  for(let t=1;t<=times.at(-1);t++){
    const roster=visitors({seed,time:t-1})
    const playerFace=pick(ids,r)
    const rooms=mix(Object.values(roster),r).slice(0,3)
    const games=[[playerFace,null],...rooms.map(row=>mix(row.filter(id=>id!==playerFace),r).slice(0,2))]
    assert.equal(new Set(games.flat().filter(Boolean)).size,7)
    for(const [id,other] of games){
      const p=city[id],q=city[other]
      const a=select(p,r),b=q?select(q,r):{list:starts[(t+run)%2]}
      const result=play(a,b,odd(r),Number(r()<.5),level(p,a),q?level(q,b):'Standard',!!q)
      career++
      if(!q&&result.winner===1)playerWins++
      if(q){const k=[id,other].sort().join('-');pairings[k]=(pairings[k]||0)+1}
      settle(p,a,q,b,result,0)
      if(q)settle(q,b,p,a,result,1)
      for(const [self,d] of q?[[p,a],[q,b]]:[[p,a]]){
        if(self.games%(5-self.experiment)===0)adjust(self,d)
        if(self.games%(20-5*self.experiment)===0)build(self)
      }
    }
    if(times.includes(t))snapshotAll(t)
  }
  const data={life,playerWins,pairings,career,checks,ms:performance.now()-start}
  writeFileSync(file,JSON.stringify(data))
  console.log('city',run,career,'career duels',checks,'trial games',Math.round(data.ms/1000)+'s')
}
function test(run,folder,batch){
  let probes=0
  const file=join(folder,(batch?'repeat-':'probe-')+run+'.json')
  if(existsSync(file))return
  const {life}=JSON.parse(readFileSync(join(folder,'life-'+run+'.json')))
  const results={},cache=new Map()
  for(const t of times)results[t]=life[t].map((p,index)=>{
    const rng=stream(323985209+run*1087+index*239+batch*54127091)
    const base=life[0][index]
    const data=[]
    for(let j=0;j<5;j++){
      const dice=rng(),roll=rng(),sample=d=>select(d,(()=>{let i=0;return ()=>[dice,roll][i++]})())
      const d=sample(p),orig=sample(base),seed=odd(rng)
      for(const [s,list] of starts.entries())for(const first of [0,1]){
        function win(d,mode){
          const key=[p.id,JSON.stringify(d.list),mode,s,seed,first].join(':')
          if(!cache.has(key)){
            const outcome=play(d,{list},seed,first,mode,'Standard').winner
            probes++;cache.set(key,outcome===0?1:outcome===1?0:.5)
          }
          return cache.get(key)
        }
        const actual=win(d,d.mode),noSkill=win(d,d.initial)
        const old=win(orig,level(p,orig,p.games)),untouched=win(orig,orig.mode)
        data.push({s,first,lead:d.lead,mode:d.mode,added:!d.key,actual,noSkill,old,untouched})
      }
    }
    return {id:p.id,data}
  })
  writeFileSync(file,JSON.stringify({probes,results}))
  console.log('city',run,probes,'starter games')
}
if(isMainThread){
  const [n='8',folder='.playtest/city-study',workers='8',batch='0',variant='base']=process.argv.slice(2)
  assert.ok(['base','habits'].includes(variant))
  assert.ok(['0','1','both'].includes(batch))
  mkdirSync(folder,{recursive:true})
  for(let i=0;i<Number(n);i++){
    const f=join(folder,'life-'+i+'.json')
    if(existsSync(f))assert.equal(!!JSON.parse(readFileSync(f)).life[0][0].likes,variant==='habits','Use separate result directories')
  }
  const queue=Array.from({length:+n},(_,run)=>run)
  async function job(){
    while(queue.length){
      const run=queue.shift()
      await new Promise((ok,fail)=>{
        const w=new Worker(new URL(import.meta.url),{workerData:{run,folder,batch,variant}})
        w.on('error',fail)
        w.on('exit',code=>code?fail(Error('City worker '+code)):ok())
      })
    }
  }
  await Promise.all(Array.from({length:+workers},job))
}else{
  const {run,folder,batch}=workerData
  if(batch!=='1')simulate(run,folder)
  if(batch!=='1')test(run,folder,0)
  if(batch!=='0')test(run,folder,1)
}
