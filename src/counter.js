import {limit} from './cards.js'
import {earned,grant,protectedCopies} from './collection.js'
import {booster} from './booster.js'
import {notice,discovered,progress} from './discovery.js'
import {packCost,sets,selection,requests,quote} from './offers.js'

export function today(d=new Date()){
  return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
}
// Restocks don't accumulate. A new day or three completed rated duels
// since the last visit replaces the shelf. Orders last until tomorrow.
export function visit(state,day=today(),random=Math.random){
  if(state.free)return
  const s=state.shop
  if(day>s.day){s.day=day;s.stock=[];s.desk=[]}
  if(!s.stock.length||s.played>=3){
    s.stock=selection(k=>discovered(state,k),s.held,random)
    s.played=0
    for(const item of s.stock)notice(state,item.k,item.full)
  }
}
export function order(state,set,random=Math.random){
  const s=state.shop
  if(state.free||!sets.includes(set)||s.asked>=s.day||progress(state,set)<100)return false
  const options=requests(set,k=>discovered(state,k),random)
  if(!options.length)return false
  s.asked=s.day
  s.desk=options
  for(const {k} of options)notice(state,k)
  return true
}
export function reserve(state,item){
  const s=state.shop
  if(state.free||!item||item.sold)return false
  if(s.held===item){
    const slot=s.stock.find(o=>o.k===item.k&&o.full===item.full)
    if(slot)delete slot.sold
    s.held=null
    return true
  }
  if(s.held||!s.stock.includes(item))return false
  s.held={...item}
  item.sold=true
  return true
}
export function canBuy(state,item){
  if(!item||state.free||item.sold||state.dust<quote(item))return false
  const {k,full}=item,s=state.shop
  return (s.stock.includes(item)||s.held===item||s.desk.includes(item))&&
    earned(state,k,full)+(full?0:protectedCopies(state,k))<limit(k)
}
export function buy(state,item){
  if(!canBuy(state,item))return false
  const s=state.shop
  state.dust-=quote(item)
  grant(state,item.k,item.full)
  if(s.held===item)s.held=null
  else if(s.desk.includes(item))s.desk=[]
  else item.sold=true
  return true
}
// A purchase writes one settled receipt independently of the last win.
// Replaying the presentation never touches the wallet.
export function buyPack(state,set,random=Math.random){
  if(state.free||state.dust<packCost||!sets.includes(set))return false
  const draw=booster(set,random)
  state.dust-=packCost
  for(const k of draw.pack)grant(state,k,k===draw.full)
  state.shop.receipt={set,...draw}
  return true
}
