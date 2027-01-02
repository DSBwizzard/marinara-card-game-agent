// Worker only. A job owns its cloned population until the whole round succeeds.
import {cards,foundation,expansion,golden,setNames} from './cards.js'
import {opponents} from './decks.js'
import {grant,firstReward,winDust,lossDust,dustExtras,canCraft,craft,rewardSet} from './collection.js'
import {notice} from './discovery.js'
import {price} from './rarity.js'
import {visit,buy,canBuy,buyPack} from './counter.js'
import {review,change} from './generator.js'
import {mechanics} from './mechanics.js'
import {auditDeck,preservesSupport} from './activation.js'
import {think} from './mari.js'
import {battle} from './sparring.js'
import {seat} from './encounter.js'
import {observe,weight,swapBonus,recordSwap,explore} from './habits.js'
import {stream,ids,keysFor,signature,entries,usable,legalList,special,ratings,pack,selectDeck} from './residents.js'
import {learn,notebook,policy} from './learning.js'

const opponentsToTest=ids.flatMap(keysFor)
const odd=r=>(Math.floor(r()*4294967296)|1)>>>0
const size=d=>entries(d).reduce((v,[,n])=>v+n,0)
function apart(a,b){
  const shared=entries(a).reduce((v,[k,n])=>v+Math.min(n,b.list[k]||0),0)
  return Math.max(size(a),size(b))-shared
}
function settle(p,d,other,otherDeck,result,i,r){
  const c=p.c,won=result.winner===i,seen=result.sides[1-i]
  p.games++
  if(d){
    d.games++
    if(won)d.won++
    if(other&&!special(d)&&!special(otherDeck)){
      d.rated=(d.rated||0)+1
      d.points=(d.points||0)+(won?1:result.winner<0?.5:0)
    }
  }
  learn(p.brain,other?.id||'player',result.sides[i].samples,seen.samples,result.winner<0?0:won?1:-1)
  observe(p,seen.pairs,result.winner===1-i,seen.plays)
  for(const k of seen.plays){
    if(!price(k))continue
    notice(c,k)
    p.observed[k]=(p.observed[k]||0)+(won?1:2)
  }
  if(result.winner<0)return
  c.shop.played++
  c.dust+=won?winDust:lossDust
  if(won){
    p.wins++
    if(otherDeck?.key&&!p.gifts.includes(otherDeck.key)){
      for(const k of firstReward(otherDeck.key))grant(c,k)
      p.gifts.push(otherDeck.key)
    }
    const set=other?rewardSet(keysFor(other.id)[0]):foundation
    pack(c,set,r)
    pack(c,set,r)
  }
  dustExtras(c)
  if(c.shop.played>=3){
    visit(c,1,r)
    const candidates=c.shop.stock.filter(i=>canBuy(c,i)&&!c.copies[i.k]&&!i.full)
    const score=k=>(p.observed[k]||0)+(cards[k].legendary?3:0)
    candidates.sort((a,b)=>score(b.k)-score(a.k))
    if(candidates.length&&buy(c,candidates[0]))p.bought++
    if(c.dust>=[1700,900,300][p.experiment]&&buyPack(c,setNames[Math.floor(r()*setNames.length)],r))p.paidPacks++
    // NPCs have no shop UI or pack presentation to restore.
    c.shop.stock=[]
    c.shop.receipt=null
  }
  c.recent=[]
}

// Test candidates against the same opponents, deals and starting seats as
// the incumbent. Trials award no cards, ratings, or tactical experience.
function qualify(p,d,ref,kind,r,mode){
  const edit=kind==='edit',n=edit?3:6,delta=kind==='add'?0:1
  const pool=opponentsToTest.filter(key=>key!==ref.key)
  const wins=[0,0],pilot=policy(p,'trial')
  let gain=0
  for(let j=0;j<n;j++){
    const [k]=pool.splice(Math.floor(r()*pool.length),1)
    const enemy=signature(k),seed=odd(r)
    for(const first of [0,1]){
      const test=x=>{
        const seats=[seat(opponents[x.key],mode.get(ref)),seat(opponents[k])]
        const outcome=battle([x.list,enemy.list],seed,first,g=>g.side===0?pilot(g):think(g),
          false,false,undefined,undefined,seats).winner
        return outcome===0?1:outcome<0?.5:0
      }
      const score=test(d)
      wins[first]+=score
      gain+=score-test(ref)
    }
    const remaining=n-j-1
    if(gain+2*remaining<delta||(!edit&&(wins[0]+wins[1]+2*remaining<n||Math.min(...wins)+remaining<2)))return false
  }
  return true
}

function adjust(p,d,r,mode){
  const c=p.c
  const options=review({form:d.lead,list:d.list},{baseOnly:false,weights:weight(p,d.lead)})
    .filter(t=>c.seen.includes(t.to)&&(!special(d)||!mechanics[t.to].offers.includes('prizeExchange')))
  const value=t=>t.score+swapBonus(p,d,t)
  options.sort((a,b)=>value(b)-value(a))
  for(const t of options.slice(0,10)){
    const n=Math.min(t.count,1+Number(p.experiment===2))
    const need=Math.max(0,(d.list[t.to]||0)+n-(c.copies[t.to]||0))
    if(need&&(!canCraft(c,t.to)||price(t.to).craft*need>c.dust))continue
    const trial={...d,list:change(d.list,t.from,t.to,n)}
    if(!legalList(p.id,trial)||!preservesSupport(auditDeck(d.list),auditDeck(trial.list)))continue
    p.attempts++
    if(qualify(p,trial,d,'edit',r,mode)){
      for(let i=0;i<need;i++){craft(c,t.to);p.crafted++}
      d.list=trial.list
      d.edits++
      p.edits++
      if(d.rated){d.points*=.5;d.rated*=.5}
      recordSwap(p,d,t)
    }
    break
  }
}
function improve(p,d,r,mode){
  if(d&&p.games%(5-p.experiment)===0)adjust(p,d,r,mode)
  if(p.games%(20-5*p.experiment))return
  const c=p.c
  const eligible=Object.keys(c.copies).filter(k=>c.copies[k]&&cards[k].legendary&&cards[k].hp&&
    !golden.includes(k)&&!p.decks.some(d=>d.lead===k))
  if(!eligible.length)return
  explore(p,eligible,{rng:r,apart,legal:usable,seed:()=>odd(r),judge:(trial,ref,kind)=>qualify(p,trial,ref,kind,r,mode)})
}
export function runRound(people,job,results){
  const rng=stream(job.seed),mode=ratings(people)
  const rival=people[job.id]
  const deck=rival.decks.find(d=>d.lead===job.lead)
  settle(rival,deck,null,null,job.result,1,rng)
  const played=[[rival,deck]]
  for(const [a,b] of job.tables){
    const p=people[a],q=people[b],x=selectDeck(p.decks,rng),y=selectDeck(q.decks,rng)
    const pilots=[policy(p,b),policy(q,a)],notes=notebook()
    const seats=[seat(opponents[x.key],mode.get(x)),seat(opponents[y.key],mode.get(y))]
    const {winner,end,turns}=battle([x.list,y.list],odd(rng),Number(rng()<.5),g=>pilots[g.side](g),
      false,false,undefined,notes.commit,seats)
    results?.push({winner,end,turns,leads:[x.lead,y.lead]})
    const report=notes.report(winner)
    settle(p,x,q,y,report,0,rng)
    settle(q,y,p,x,report,1,rng)
    played.push([p,x],[q,y])
  }
  for(const [p,d] of played)improve(p,d,rng,mode)
  return people
}
