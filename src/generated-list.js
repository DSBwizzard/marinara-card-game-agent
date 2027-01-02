import {validDeck,retired,suits,foundation,setOf,golden} from './cards.js'
import {opponents,knownOpponents} from './decks.js'
import {mechanics} from './mechanics.js'
import {seat,levels,band} from './encounter.js'

// Same boundary for a worker reply, browser cache and resumed Free play.
export function fitsOpponent(id,list,legacy=false){
  if(!Object.hasOwn(legacy?knownOpponents:opponents,id)||!validDeck(list))return false
  if(!legacy&&Object.keys(list).some(k=>retired.has(k)))return false
  const d=knownOpponents[id]
  if(!list[d.form]||(!legacy&&!d.variant&&!Object.keys(list).every(k=>suits.includes(k)||setOf(k)===setOf(d.form))))return false
  if(golden.includes(d.form)&&!golden.every(k=>list[k]===1))return false
  if(!legacy&&!seat(d).prizes&&Object.keys(list).some(k=>mechanics[k].offers.includes('prizeExchange')))return false
  return suits.some(k=>list[k])
}
export function accepted(result,target=.5,fieldSize=Object.keys(opponents).length-1){
  const {games,wins,first,second}=result??{}
  return games===10*fieldSize&&games>0&&[wins,first,second].every(n=>Number.isInteger(n)&&n>=0)&&
    first+second===wins&&first<=games/2&&second<=games/2&&Math.abs(wins/games-target)<=.09&&
    Math.abs(first-second)/(games/2)<=.2
}
export function verified(check,difficulty,size){
  return Object.hasOwn(levels,difficulty)&&accepted(check,levels[difficulty].target,size)&&band(check.wins/check.games)===difficulty
}
export function validEntry(id,data,target=.5){
  if(data?.id!==id||!fitsOpponent(id,data.list))return false
  if(typeof target==='number')return data.target===target&&accepted(data.check,target)
  const level=data.difficulty??'Standard'
  return (data.requested??level)===target&&Object.hasOwn(levels,level)&&
    data.target===levels[level].target&&verified(data.check,level)
}
