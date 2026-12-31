import {cards,suits} from './cards.js'

// Count printed symbols, including repetitions on different moves. This is
// separate from aceSplit, which estimates how many Aces to put in the deck.
export const deckTypes=['Character','Utility','Equipment','Ace']
export const costSymbols=[...suits,'☆']
export function moveCosts(list){
  const counts=Object.fromEntries(costSymbols.map(s=>[s,0]))
  for(const [key,copies] of Object.entries(list)){
    for(const move of cards[key].moves||[]){
      for(const suit of move.cost)counts[suit]+=copies
    }
  }
  return counts
}

export function costSources(list,suit){
  return Object.keys(list).map(key=>({key,count:moveCosts({[key]:list[key]})[suit]}))
    .filter(row=>row.count>0).sort((a,b)=>b.count-a.count)
}

export function costChanges(list,add,remove){
  const before=moveCosts(list)
  const gained=moveCosts({[add]:1})
  const lost=moveCosts(remove?{[remove]:1}:{})
  return costSymbols.filter(s=>gained[s]!==lost[s])
    .map(s=>({s,from:before[s],to:before[s]+gained[s]-lost[s]}))
}

// A named print occupies one place, or one per copy in the expanded view.
// The four basic Aces always occupy one place per suit.
export function spreadKeys(list,expanded){
  return Object.keys(list).filter(k=>!suits.includes(k))
    .sort((a,b)=>deckTypes.indexOf(cards[a].type)-
      deckTypes.indexOf(cards[b].type))
    .flatMap(k=>Array(expanded?list[k]:1).fill(k))
}

// Pick the largest readable print that fits. Dense lists can scroll vertically.
export function gridFit(count,width,height,compact,expanded){
  const gap=compact?8:expanded?6:10
  const rowGap=expanded?6:compact?14:17
  const min=40
  const max=compact&&width<500?80:expanded?111:160
  let size=0,columns=1
  for(let n=1;n<=Math.min(count,Math.floor((width+gap)/(min+gap)));n++){
    const rows=Math.ceil(count/n)
    const w=Math.min((width-(n-1)*gap)/n,((height+rowGap)/rows-rowGap)*5/7,max)
    if(w>size){columns=n;size=w}
  }
  if(size<min){
    columns=Math.max(1,Math.min(count,Math.floor((width+gap)/(min+gap))))
    size=Math.min(max,(width+gap)/columns-gap)
  }
  return {columns,size:Math.floor(size*10)/10,gap,rowGap}
}
