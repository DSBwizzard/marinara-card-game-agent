import {cards,foundation,expansion,setOf} from './cards.js'
import {rarity,hasFullArt} from './rarity.js'

export const pools=Object.fromEntries([foundation,expansion].map(set=>[set,
  Object.keys(cards).filter(k=>rarity(k)&&setOf(k)===set)]))
const groups=Object.fromEntries(Object.entries(pools).map(([set,keys])=>[set,{
  ...Object.groupBy(keys,rarity),art:keys.filter(hasFullArt)
}]))

// Packs are independent of ownership. Reserve an approved Full Art first
// so the 5% edition roll works even with a small pool of approved prints.
export function booster(set,random=Math.random){
  const pick=choices=>choices[Math.floor(random()*choices.length)]
  const group=groups[set]
  const roll=random()
  const last=roll<.80?'Uncommon':roll<.95?'Rare':'Legendary'
  const slots=['Common','Common','Common','Uncommon',last]
  let full=null
  if(random()<.05){
    full=pick(group.art.filter(k=>last==='Legendary'?cards[k].legendary:slots.includes(rarity(k))))
  }
  const fixed=full?slots.indexOf(rarity(full)):-1
  const pack=[]
  for(const [i,tier] of slots.entries()){
    pack.push(i===fixed?full:pick(group[tier].filter(k=>k!==full&&!pack.includes(k))))
  }
  return {pack,full}
}
