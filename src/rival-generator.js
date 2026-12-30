import {cards,validDeck} from './cards.js'
import {mechanics,describe} from './mechanics.js'
import {opponents} from './decks.js'
import {generate} from './random-deck.js'
import {supportOptions} from './support-options.js'
import {combatVariation} from './combat.js'
import {battle} from './sparring.js'
import {accepted} from './generated-list.js'
import {auditDeck} from './activation.js'

// One job owns this worker. A guest is a structured card with supported
// effects supplied by a pack author. No code or natural language evaluation.
function installGuest(c){
  if(c.type!=='Character'||typeof c.key!=='string'||!/^guest-[a-z0-9-]{1,48}$/.test(c.key)||Object.hasOwn(cards,c.key)||
    typeof c.suit!=='string'||!/^[♠♥♦♣]{1,2}$/.test(c.suit)||new Set(c.suit).size!==c.suit.length||!Number.isSafeInteger(c.hp)||c.hp<=0||
    typeof c.name!=='string'||!c.name.trim()||!Array.isArray(c.moves)||!c.moves.length||
    c.moves.some(m=>!m||(m.amount!==undefined&&(!Number.isSafeInteger(m.amount)||m.amount<0))||
      typeof m.cost!=='string'||!/^([♠♥♦♣☆]){1,4}$/.test(m.cost)||
      [...m.cost].some(s=>s!=='☆'&&!c.suit.includes(s))))throw Error('Invalid guest')
  const profile=describe(c)
  if(profile.offers.includes('win'))throw Error('Unsupported guest victory condition')
  cards[c.key]=c
  mechanics[c.key]=profile
}
function shuffled(keys,seed){
  let state=seed>>>0
  const a=[...keys]
  for(let i=a.length-1;i>0;i--){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    const j=Math.floor((i+1)*state/4294967296)
    const t=a[j];a[j]=a[i];a[i]=t
  }
  return a
}
export function withGuest(guest,run){
  if(!guest)return run()
  installGuest(guest)
  try{return run()}finally{delete cards[guest.key];delete mechanics[guest.key]}
}
export function makeRival({id,seed,target=.5,guest,available},update=()=>{}){
  if(!Number.isInteger(seed)||!Number.isFinite(target)||target<.3||target>.7||
    (!guest&&!Object.hasOwn(opponents,id)))throw Error('Invalid opponent job')
  return withGuest(guest,()=>{
    const lead=guest?.key??opponents[id].form
    const baseOnly=!guest&&!opponents[id].variant
    const field=shuffled(Object.keys(opponents).filter(k=>guest||k!==id),seed)
    const lists=[],seen=new Set()
    const add=(list,style)=>{
      if(!list||!validDeck(list)||!list[lead]||auditDeck(list).missing.length)return false
      const key=JSON.stringify(Object.entries(list).sort())
      if(seen.has(key))return false
      seen.add(key)
      lists.push({list,style})
      return true
    }
    for(let i=0;i<3;i++){
      const draftSeed=(seed+Math.imul(i,2654435761))>>>0
      const {list,warnings,reasons}=generate({lead,seed:draftSeed,available,baseOnly})
      if(warnings.length)continue
      const options=supportOptions({list,seed:draftSeed,baseOnly,available,extended:true})
      const other=shuffled(options.slice(1),draftSeed)
      add(list,'draft')
      other.some(d=>add(d,'support'))
      if(!add(combatVariation({list,lead,reasons,baseOnly,available}),'combat'))
        other.some(d=>add(d,'support'))
    }
    if(!lists.length)return {id,target,reason:'pool'}
    let played=0
    function measure(d,group,count,offset){
      const scores={wins:0,games:0,first:0,second:0}
      for(const [i,op] of group.entries())for(let j=0;j<count;j++){
        const deal=(Math.imul(seed+offset+i*16+j,2654435761)*2+1)>>>0
        const seat=(i+j+offset)%2,enemy=opponents[op].list
        for(const order of [0,1]){
          const game=battle(seat?[enemy,d]:[d,enemy],deal,order^seat)
          if(game.winner===seat){
            scores.wins++
            scores[order?'second':'first']++
          }
          scores.games++
          if(++played%32===0)update(played)
        }
      }
      return scores
    }
    const distance=t=>Math.abs(t.wins/t.games-target)+.15*Math.abs(t.first-t.second)/t.games
    // Use common deals to compare lists, then fresh deals for the one
    // finalist. Every stage covers the entire field in both starting orders.
    const ranked=lists.map(d=>({...d,...measure(d.list,field,2,0)})).sort((a,b)=>distance(a)-distance(b))
    const top=ranked.slice(0,2)
    for(const t of top){
      const more=measure(t.list,field,2,2)
      for(const k in more)t[k]+=more[k]
    }
    const {list,style}=top.sort((a,b)=>distance(a)-distance(b))[0]
    const check=measure(list,field,5,4)
    return {id,seed,target,check,played,style,candidates:lists.length,
      ...(accepted(check,target,field.length)?{list}:{reason:'balance'})}
  })
}
