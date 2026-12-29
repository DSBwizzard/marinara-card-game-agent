// Fresh paired deals using the same Gym Leader as the playable game.
import {availableParallelism} from 'node:os'
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {opponents,starter} from '../src/decks.js'
import {cards,validDeck,setOf,suits} from '../src/cards.js'
import {trainPartner,think} from '../src/mari.js'
import {foil} from './foil.mjs'
import {battle} from './duel.mjs'
import {moveFor,damage,unit,optionsFor} from '../src/duel.js'
import {signaturePlay} from './signature.mjs'

const ids=Object.keys(opponents)
const root='output/battles/training'
const args=isMainThread?process.argv.slice(2):workerData.args
const isolated=args.includes('--isolated'),opening=args.includes('--starter')
const rematch=args.includes('--rematch'),open=args.includes('--open')
const drafted=isolated||open
assert.ok([isolated,opening,rematch,open].filter(Boolean).length<=1)
const rounds=opening||rematch?192:drafted?48:96
const leader=id=>id==='Starter'?'L1':opponents[id].form
async function field(){
  const {generate}=await import('../src/random-deck.js')
  return Object.fromEntries(ids.map((id,index)=>{
    const lead=leader(id),base=opponents[id].list
    const available=Object.fromEntries(Object.keys(cards).filter(k=>setOf(k)===setOf(lead)).map(k=>[k,4]))
    const lists=drafted?Array.from({length:6},(_,i)=>{
      const restricted=!open||!opponents[id].variant
      const draft=generate({lead,available:restricted?available:undefined,seed:88815+i*ids.length+index})
      assert.deepEqual(draft.warnings,[])
      if(restricted)assert.ok(Object.keys(draft.list).every(k=>suits.includes(k)||setOf(k)===setOf(lead)))
      return draft.list
    }):[base]
    for(const list of lists)assert.ok(validDeck(list)&&list[lead])
    return [id,lists]
  }))
}

function run({group,lists}){
  // Isolate the two breakpoints, the cap, the multi-hit case and the Bench.
  const gym=unit('M4C'),actor=unit('F02')
  const g={side:0,turn:3,spent:[],players:[{b:[actor,gym]},{b:[unit('F03')]}]}
  for(const [n,bonus] of [0,0,10,20,20].entries()){
    gym.energy=Array(n).fill('♣')
    assert.equal(damage(g,0,0,0),30+bonus)
    assert.equal(damage(g,0,1,0),40+bonus)
  }
  g.players[0].b=[actor,null,gym]
  assert.equal(damage(g,0,0,0),30)
  function game({decks,seed,other,draft},first){
    let state,pending
    const stats=decks.map(()=>({}))
    const signals=decks.map((id,i)=>signaturePlay(id==='Starter'?'L1':id,i,2))
    // Only count attacks that hit for positive damage. Check the log after
    // resolution to distinguish them from misses and reductions to zero.
    function checkHit(){
      if(!pending)return
      const {start,side,flags}=pending
      if(state.log.slice(start).some(l=>l.side===side&&/ hit .+ for [1-9]/.test(l.text))){
        stats[side].hit=1
        for(const key of flags)stats[side][key]=1
      }
      pending=null
    }
    const pilot=g=>{
      state=g
      checkHit()
      const i=g.side,p=g.players[i]
      let a=(other?foil:think)(g)
      if(other&&decks[i]==='M4C')a=trainPartner(g,a)
      signals[i].watch(g,a)
      const id=decks[i],s=stats[i]
      if(g.side===g.turnSide&&!g.choice&&['F19','F24'].includes(id)){
        for(const j of [0,1])if(p.b[j]?.key===id&&p.b[1-j]){
          if(id==='F19'&&!s.wideMate&&optionsFor(p,1-j,g.turn).some(o=>o.move.each))s.wideMate=1
          if(id==='F24'&&[0,1].every(x=>p.b[x].hp<cards[p.b[x].key].hp))s.bothHurt=1
        }
      }
      if(id==='M4B'&&a.type==='activate'&&g.choice?.title==='Spotter')s.spot=1
      if(a.type==='move'){
        const u=p.b[a.from],mate=p.b[1-a.from],m=moveFor(g,a).move
        const flags=[],mixed=mate&&setOf(u.key)!==setOf(mate.key)
        if(mate?.key==='F19'&&m.each)s.wide=1
        if(u.key==='M4B'&&m.kind==='Personal Best')s.best=1
        if(u.key==='M5'&&m.effect==='expedition')s.expedition=1
        if(mixed)flags.push('mixed')
        if(u.gear&&setOf(u.gear)!==setOf(u.key))flags.push('gear')
        if(a.borrow!=null&&[u,p.b[a.borrow]].some(v=>setOf(v.key)!==setOf(mate.key)))flags.push('borrow')
        if(mate?.key==='M4C'&&mate.energy.length>=2){
          flags.push('training',mate.energy.length===2?'ten':'twenty')
          if(mixed)flags.push('crossTraining')
        }
        if(mate?.key==='M1C'&&mixed&&u.status.includes('Protected'))flags.push('crossCaptain')
        if(m.amount)pending={start:g.log.length,side:i,flags}
      }
      return a
    }
    const r=battle(decks.map(id=>lists[id][draft]),seed,first,pilot,true)
    checkHit()
    const sides=decks.map((id,i)=>{
      const {plays,front,dry,early}=r.sides[i]
      const s=stats[i]
      if(front.includes(leader(id)))s.front=1
      if(plays.some(k=>!suits.includes(k)&&setOf(k)!==setOf(leader(id))))s.import=1
      if(signals[i].result(r))s.special=1
      if(id==='M5A'&&r.log.some(l=>l.side===i&&l.text.replace(/^↳ /,'').startsWith('Field notes · '+cards.M5.name)))s.notes=1
      if(id==='M4C'){
        for(const l of r.log)if(l.side===i&&l.text.startsWith('Second Chance saved ')){
          s.saved=1
          if(l.text.includes(cards.M4C.name))s.savedGym=1
        }
        assert.ok(!s.training||s.special)
      }
      if(isolated||!opponents[id]?.variant)assert.ok(!s.mixed&&!s.gear&&!s.import)
      return {...s,dry,early,left:state.players[i].prizes.length}
    })
    return {first,winner:r.winner,end:r.end,turns:r.turns,firstKO:r.firstKO,sides}
  }
  return group.map(t=>({...t,games:[game(t,0),game(t,1)]}))
}

if(isMainThread){
  const lists=await field(),tasks=[]
  if(opening)lists.Starter=[starter]
  let pairs=opening?ids.map(id=>['Starter',id]):ids.flatMap((id,i)=>ids.slice(i+1).map(op=>[id,op]))
  if(rematch){
    // Recheck every base-set pair, plus all others over 60% in the first sweep.
    const {rows}=JSON.parse(gunzipSync(readFileSync(root+'/official.json.gz')))
    const wins={}
    for(const {decks,games} of rows){
      const key=decks.slice().sort().join('/')
      const count=wins[key]??={}
      for(const {winner} of games)if(winner>=0)count[decks[winner]]=(count[decks[winner]]??0)+1
    }
    pairs=pairs.filter(pair=>pair.every(id=>!opponents[id].variant)||
      Math.max(...Object.values(wins[pair.slice().sort().join('/')]))>=.6*192)
  }
  for(const [id,op] of pairs)for(let j=0;j<rounds;j++){
    const seat=j%2
    const seed=(Math.imul((rematch?18101001:opening?17101001:drafted?16101001:15101001)+tasks.length,2654435761)*2+1)>>>0
    tasks.push({seed,decks:seat?[op,id]:[id,op],other:j%6>=4,half:+(j>=rounds/2),draft:drafted?Math.floor(j/8):0})
  }
  assert.equal(new Set(tasks.map(t=>t.seed)).size,tasks.length)
  const groups=Array.from({length:Math.min(7,availableParallelism())},()=>[])
  tasks.forEach((t,i)=>groups[i%groups.length].push(t))
  const rows=(await Promise.all(groups.map(group=>new Promise((resolve,reject)=>{
    new Worker(new URL(import.meta.url),{workerData:{group,lists,args}}).on('message',resolve).on('error',reject)
  })))).flat().sort((a,b)=>a.seed-b.seed)
  assert.equal(rows.length,tasks.length)
  mkdirSync(root,{recursive:true})
  const name=rematch?'rematch':opening?'starter':open?'open':isolated?'isolated':'official'
  if(args.includes('--verify')){
    const old=JSON.parse(gunzipSync(readFileSync(root+'/'+name+'.json.gz')))
    assert.deepEqual(lists,old.lists)
    for(const [i,t] of rows.entries())assert.deepEqual(t,old.rows[i])
    console.log('Matched every archived result')
  }else writeFileSync(root+'/'+name+'.json.gz',gzipSync(JSON.stringify({lists,rows})))
  console.log(name,rows.length*2,'games,',rows.length,'independent deals')
}else parentPort.postMessage(await run(workerData))
