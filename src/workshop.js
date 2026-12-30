import {cards,countList,validDeck,suits,retired} from './cards.js'
import {aceSplit} from './decks.js'
import {available,missing,canUse} from './collection.js'
import {generate} from './random-deck.js'
import {auditDeck,preservesSupport} from './activation.js'

// Keep every chosen copy, including Aces. Use the generator for support,
// even when the chosen card isn't a leader. A sparse pool can fall back
// to a playable opening and a suit-weighted Ace mix.
export function completeDeck(state,original,lead,seed=1){
  const list={...original}
  if(lead&&!list[lead])list[lead]=1
  if(missing(state,list)||!countList(list))return null
  const pool=Object.fromEntries(Object.keys(cards).map(k=>[k,available(state,k)]))
  const head=[lead,...Object.keys(list)].find(k=>cards[k]?.type==='Character'&&!retired.has(k))
  let proposal
  try{proposal=generate({available:pool,seed,lead:head}).list}
  catch{
    try{proposal=generate({available:pool,seed}).list}
    catch{return null}
  }
  let slots=60-countList(list).total
  const add=(k,n)=>{
    const amount=Math.min(n,slots)
    if(amount>0){list[k]=(list[k]||0)+amount;slots-=amount}
  }
  const desired=Object.keys(proposal).filter(k=>!suits.includes(k))
  const reserve=Math.max(0,20-countList(list).Ace)
  // Leave at least one valid opener, even for an all-piece draft.
  const opener=(draft,n)=>validDeck(n?{...draft,'♣':(draft['♣']||0)+n}:draft)
  const opens=()=>opener(list,slots)
  if(slots&&!opens()){
    const first=desired.find(k=>cards[k].type==='Character'&&(list[k]||0)<pool[k]&&
      opener({...list,[k]:(list[k]||0)+1},slots-1))
    if(first)add(first,1)
  }
  for(const k of desired)add(k,Math.min(slots-reserve,proposal[k]-(list[k]||0)))
  const want=aceSplit(list,slots+countList(list).Ace)
  for(const [k,n] of Object.entries(want))add(k,n-(list[k]||0))
  if(slots>0)add(suits[0],slots)
  return canUse(state,list)?list:null
}
export function exchange(list,k,cut){
  const result={...list,[k]:(list[k]||0)+1}
  if(!--result[cut])delete result[cut]
  return result
}
export function cuts(list,k){
  const retiredList=Object.keys(list).some(id=>retired.has(id))
  const before=retiredList?null:auditDeck(list)
  const rows=[]
  for(const cut of Object.keys(list)){
    if(k===cut)continue
    const next=exchange(list,k,cut)
    if(!validDeck(next))continue
    const safe=before&&!retired.has(k)&&preservesSupport(before,auditDeck(next))
    const same=cards[k].type===cards[cut].type,extra=list[cut]>1
    const reason=safe?'supportSafe':extra?'spareCopy':same?'sameRole':'manualCut'
    const score=Number(safe)*12+Number(extra)*3+Number(same)*4-
      Number(!!cards[cut].legendary)*2-Number(suits.includes(cut)&&!same)*5
    rows.push({cut,score,reason})
  }
  return rows.sort((a,b)=>b.score-a.score)
}
