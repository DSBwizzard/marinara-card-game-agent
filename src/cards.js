import {cards as originals} from './printings.js'
import {firstMessage,professorMari,rematchSupport} from './sets.js'
import {dealer,revisedPrints} from './starter-printings.js'
import {holiday} from './holiday.js'

// Retired cards remain addressable by saved matches and owned deck lists.
// Enumeration is the live catalog used for packs, generation and print batches.
const base={...originals,...firstMessage,...professorMari,...rematchSupport,...holiday}
const updates=revisedPrints(base)
for(const set of [firstMessage,professorMari])for(const key of Object.keys(updates))if(set[key])set[key]=updates[key]
export const cards={...base,...updates,DL:dealer}
export const retired=new Set(['M1B','M2C','M3B','M4C','M5B','M6B','F27'])
for(const key of retired)Object.defineProperty(cards,key,{enumerable:false})
for(const key of ['M1C','M3C','M5C','M6C'])cards[key]={...cards[key],form:'B'}
export const golden=['M4','LA','RA','LL','RL']
// Set membership is independent of the art edition and the draft order.
// Historical IDs keep their set for old receipts and owned copies.
export const foundation='First Message', expansion='Professor Mari'
const professor=new Set([
  ...Object.keys(professorMari),...Object.keys(holiday),...Object.keys(rematchSupport),
  'M1','M1B','M1C','S6','GS4','S3',
  'M2','M2B','M2C','D1','GD2','B2',
  'M3','M3B','M3C','D8','S9','ED5','RQ',
  'M4','M4B','M4C','C10','B4','C3','LA','RA','LL','RL','PX',
  'M5','M5B','M5C','C8','B5','GC4',
  'M6','M6B','M6C','EC2','B6','ED4'
])
export const setOf=key=>professor.has(key)?expansion:foundation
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
