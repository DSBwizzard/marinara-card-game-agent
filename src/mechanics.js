// Read-only descriptions for planning. The duel engine remains authoritative.
// A line describes one action or trigger. Offers are possible outcomes, not
// promises. Needs include conditions which improve a card as well as costs.
import {clubDamage} from './starter-printings.js'
import {cards,negatives,limit,setOf,golden} from './cards.js'

const words=s=>s?s.split(' '):[]
const line=(kind,needs,offers,detail={})=>({kind,needs:words(needs),offers:words(offers),...detail})
const checked=(table,key)=>{
  if(!Object.hasOwn(table,key))throw Error('Missing mechanical description for '+key)
  return table[key]
}
const draw=n=>n===1?'singleDraw':'multiDraw'
const ability={
  dealIn:['partner attachedAce','singleDraw',{event:'aceFromHandToPartner',draw:1}],
  souvenir:['partnerMill','recoverCard',{event:'partnerDiscardedFromDeck',target:'oneOfThoseCards'}],
  review:['','partnerMill selfMill arrange discardThisTurn stockDiscard',{phase:'prep1',look:3,discard:1,rest:'orderOnTop'}],
  membership:['partner duplicate','attackBonus',{event:'beforePartnerAttack',cost:'revealAndBottomCopy',bonus:clubDamage}],
  countdown:['partner','empower',{event:'thirdFriendlyAttack',target:'attackersPartner'}],
  quiet:['partner injury','heal',{event:'endTurn',if:'oneActiveAttacked',target:'restingPartner',heal:20}],
  bet:['handCard knockout','multiDraw',{phase:'prep1',cost:'discardOne',target:'enemyActive',if:'markedTargetKOThisTurn',draw:2}],
  archive:['discardAce discardCharacter','recoverCharacter',{phase:'prep1',cost:'bottomTwoDifferentBasicAces',target:'discardedCharacter'}],
  checkout:['benchGear','returnGear',{phase:'prep1',target:'equippedReserve'}],
  lend:['benchMove partner','borrow swap',{actor:'partner',payer:'partner',source:'reserve',optionalSwap:'actorWithTeacherIfUnlocked'}],
  closeUp:['wideAttack','negative Vulnerable',{event:'partnerDamagedBoth',target:'survivingEnemyActive'}],
  crowd:['wideAttack','singleDraw',{event:'partnerDamagedBoth',draw:1}],
  learn:['recoil partner','empower',{event:'activeTookRecoil',target:'otherActive'}],
  recoilDraw:['recoil','singleDraw',{event:'activeTookRecoil',draw:1}],
  onHeal:['heal','empower',{event:'partnerRecoveredHP',target:'partner'}],
  team:['protect','attackBonus',{if:'partnerProtected',target:'partner',bonus:20}],
  regen:['heartAce','regenerate',{event:'secondHeartAttachedNotMoved'}],
  file:['protect','file',{event:'shieldReducedAttack',max:3}],
  shred:['protect','mill',{event:'shieldReducedAttack',mill:2}],
  leave:['protect injury','heal',{event:'shieldReducedPartnerAttackDamage',if:'partnerSurvived',target:'partner',heal:20}],
  research:['negative','singleDraw',{event:'enemyNewNegative',draw:1}],
  photo:['singleDraw','empower',{event:'effectDrawExactlyOne',target:'friendlyActive'}],
  encore:['multiDraw partner','empower',{event:'effectDrawAtLeastTwo',target:'partner'}],
  fan:['friendlyNegative','singleDraw',{event:'selfNewNegative',draw:1}],
  lift:['spendAce','attachExtra',{event:'partnerDiscardedAceToAttack',target:'self'}],
  training:['attachExtra partner','attackBonus',{if:'selfTwoOrMoreAttached',target:'partner',bonus:10,bonusAtThreeOrMore:20}],
  notes:['benchPlay','singleDraw',{event:'characterFromHandToBench',draw:1}],
  relay:['swap attachedAce','moveAce',{zone:'field',event:'friendlySwap',from:'outgoing',target:'incoming'}],
  shiny:['benchGear','singleDraw',{event:'playEquipmentOnReserve',draw:1}],
  salvage:['discardGear gear','recoverGear',{event:'ownGearLeavesForDiscard',target:'differentDiscardedEquipmentName'}],
  trash:['discardGear','attackBonus',{if:'ownDiscardEquipmentCount',per:10,cap:30}],
  memory:['discardCharacter','recoverCharacter',{event:'ownKO',target:'anotherDiscardedCharacter'}],
  clinical:['forceSwap','partnerMill selfMill singleDraw',{event:'enemySwappedIn',target:'self',draw:1}],
  plot:['forceSwap','Vulnerable negative',{event:'enemySwappedIn',target:'incomingEnemy'}],
  issue:['swap gear','transferGear',{zone:'field',event:'friendlySwap',if:'incomingCanWear',from:'outgoing',target:'incoming'}],
  forward:['swap enemyBench','forceSwap',{event:'selfSwappedIn',target:'enemyActive',choice:'opponentPicksReserve'}],
  shared:['healBoth injury','multiDraw',{event:'bothActivesHealedBySameEffect',minEach:10,draw:2}],
  taunt: ['','redirect',{if:'active',target:'enemySingleTargetAttacks'}],
  golden:['searchCharacter prizeExchange recoverCharacter select singleDraw multiDraw','win',{zone:'hand',allDifferent:golden,reveal:'afterCleanup',holdUntil:'nextTurnStart'}]
}
const onceOwn=words('clinical review membership souvenir dealIn bet archive checkout lend closeUp research photo encore lift notes shiny salvage forward shared')
function passive(c){
  const id=c.golden?'golden':c.lend?'lend':c.taunt?'taunt':c.trigger
  const [w,o,data]=checked(ability,id)
  return line('ability',w,o,{id,zone:'active',phase:'ongoing',text:c.passive,
    ...(onceOwn.includes(id)?{limit:'ownTurn'}:words('fan onHeal relay').includes(id)?{limit:'eachTurn'}:{}),
    optional:words('review souvenir membership bet archive checkout lend closeUp recoilDraw onHeal photo lift relay salvage forward').includes(id),...data})
}

const bonus={
  memorabilia:['discardThisTurn','ownDiscardThisTurn'],
  breakthrough:['stockDiscard','ownDiscardAtLeastEight'],
  sleepy:['partner','partnerHasNotAttacked'],
  full:['heal','selfFull'],finish:['damage','targetAtMost50'],answer:['partner','partnerHitLastTurn'],
  relayBonus:['swap','swappedThisTurn'],second:['partner','otherSlotSpent'],afflicted:['friendlyNegative','selfNegative'],
  viral:['friendlyNegative','activeNegative',10],punish:['negative','enemyNegative'],healthy:['heal','healedThisTurn'],
  alone:['knockout','targetWithoutPartner',30],erode:['mill','enemyDiscardAtLeastSix'],outfit:['gear','selfEquipped'],
  memory:['discardCharacter','discardedCharacters',10,30],surge:['singleDraw multiDraw','cardsDrawnThisTurn',10,30],
  build:['attachExtra','attachedAces',10,30],camp:['benchPlay','reserveCount',10,30],
  expedition:['distinctBench','distinctReserveNames',10,30],equip:['gear','equippedAllies',10,40]
}
const effects={
  cycle:['','singleDraw discardThisTurn stockDiscard',{draw:1,discard:1}],
  coffee:['friendlyNegative','cleanse',{target:'self',which:'choice'}],
  fireworks:['empower','wideAttack',{if:'selfEmpowered',splash:10}],
  '':['',''],empower:['partner','empower',{recipient:'partner'}],protect:['partner','protect',{recipient:'partner'}],
  spend:['attachedAce','spendAce discardAce',{costExtra:'discardAttachedAce'}],
  recoil:['','recoil injury',{selfDamage:10}],restore:['partner injury','heal',{heal:10,recipient:'partner'}],
  bond:['injury','heal healBoth',{heal:10,recipient:'bothActives'}],
  trail:['benchPlay','bounce benchSpace',{return:'optionalReserve',discard:'attachments'}],
  dig:['','partnerMill selfMill',{selfMill:2}],yeet:['gear','throwGear discardGear',{if:'targetHasPartner',optionalCost:'discardOwnGear',splash:20}],
  draw:['','singleDraw',{draw:1}],remember:['discardCharacter','recoverCharacter'],
  retcon:['enemyBench','forceSwap',{if:'targetSurvives',choice:'opponentPicksReserve'}],
  mill:['','mill'],strip:['enemyGear','removeGear'],experiment:['','negative Poisoned friendlyNegative',{also:'poisonPartner'}],
  loot:['discardGear','recoverGear'],recycle:['discardAce','recoverAce'],
  repeat:['negative','negative',{if:'afflictedTargetHasPartner',copy:'oneNegative'}],
  share:['friendlyNegative','negative cleanse',{transfer:'selfNegativeToTarget'}],
  Charge:['discardAce','attachExtra',{target:'self',requires:'discardAce'}],
  Heal:['injury','heal',{target:'injuredActive',heal:30}],Cleanse:['injury friendlyNegative','heal cleanse',{target:'injuredOrAfflictedActive',heal:20}],
  Triage:['injury','heal',{target:'injuredPartner',heal:10}],Protect:['partner','protect',{target:'partner'}],
  Recall:['discardCharacter benchSpace','revive',{target:'emptyBenchSlot',requires:'legalDiscardedCharacter'}],
  redTape:['file enemyBench','forceSwap negative Vulnerable empower',{costExtra:'file',target:'enemyActiveAndReserve',recipient:'incomingEnemyAndOwnPartner'}]
}
function move(m,n,replacement){
  const id=m.amount?m.effect||'':m.file?'redTape':m.kind
  const [w,o,extra]=negatives.includes(id)?['','negative '+id]:Object.hasOwn(bonus,id)?
    [bonus[id][0],'attackBonus',{if:bonus[id][1],bonus:bonus[id][2]??20,cap:bonus[id][3]}]:checked(effects,id)
  const {kind:label,...params}=m
  const a=line(replacement?'replacement':'move',w,o,{id:id||'damage',index:n,phase:'action',actor:replacement?'wearer':'active',
    payer:'actor',target:m.each?'enemyActives':'enemyActive',label,...params,...extra})
  if(a.offers.includes('selfMill'))a.offers.push('discardThisTurn','stockDiscard')
  if(m.amount){
    a.offers.push('attack','damage')
    if(m.each)a.offers.push('wideAttack')
    if(m.cost.length<=1)a.offers.push('quick')
    if(m.drawOnBoth||m.drawOnKO){
      a.draw=1
      a.drawIf=m.drawOnBoth?'damagedBoth':'targetKO'
      a.offers.push('singleDraw')
    }
  }
  return a
}

// Legacy Utilities resolve in duel.play by key. Keep legality and optional
// results separate, e.g. searching an empty deck remains legal.
const legacy={
  E1:['','multiDraw',{draw:2}],E2:['','searchCharacter',{search:'Character'}],
  E3:['benchPlay','swap',{target:'unlockedActiveAndReserve',requires:'unlockedActiveAndReserve'}],
  EH1:['injury','heal',{target:'injuredAlly',heal:30,requires:'injury'}],
  ES1:['','empower',{target:'friendlyActive',status:'Empowered'}],
  EH2:['','protect cleanse',{target:'friendlyActive',status:'Protected',remove:'oneNegativeIfAble'}],
  E4:['','negative',{target:'enemyActive',choose:['Weakened','Locked','Confused']}],
  E5:['','damage selfMill',{target:'randomEnemyActive',damage:20,selfMill:1}],
  D6:['mill','mill damage',{mill:3,damage:10,target:'enemyActives',damageIf:'enemyDiscardAtLeastSixAfterMill'}],
  C10:['','select',{requires:'deckNotEmpty',look:3,keep:1,rest:'bottomInOrder'}],
  B5:['','multiDraw heal healBoth',{choose:[{draw:2},{heal:20,target:'friendlyActives'}]}],
  E6:['','searchAce',{search:'Ace'}],E7:['discardGear','recoverGear singleDraw',{requires:'discardGear',recover:'Equipment',draw:1}],
  E8:['benchSpace','singleDraw multiDraw',{requires:'benchSpace',draw:'emptyBenchSlots'}],
  ES2:['','damage',{damage:10,target:'enemyActives'}],
  ES3:['','empower injury',{target:'friendlyActive',status:'Empowered',damage:10}],
  ES4:['','multiDraw',{draw:2,drawIfInjured:3}],
  ES5:['damage','damage',{target:'enemyActiveAtMost50',damage:20,requires:'enemyAtMost50'}],
  EH3:['injury','heal healBoth',{heal:10,target:'allAllies'}],
  EH4:['discardCharacter','recoverCharacter',{requires:'discardCharacter',recover:'Character'}],
  EH5:['','regenerate',{target:'friendlyActive',status:'Regenerating'}],
  ED1:['','discardEnemyHand',{target:'randomEnemyHandCard',requires:'enemyHand'}],
  ED2:['','mill',{mill:4}],ED3:['enemyGear','removeGear',{target:'enemyEquipment',requires:'enemyGear'}],
  ED4:['','negative Vulnerable',{target:'enemyActive',status:'Vulnerable'}],
  ED5:['','friendlyNegative searchAce',{target:'friendlyActive',status:'Poisoned',search:'Ace'}],
  EC1:['discardAce benchPlay','attachExtra',{target:'reserve',requires:'discardAceAndReserve'}],
  EC2:['','searchGear',{search:'Equipment'}],
  EC3:['benchPlay','singleDraw multiDraw',{requires:'occupiedBench',draw:'occupiedBenchSlots'}],
  EC4:['','selfMill recoverAce',{selfMill:3,recover:'Ace'}],
  EC5:['discardGear','recoverGear',{requires:'discardGear',recover:'Equipment',upTo:2}],
  EC6:['discardAce','recoverAce singleDraw',{requires:'discardAce',recover:'Ace',draw:1}],
  PX:['','prizeExchange',{requires:'prizes',optional:'exchangeOneWithHand',shufflePrizes:true}]
}
const statusOffers={Protected:'protect',Empowered:'empower',Regenerating:'regenerate'}
function utility(c){
  const spec={phase:'prep',resource:'utility',afterTurn:1,battlefieldSuit:c.suit,target:'self',text:c.text}
  if(!c.play){
    const [w,o,data]=checked(legacy,c.key)
    return line('utility',w,o,{...spec,...data})
  }
  const e=c.play,a=line('utility','','',{...spec,...e})
  if(e.target==='benchShield'){a.requires='injuredReserveAndActive';a.needs.push('injuredReserve')}
  if(e.heal){
    a.offers.push('heal')
    if(e.target==='team')a.offers.push('healBoth')
    if(e.target!=='benchShield')a.needs.push('injury')
  }
  if(e.damage)a.offers.push(e.target==='ally'?'injury':'damage')
  if(e.dig)a.offers.push('selfMill')
  if(e.mill)a.offers.push('mill')
  if(e.arrange)a.offers.push('arrange')
  if(e.draw){
    a.offers.push(draw(e.draw))
    if(e.drawIf)a.needs.push(checked({trained:'attachExtra',knockout:'damage',diverse:'distinctBench',outfits:'gear'},e.drawIf))
  }
  if(e.recover){
    const t=e.recover==='Equipment'?'Gear':e.recover
    a.needs.push('discard'+t)
    a.offers.push('recover'+t)
  }
  if(e.status){
    if(negatives.includes(e.status))a.offers.push(...(e.target==='ally'?['friendlyNegative']:['negative',e.status]))
    else a.offers.push(checked(statusOffers,e.status))
  }
  return a
}

const items={
  ovation:['multiDraw partner','empower',{event:'effectDrawAtLeastTwo',target:'partner',limit:'ownTurn',zone:'active'}],
  lastDraw:['','multiDraw',{event:'wearerAttackKO',draw:2}],
  G2:['','prevent discardGear',{event:'nextAttackHit',prevent:20,discard:true}],
  GS1:['injury','attackBonus',{if:'wearerInjured',bonus:10}],
  GS2:['','attackBonus',{if:'targetFull',bonus:10}],
  bandage:['injury','heal',{event:'ownTurnEndActive',heal:10}],
  aid:['swap injury','heal discardGear',{event:'swapOut',heal:30,discard:true}],
  spark:['singleDraw','damage',{event:'activeEffectDrawExactlyOne',damage:10,target:'enemyActive'}],
  surge:['multiDraw','empower',{event:'activeEffectDrawAtLeastTwo',target:'wearer'}],
  G5:['','survive discardGear',{event:'wouldKO',hp:10,discard:true}],
  bookmark:['attachedAce','recoverAce',{event:'wearerKO',from:'attached'}],
  typing:['swap','multiDraw discardGear',{event:'swapOut',draw:2,discard:true}],
  GS3:['partner','attackBonus',{if:'otherSlotSpent',bonus:10}],
  GH3:['partner','prevent',{if:'wearerActive',target:'partner',perHit:10}],
  GD1:['negative','attackBonus',{if:'enemyNegative',bonus:10}],
  mute:['','negative Weakened',{event:'wearerKO',target:'enemyActives'}],
  shred:['','mill',{event:'wearerAttackKO',mill:4}],
  GC1:['attachExtra','attackBonus',{if:'wearerThreeAttached',bonus:20}],
  GC2:['gear','attackBonus',{if:'otherAllyEquipped',bonus:20}],
  cache:['','singleDraw playGearDraw',{event:'onEquip',draw:1}],
  haptic:['recoil','damage',{event:'wearerRecoil',target:'enemyActives',damage:10}],
  embed:['swap','protect',{event:'swapIn',target:'wearer'}]
}
const boostNeeds={finish:'damage',full:'heal',healed:'heal',bench:'benchPlay',shield:'protect',discard:'mill',
  draw:'multiDraw singleDraw',ailment:'friendlyNegative',trained:'attachExtra',swap:'swap',outfits:'gear',bare:'removeGear'}
function equipment(c){
  if(c.boost)return line('wear',checked(boostNeeds,c.boost.condition),'attackBonus',{...c.boost,text:c.text})
  const [w,o,data]=checked(items,c.trigger||c.key)
  return line('wear',w,o,{...data,text:c.text})
}

// Conditional paths keep a setup, its payoff and any further action
// separate. A hit can *enable* a knockout. It never promises one.
function outcomes(lines){
  const paths=[]
  for(const [i,a] of lines.entries()){
    const path=(result,...steps)=>paths.push({line:i,result,steps})
    if(a.offers.includes('damage')){
      path('knockout','hitEnemy','enoughDamage','noSurvival')
      if(a.amount)path('attackKnockout','payAttack','hitEnemy','enoughDamage','noSurvival')
    }
    if(a.offers.includes('protect'))path('shieldReducedAttack','protect','incomingAttack','preventDamage')
    if(a.if==='markedTargetKOThisTurn')
      path('markedDraw','discardOne','markActive','sameTargetKOThisTurn','drawTwo')
    if(a.event==='shieldReducedAttack'&&a.offers.includes('file'))
      path('file','protect','incomingAttack','preventDamage','gainFile')
    if(a.file)path('partnerAttack','spendFile','enemyReserve','forceSwap','applyVulnerable',
      ...(a.empower?['empowerPartner']:[]),'unspentPartner','hitIncoming')
    if(a.drawIf)path('conditionalDraw',a.drawIf,'draw')
    // Count a spare card only after paying for the Utility itself.
    const returns=Number(a.offers.includes('multiDraw'))*2+Number(!a.offers.includes('multiDraw')&&a.offers.includes('singleDraw'))+
      Number(a.offers.some(k=>k.startsWith('recover')||k.startsWith('search')))
    if(returns>Number(a.resource==='utility')+Number(a.cost==='discardOne'))
      path('handCard',...[a.requires,a.event,a.if,a.drawIf].filter(Boolean),'gainCard')
  }
  return paths
}

export function describe(c){
  const lines=[]
  const common={key:c.key,name:c.name,type:c.type,suit:c.suit,legendary:!!c.legendary,
    limit:c.restricted?1:c.type==='Ace'?60:4,hp:c.hp}
  if(c.type==='Character'){
    lines.push(line('field','','benchPlay partner'+(c.moves.length?' benchMove':''),{from:'hand',target:'emptyFriendlySlot',uniqueName:!!c.legendary}))
    if(c.passive||c.trigger||c.lend||c.golden||c.taunt)lines.push(passive(c))
    for(const [i,m] of c.moves.entries())lines.push(move(m,i,false))
  }else if(c.type==='Utility')lines.push(utility(c))
  else if(c.type==='Equipment'){
    lines.push(line('equip','','gear benchGear',{phase:'prep',target:'friendlyFreeGearSlot',wearerSuit:c.suit,needsFirstMove:!!c.replace}))
    lines.push(c.replace?move(c.replace,0,true):equipment(c))
  }else if(c.type==='Ace'){
    lines.push(line('attach','','attachedAce'+(c.suit==='♥'?' heartAce':''),{phase:'prep',resource:'attachment',target:'friendlyCharacter',pays:[c.suit,'☆']}))
  }else throw Error('Unknown card type '+c.type)
  return {...common,lines,paths:outcomes(lines),offers:[...new Set(lines.flatMap(a=>a.offers))],needs:[...new Set(lines.flatMap(a=>a.needs))]}
}
export const mechanics=Object.fromEntries(Object.values(cards).map(c=>[c.key,{...describe(c),set:setOf(c.key),limit:limit(c.key)}]))
