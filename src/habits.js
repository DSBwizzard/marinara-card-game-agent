import {mechanics as book} from './mechanics.js'
import {priorities} from './generator.js'
import {auditDeck} from './activation.js'
import {generate} from './random-deck.js'
import {validDeck,suits} from './cards.js'
import {canCraft,craft} from './collection.js'
import {combatVariation} from './combat.js'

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
  p.pairs={}
  p.lessons={}
  p.encounters={}
  p.archive=[]
  p.pairedEdits=0
  p.trials=0
  p.rejected=0
}

export function observe(p,shown,won,plays){
  for(const k of new Set(plays))if(book[k]?.legendary)p.encounters[k]=(p.encounters[k]||0)+1
  if(!won)return
  for(const [key,x] of shown){
    // Most recent 64 successful mechanical pairings per rival.
    const n=(p.pairs[key]||0)+1
    delete p.pairs[key]
    p.pairs[key]=n
    if(Object.keys(p.pairs).length>64)delete p.pairs[Object.keys(p.pairs)[0]]
    for(const t of x.jobs)p.lessons[t]=(p.lessons[t]||0)+1
  }
}
function learned(p,k,list){
  let n=0
  for(const [key,times] of Object.entries(p.pairs)){
    const [from,to]=key.split('|')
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
  p.archive=p.archive.filter(d=>p.games-d.retired<30)
  const list=eligible.filter(k=>!p.archive.some(d=>d.lead===k))
  if(!list.length)return
  const c=p.c,r=tools.rng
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
      p.archive.push({lead:replace.lead,retired:p.games})
      p.decks.splice(p.decks.indexOf(replace),1)
    }
    p.decks.push(d)
    return
  }
  p.failed++
}
