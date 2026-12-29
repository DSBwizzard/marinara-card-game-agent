// Play every distinct pair, changing only turn order between the two games of a deal.
import {availableParallelism} from 'node:os'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {mkdirSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {beforeReview} from './before-review.mjs'
import {field as currentField} from './field.mjs'
import {lastOriginalRules,previousLists} from '../src/decks.js'
import {battle} from './duel.mjs'
import {cards} from '../src/cards.js'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'

const flags=isMainThread?process.argv.slice(6):workerData.flags
const previousListsOnly=flags.includes('--rulings-decks')
const prior=previousListsOnly||flags.includes('--before-review')
const field=prior?Object.fromEntries(Object.entries(currentField).map(([id,d])=>
  [id,previousListsOnly&&lastOriginalRules[id]===5?{...d,list:previousLists[id]}:beforeReview[id]??d])):currentField
const ids=Object.keys(field)
const previousRulings=flags.includes('--previous-rulings')
if(isMainThread){
  const [rounds=20,extra=6,offset=72501]=process.argv.slice(2,5).map(Number)
  const tag=process.argv[5]||'final'
  if(flags.some(f=>!['--rulings-decks','--previous-rulings','--before-review'].includes(f))||tag==='final'&&flags.length)throw Error('Use a named comparison run and known flags')
  if(!/^[a-z0-9-]+$/.test(tag))throw Error('Invalid run')
  if(![rounds,extra,offset].every(n=>Number.isSafeInteger(n)&&n>0))throw Error('Expected positive integers')
  const tasks=[]
  for(const [i,a] of ids.entries())for(const b of ids.slice(i+1)){
    for(let r=0;r<rounds+extra;r++){
      const seed=(Math.imul(offset+tasks.length,2654435761)*2+1)>>>0
      // Alternate the physical seat as well as replaying both turn orders.
      tasks.push({a:r%2?b:a,b:r%2?a:b,seed,other:r>=rounds})
    }
  }
  const n=Math.min(7,availableParallelism()),groups=Array.from({length:n},()=>[])
  tasks.forEach((t,i)=>groups[i%n].push(t))
  const results=await Promise.all(groups.map((tasks,index)=>new Promise((resolve,reject)=>{
    new Worker(new URL(import.meta.url),{workerData:{tasks,index,flags}}).on('message',resolve).on('error',reject)
  })))
  const rows=results.flat().sort((x,y)=>x.seed-y.seed)
  const dir=tag==='final'?'output/battles/current':'.playtest/'+tag
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'/games.json.gz',gzipSync(JSON.stringify({ids,rounds,extra,offset,rows,field,previousRulings})))
  console.log(rows.length,'paired deals,',rows.reduce((n,r)=>n+r.games.length,0),'complete games')
}else{
  function play({a,b,seed,other},first){
    const ids=[a,b],policy=other?foil:think
    let duo=false,cheered=false,spotter=false,backspin=false,aceChoices=0,benchChoices=0,large=0,ends=0,maxHand=0,over10=0
    const duoSide=ids.indexOf('M3A')
    const liftingSide=ids.indexOf('M4B')
    const safariSide=ids.indexOf('M5A')
    let expeditions=0,repeatedNames=0
    function pilot(g){
      if(previousListsOnly)g.previousList=true
      const action=policy(g)
      const p=g.players[g.side]
      if(g.side===duoSide){
        const pair=p.b.slice(0,2).map(u=>u?.key)
        if(pair.includes('M3')&&pair.includes('RQ')){
          duo=true
          if(action.type==='cheer')cheered=true
        }
      }
      if(g.side===liftingSide){
        if(action.type==='activate'&&g.choice?.title==='Spotter')spotter=true
        const actor=p.b[action.from]
        if(action.type==='move'&&actor.key==='M4B'&&actor.lifted===g.turn&&action.n===1)backspin=true
      }
      if(g.side===safariSide&&action.type==='move'&&p.b[action.from].key==='M5'&&action.n===1){
        const names=p.b.slice(2).filter(Boolean).map(u=>cards[u.key].name)
        expeditions++
        if(new Set(names).size<names.length)repeatedNames++
      }
      if(action.type==='end'){
        const hand=g.players[g.side].hand.length
        ends++
        if(hand>7)large++
        if(hand>10)over10++
        maxHand=Math.max(maxHand,hand)
      }
      if(action.type==='findAce')aceChoices++
      if(action.type==='bringIn')benchChoices++
      if(p.assembly&&(p.b.some(u=>u&&cards[u.key].golden)||cards[action.key]?.golden||
          ['put','stake'].includes(action.type)&&cards[action.pick]?.golden))throw Error('Spent a Golden piece')
      return action
    }
    const {winner,end,turns,firstKO,sides}=battle(ids.map(id=>field[id].list),seed,first,pilot,false,previousRulings)
    return {first,winner,end,turns,firstKO,duo,cheered,spotter,backspin,expeditions,repeatedNames,aceChoices,benchChoices,maxHand,large,ends,over10,
      sides:sides.map(({front,dry,early,plays},i)=>({
        featured:front.includes(field[ids[i]].form||'L1'),dry,early,volunteer:plays.filter(k=>k==='ED5').length
      }))}
  }
  const rows=[]
  for(const task of workerData.tasks){
    const games=[]
    for(const first of [0,1]){
      try{games.push(play(task,first))}
      catch(error){console.error(task,first);throw error}
    }
    rows.push({...task,games})
    if(!workerData.index&&rows.length%500===0)console.log(rows.length,'of',workerData.tasks.length,'deals on worker 1')
  }
  parentPort.postMessage(rows)
}
