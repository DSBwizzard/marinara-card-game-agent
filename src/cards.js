import {cards as originals} from './printings.js'
import {firstMessage,professorMari,rematchSupport} from './sets.js'
import {dealer,revisedPrints} from './starter-printings.js'
import {holiday} from './holiday.js'
import {opening,agents,segment,housePrints} from './foundations.js'
import catalogue from './collector.json' with {type:'json'}

// Retired cards remain addressable by saved matches and owned deck lists.
// Enumeration is the live catalog used for packs, generation and print batches.
const base={...originals,...firstMessage,...professorMari,...rematchSupport,...holiday}
const updates=revisedPrints(base)
for(const set of [firstMessage,professorMari])for(const key of Object.keys(updates))if(set[key])set[key]=updates[key]
export const cards={...base,...updates,DL:dealer,...opening,...agents,RQ2:segment}
for(const [key,name] of Object.entries(housePrints))cards[key]={...cards[key],name}
export const retired=new Set(['M1B','M2C','M3B','M4C','M5B','M6B','F27'])
for(const key of retired)Object.defineProperty(cards,key,{enumerable:false})
for(const key of ['M1C','M3C','M5C','M6C'])cards[key]={...cards[key],form:'B'}
export const golden=['M4','LA','RA','LL','RL']
// Set membership is independent of the art edition and the draft order.
// Historical IDs keep their set for old receipts and owned copies.
export const foundation='First Message', expansion='Professor Mari'
export const casino='Grand Opening'
export const setNames=[casino,foundation,expansion]
const house=new Set([...'L1 S1 S2 S4 S5 H1 H2 H3 H4 H5 E1 E2 E3 EH1 ES1 EH2 G1 G2 GS1 GS2 GH1 GH2 G3 G4 G5 G6 E4 E5 S7 S8 D4 C5 E6 ES4 GC1 GC3 ♠ ♥ ♦ ♣ F01 F02 F03 F04 F05 F06 F07 F08 F09 F10 F11 F12 F13 F14 F15 F16 F17 F18 F21 F23 F25 FU1 FU2 FU3 FU4 FU5 FU6 FU7 FU8 FG1 FG2 FG3 FG4 FG5 FG6 FG7 DL B4'.split(' '),...Object.keys(opening)])
const professor=new Set([
  ...Object.keys(professorMari),...Object.keys(holiday),...Object.keys(rematchSupport),
  'M1','M1B','M1C','S6','GS4','S3',
  'M2','M2B','M2C','D1','GD2','B2',
  'M3','M3B','M3C','D8','S9','ED5','RQ',
  'M4','M4B','M4C','C10','RQ2','C3','LA','RA','LL','RL','PX',
  'M5','M5B','M5C','C8','B5','GC4',
  'M6','M6B','M6C','EC2','B6','ED4'
])
export const setOf=key=>house.has(key)?casino:professor.has(key)?expansion:foundation
export const printCode=k=>({[casino]:'GRO',[foundation]:'FMS',[expansion]:'PRF'})[setOf(k)]
// Freeze published numbers independently of name changes, editions and replay keys.
export const collectorKeys=Object.values(catalogue).flat()
const numbers=new Map(Object.values(catalogue).flatMap(ids=>ids.map((id,i)=>[id,String(i+1).padStart(3,'0')])))
export const collectorNumber=k=>numbers.get(k)
export const collectorLine=k=>printCode(k)+' · '+(numbers.has(k)?numbers.get(k)+'/125':k)
export const suitNames={'♠':'Spades','♥':'Hearts','♦':'Diamonds','♣':'Clubs'}
export const suits=Object.keys(suitNames)
// Keep first-attachment order. An Ace with its own card key keeps its own
// slot even if it can pay the same cost as a basic Ace.
export function aceStacks(energy){
  const stacks=new Map()
  for(const key of energy)stacks.set(key,(stacks.get(key)??0)+1)
  return [...stacks]
}
export const fullSet=list=>golden.every(k=>list[k])
export function limit(key){
  return cards[key].restricted?1:cards[key].type==='Ace'?60:4
}
export function countList(list){
  if(!list||typeof list!=='object'||Array.isArray(list))return null
  const counts={Character:0,Utility:0,Equipment:0,Ace:0,total:0}
  for(const [key,n] of Object.entries(list)){
    if(!Object.hasOwn(cards,key)||!Number.isInteger(n)||n<1||n>limit(key))return null
    counts[cards[key].type]+=n
    counts.total+=n
  }
  return counts
}
export function validDeck(list){
  const stats=countList(list)
  return stats?.total===60&&stats.Character>(fullSet(list)?5:0)
}

export const negatives=['Poisoned','Weakened','Vulnerable','Locked','Confused']
export const statusText = {
  Poisoned:'Take 10 damage each Midturn.',
  Weakened:'Each hit of your attacks deals 20 less damage through your next turn.',
  Vulnerable:'Take 20 more damage from the next attack.',
  Locked:'No voluntary swaps through your next turn.',
  Confused:'Flip before attacking. Tails spends the action and costs without a hit or recoil.',
  Protected:'Take 20 less damage from the next attack.',
  Empowered:'Deal 20 more on the next attack, once per foe.',
  Regenerating:'Heal 10 HP each Midturn.'
}
export const name = key => cards[key].name
export function pays(energy,cost) {
  const pool=[...energy]
  for (const suit of [...cost].sort((a,b)=>Number(a==='☆')-Number(b==='☆'))) {
    const i=suit==='☆'?0:pool.indexOf(suit)
    if (i<0 || !pool.length) return false
    pool.splice(i,1)
  }
  return true
}
