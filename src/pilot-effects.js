import {cards} from './cards.js'
import {mechanics} from './mechanics.js'

// Both pilots see the same action semantics but make independent decisions.
// Declarative plays are evaluated directly by each pilot before this fallback.
export function utilityRole(key){
  const e=mechanics[key]?.lines[0]
  if(e?.kind!=='utility')return
  if(e.mill)return e.damage?'millDamage':'mill'
  if(e.choose)return e.choose.some(x=>x.heal)?'drawOrHeal':'enemyStatus'
  if(e.look)return 'select'
  if(e.optional==='exchangeOneWithHand')return 'exchange'
  if(e.status==='Poisoned')return 'poisonAlly'
  if(e.search)return 'find'+e.search
  if(e.recover)return (e.draw?'drawAndRecover':'recover')+e.recover
  if(e.draw==='emptyBenchSlots')return 'drawVacancies'
  if(e.draw==='occupiedBenchSlots')return 'drawReserves'
  if(e.drawIfInjured)return 'injuredDraw'
  if(e.draw)return 'draw'
  if(e.target==='enemyActives'&&e.damage)return 'wideDamage'
  if(e.status==='Empowered')return e.damage?'hurtAndEmpower':'empower'
  if(e.status)return e.status
  if(e.requires==='enemyAtMost50')return 'finish'
  if(e.target==='allAllies')return 'teamHeal'
  if(e.target==='randomEnemyHandCard')return 'disrupt'
  if(e.requires==='enemyGear')return 'breakGear'
  if(e.requires==='discardAceAndReserve')return 'chargeReserve'
  if(e.target==='randomEnemyActive')return 'randomDamage'
  if(e.target==='unlockedActiveAndReserve')return 'swap'
  if(e.target==='injuredAlly')return 'heal'
}
export const benefitsFromStatus=u=>!!mechanics[u?.key]?.needs.includes('friendlyNegative')
export const wear=key=>mechanics[key]?.lines.find(l=>l.kind==='wear')
export const triggeredBy=(u,event)=>!!mechanics[u?.key]?.lines.some(l=>l.event===event)
export const recoilChoice=(g,p)=>p.b.some(u=>u&&u.id===g.choice.source&&cards[u.key].trigger==='recoilDraw')
