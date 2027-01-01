// The same public contract drives the invitation, both seats and simulated play.
// Deck identity belongs to the encounter, never to a particular card in a hand.
export const levels=Object.freeze({
  Casual:{target:.40,actions:1,replies:0},
  Standard:{target:.50,actions:2,replies:0},
  Hard:{target:.575,actions:2,replies:1},
  Expert:{target:.65,actions:2,replies:2}
})
// Keep the legacy pilot readable for saved matches and prior study runs.
export const playLevels=['Casual','Standard','Hard']
export const levelName=k=>({Casual:'Easy',Standard:'Medium',Hard:'Hard',Expert:'Hard'})[k]
export const normal=Object.freeze({difficulty:'Standard',prizes:4,handLimit:7})
export function seat(plan,level=plan?.difficulty??normal.difficulty){
  const {prizes=normal.prizes,handLimit=normal.handLimit}=plan?.conditions??{}
  if(!Object.hasOwn(levels,level)||!Number.isInteger(prizes)||prizes<0||prizes>12||
    !Number.isInteger(handLimit)||handLimit<1||handLimit>60)throw Error('Invalid encounter')
  return {difficulty:level,prizes,handLimit}
}
export const rulesFor=(g,side)=>g.seats?.[side]??normal
export function conditions({prizes,handLimit}){
  const lines=[]
  if(!prizes)lines.push('Your opponent starts with no Prizes.','Your opponent cannot claim Prizes or win through Prizes.')
  else if(prizes!==normal.prizes)lines.push('Your opponent starts with '+prizes+' Prizes.')
  if(handLimit!==normal.handLimit)lines.push('Your opponent’s hand limit is '+handLimit+'.')
  return lines
}
export function band(rate){
  const names=playLevels
  return names.reduce((a,b)=>Math.abs(rate-levels[b].target)<Math.abs(rate-levels[a].target)?b:a)
}
