import {utilityRole,benefitsFromStatus,wear,recoilChoice} from '../src/pilot-effects.js'
// Independent, greedy tempo bot. Uses the public board, own hand and legal
// search options. Does not simulate future states or read RNG / hidden cards.
import {shieldUpgrade} from '../src/mari.js'
import {cards, negatives, pays} from '../src/cards.js'
import {legal, moveFor, damage, actives, utilityDraw, duelCard} from '../src/duel.js'

function best(actions,score){
  let top,high=-Infinity
  for(const a of actions){
    const n=score(a)
    if(n>high){high=n;top=a}
  }
  return [top,high]
}
const power=(u,pool=u.energy)=>Math.max(0,...cards[u.key].moves.map(m=>
  pays(pool,m.cost)?m.amount*(m.each||m.hits?2:1)||15:0))
function gearValue(k){
  const e=wear(k)
  if(!e)return cards[k]?.replace?.effect==='Vulnerable'?1:12
  if(e.event==='swapOut')return e.draw?2:3
  if(e.event==='wearerAttackKO'&&e.mill)return 5
  return ({activeEffectDrawExactlyOne:50,activeEffectDrawAtLeastTwo:31,wouldKO:25,
    ownTurnEndActive:22,nextAttackHit:21,onEquip:17})[e.event]??12
}
const has=(u,status)=>u.status.includes(status)
const lost=u=>cards[u.key].hp-u.hp
const risk=u=>power(u)+u.energy.length*5+(u.gear?gearValue(u.gear)*.7:0)
const strong=u=>risk(u)+u.hp*.18
export function foil(g){
  const moves=legal(g)
  if(moves.length===1)return moves[0]
  const p=g.players[g.side],q=g.players[1-g.side],team=actives(p),foes=actives(q)
  if(g.choice){
    const t=moves[0].type
    if(t==='closeUp')return best(moves,a=>a.to==null?0:140-q.b[a.to].hp)[0]
    if(t==='forward')return best(moves,a=>a.to==null?0:risk(q.b[a.to]))[0]
    if(t==='path')return moves[team.some(t=>lost(t)>=20)&&team.every(t=>lost(t))||p.deck.length<4?1:0]
    if(t==='keep'||t==='arrange')return best(moves,a=>p.assembly&&cards[a.pick].golden?100:cards[a.pick].legendary?30:cards[a.pick].type==='Ace'?20:5)[0]
    if(t==='bringIn')return best(moves,a=>strong(p.b[a.to]))[0]
    if(t==='findAce')return best(moves,a=>Math.max(0,...team.map(u=>power(u,[...u.energy,a.pick])-power(u))))[0]
    if(t==='exchange')return p.hand.some(k=>!cards[k].golden)&&moves.find(a=>cards[a.pick]?.golden)||moves.at(-1)
    if(t==='put'||t==='stake')return moves.find(a=>!cards[a.pick]?.golden)||moves[0]
    if(t==='aim')return best(moves,a=>{const v=q.b[a.to];return (v.hp<=10?300:0)+risk(v)-v.hp*.2})[0]
    if(t==='recover')return best(moves,a=>{
      const c=cards[a.pick],u=p.b[g.choice.slot]
      if(!c)return -1
      if(p.assembly&&c.golden)return 1000
      if(c.type==='Equipment')return gearValue(a.pick)
      if(c.hp)return c.hp+(c.legendary?10:0)
      return Math.max(0,...(u?[u]:team).map(v=>power(v,[...v.energy,a.pick])-power(v)))
    })[0]
    if(t==='share')return moves.find(a=>a.tag==='Poisoned')||moves[0]
    if(t==='transfer'){
      const r=g.queue[0].pending.flat().find(t=>t.kind==='relay'&&t.source===g.choice.source)
      const u=p.b.find(u=>u?.id===r.target)
      return best(moves,a=>a.pay?power(u,[...u.energy,a.pay])+Number(cards[u.key].suit.includes(a.pay)):-1)[0]
    }
    if(t==='activate'&&recoilChoice(g,p)&&p.deck.length<4)return moves[1]
    return moves[0]
  }
  const promotions=moves.filter(a=>a.type==='promote')
  if(promotions.length)return best(promotions,a=>strong(p.b[a.from]))[0]
  const ability=moves.find(a=>a.type==='archive'||a.type==='checkout'&&wear(p.b[a.to].gear)?.event==='onEquip'&&p.deck.length>3)
  if(ability)return ability
  const plays=moves.filter(a=>a.type==='play'&&!(p.assembly&&cards[a.key].golden))
  const hand=p.hand.filter(k=>cards[k].type==='Ace')
  const synergy=team.reduce((v,u)=>v+(wear(u.gear)?.event==='activeEffectDrawExactlyOne'?18:wear(u.gear)?.event==='activeEffectDrawAtLeastTwo'?7:0),0)
  const gap=p.b.slice(2).filter(u=>!u).length
  const draw=n=>p.deck.length<=n?0:n*(11+synergy)
  const fit=k=>{
    const c=cards[k],u={key:k,energy:[]}
    return Math.max(0,...hand.map(s=>power(u,[s])))+c.hp/6+(c.legendary?12:0)
  }
  function utility(a){
    const u=p.b[a.to],v=q.b[a.to]
    const e=duelCard(p,a.key).play
    if(e){
      if(e.target==='benchShield')return Math.min(e.heal,lost(p.b[a.from]))+(has(u,e.status)?0:15+risk(u)*.2)
      const t=e.target==='ally'?u:v
      return draw(utilityDraw(e,p,q,a.to))+(e.arrange&&p.deck.length>1?8:0)+(e.damage||0)*(e.target==='ally'?-1:1)+
        (e.heal?Math.min(e.heal,u?lost(u):team.reduce((s,x)=>s+lost(x),0)):0)+
        (e.status&&!has(t,e.status)?e.status==='Poisoned'&&!benefitsFromStatus(t)?-15:13:0)+
        (e.mill||0)*4+(e.recover&&p.discard.some(k=>cards[k].type===e.recover)?15:0)
    }
    switch(utilityRole(a.key)){
      case 'millDamage':return q.deck.length<8?75:q.discard.length>=3?26:12
      case 'drawOrHeal':return Math.max(draw(2),team.reduce((s,t)=>s+Math.min(20,lost(t)),0))
      case 'select':return 16
      case 'drawAndRecoverAce':return hand.length?12:26
      case 'exchange':return p.assembly&&!p.exchanged?85:0
      case 'draw':return draw(2)
      case 'findCharacter':return p.assembly&&cards[a.pick]?.golden?120:a.pick&&!(cards[a.pick].legendary&&p.b.some(x=>x?.key===a.pick))?
        fit(a.pick)*.45+(team.length<2?70:gap===3?18:gap<1?-40:0):0
      case 'swap':{
        const old=p.b[a.from]
        return (g.phase==='prep'?power(u)-power(old):0)+(old.hp<=40&&u.hp>70?46:0)+(has(old,'Poisoned')?20:0)+(p.b.some(x=>cards[x?.key]?.trigger==='relay')&&old.energy.length?18:0)
      }
      case 'enemyStatus':return a.tag==='Confused'&&!has(v,a.tag)?risk(v)*.5+6:0
      case 'randomDamage':return foes.some(t=>t.hp<=20)?65:20
      case 'findAce':return !a.pick?0:((!hand.length&&!g.attached)?40:1)+Math.max(0,...team.map(t=>power(t,[...t.energy,a.pick])-power(t)))
      case 'drawAndRecoverEquipment':return 22+draw(1)
      case 'drawVacancies':return draw(gap)
      case 'heal':return Math.min(30,lost(u))+(u.hp<=40?18:0)
      case 'Protected':return (has(u,'Protected')?0:17)+(a.clear?18:0)+risk(u)*.18
      case 'teamHeal':return p.b.filter(u=>u&&lost(u)).length*10
      case 'recoverCharacter':return team.length===1?55:gap?18:1
      case 'Regenerating':return has(u,'Regenerating')?0:18+u.hp*.08
      case 'empower':case 'hurtAndEmpower':return !power(u)||has(u,'Empowered')||u.hp<=10?0:power(u)*.19+(utilityRole(a.key)==='hurtAndEmpower'?10:19)
      case 'wideDamage':return foes.some(t=>t.hp<=10)?99:foes.length*10
      case 'injuredDraw':return draw(p.b.some(t=>t&&lost(t))?3:2)
      case 'finish':return v.hp<=20?100:24
      case 'disrupt':return 15
      case 'mill':return q.deck.length<10?75:12
      case 'breakGear':return gearValue(v.gear)+9
      case 'Vulnerable':return has(v,'Vulnerable')?0:18+risk(v)*.22
      case 'poisonAlly':return benefitsFromStatus(u)&&!has(u,'Poisoned')?43:hand.length?0:10
      case 'chargeReserve':return 25-u.energy.length*2
      case 'findEquipment':return a.pick?gearValue(a.pick)*.8:0
      case 'drawReserves':return draw(3-gap)
      case 'recoverAce':return hand.length||p.deck.length<8?0:15
      case 'recoverEquipment':return 16
    }
    return 0
  }
  const [prep,val]=best(plays,a=>{
    const c=cards[a.key],u=p.b[a.to]
    if(c.hp)return (a.to<2?300:10)+fit(a.key)*.8
    if(c.type==='Utility')return utility(a)
    if(c.type==='Equipment'){
      if(c.replace?.effect==='Vulnerable'&&power(u)>20)return 0
      return gearValue(a.key)+(a.to<2?35:0)+power(u)*.2+u.hp*.04
    }
    const before=power(u),after=power(u,[...u.energy,a.key])
    const needs=cards[u.key].moves.some(m=>m.cost.split(a.key).length-1>u.energy.filter(k=>k===a.key).length)
    const extra=wear(u.gear)?.if==='wearerThreeAttached'||cards[u.key].moves.some(m=>m.effect==='build')
    return (after-before+(!before&&after?22:0)+(needs?10:0)+(extra&&u.energy.length<3?18:0)+6)*
      (a.to<2?1:.56)*(u.hp<=30?.54:1)-u.energy.length*2
  })
  if(prep&&val>0)return cards[prep.key].type==='Equipment'?(shieldUpgrade(g,plays)??prep):prep
  if(g.phase==='prep2'||g.turn===1)return {type:'end'}
  const [move,score]=best(moves,a=>{
    if(a.type==='swap'){
      const u=p.b[a.from],v=p.b[a.to]
      return (u.hp<=30&&v.hp>50?22:0)+(power(v)-power(u))*.6+(has(u,'Poisoned')?8:0)-5
    }
    if(a.type!=='move')return 0
    const m=moveFor(g,a).move,u=p.b[a.from],v=p.b[a.to]
    if(!m.amount){
      if(m.enemy)return has(q.b[a.to],'Weakened')?0:11+risk(q.b[a.to])*.23
      if(m.kind==='Charge')return u.energy.length<3?30:2
      if(m.kind==='Recall')return gap===3?28:9
      if(m.kind==='Protect')return has(v,'Protected')?0:18
      return Math.min(lost(v),m.kind==='Triage'?10:m.kind==='Heal'?30:20)*.85+(a.clear?17:0)
    }
    let x=0
    for(const t of m.each?foes:[q.b[a.to]]){
      const d=damage(g,a.from,a.n,q.b.indexOf(t),a.borrow)
      const lethal=d>=t.hp&&!cards[t.gear]?.survive
      x+=Math.min(d,t.hp)+risk(t)*.25+lost(t)*.13
      if(lethal)x+=133+risk(t)
      if(m.effect==='Poisoned'&&!has(t,'Poisoned'))x+=17
      if(m.effect==='experiment'&&!has(t,'Poisoned'))x+=benefitsFromStatus(p.b[1-a.from])?24:9
      if(['Confused','Weakened','Vulnerable'].includes(m.effect)&&!has(t,m.effect))x+=12
      if(m.effect==='strip'&&t.gear)x+=gearValue(t.gear)*.7
      if(m.effect==='retcon'&&!lethal&&q.b.slice(2).some(Boolean))x+=risk(t)*.45
    }
    if(m.effect==='mill')x+=q.deck.length<=6?80:5
    if(m.effect==='draw'||(m.effect==='recoil'&&team.some(t=>cards[t.key].trigger==='recoilDraw')))x+=draw(1)
    if(m.effect==='recoil')x-=u.hp<=10?100:4
    if(m.effect==='protect'||m.effect==='empower')x+=p.b[1-a.from]?13:0
    if(m.effect==='bond')x+=team.filter(t=>lost(t)).length*8
    if(a.pay)x-=8
    return has(u,'Confused')?x*.5:x
  })
  return score>0?move:{type:g.phase==='action'?'prep2':'end'}
}
