import {cards,validDeck,golden,casino,foundation,expansion} from './cards.js'
import {opponents} from './decks.js'
import {collection,grant,canUse} from './collection.js'
import {booster} from './booster.js'
import {haunts} from './visitors.js'
import {seat,playLevels} from './encounter.js'
import {mind,features} from './learning.js'
import {initialize,drawRotation} from './habits.js'

// One independent stream per round. Visits, shop rolls and animation timing
// cannot change a career or consume a player's pack randomness.
export function stream(seed){
  let s=seed>>>0
  return ()=>{
    s=(s+0x6d2b79f5)|0
    let x=Math.imul(s^s>>>15,s|1)
    x^=x+Math.imul(x^x>>>7,x|61)
    return ((x^x>>>14)>>>0)/4294967296
  }
}
export const ids=Object.keys(haunts)
export const keysFor=id=>opponents[id]?[id]:[id+'A',id+'B']
export const anchor=(id,d)=>d.key||keysFor(id).at(-1)
export const special=d=>!!opponents[d.key]?.conditions
export const entries=d=>Object.entries(d.list).filter(([k])=>cards[k].type!=='Ace')
export const signature=key=>({key,lead:opponents[key].form,list:{...opponents[key].list},won:0,games:0,edits:0})
export function legalList(id,d){
  if(!d||!validDeck(d.list)||!d.list[d.lead]||!cards[d.lead]?.legendary||!cards[d.lead].hp)return false
  if(!d.key&&keysFor(id).some(k=>opponents[k].form===d.lead))return false
  if(d.key&&(!keysFor(id).includes(d.key)||opponents[d.key].form!==d.lead))return false
  return seat(opponents[d.key]).prizes?golden.every(k=>!d.list[k]):golden.every(k=>d.list[k]===1)
}
export const usable=(p,d)=>legalList(p.id,d)&&canUse(p.c,d.list)
export function pack(c,set,rng){
  const {pack,full}=booster(set,rng)
  for(const k of pack)grant(c,k,k===full)
}
export function resident(id,rng){
  const c=collection({free:false,wins:{},starter:'pending'})
  const decks=keysFor(id).map(signature)
  const p={id,c,decks,brain:mind(),games:0,wins:0,gifts:[],observed:{},edits:0,attempts:0,
    builds:0,failed:0,bought:0,paidPacks:0,crafted:0,experiment:Math.floor(rng()*3)}
  for(const d of decks)for(const [k,n] of entries(d)){
    while((c.copies[k]||0)<n)grant(c,k)
  }
  pack(c,casino,rng)
  pack(c,foundation,rng)
  pack(c,expansion,rng)
  initialize(p)
  return p
}
export function population(seed){
  const rng=stream(seed^0x766579)
  return Object.fromEntries(ids.map(id=>[id,resident(id,rng)]))
}

const vector=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)
const count=n=>Number.isSafeInteger(n)&&n>=0
export function leagueState(seed,data,locals={}){
  const roster=[...ids,...Object.keys(locals)]
  if(data===undefined)return {round:0,people:population(seed),pending:[]}
  if(!count(data.round)||!Array.isArray(data.pending)||data.pending.some((job,i)=>
    job.round!==data.round+i+1||!roster.includes(job.id)||![0,1,-1].includes(job.result?.winner)||
    job.tables?.length!==3||!job.tables.flat().every(id=>roster.includes(id))||
    new Set([job.id,...job.tables.flat()]).size!==7))throw Error('Invalid city schedule')
  if(Object.keys(data.people).length!==roster.length)throw Error('Invalid city roster')
  for(const id of roster){
    const p=data.people[id],b=p.brain
    if(locals[id]&&p.baseKey!==locals[id].base)throw Error('Invalid local deck')
    if(p.id!==id||p.c.starter!=='pending'||p.c.free||!count(p.games)||b.games!==p.games||
      !vector(b.counts,features.length)||!vector(b.credit,features.length)||!vector(b.total,4)||!vector(b.points,4)||
      Object.values(b.profiles).some(v=>!vector(v.v,5)||!vector(v.n,5))||
      ![0,1,2].includes(p.experiment)||p.decks.length>4||!keysFor(id).every(key=>p.decks.some(d=>d.key===key))||
      new Set(p.decks.map(d=>d.lead)).size!==p.decks.length||
      !p.decks.every(d=>usable(p,d)&&count(d.games)&&count(d.won)&&d.won<=d.games&&
        (d.rated==null||Number.isFinite(d.rated)&&d.rated>=0&&d.points>=0&&d.points<=d.rated)))
      throw Error('Invalid city rival')
    p.c=collection(p.c)
  }
  return data
}

// Only city games count. Keep immature and exactly tied lists in the
// middle until the record can distinguish them. No arbitrary tie break.
export function ratings(people){
  const mode=new Map(),ranked=[]
  for(const p of Object.values(people))for(const d of p.decks){
    mode.set(d,seat(opponents[d.key]).difficulty)
    if(!special(d)&&d.rated>=4)ranked.push([d,(d.points+3)/(d.rated+6)])
  }
  ranked.sort((a,b)=>a[1]-b[1])
  if(ranked.length>=3)for(let i=0;i<ranked.length;){
    let end=i+1
    while(end<ranked.length&&ranked[end][1]===ranked[i][1])end++
    const level=playLevels[Math.floor(3*(i+end)/(2*ranked.length))]
    while(i<end)mode.set(ranked[i++][0],level)
  }
  return mode
}
export function selectDeck(decks,rng){
  const dice=rng(),roll=dice<.65?rng():0
  return drawRotation({decks},dice,roll)||
    (dice<.65?decks[Math.floor(roll*decks.length)]:
      decks.reduce((a,b)=>(a.won+2)/(a.games+4)>=(b.won+2)/(b.games+4)?a:b))
}

export function snapshot(id,d,mode){
  return {id,key:d.key,lead:d.lead,edits:d.edits,list:{...d.list},difficulty:mode.get(d)}
}
export function validOffer(offer,list){
  return offer&&(offer.edits==null||count(offer.edits))&&(ids.includes(offer.id)||opponents[offer.id]?.guest===offer.id)&&anchor(offer.id,offer)===list&&legalList(offer.id,offer)&&
    playLevels.includes(offer.difficulty)&&(!special(offer)||offer.difficulty===seat(opponents[list]).difficulty)
}
export function offers(league,id,wins,seed,appointment){
  const decks=league.people[id].decks,mode=ratings(league.people)
  const options=decks.map(d=>snapshot(id,d,mode))
  if(appointment){
    const index=options.findIndex(d=>d.lead===appointment.lead)
    if(index>=0)options[index]=appointment
    else options.push(appointment)
    return {options,chosen:appointment}
  }
  // A first win still belongs to the signature deck. After that the
  // opponent can bring any of their decks, and the player can request one.
  const chosen=wins[keysFor(id)[0]]?selectDeck(options,stream(seed^Math.imul(ids.indexOf(id)+1,0x25bc7))):options[0]
  return {options,chosen}
}
