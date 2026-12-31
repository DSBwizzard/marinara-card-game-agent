import {foundation,expansion,retired,setOf} from './cards.js'
import {pools} from './booster.js'
import {hasFullArt,rarity,price} from './rarity.js'

export const sets=[foundation,expansion]
export const stock=sets.flatMap(set=>pools[set])
const special=[stock.filter(k=>rarity(k)==='Rare'),stock.filter(k=>rarity(k)==='Legendary'),stock.filter(hasFullArt)]
export const quote=(item,discount=.25)=>Math.round(price(item.k,item.full).craft*(1-discount))

// Keep the discovery slot distinct even when there's just one name left.
// A reservation travels with its owner and never occupies a new slot.
export function selection(known,reserved,random=Math.random){
  const items=[]
  function pick(pool,full=false){
    const choices=pool.filter(k=>reserved?.k!==k&&!items.some(item=>item.k===k))
    if(choices.length)items.push({k:choices[Math.floor(random()*choices.length)],full})
  }
  pick(stock.filter(k=>!known(k)))
  if(!items.length)pick(stock)
  for(const set of sets)pick(pools[set])
  const r=random(),tier=r<.6?0:r<.8?1:2
  pick(special[tier],tier===2)
  return items
}
export function requests(set,known,random=Math.random){
  const unseen=pools[set].filter(k=>!known(k)),items=[]
  while(unseen.length&&items.length<3){
    const [k]=unseen.splice(Math.floor(random()*unseen.length),1)
    items.push({k,full:false})
  }
  return items
}

export const packCost=200
export function readShop(shop={}){
  if(!shop||typeof shop!=='object'||Array.isArray(shop))throw Error('Invalid counter')
  const {day=0,played=0,stock=[],held=null,desk=[],asked=0,receipt=null}=shop
  const item=o=>o&&typeof o.k==='string'&&(retired.has(o.k)||Object.values(pools).some(keys=>keys.includes(o.k)))&&typeof o.full==='boolean'&&(!o.full||hasFullArt(o.k))&&(o.sold===undefined||o.sold===true)
  const valid=(items,n)=>Array.isArray(items)&&items.length<=n&&items.every(item)&&new Set(items.map(o=>o.k)).size===items.length
  if(![day,played,asked].every(n=>Number.isSafeInteger(n)&&n>=0)||asked>day||
    !valid(stock,4)||!valid(desk,3)||desk.some(o=>o.full)||held!==null&&(!item(held)||held.sold)||
    receipt!==null&&(!sets.includes(receipt.set)||!Array.isArray(receipt.pack)||receipt.pack.length!==5||
      new Set(receipt.pack).size!==5||!receipt.pack.every(k=>pools[receipt.set].includes(k)||retired.has(k)&&setOf(k)===receipt.set)||
      receipt.full!==null&&(!receipt.pack.includes(receipt.full)||!hasFullArt(receipt.full))))throw Error('Invalid counter')
  return {day,played,stock,held,desk,asked,receipt}
}
