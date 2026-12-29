// Round robins on accepted decks only. A failed request leaves a bye.
// Run again after more rounds finish. Output is separate from draft selection.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {Worker,isMainThread,parentPort} from 'node:worker_threads'
import {battle} from '../src/sparring.js'
import {withGuest} from '../src/rival-generator.js'
import {legal,moveFor,triggerName} from '../src/duel.js'
import {cards} from '../src/cards.js'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'
const support=k=>['Utility','Equipment'].includes(cards[k].type)
function game(row,seed,order,regular){
  // Count legal opportunities once per turn and log distinct support names
  // drawn but unplayed over a whole game, including cards from the opener.
  const stats=row.map(()=>({turns:new Set(),double:new Set(),seen:new Set(),moves:0,leadMoves:0,
    ready:new Set(),marks:new Set(),files:new Set(),filePlays:new Set()}))
  const pilot=g=>{
    const a=(regular?think:foil)(g)
    const {side,turn}=g,p=g.players[side],s=stats[side]
    for(const k of p.hand)if(support(k))s.seen.add(k)
    if(g.bet){
      const b=stats[g.bet.side]
      b.marks.add(turn)
    }
    if(!g.choice&&side===g.turnSide&&turn>1){
      s.turns.add(turn)
      if(!s.double.has(turn)||!s.files.has(turn)){
        let slots=0
        for(const action of legal(g)){
          if(action.type==='bet')s.ready.add(turn)
          if(action.type!=='move')continue
          const m=moveFor(g,action).move
          if(m.file)s.files.add(turn)
          if(m.amount)slots|=1<<action.from
        }
        if(slots===3)s.double.add(turn)
      }
      if(a.type==='move'){
        s.moves++
        if(p.b[a.from].key===row[side].lead)s.leadMoves++
        if(moveFor(g,a).move.file)s.filePlays.add(turn)
      }
    }
    return a
  }
  const r=battle(row.map(t=>t.list),seed,order,pilot,true)
  return row.map(({id,lead},i)=>{
    const s=stats[i],p=r.sides[i]
    const used=[...new Set(p.plays.filter(support))]
    const cashed=new Set(r.log.filter(l=>l.side===i&&s.marks.has(l.turn)&&
      l.text.includes(triggerName({key:lead,kind:'bet'})+' · ')&&!l.text.includes('Discarded')).map(l=>l.turn)).size
    return {id,vs:row[1-i].id,first:Number(order===i),regular:Number(regular),seed,win:Number(r.winner===i),
      front:Number(p.front.includes(lead)),end:r.end,turns:s.turns.size,double:s.double.size,
      leadMoves:s.leadMoves,moves:s.moves,used,seen:[...s.seen],marks:s.marks.size,
      ready:s.ready.size,cashed,files:s.files.size,filePlays:s.filePlays.size}
  })
}
function play([a,b]){
  return withGuest(a.guest,()=>withGuest(b.guest,()=>{
    const results=[]
    for(let j=0;j<4;j++){
      const seed=2*(800000000+a.index*10000+b.index*8+j)+1
      for(let order=0;order<2;order++)results.push(...game(j%2?[b,a]:[a,b],seed,order,j<2))
    }
    return results
  }))
}
if(!isMainThread)parentPort.on('message',t=>parentPort.postMessage(play(t)))
else{
  const [out,workers='4']=process.argv.slice(2)
  const read=f=>JSON.parse(readFileSync(out+'/'+f+'.json','utf8'))
  const jobs=read('jobs')
  for(const round of [...new Set(jobs.map(t=>t.round))]){
    const tasks=jobs.filter(t=>t.round===round)
    const path=out+'/league-'+round+'.json'
    if(existsSync(path)||!tasks.every(t=>existsSync(out+'/job-'+t.index+'.json')))continue
    const entries=tasks.map(t=>({...t,list:read('job-'+t.index).selected?.list})).filter(t=>t.list)
    const queue=entries.flatMap((a,i)=>entries.slice(i+1).map(b=>[a,b]))
    const games=[]
    await Promise.all(Array.from({length:+workers},()=>new Promise((resolve,reject)=>{
      const w=new Worker(new URL(import.meta.url))
      function next(){
        if(queue.length)w.postMessage(queue.shift())
        else w.terminate().then(resolve)
      }
      w.on('error',reject).on('message',r=>{games.push(...r);next()})
      next()
    })))
    writeFileSync(path,JSON.stringify(games.sort((a,b)=>a.seed-b.seed||a.id.localeCompare(b.id)||a.first-b.first)))
    console.log(round+1,entries.length,games.length/2,'league games')
  }
}
