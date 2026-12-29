import {validDeck,suits,foundation,setOf,golden} from './cards.js'
import {opponents,knownOpponents} from './decks.js'

// Same boundary for a worker reply, browser cache and resumed Free play.
export function fitsOpponent(id,list,legacy=false){
  if(!Object.hasOwn(legacy?knownOpponents:opponents,id)||!validDeck(list))return false
  const d=knownOpponents[id]
  if(!list[d.form]||(!d.variant&&!Object.keys(list).every(k=>setOf(k)===foundation)))return false
  if(golden.includes(d.form)&&!golden.every(k=>list[k]===1))return false
  return suits.some(k=>list[k])
}
export function accepted(result,target=.5,fieldSize=Object.keys(opponents).length-1){
  const {games,wins,first,second}=result??{}
  return games===10*fieldSize&&games>0&&[wins,first,second].every(n=>Number.isInteger(n)&&n>=0)&&
    first+second===wins&&first<=games/2&&second<=games/2&&Math.abs(wins/games-target)<=.09&&
    Math.abs(first-second)/(games/2)<=.2
}
export function validEntry(id,data,target=.5){
  return data?.id===id&&data.target===target&&fitsOpponent(id,data.list)&&accepted(data.check,target)
}
