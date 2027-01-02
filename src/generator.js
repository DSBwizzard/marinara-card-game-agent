// Experimental, side-effect free. No registered decks, storage, imports from
// the UI, or full matches are required to generate or inspect a list.
import {mechanics} from './mechanics.js'
import {foundation,casino,suits,pays} from './cards.js'
import {auditDeck,preservesSupport} from './activation.js'
import {change} from './deck-swap.js'

// Predict possible borrowed moves for one board. A move on the Bench can
// supply a draw, a passive of the teacher cannot. Duel.legal checks live
// restrictions such as locks and cooldowns when the player actually acts.
export function borrowedMoves({lender,teacher,energy,gear}){
  if(!lender.offers.includes('borrow')||teacher.type!=='Character')return []
  const moves=teacher.lines.filter(a=>a.kind==='move')
  const replace=gear?.lines.find(a=>a.kind==='replacement')
  if(replace&&moves.length&&teacher.suit.includes(gear.suit))moves[0]=replace
  return moves.filter(m=>!energy||pays(energy,m.cost))
}

// Every score comes from the lines that supply or consume an effect.
// Move text, names, IDs and themes have no weight in the draft.
const common=new Set(['partner','attachedAce','benchPlay','benchMove'])
function access(a){
  if(a.phase==='action')return 1/Math.max(1,a.cost.length*.65)
  return a.requires||a.drawIf||a.event?.includes('KO')?.55:1
}
export function priorities(c){
  const weights={}
  for(const l of c.lines){
    for(const k of l.needs){
      if(common.has(k))continue
      const w=(l.kind==='ability'?8:5)*access(l)
      weights[k]=Math.max(weights[k]||0,w)
    }
  }
  return weights
}

// A partner's action that protects the other Active targets the observer,
// not the partner. A two-Active trigger already occupies both slots.
function supplies(a,b,token,provider){
  if(!b.needs.includes(token)||common.has(token))return false
  if(a.resource==='utility'&&b.resource==='utility')return false
  if(a.kind==='wear'&&b.kind==='wear'&&b.target==='wearer')return false
  if(b.event==='partnerDamagedBoth'&&!a.each)return false
  if(a.event==='partnerDamagedBoth'&&b.kind==='ability'&&b.zone==='active')return false
  if(provider.type==='Character'&&a.recipient==='partner'&&
    (b.if==='partnerProtected'||['shieldReducedPartnerAttackDamage','partnerRecoveredHP'].includes(b.event)))return false
  return true
}
export function links(provider,consumer){
  const out=new Set()
  for(const a of provider.lines)for(const b of consumer.lines)for(const token of a.offers)
    if(supplies(a,b,token,provider))out.add(token)
  return [...out]
}

// A strong duo must complete a cycle involving the lead's ability, not just
// share a suit or repeat one effect. Prefer an equal palette and cheap access.
export function partnership(lead,mate){
  if(!lead||!mate||lead===mate||mate.type!=='Character'||mate.offers.includes('win'))return 0
  const trigger=lead.lines.find(a=>a.kind==='ability')
  if(!trigger)return 0
  const back=links(lead,mate)
  if(!back.length)return 0
  let best=0
  for(const a of mate.lines)for(const token of a.offers){
    if(!supplies(a,trigger,token,mate)||!back.some(t=>t!==token))continue
    const responds=mate.lines.some(l=>l.kind==='ability'&&l.needs.some(n=>back.includes(n)))
    if(mate.legendary&&(!responds&&!mate.lines.some(l=>l.kind==='move'&&l.needs.some(n=>back.includes(n)))||a.kind!=='ability'))continue
    best=Math.max(best,access(a)+(responds?2:0)+
      ([...lead.suit].every(s=>mate.suit.includes(s))?2:0))
  }
  return best
}
export function findPartner(lead,pool){
  return pool.filter(c=>[...c.suit].every(s=>lead.suit.includes(s)))
    .map(c=>[c,partnership(lead,c)]).filter(([,v])=>v>0)
    .sort((a,b)=>b[1]-a[1])[0]?.[0]
}
const pairs=new WeakMap()
function affinity(a,b){
  if(!pairs.has(a))pairs.set(a,new WeakMap())
  const row=pairs.get(a)
  if(!row.has(b))row.set(b,links(a,b).length+links(b,a).length)
  return row.get(b)
}
const matchSuit=(c,pair)=>[...c.suit].every(s=>pair.includes(s))
const ordinary=c=>!c.legendary&&c.type!=='Ace'&&!c.offers.includes('win')
const copies=(list,k)=>list[k]||0
export function rate(c,weights,list,book,lead){
  const jobs=new Set(),parts=new Map()
  for(const a of c.lines)for(const token of a.offers){
    if(!weights[token])continue
    if(lead?.needs.includes(token)&&!lead.lines.some(b=>supplies(a,b,token,c)))continue
    parts.set(token,Math.max(parts.get(token)||0,weights[token]*access(a)))
    jobs.add(token)
  }
  // A teacher supplies actual attacks, with a preference for useful moves
  // the borrower can afford. Count any effects a leader sets up in return.
  const attacks=c.lines.filter(l=>l.phase==='action'&&l.amount)
  const cheap=Math.max(0,...attacks.filter(m=>m.cost.length===1).map(m=>m.amount*(m.hits||1)))
  const ceiling=Math.max(0,...attacks.map(m=>m.amount*(m.hits||1)*(m.each?2:1)))
  let score=cheap/18+ceiling/52
  if(lead){
    // Compare conditional payoffs separately from direct supplies.
    // A cheap early hit can cash in a mark or follow a forced switch.
    const follow=lead.paths?.some(p=>p.result==='partnerAttack')
    if((follow||lead.needs.includes('knockout'))&&cheap){
      jobs.add(follow?'followUp':'finishTarget')
      score+=Math.min(2,cheap/15)
    }
    if(lead.needs.includes('handCard')){
      const sources=c.paths?.filter(p=>p.result==='handCard')||[]
      if(sources.length){
        jobs.add('spareCard')
        score+=Math.max(...sources.map(p=>2*access(c.lines[p.line])/p.steps.length))
      }
    }
    if(lead.needs.includes('file')&&lead.paths?.some(p=>p.result==='file')&&
      c.paths?.some(p=>p.result==='shieldReducedAttack'&&c.lines[p.line].amount)){
      jobs.add('attackAndProtect')
      score+=2
    }
    for(const token of links(lead,c)){jobs.add('uses '+token);score+=3}
    for(const token of lead.needs)if(common.has(token)&&c.offers.includes(token)&&token!=='partner'){
      jobs.add(token)
      score+=token==='benchMove'?Math.max(0,...attacks.map(m=>access(m)*(m.each?7:2)+m.offers.length*.5)):1
    }
    if(lead.needs.includes('distinctBench')&&c.offers.includes('bounce')){jobs.add('benchSpace');score+=6}
    if(lead.needs.includes('benchGear')&&c.offers.includes('playGearDraw')){jobs.add('playGearDraw');score+=5}
  }
  for(const [k,v] of parts){
    const providers=Object.keys(list).filter(p=>book[p]!==lead&&book[p].offers.includes(k))
    score+=v/(1+providers.length*.35)
  }
  let overlap=0
  for(const [k,n] of Object.entries(list))if(k!==c.key&&book[k].type!=='Ace')overlap+=Math.min(2,affinity(c,book[k]))*n
  if(c.type==='Equipment'){
    const allies=Object.keys(list).map(k=>book[k]).filter(a=>a.type==='Character')
    const reach=allies.filter(a=>a.suit.includes(c.suit)).length/Math.max(1,allies.length)
    score+=reach*2+(c.needs.length?0:1)
  }
  score+=c.offers.includes('multiDraw')?2:c.offers.includes('singleDraw')?1.3:0
  return {score:score+Math.min(3,overlap*.17),jobs:[...jobs]}
}
export {change}
export function review({form,list},options={}){
  const {book=mechanics,weights=priorities(book[form]),baseOnly=[foundation,casino].includes(book[form].set),keep={}}=options
  const pair=suits.filter(s=>list[s])
  const lead=book[form]
  const pool=Object.values(book).filter(c=>ordinary(c)&&(!baseOnly||c.set===lead.set)&&matchSuit(c,pair))
  const scores=Object.fromEntries(pool.map(c=>[c.key,rate(c,weights,list,book,lead)]))
  const before=auditDeck(list,book)
  const trials=[]
  for(const [from,n] of Object.entries(list)){
    const old=book[from]
    if(!scores[from])continue
    const spare=n-(keep[from]??0)
    if(spare<=0)continue
    for(const c of pool){
      const to=c.key,seen=copies(list,to)
      if(to===from||old.type!==c.type||!scores[to].jobs.length)continue
      const count=Math.min(2,spare,c.limit-seen)
      if(count<1)continue
      if(lead.needs.includes('distinctBench')&&c.type==='Character'&&seen&&n===count)continue
      // Preserve at least one cheap attacker in each originally supported suit.
      if(count===n&&old.offers.includes('quick')&&!pool.some(u=>(u.key===to||u.key!==from&&list[u.key])&&u.suit===old.suit&&u.offers.includes('quick')))continue
      const score=scores[to].score-scores[from].score-1.45*seen+(count-1)*.85
      if(score<=0)continue
      const after=auditDeck(change(list,from,to,count),book)
      if(!preservesSupport(before,after))continue
      trials.push({from,to,count,score,add:scores[to].jobs,lose:scores[from].jobs})
    }
  }
  return trials.sort((a,b)=>b.score-a.score)
}
