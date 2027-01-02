import {cards,setOf,retired,limit,validDeck,golden,foundation,expansion} from './cards.js'
import {starterGrant,strategies,knownOpponents,regulars} from './decks.js'
import {hasFullArt,price} from './rarity.js'
import {booster,receiptCard} from './booster.js'

import {notice,discovered,journal} from './discovery.js'
import {readShop} from './offers.js'

export const rewardSet=id=>Object.hasOwn(regulars,id)?setOf(regulars[id].form):expansion
export const winDust=150,lossDust=25
const collectible=k=>Object.hasOwn(cards,k)&&cards[k].type!=='Ace'
const record=x=>x&&typeof x==='object'&&!Array.isArray(x)
const nonnegative=n=>Number.isSafeInteger(n)&&n>=0
export const firstReward=id=>id==='M4A'?golden:strategies[id]?.variant==='A'?[strategies[id].form]:[]

// The starter belongs to the player. Keep the victory record by list so
// replaying a saved result never awards another copy.
export function collection(data={free:false,wins:{},starter:'roller'}){
  // Saves from before the choice keep both protected lists.
  const {starter='both'}=data
  if(!['roller','house','both','pending'].includes(starter))throw Error('Invalid starter')
  // copies counts every earned copy, including those in fullArt. Older
  // collections have only standard copies. Keep their balance and receipts.
  const {free,wins,copies={},fullArt={},last=null,dust=0,legacySpark=false}=data
  if(typeof legacySpark!=='boolean')throw Error('Invalid starter history')
  if(typeof free!=='boolean'||!record(wins)||!record(copies)||!record(fullArt)||!nonnegative(dust))throw Error('Invalid collection')
  for(const [id,n] of Object.entries(wins)){
    if(!Object.hasOwn(knownOpponents,id)||!Number.isSafeInteger(n)||n<1||knownOpponents[id].mari&&!wins[knownOpponents[id].mari+'A']){
      throw Error('Invalid win record')
    }
  }
  for(const [k,n] of Object.entries(copies))if(!collectible(k)||!nonnegative(n))throw Error('Invalid card count')
  for(const [k,n] of Object.entries(fullArt)){
    if(!hasFullArt(k)||!Object.hasOwn(copies,k)||!nonnegative(n)||n>copies[k])throw Error('Invalid Full Art count')
  }
  const extraWins=data.extraWins||{}
  if(!record(extraWins)||Object.entries(extraWins).some(([id,n])=>!knownOpponents[id]||
    !nonnegative(n)||!n||!wins[knownOpponents[id].mari?knownOpponents[id].mari+'A':id]))throw Error('Invalid alternate wins')
  if(last!==null&&(!record(last)||!Object.hasOwn(last.alternate?extraWins:wins,last.id)||!Array.isArray(last.packs)||last.packs.length!==2||
    !last.packs.every(pack=>Array.isArray(pack)&&pack.length===5&&new Set(pack).size===5&&
      pack.every(k=>typeof k==='string'&&receiptCard(k,last.twoSets&&last.id==='L1'?foundation:rewardSet(last.id),last.twoSets===true)))))throw Error('Invalid packs')
  if(last?.fullArt!==undefined&&(!Array.isArray(last.fullArt)||last.fullArt.length!==2||
    !last.fullArt.every((k,i)=>k===null||hasFullArt(k)&&last.packs[i].includes(k))))throw Error('Invalid pack editions')
  if(last?.originalGift!==undefined&&(last.originalGift!==knownOpponents[last.id].form||!knownOpponents[last.id].mari||knownOpponents[last.id].variant==='A'||wins[last.id]!==1))throw Error('Invalid previous gift')
  if(last?.dust!==undefined&&!nonnegative(last.dust))throw Error('Invalid pack reward')
  return {free,wins,...(data.extraWins?{extraWins}:{}),copies,fullArt,last,dust,legacySpark,starter,...journal({...data,starter}),shop:readShop(data.shop)}
}
export function openRival(state,id){
  if(Object.hasOwn(regulars,id))return true
  return Object.hasOwn(strategies,id)&&(state.free||strategies[id].variant==='A'||!!state.wins[strategies[id].mari+'A'])
}
// Only the chosen starter stays protected. Extra copies enter the Dust ledger.
export const protectedCopies=(state,key)=>(starterGrant(state.starter)[key]||0)+(state.legacySpark&&key==='G3'?2:0)
export function owned(state,key){
  if(cards[key].type==='Ace')return Infinity
  return protectedCopies(state,key)+(state.copies[key]||0)
}
export function available(state,key){
  return state.free?limit(key):Math.min(owned(state,key),limit(key))
}
export function missing(state,list){
  return Object.entries(list).reduce((total,[k,n])=>total+Math.max(0,n-available(state,k)),0)
}
export function canUse(state,list){
  return validDeck(list)&&!missing(state,list)
}
export function earned(state,key,full=false){
  const art=state.fullArt[key]||0
  return full?art:(state.copies[key]||0)-art
}
export function canCraft(state,key,full=false){
  if(state.free||!discovered(state,key)||retired.has(key)||!collectible(key)||!price(key,full))return false
  const count=earned(state,key,full)+(full?0:protectedCopies(state,key))
  return state.dust>=price(key,full).craft&&count<limit(key)
}
export function grant(state,key,full=false){
  notice(state,key,full)
  state.recent=[key,...state.recent.filter(k=>k!==key)]
  state.copies[key]=(state.copies[key]||0)+1
  if(full)state.fullArt[key]=(state.fullArt[key]||0)+1
}
export function craft(state,key,full=false){
  if(!canCraft(state,key,full))throw Error('Cannot craft')
  state.dust-=price(key,full).craft
  grant(state,key,full)
}
// Only earned copies enter this ledger. Starter cards stay outside it.
export function dustOne(state,key,full=false){
  if(state.free||!collectible(key)||!earned(state,key,full))throw Error('Cannot dust')
  state.copies[key]--
  if(full)state.fullArt[key]--
  state.dust+=price(key,full).dust
}
// Only bulk-convert surplus standard copies. A player always chooses
// individually whether to give up an earned Full Art.
const extra=(state,k)=>Math.min(earned(state,k),Math.max(0,owned(state,k)-limit(k)))
export function surplus(state){
  return Object.keys(state.copies).reduce((n,k)=>n+extra(state,k)*price(k).dust,0)
}
export function dustExtras(state){
  if(state.free)throw Error('Cannot dust')
  for(const k of Object.keys(state.copies)){
    const n=extra(state,k)
    state.copies[k]-=n
    state.dust+=n*price(k).dust
  }
}
// Only a final live move settles rewards. Leaving a duel discards it
// without a result. Replaying saved moves never calls this function.
export function recordResult(state,g,random=Math.random){
  const winner=g.result?.winner
  if(state.free||g.generated||g.practice||g.terms?.kind==='trial'||(winner!==0&&winner!==1))return 0
  const alternate=g.rival&&!g.rival.key
  if(alternate&&!state.wins[knownOpponents[g.list]?.mari?knownOpponents[g.list].mari+'A':g.list])
    throw Error('Locked alternate deck')
  const oldMatch=g.previousRoster&&g.list==='retired-'+g.previousRoster&&Object.hasOwn(knownOpponents,g.list)&&state.wins[knownOpponents[g.list].mari+'A']
  if(!(oldMatch||openRival(state,g.list))||!canUse(state,g.playerDeck))throw Error('Invalid collection duel')
  state.shop.played++
  if(winner===1){
    state.dust+=lossDust
    return lossDust
  }
  const id=g.list,set=rewardSet(id)
  state.dust+=winDust
  const wins=alternate?(state.extraWins??={}):state.wins
  wins[id]=(wins[id]||0)+1
  if(!alternate&&wins[id]===1)firstReward(id).forEach(k=>grant(state,k))
  const draws=[booster(set,random),booster(set,random)]
  for(const {pack,full} of draws)for(const k of pack)grant(state,k,k===full)
  state.last={id,...(alternate?{alternate:true}:{}),dust:winDust,packs:draws.map(d=>d.pack),fullArt:draws.map(d=>d.full)}
  return winDust
}
