// Offline experiment. All preferences come from a rival's starting cards.
// The only observations used for learning are plays visible at the table.
import {mechanics as book} from '../src/mechanics.js'
import {priorities,links} from '../src/generator.js'
import {auditDeck} from '../src/activation.js'
import {generate} from '../src/random-deck.js'
import {perform} from '../src/duel.js'
import {validDeck,suits} from '../src/cards.js'
import {canCraft,craft} from '../src/collection.js'
import {combatVariation} from '../src/combat.js'

const generic=new Set(['attack','damage','quick','partner','benchPlay','benchMove','attachedAce','attackBonus','win'])
const sum=a=>a.reduce((v,n)=>v+n,0)
const sorted=items=>items.sort((a,b)=>b[1]-a[1])
const plain=k=>book[k].type!=='Ace'
const vocabulary=k=>[...new Set([...book[k].needs,...book[k].offers])].filter(t=>!generic.has(t))
export function tastes(decks){
  const weights={}
  for(const d of decks){
    const lead=book[d.lead]
    for(const t of vocabulary(d.lead))weights[t]=(weights[t]||0)+(lead.needs.includes(t)?4:2)
    for(const [k,n] of Object.entries(d.list)){
      if(k===d.lead||!plain(k))continue
      for(const t of vocabulary(k))weights[t]=(weights[t]||0)+.07*n
    }
  }
  const top=sorted(Object.entries(weights)).slice(0,6)
  return Object.fromEntries(top.map(([t,n])=>[t,n/top[0][1]]))
}
export function initialize(p){
  p.likes=tastes(p.decks)
  p.pairs=new Map()
  p.lessons={}
  p.encounters={}
  p.archive=[]
  p.pairedEdits=0
  p.trials=0
  p.rejected=0
}

// A visible card and a matching card on the same side at the time of
// a play or attack are evidence for a possible interaction. A win is not
// proof the interaction fired. Count a given pair only once per match.
export function observer(){
  const pairs=[new Map(),new Map()]
  function commit(g,a){
    const side=g.side,b=g.players[side].b
    const k=a.type==='play'?a.key:a.type==='move'?b[a.from]?.key:undefined
    if(k&&plain(k)){
      const visible=b.flatMap(u=>u?[u.key,...u.gear?[u.gear]:[]]:[])
      for(const other of visible){
        if(k===other)continue
        for(const [from,to] of [[k,other],[other,k]]){
          const code=from+'|'+to
          if(pairs[side].has(code))continue
          const jobs=links(book[from],book[to]).filter(t=>!generic.has(t))
          if(jobs.length)pairs[side].set(code,{from,to,jobs})
        }
      }
    }
    return perform(g,a)
  }
  return {pairs,commit}
}
export function observe(p,shown,won,plays){
  for(const k of new Set(plays))if(book[k]?.legendary)p.encounters[k]=(p.encounters[k]||0)+1
  if(!won)return
  for(const [key,x] of shown){
    p.pairs.set(key,{...x,n:(p.pairs.get(key)?.n||0)+1})
    for(const t of x.jobs)p.lessons[t]=(p.lessons[t]||0)+1
  }
}
function learned(p,k,list){
  let n=0
  for(const {from,to,n:times} of p.pairs.values()){
    if(k===from&&list[to]||k===to&&list[from])n+=times
  }
  return Math.min(2,n)
}
function affinity(p,k){
  return Math.min(2,sum(vocabulary(k).map(t=>p.likes[t]||0)))
}
export function weight(p,lead){
  const w=priorities(book[lead])
  for(const [t,v] of Object.entries(p.likes))w[t]=(w[t]||0)+v*2.6
  for(const [t,n] of Object.entries(p.lessons))if(n>=2&&w[t])w[t]+=Math.min(1.25,n*.2)
  return w
}
export function swapBonus(p,d,t){
  const left={...d.list,[t.from]:Math.max(0,d.list[t.from]-t.count)}
  return (affinity(p,t.to)-affinity(p,t.from))*1.5+1.8*(learned(p,t.to,left)-learned(p,t.from,d.list))
}
export function recordSwap(p,d,t){
  if(learned(p,t.to,d.list))p.pairedEdits++
}
export function drawRotation(p,dice,roll){
  // Preserve the baseline's two random draws in the exploration branch
  // and one in the other branch so the cities play identical schedules.
  const original=p.decks.filter(d=>d.key)
  if(original.length===p.decks.length)return null
  const picks=dice<.65?original:p.decks.filter(d=>!d.key)
  const x=dice<.65?roll:(dice-.65)/.35
  const rates=picks.map(d=>.25+1.5*(d.won+3)/(d.games+6))
  let y=x*sum(rates)
  return picks.find((_,i)=>(y-=rates[i])<0)||picks.at(-1)
}
function rank(p,d){
  const keys=Object.keys(d.list).filter(plain)
  const count=f=>sum(keys.map(k=>d.list[k]*Number(f(book[k],k))))
  const fast=count(c=>c.type==='Character'&&c.lines.some(m=>m.amount>=20&&m.cost?.length===1))
  const pressure=count(c=>c.type==='Character'&&c.lines.some(m=>m.amount>=40&&m.cost?.length<=2))
  const draw=count(c=>c.offers.some(x=>['singleDraw','multiDraw','searchCharacter','searchAce'].includes(x)))
  const fit=count((c,k)=>affinity(p,k))
  const memory=count((c,k)=>learned(p,k,d.list))
  return Math.min(10,fast)+Math.min(7,pressure)*.55+Math.min(8,draw)*.5+
    .25*fit+.35*Math.min(10,memory)-auditDeck(d.list).thin.length*1.5-
    4*Math.max(0,suits.filter(k=>d.list[k]).length-2)
}
export function explore(p,eligible,tools){
  const {apart,judge,legal,seed}=tools
  const quality=d=>(d.won+3)/(d.games+6)
  const full=p.decks.length>=4
  const replace=full?p.decks.filter(d=>!d.key&&d.games>=6).sort((a,b)=>quality(a)-quality(b))[0]:null
  if(full&&!replace)return
  const list=eligible.filter(k=>!p.archive.some(d=>d.lead===k&&p.games-d.retired<30))
  if(!list.length)return
  const c=p.c,r=p.rng
  // Prefer matching mechanics and unusual opponents. The player and the
  // rival have no access to anyone else's list, cards in hand, or wallet.
  const score=k=>affinity(p,k)*2.3+Math.min(3,c.copies[k])-
    Math.min(3,(p.encounters[k]||0)*.5)+r()*3
  const ranked=sorted(list.map(k=>[k,score(k)]))
  p.builds++
  for(const [lead] of ranked.slice(0,full?1:2)){
    if(c.copies[lead]===1&&canCraft(c,lead)){craft(c,lead);p.crafted++}
    const drafts=[]
    for(const variation of [0,1,2]){
      const opts={seed:seed(),available:c.copies,lead,explore:variation,weights:weight(p,lead)}
      const {list,warnings,reasons}=generate(opts)
      if(warnings.length)continue
      for(const cards of [list,combatVariation({...opts,list,reasons,baseOnly:false})]){
        if(!cards||!validDeck(cards)||auditDeck(cards).missing.length)continue
        const d={lead,list:cards,won:0,games:0,edits:0}
        if(!legal(p,d)||p.decks.some(other=>apart(d,other)<12))continue
        drafts.push([d,rank(p,d)])
      }
    }
    if(!drafts.length)continue
    const d=sorted(drafts)[0][0]
    // New ordinary lists never inherit special encounter conditions.
    const ref=replace||p.decks.filter(e=>e.key&&!book[e.lead].offers.includes('win'))
      .sort((a,b)=>quality(b)-quality(a))[0]||p.decks[0]
    p.trials++
    if(!judge(d,ref,full?'retire':'add')){p.rejected++;continue}
    if(full){
      p.archive.push({...replace,retired:p.games,successor:d.lead})
      p.decks.splice(p.decks.indexOf(replace),1)
    }
    p.decks.push(d)
    return
  }
  p.failed++
}
export function metrics(p){
  const score=d=>{
    const names=Object.keys(d.list).filter(plain)
    const n=f=>sum(names.map(k=>d.list[k]*f(k)))
    return n(k=>affinity(p,k))/n(()=>1)
  }
  return {likes:p.likes,pairCount:p.pairs.size,pairedEdits:p.pairedEdits,trials:p.trials,
    rejected:p.rejected,archive:[...p.archive],fit:p.decks.map(score)}
}
