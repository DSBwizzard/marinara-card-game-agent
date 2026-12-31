import {pays} from './cards.js'
import {mechanics} from './mechanics.js'

// Only dependencies a deck can supply belong here. Ordinary damage, KOs,
// manual swaps, discards and attaching one Ace per turn need no special card.
// A search, a Prize and the turn draw never supply an effect draw.
const events={
  partnerDiscardedFromDeck:'partnerMill',beforePartnerAttack:'duplicate',
  activeEffectDrawExactlyOne:'singleDraw',effectDrawExactlyOne:'singleDraw',
  activeEffectDrawAtLeastTwo:'multiDraw',effectDrawAtLeastTwo:'multiDraw',
  partnerDamagedBoth:'wideAttack',activeTookRecoil:'recoil',wearerRecoil:'recoil',
  partnerDiscardedAceToAttack:'spendAce',enemyNewNegative:'negative',selfNewNegative:'friendlyNegative',
  shieldReducedAttack:'protect',shieldReducedPartnerAttackDamage:'protect',
  bothActivesHealedBySameEffect:'healBoth',partnerRecoveredHP:'heal',
  playEquipmentOnReserve:'gear',ownGearLeavesForDiscard:'gear',secondHeartAttachedNotMoved:'heartAce'
}
const conditions={
  partnerProtected:'protect',healedThisTurn:'heal',enemyNegative:'negative',
  selfNegative:'friendlyNegative',activeNegative:'friendlyNegative',
  selfEquipped:'gear',equippedAllies:'gear',otherAllyEquipped:'gear',ownDiscardEquipmentCount:'gear'
}
function dependency(a){
  if(a.cost==='bottomTwoDifferentBasicAces')return 'attachedAce'
  if(a.file)return 'file'
  if(a.condition==='draw')return 'extraDraw'
  if(a.condition==='shield')return 'protect'
  if(a.condition==='healed')return 'heal'
  if(a.condition==='ailment'||a.transfer==='selfNegativeToTarget')return 'friendlyNegative'
  if(a.drawIf==='outfits'||a.condition==='outfits'||a.needs.includes('gear')||
    a.needs.includes('benchGear')||a.needs.includes('discardGear')||a.search==='Equipment')return 'gear'
  if(a.if==='afflictedTargetHasPartner')return 'negative'
  if(a.if==='selfEmpowered')return 'empower'
  return events[a.event]||conditions[a.if]
}
function minimum(a){
  if(a.drawIf==='outfits'||a.condition==='outfits')return 3
  if(a.if==='otherAllyEquipped'||a.event==='secondHeartAttachedNotMoved'||
    a.event==='ownGearLeavesForDiscard'||a.cost==='bottomTwoDifferentBasicAces')return 2
  return 1
}
const canWear=(c,item)=>c.suit.includes(item.suit)&&(!item.lines[0].needsFirstMove||c.offers.includes('benchMove'))
function compatible(source,target,allies,list){
  const {card:c,line:a}=source,{card:d,line:b}=target
  const other=u=>u!==d||(!u.legendary&&list[u.key]>1)
  if(b.event==='beforePartnerAttack')return c!==d&&c.type==='Character'&&list[c.key]>=2&&a.amount>0
  if(b.event==='partnerDiscardedFromDeck'&&(!other(c)||c.type!=='Character'))return false
  if(b.event==='partnerDamagedBoth'||b.event==='partnerDiscardedAceToAttack'){
    if(b.event==='partnerDamagedBoth'&&!(a.amount&&a.each))return false
    if(c.type==='Character'&&!other(c))return false
    if(c.type==='Equipment'&&!allies.some(u=>other(u)&&canWear(u,c)))return false
  }
  if(b.event==='wearerRecoil'&&(a.kind!=='move'||!canWear(c,d)))return false
  if(b.event==='playEquipmentOnReserve'&&!allies.some(u=>other(u)&&canWear(u,c)))return false
  if(b.offers.includes('transferGear')&&allies.reduce((n,u)=>n+
    (canWear(u,c)?u.legendary?1:list[u.key]:0),0)<2)return false
  if(b.event==='partnerRecoveredHP'&&(a.target==='benchShield'||a.event==='swapOut'))return false
  if((b.event==='partnerRecoveredHP'||b.event==='shieldReducedPartnerAttackDamage'||b.if==='partnerProtected')&&
    (a.recipient==='partner'||a.target==='partner'||a.target==='injuredPartner')&&c.type==='Character'&&c!==d)return false
  if(b.kind==='ability'&&b.zone==='active'&&a.event==='partnerDamagedBoth'&&
    !d.lines.some(m=>m.each&&m.amount))return false
  if(b.event==='effectDrawAtLeastTwo'&&a.event==='wearerAttackKO')return false
  if(b.file&&c!==d)return false
  return true
}

// Resolve each line independently. A card can enable its own ability via
// another move, but a pair of conditional triggers cannot start itself.
export function auditDeck(list,book=mechanics){
  const cards=Object.keys(list).filter(k=>list[k]>0).map(k=>book[k])
  const allies=cards.filter(c=>c.type==='Character'&&!c.offers.includes('win'))
  const energy=cards.filter(c=>c.type==='Ace').flatMap(c=>Array(list[c.key]).fill(c.key))
  const rows=[],offers=new Map()
  for(const card of cards){
    const support=card.type==='Equipment'||card.type==='Utility'
    const usable=!support||allies.some(u=>canWear(u,card))
    for(const [i,line] of card.lines.entries()){
      if(card.offers.includes('win')&&!line.allDifferent)continue
      const blocked=!usable?'suit':line.phase==='action'&&!pays(energy,line.cost)?'cost':
        line.allDifferent?.some(k=>!list[k])?'pieces':null
      if(!usable&&i>0)continue
      const job=blocked||dependency(line)
      const row={card,line,i,job,ready:!job,blocked}
      rows.push(row)
      const tokens=line.amount&&list[card.key]>=2?[...line.offers,'duplicate']:line.offers
      for(const token of tokens){
        if(!offers.has(token))offers.set(token,[])
        offers.get(token).push(row)
      }
    }
  }
  const checks=rows.filter(r=>r.job)
  for(const r of checks){
    const pool=r.job==='extraDraw'?[...offers.get('singleDraw')||[],...offers.get('multiDraw')||[]]:offers.get(r.job)||[]
    r.sources=pool.filter(s=>s!==r&&compatible(s,r,allies,list))
    r.min=minimum(r.line)
    r.distinct=r.line.event==='ownGearLeavesForDiscard'||r.line.cost==='bottomTwoDifferentBasicAces'
  }
  function providers(r){
    const keys=[...new Set(r.sources.filter(s=>s.ready).map(s=>s.card.key))]
    return {keys,count:r.distinct?keys.length:keys.reduce((n,k)=>n+list[k],0)}
  }
  let changed
  do{
    changed=false
    for(const r of checks)if(!r.ready&&!r.blocked&&providers(r).count>=r.min){
      r.ready=true
      changed=true
    }
  }while(changed)
  const results=checks.map(r=>{
    const {keys,count}=providers(r),{line:a,card:c,job}=r
    // Negative conditions can come from the other side of the table.
    // Keep conditional bonuses separate from unusable Equipment and triggers.
    const optional=!r.blocked&&(job==='friendlyNegative'||a.kind==='move'&&!a.file||
      a.kind==='replacement'||a.drawIf&&a.recover)
    const self=keys.includes(c.key)&&!['partnerDamagedBoth','partnerDiscardedAceToAttack'].includes(a.event)
    const status=!r.ready?(optional?'conditional':'missing'):
      count<=2&&!self&&!r.distinct?'thin':'supported'
    return {key:c.key,index:r.i,job,status,providers:keys,count,minimum:r.min}
  })
  const thin=results.filter(t=>t.status==='thin'&&['ability','wear'].includes(book[t.key].lines[t.index].kind))
  return {checks:results,thin,missing:results.filter(t=>t.status==='missing')}
}

// A variant can leave a pre-existing concern in place, but cannot strand
// a new effect or take a supported ability down to one or two sources.
export function preservesSupport(before,after){
  const same=(r,t)=>t.key===r.key&&t.index===r.index
  return after.missing.every(r=>before.missing.some(t=>same(r,t)))&&
    after.thin.every(r=>before.thin.some(t=>same(r,t)&&t.count<=r.count)||before.missing.some(t=>same(r,t)))
}
