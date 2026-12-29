// Golden C diagnosis. Each worker owns a separate registry. The source
// probes in gym-policy.mjs transform only that worker's in-memory module, never app files.
import {Worker,workerData,isMainThread,parentPort} from 'node:worker_threads'
import {install,thirdAce,combined} from './gym-policy.mjs'
import {availableParallelism} from 'node:os'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {opponents,previousLists} from '../src/decks.js'
import {cards,validDeck} from '../src/cards.js'
import {change} from '../src/deck-swap.js'

const variants={
  live:['Current Gym Leader'],
  noTraining:['Disable Training Partner',{off:true}],
  noBias:['Remove the game bot’s preference for charging Gym Leader',{bias:0}],
  rush:['Increase the game bot’s charging preference from 22 to 65',{bias:65}],
  forceThird:['Prioritize the third Ace with an attacking partner ready',{third:true}],
  aimGear:['Prefer Equipment on Gym Leader, Straps on her partner',{gear:true}],
  safeThird:['Two Bracer → Second Chance plus the ready-partner pilot',{third:true,swap:[['GS1','G5',2]]}],
  trainersThird:['Rack Attendant and Second Chance plus the ready-partner pilot',{third:true,swap:[['S7','P4C2',2],['GS1','G5',2]]}],
  djThird:['Two Combo Breaker → Music DJ plus the ready-partner pilot',{third:true,swap:[['S7','S9',2]]}],
  stepSafe:['Stepped Training Partner with two Second Chance',{step:true,threshold:2,swap:[['GS1','G5',2]]}],
  stepSafeThird:['Stepped Training Partner, two Second Chance, prioritize third Ace with a ready partner',combined],
  step:['Training Partner grants 10 at two Aces and 20 at three',{step:true,threshold:2}],
  stepThird:['Stepped Training Partner plus the ready-partner pilot',{step:true,threshold:2,third:true}],
  two:['Training Partner at two Aces, other cards still require three',{threshold:2}],
  bulk:['Give Gym Leader 20 extra HP',{hp:20}],
  noRecoil:['Remove Heavy Set recoil',{recoil:false}],
  noLeader:['Replace all three Gym Leaders with Stunt Double',{swap:[['M4C','F02',3]]}],
  rack:['Two Combo Breaker → Rack Attendant',{swap:[['S7','P4C2',2]]}],
  reserve:['Two Rally → Restore Backup',{swap:[['ES1','EC1',2]]}],
  dj:['Two Combo Breaker → Music DJ',{swap:[['S7','S9',2]]}],
  draw:['Two Rally → Refill',{swap:[['ES1','E1',2]]}],
  drawOne:['Two Combo Breaker → Redline Courier',{swap:[['S7','F03',2]]}],
  protection:['Two Bracer → Second Chance',{swap:[['GS1','G5',2]]}],
  padding:['Two Bracer → Padding',{swap:[['GS1','G2',2]]}],
  feedback:['Two Bracer → Haptic Feedback',{swap:[['GS1','GS4',2]]}],
  surge:['Two Bracer → Surge',{swap:[['GS1','G4',2]]}],
  cache:['Two Bracer → Offline Cache',{swap:[['GS1','GC3',2]]}],
  find:['One Wild shot and one Typing Indicator → two Recruit',{swap:[['E5','E2',1],['G8','E2',1]]}],
  trainers:['Two Combo Breaker → Rack Attendant, two Bracer → Second Chance',{swap:[['S7','P4C2',2],['GS1','G5',2]]}],
  gearDraw:['Two Rally → Refill, two Bracer → Second Chance',{swap:[['ES1','E1',2],['GS1','G5',2]]}]
}
const folder='output/battles/seven'
const confirm=isMainThread?process.argv.includes('--field'):workerData.confirm
const out=confirm?'output/battles/training/controls':folder+'/gym'
const samples=confirm?JSON.parse(gunzipSync(readFileSync('output/battles/training/official.json.gz'))).rows
  .filter(r=>r.decks.includes('M4C')).map(r=>{
    const seat=r.decks.indexOf('M4C')
    return {...r,seat,op:r.decks[1-seat]}
  }):['games','confirmation'].flatMap(file=>JSON.parse(gunzipSync(readFileSync(folder+'/official-'+file+'.json.gz'))).rows.filter(r=>r.id==='M4C'))
async function trial(label){
  const [description,cfg={}]=variants[label]
  const verify=install(cfg)
  if(cfg.off)cards.M4C.trigger=''
  if(cfg.hp)cards.M4C.hp+=cfg.hp
  if(cfg.recoil===false)cards.M4C.moves[0].effect=''
  const {battle}=await import('./duel.mjs'),{choose,trainPartner}=await import('../src/mari.js'),{foil}=await import('./foil.mjs')
  const {legal,moveFor}=await import('../src/duel.js')
  verify()
  const list=(cfg.swap??[]).reduce((d,args)=>change(d,...args),previousLists.M4C)
  assert.ok(validDeck(list))
  function play({seed,op,seat,other,results,games},order,fresh){
    const f={},opponent=opponents[op].list
    const live=other?foil:choose
    function pilot(g){
      if(!cfg.step&&!cfg.threshold)g.previousTraining=true
      const p=g.players[seat],i=p.b.findIndex(u=>u?.key==='M4C')
      const mari=p.b[i],partner=i>=0&&i<2?p.b[1-i]:null
      const active=i>=0&&i<2,n=mari?.energy.length??0
      if(mari)f.field=1
      if(active){
        f.active=1
        if(n>=1)f.first=1
        if(n>=2)f.second=1
        if(n>=3)f.third=1
        if(mari.gear)f.equipped=1
        if(n>=3&&partner)f.partner=1
      }
      let a=live(g)
      if(g.side!==seat)return a
      thirdAce(g,f)
      if(cfg.third)a=trainPartner({...g,previousTraining:false},a)
      if(a.type==='play'&&active&&cards[a.key].type==='Equipment'&&cfg.gear){
        const to=a.key==='P4CG'?1-i:i
        a=legal(g).find(m=>m.type==='play'&&m.key===a.key&&m.to===to)??a
      }
      if(a.type==='play'&&cards[a.key].type==='Ace'&&active&&n===2&&a.to!==i)f.divert=1
      if(a.type==='move'){
        const m=moveFor(g,a).move,u=p.b[a.from]
        if(m.amount&&active&&a.from!==i){
          if(n>=2)f.besideTwo=1
          if(n>=3)f.besideThree=1
          if(n>=(cfg.threshold??3)&&!cfg.off)f.assist=1
        }
        if(u.key==='M4C'){
          if(m.kind==='Heavy Set')f.heavy=1
          if(m.kind==='Max Out'){
            f.max=1
            if(u.gear)f.maxGear=1
          }
        }
      }
      return a
    }
    const r=battle(seat?[opponent,list]:[list,opponent],seed,order^seat,pilot)
    const win=+(r.winner===seat)
    if(confirm&&label==='stepSafeThird'){
      const recorded=games[order^seat]
      assert.equal(win,+(recorded.winner===seat))
      assert.equal(r.turns,recorded.turns)
      assert.equal(!!f.assist,!!recorded.sides[seat].special)
    }
    if(!confirm&&!fresh&&label==='live'){
      assert.equal(win,results[0][order].win)
      assert.equal(+!!f.assist,results[0][order].special)
      assert.equal(r.turns,results[0][order].turns)
    }
    return {order,win,draw:+(r.winner<0),turns:r.turns,...f}
  }
  const seen=new Set(samples.map(t=>t.seed))
  const pairs=[]
  for(const fresh of (confirm?[false]:[false,true]))for(const [i,task] of samples.entries()){
    const seed=fresh?(Math.imul(12101001+i,2654435761)*2+1)>>>0:task.seed
    if(fresh)assert.ok(!seen.has(seed))
    seen.add(seed)
    pairs.push({op:task.op,other:task.other,seed,seat:task.seat,fresh:confirm?!!task.half:fresh,games:[0,1].map(order=>play({...task,seed},order,fresh))})
  }
  return {label,description,list,pairs}
}
if(isMainThread){
  const requested=process.argv.slice(2).filter(k=>!['--field','--verify'].includes(k))
  const controls=['live','step','protection','forceThird','stepThird','safeThird','stepSafe','stepSafeThird']
  const queue=requested.length?requested:confirm?controls:Object.keys(variants)
  assert.ok(queue.every(label=>Object.hasOwn(variants,label)))
  mkdirSync(out,{recursive:true})
  async function work(){
    while(queue.length){
      const label=queue.shift()
      const data=await new Promise((resolve,reject)=>{
        new Worker(new URL(import.meta.url),{workerData:{label,confirm}}).on('message',resolve).on('error',reject)
      })
      assert.equal(data.pairs.length,confirm?2208:1104)
      const file=out+'/'+label+'.json.gz'
      if(process.argv.includes('--verify'))assert.deepEqual(data,JSON.parse(gunzipSync(readFileSync(file))))
      else writeFileSync(file,gzipSync(JSON.stringify(data)))
      const games=data.pairs.flatMap(r=>r.games)
      console.log(label,games.length,...['win','assist','maxGear'].map(k=>(100*games.filter(g=>g[k]).length/games.length).toFixed(1)))
    }
  }
  await Promise.all(Array.from({length:Math.min(7,availableParallelism())},work))
}else parentPort.postMessage(await trial(workerData.label))
