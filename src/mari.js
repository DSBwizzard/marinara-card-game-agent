import {utilityRole,benefitsFromStatus,wear,recoilChoice,triggeredBy} from './pilot-effects.js'
import {mechanics} from './mechanics.js'
import {levels,rulesFor} from './encounter.js'
import {replyRisk} from './decision.js'
import {partnership} from './generator.js'
import {cards,pays,negatives} from './cards.js'
import {legal,clubCopies,perform,actives,front,damage,moveFor,canField,attackTargets,duelCard,utilityDraw} from './duel.js'

// Compare the two action orders against a public-board projection.
// No hand, deck order, hidden prize identity or RNG state enters the search.
function projection(g) {
  return {
    phase:'action',seats:g.seats,seed:0,serial:g.serial,side:g.side,turn:g.turn,spent:[...g.spent],log:[],result:null,
    bet:g.bet,previousRoster:g.previousRoster,previousRulings:g.previousRulings,previousTraining:g.previousTraining,previousFieldRules:g.previousFieldRules,previousFinish:g.previousFinish,
    players:g.players.map(p=>({
      b:structuredClone(p.b),lastDiscard:p.lastDiscard,attackTurn:p.attackTurn,attackCount:p.attackCount,previousRoster:p.previousRoster,previousText:p.previousText,assembly:p.assembly,swapped:p.swapped,drawn:p.drawn,healed:p.healed,once:[...(p.once||[])],
      hand:[],deck:Array(Math.min(5,p.deck.length)).fill('♠'),discard:[...p.discard],prizes:Array(p.prizes.length).fill('♠')
    }))
  }
}
const best=(options,score)=>options.reduce((a,b)=>!a||score(b)>score(a)?b:a,null)
const rank=(u,energy=u.energy)=>Math.max(0,...cards[u.key].moves.map((base,i)=>{
  const m=!i&&cards[u.gear]?.replace||base
  return pays(energy,m.cost)?m.amount*(m.hits||1)||17:0
}))
function utilityValue(e,p,q,{from,to}){
  if(e.target==='benchShield'){
    const reserve=p.b[from]
    return Math.min(e.heal,cards[reserve.key].hp-reserve.hp)+(p.b[to].status.includes(e.status)?0:16+rank(p.b[to])/5)
  }
  const draw=utilityDraw(e,p,q,to)
  const friends=actives(p),enemies=actives(q)
  const targets=e.target==='ally'?[p.b[to]]:e.target==='foe'?[q.b[to]]:e.target==='foes'?enemies:e.target==='team'?friends:[]
  if(p.deck.length<=draw+(e.dig||0))return -1
  let v=draw*11+(e.arrange&&p.deck.length>1?9:0)+(e.mill?(e.mill>=q.deck.length?70:e.mill*4):0)
  if(e.recover&&p.discard.some(k=>cards[k].type===e.recover))v+=p.assembly&&e.recover==='Character'&&p.discard.some(k=>cards[k].golden)?100:12
  for(const t of targets){
    if(e.heal)v+=Math.min(e.heal,cards[t.key].hp-t.hp)
    if(e.damage)v+=(t.hp<=e.damage?80:e.damage)*(e.target==='ally'?-1:1)
    if(e.status&&!t.status.includes(e.status)){
      if(e.status==='Poisoned')v+=benefitsFromStatus(t)?24:-24
      else v+=e.status==='Empowered'&&!rank(t)?0:12+rank(t)/5
    }
  }
  return v
}
const worth=u=>rank(u)+u.hp/12+u.energy.length*3+(cards[u.key].legendary?14:0)
// Reserve a strong positioning preference for reciprocal, same-suit
// partners. Other compatible helpers can still be drafted normally.
const duos=new WeakMap()
function duo(k,v){
  const a=mechanics[k],b=mechanics[v]
  if(!a||!b||(!a.legendary&&!b.legendary)||a.suit.length!==b.suit.length||
    ![...a.suit].every(s=>b.suit.includes(s)))return false
  if(!duos.has(a))duos.set(a,new WeakMap())
  const row=duos.get(a)
  if(!row.has(b))row.set(b,!!(partnership(a,b)||partnership(b,a)))
  return row.get(b)
}
const dEnough=(g,a,t)=>damage(g,a.from,a.n,a.to,a.borrow)>=t.hp
function plan(g,skill,adjust,depth=skill.actions) {
  const p=g.players[g.side],q=g.players[1-g.side]
  let top={score:0,action:{type:'end'}}
  const lines=[]
  for(const a of legal(g)){
    if(a.type!=='move'&&a.type!=='swap')continue
    const u=p.b[a.from]
    let score=0
    if(a.type==='swap'){
      const v=p.b[a.to]
      const pair=duo(v.key,p.b[1-a.from]?.key)
      if(!pair&&rank(u)&&u.hp>30)continue
      score=(rank(v)-rank(u))*.32+(u.hp<=30&&v.hp>60?10:0)+(wear(u.gear)?.event==='swapOut'&&wear(u.gear).heal?15:0)-4
      if(pair)score+=38
      if(score<1)continue
    }else{
      const m=moveFor(g,a).move
      if(m.amount){
        for(const to of m.each?front.filter(i=>q.b[i]):[a.to]){
          const target=q.b[to],d=damage(g,a.from,a.n,to,a.borrow)+(clubCopies(g,p,a.from).length?20:0)
          score+=Math.min(target.hp,d)+(d>=target.hp&&!cards[target.gear]?.survive?70+rank(target)/2:0)+
            (cards[target.key].hp-target.hp)*.09+rank(target)*.11
          if(m.effect==='Poisoned'&&!target.status.includes('Poisoned'))score+=23
        }
        const foe=q.b[a.to],partner=p.b[1-a.from]
        if(['Weakened','Confused','Vulnerable'].includes(m.effect)&&!foe.status.includes(m.effect))score+=16
        if(p.assembly&&m.effect==='draw'&&p.deck.length>2)score+=31
        if(p.assembly&&m.effect==='remember'&&p.discard.some(k=>cards[k].golden))score+=80
        if(m.effect==='repeat'&&a.tag)score+=q.b[1-a.to]?.status.includes(a.tag)?0:14
        if(m.effect==='yeet'&&p.b.some(v=>v?.gear)&&q.b[1-a.to])score+=q.b[1-a.to].hp<=20?68:17
        if(m.effect==='draw'&&p.b.some(v=>cards[v?.key]?.trigger==='photo'))score+=6
        if(negatives.includes(m.effect)&&actives(p).some(v=>cards[v.key].trigger==='research'&&v.studied!==g.turn)&&!foe.status.includes(m.effect))score+=12
        if(m.effect==='dig'&&p.deck.length<=4)score-=26
        if(a.pay&&cards[partner?.key]?.trigger==='lift'&&partner.lifted!==g.turn){
          // Keep the partner’s cheap attack playable when choosing a discard.
          const needsSuit=!partner.energy.includes(a.pay)&&cards[partner.key].suit.includes(a.pay)
          score+=10+(needsSuit?5:0)+(duo(u.key,partner.key)&&!cards[u.key].moves[0].cost.includes(a.pay)?2:0)
        }
        if(g.bet?.target===foe?.id&&g.bet&&dEnough(g,a,foe))score+=12
        if(m.effect==='experiment'&&benefitsFromStatus(partner)&&!partner.status.includes('Poisoned'))score+=24
        if(m.effect==='share'&&u.status.some(s=>negatives.includes(s)))score+=22
        if(m.effect==='strip'&&foe.gear)score+=14
        if(m.effect==='draw'||m.each&&cards[partner?.key]?.trigger==='crowd'||m.drawOnBoth&&actives(q).length===2)score+=9
        if(m.each&&cards[partner?.key]?.trigger==='closeUp'&&actives(q).length===2&&!g.spent[1-a.from])score+=18
        if(m.effect==='loot'&&p.discard.some(k=>cards[k].type==='Equipment'))score+=10
        if(m.effect==='mill')score+=6
        if(m.effect==='bond')score+=8
        if(u.status.includes('Confused'))score*=.52
        if(m.effect==='recoil')score-=u.hp<=10?84:3
        if(m.effect==='restore'&&p.b[1-a.from]?.hp<cards[p.b[1-a.from]?.key]?.hp)score+=5
        if(m.effect==='empower'&&p.b[1-a.from])score+=4
        if(m.effect==='protect'&&p.b[1-a.from])score+=7
        if(a.pay)score-=4+Math.max(0,rank(u)-rank(u,u.energy.filter((s,i)=>i!==u.energy.indexOf(a.pay))))/20
      }else if(m.kind==='Charge')score=u.energy.length<2?26:4
      else if(m.file)score=24+rank(q.b[a.to])*.4-rank(q.b[a.reserve])*.4+(120-q.b[a.reserve].hp)*.3
      else if(m.enemy)score=q.b[a.to].status.includes('Weakened')?0:12+rank(q.b[a.to])/4
      else if(m.kind==='Recall')score=actives(p).length<2?30:16
      else if(m.kind==='Protect')score=p.b[a.to].status.includes('Protected')?0:triggeredBy(u,'shieldReducedAttack')?24:13
      else score=Math.min(cards[p.b[a.to].key].hp-p.b[a.to].hp,m.kind==='Heal'?30:m.kind==='Triage'?10:20)*.65+(a.clear?15:0)
    }
    if(a.type==='move')score+=adjust(g,a,moveFor(g,a).move,score)
    const next=projection(g)
    perform(next,a)
    while(next.choice&&!next.result)perform(next,decide(next,legal(next)))
    const follow=!next.result&&next.phase==='action'&&depth>1?plan(next,skill,adjust,depth-1):null
    if(next.result)score+=next.result.winner===g.side?1000:next.result.winner===-1?-5:-1000
    else if(follow&&follow.action.type!=='end')score+=follow.score*.99
    else if(skill.replies&&score>0){
      lines.push({action:a,score,next})
      continue
    }
    if(score>top.score)top={score,action:a}
  }
  // Compare the punishment for our most promising lines. At depth one
  // this also accounts for how the second slot leaves the board.
  for(const line of lines.sort((a,b)=>b.score-a.score).slice(0,skill.replies+1)){
    if(line.score<=top.score)break
    const risk=replyRisk(line.next,skill.replies,decide,rank)
    const score=line.score-risk
    if(score>top.score||top.action.type==='end')top={score,action:line.action}
  }
  return top
}
function keepValue(p,k){
  const c=cards[k]
  if(c.type==='Ace')return p.hand.filter(key=>cards[key].type==='Ace').length<2?45:8
  if(c.hp)return p.b.includes(null)?(c.legendary?55:30):5
  return c.type==='Utility'?25:15
}
function decide(g,moves){
  const foe=g.players[1-g.side]
  const p=g.players[g.side]
  const keep=k=>p.assembly&&cards[k]?.golden
  switch(moves[0].type){
    case 'study':{
      const partner=p.b[1-g.queue[0].from]
      const saving=partner&&cards[partner.key].trigger==='souvenir'&&partner.kept!==g.turn
      return best(moves,a=>(saving?1:-1)*(keep(a.pick)?500:keepValue(p,a.pick)))
    }
    case 'member':return moves.find(a=>a.pick&&!keep(a.pick))||moves.at(-1)
    case 'souvenir':return best(moves,a=>a.pick?keep(a.pick)?500:keepValue(p,a.pick):-1)
    case 'cycle':
    case 'trim':return best(moves,({pick})=>{
      // Discard the least useful extra copy. Never break a five-piece plan.
      if(keep(pick))return -1000
      const c=cards[pick],role=utilityRole(pick)
      const extra=p.hand.filter(k=>k===pick).length-1
      if(c.type==='Ace')return extra? -11:-30
      if(c.hp)return extra*12-(p.b.filter(Boolean).length<=2?50:23)-(c.legendary?5:0)
      if(role==='findCharacter')return -70
      if(role==='exchange'&&p.assembly)return extra?-5:-66
      if(role==='recoverCharacter'&&p.discard.some(keep))return -80
      if(role)return extra*13-(['draw','select','drawOrHeal','drawReserves','drawVacancies'].includes(role)?42:20)
      return extra*7-14
    })
    case 'closeUp':return best(moves,a=>a.to==null?0:foe.b[a.to].status.includes('Vulnerable')?-1:
      (foe.b[a.to].hp>40&&foe.b[a.to].hp<=60?100:1)+rank(foe.b[a.to]))
    case 'forward':return best(moves,a=>a.to==null?0:worth(foe.b[a.to])-Math.max(...foe.b.slice(2).filter(Boolean).map(worth)))
    case 'arrange':case 'keep':return best(moves,a=>{
      const c=cards[a.pick]
      if(p.assembly&&c.golden)return 200
      if(c.type==='Ace')return p.hand.some(k=>cards[k].type==='Ace')?6:40
      if(c.hp)return (p.b.includes(null)?14:1)+(c.legendary&&canField(p,a.pick)?40:0)
      return c.type==='Utility'?10:8
    })
    case 'path':return moves[actives(p).reduce((n,u)=>n+Math.min(20,cards[u.key].hp-u.hp),0)>=30||p.deck.length<4?1:0]
    case 'bringIn':return best(moves,a=>{
      const u=p.b[a.to]
      return worth(u)+u.hp/3+duo(u.key,p.b[1-g.queue[0].from]?.key)*24
    })
    case 'findAce':return best(moves,({pick})=>{
      const need=actives(p).map(u=>{
        const gain=rank(u,[...u.energy,pick])-rank(u)
        const missing=cards[u.key].moves.some(m=>[...m.cost].filter(k=>k===pick).length>u.energy.filter(k=>k===pick).length)
        return gain+(missing?12:0)
      })
      return Math.max(0,...need)+(p.hand.includes(pick)?0:5)
    })
    case 'exchange':{
      if(p.assembly)return moves.find(a=>keep(a.pick))||moves.at(-1)
      // Only the committed exchange choice exposes the Prizes.
      const target=best(moves,a=>a.pick?keepValue(p,a.pick):0)
      return target.pick&&p.hand.some(k=>keepValue(p,k)<keepValue(p,target.pick))?target:moves.at(-1)
    }
    case 'put':if(!p.assembly)return best(moves,a=>-keepValue(p,a.pick))
      // Assembly lists always protect the pieces.
      return best(moves,a=>keep(a.pick)?-100:utilityRole(a.pick)==='exchange'?20:cards[a.pick].type==='Ace'?12:cards[a.pick].hp?8:0)
    case 'stake':return best(moves,a=>!a.pick?-90:keep(a.pick)?-100:utilityRole(a.pick)==='exchange'?20:cards[a.pick].type==='Ace'?12:cards[a.pick].hp?8:0)
    case 'cheer':return best(moves,a=>a.to==null?-1:p.b[a.to].status.includes('Empowered')?-3:(g.spent[a.to]?0:50)+rank(p.b[a.to]))
    case 'follow':{
      const t=g.queue[0],u=p.b[t.from],v=p.b[t.to]
      return u.hp<40&&v.hp>u.hp||rank(v)>rank(u)||u.status.includes('Poisoned')?moves[0]:moves[1]
    }
    case 'return':return best(moves,a=>a.to==null?0:!p.b[a.to].gear&&!p.b[a.to].energy.length&&p.deck.length>5?10: -1)
    case 'throw':return best(moves,a=>a.to==null?0:wear(p.b[a.to].gear)?.event==='onEquip'?8:cards[p.b[a.to].gear]?.survive?-1:3)
  }
  if(moves[0].type==='recover'){
    const p=g.players[g.side],target=p.b[g.choice.slot]
    return best(moves,({pick})=>{
      if(!pick)return -1
      if(keep(pick))return 500
      const c=cards[pick]
      if(c.type==='Ace')return Math.max(0,...(target?[target]:p.b.filter(Boolean)).map(u=>
        rank(u,[...u.energy,pick])-rank(u)+Number(cards[u.key].suit.includes(pick))*4))
      if(c.type==='Equipment')return p.b.some(u=>u&&!u.gear&&cards[u.key].suit.includes(c.suit))?10:0
      return canField(p,pick)?c.hp/10+(c.legendary?5:0):0
    })
  }
  if(moves[0].type==='share')return best(moves,a=>({Poisoned:5,Confused:4,Vulnerable:3,Weakened:2,Locked:1})[a.tag])
  if(moves[0].type==='transfer'){
    const side=g.players[g.side]
    const group=g.queue[0]
    const relay=group.pending.flat().find(t=>t.source===g.choice.source&&t.kind==='relay')
    const incoming=side.b.find(u=>u?.id===relay.target)
    return best(moves.filter(a=>a.type==='transfer'),a=>rank(incoming,[...incoming.energy,a.pay])+(cards[incoming.key].suit.includes(a.pay)?1:0))
  }
  if(moves[0].type==='aim')return best(moves,a=>-foe.b[a.to].hp)
  if(moves[0].type==='activate'&&g.players[g.side].deck.length<2&&recoilChoice(g,p))return moves[1]
  return moves[0]
}
// Upgrade a non-damaging shield move without losing its trigger.
export function shieldUpgrade(g,plays) {
  if(!g.previousList)return plays.find(a=>{
    const m=cards[a.key].replace,u=g.players[g.side].b[a.to]
    return m?.amount&&m.effect==='protect'&&cards[u?.key]?.moves[0]?.kind==='Protect'&&
      triggeredBy(u,'shieldReducedAttack')
  })
}

// Keep the chosen Ace and its suit. Invest in the third Ace only when the
// other Active can already pay for an attack without that attachment.
export function trainPartner(g,a){
  if(g.previousTraining||g.turnSide!==g.side||g.choice||g.turn<=1||g.phase!=='prep'||
    g.attached||a.type!=='play'||cards[a.key].type!=='Ace')return a
  const p=g.players[g.side],i=p.b.findIndex(u=>cards[u?.key]?.trigger==='training')
  if(i<0||i>1||a.to===i||p.b[i].energy.length!==2)return a
  const mate=p.b[1-i]
  if(!mate||!cards[mate.key].moves.some(m=>m.amount&&pays(mate.energy,m.cost)))return a
  return legal(g).find(m=>m.type==='play'&&m.key===a.key&&m.to===i)??a
}
export function think(g){
  return trainPartner(g,choose(g))
}
export function withBias(g,adjust){
  return trainPartner(g,choose(g,adjust))
}
const neutral=()=>0
export function choose(g,adjust=neutral) {
  const moves=legal(g),p=g.players[g.side],q=g.players[1-g.side]
  if(g.choice)return decide(g,moves)
  const duoBonus=k=>actives(p).some(u=>duo(k,u.key))?100:0
  const promotions=moves.filter(a=>a.type==='promote')
  if(promotions.length)return best(promotions,a=>worth(p.b[a.from])+duoBonus(p.b[a.from].key))
  if(g.phase==='prep'||g.phase==='prep2'){
    const review=moves.find(a=>a.type==='review')
    if(review&&p.deck.length>4&&!p.assembly)return review
    const archive=moves.find(a=>a.type==='archive')
    if(archive)return archive
    const checkout=moves.find(a=>a.type==='checkout'&&wear(p.b[a.to].gear)?.event==='onEquip'&&p.deck.length>3)
      ||moves.find(a=>a.type==='checkout'&&actives(p).some(u=>!u.gear&&cards[u.key].suit.includes(cards[p.b[a.to].gear].suit)))
    if(checkout)return checkout
    const handAces=p.hand.filter(k=>cards[k].type==='Ace')
    const fit=key=>Math.max(0,...cards[key].moves.map(m=>pays(handAces,m.cost)?m.amount||12:0))+
      (cards[key].legendary?45:0)+cards[key].hp/15
    const play=moves.filter(a=>a.type==='play')
    if(q.revealed&&levels[rulesFor(g,g.side).difficulty].replies){
      const interrupt=play.find(a=>utilityRole(a.key)==='disrupt')
      if(interrupt)return interrupt
    }
    const reserveCopy=key=>p.hand.filter(k=>k===key).length===1&&front.some(i=>
      p.b[i]?.key===key&&!g.spent[i]&&clubCopies(g,p,i).length)
    const chars=play.filter(a=>cards[a.key].hp&&!(p.assembly&&cards[a.key].golden)&&!reserveCopy(a.key))
    if(p.assembly){
      const recruit=play.find(a=>utilityRole(a.key)==='findCharacter'&&cards[a.pick]?.golden)
      const retrieve=play.find(a=>utilityRole(a.key)==='recoverCharacter'&&p.discard.some(k=>cards[k].golden))
      if(retrieve||recruit)return retrieve||recruit
      const exchange=play.find(a=>utilityRole(a.key)==='exchange'&&p.hand.some(k=>utilityRole(k)!=='exchange'&&!cards[k].golden))
      if(exchange&&(!p.exchanged||p.prizeLeft))return exchange
    }
    const options=adjust.prep&&!p.assembly?[]:null
    if(chars.length){
      const space=p.b.filter(u=>!u).length
      const exploring=p.b.some(u=>mechanics[u?.key]?.needs.includes('distinctBench'))
      const candidate=best(chars,a=>fit(a.key)+(a.to<2?50+duoBonus(a.key):
        exploring&&p.b.slice(2).some(u=>u?.key===a.key)?-25:0))
      // Draw for empty slots before covering the last open Bench spaces.
      const early=play.find(a=>utilityRole(a.key)==='drawVacancies')
      if(early&&candidate.to>1&&space>1&&p.deck.length>4)return early
      // Keep room for the featured Character if a search can bring it out.
      if(space>1||cards[candidate.key].legendary||!play.some(a=>a.pick&&cards[a.pick].legendary&&canField(p,a.pick))){
        if(!options)return candidate
        options.push([candidate,fit(candidate.key)])
      }
    }
    const charges=play.filter(a=>cards[a.key].type==='Ace')
    if(charges.length){
      const value=a=>{
        const u=p.b[a.to],energy=[...u.energy,a.key]
        const increase=rank(u,energy)-rank(u)
        const ready=rank(u)
        const need=cards[u.key].moves.some(m=>m.cost.split(a.key).length-1>u.energy.filter(k=>k===a.key).length)
        return ((increase>0?increase+(!ready?18:0):0)+(need?12:0)+
          (a.to<2&&cards[p.b[1-a.to]?.key]?.trigger==='dealIn'&&p.deck.length>4?7:0)+
          (cards[u.key].lend&&need&&!u.energy.includes(a.key)?12:0)+
          (cards[u.key].moves.some(m=>m.effect==='finish'&&pays(energy,m.cost)&&!pays(u.energy,m.cost))?14:0)+
          (cards[u.key].trigger==='regen'&&a.key==='♥'&&u.energy.filter(s=>s===a.key).length===1?14:0)+
          (cards[u.key].moves.some(m=>m.effect==='build')&&u.energy.length<3?12:0)+
          (cards[u.key].trigger==='training'&&u.energy.length<3?22:0)+
          (duoBonus(u.key)&&increase>0?20:0)+
          (cards[u.key].trigger==='lift'&&u.energy.length===1&&duo(u.key,p.b[1-a.to]?.key)&&
            !u.energy.includes(a.key)&&cards[u.key].suit.includes(a.key)?24:0)+
          (u.files&&cards[u.key].moves.some(m=>m.file&&pays(energy,m.cost)&&!pays(u.energy,m.cost))?48:0)+
          (cards[u.key].moves.some(m=>m.cost.length>=3&&m.effect==='spend'&&u.energy.length<m.cost.length)?10:0))*(a.to<2?1:.5)-u.energy.length*2+u.hp/90
      }
      const candidate=best(charges,a=>{const base=value(a);return base+adjust(g,a,null,base)})
      if(value(candidate)>3 || (!p.b.some(u=>u&&rank(u)) && p.b.some(u=>u&&u.energy.length<1))){
        if(!options)return candidate
        options.push([candidate,value(candidate)])
      }
    }
    const gear=play.filter(a=>cards[a.key].type==='Equipment')
    if(gear.length){
      const gearScore=a=>{
        const u=p.b[a.to]
        const item=wear(a.key),recoil=cards[u.key].moves.some(m=>m.effect==='recoil')
        return adjust(g,a,null,24)+(item?.event==='wearerRecoil'&&recoil?55:0)+(item?.event==='swapIn'&&a.to>1?38:0)+
          (a.to>1&&actives(p).some(v=>triggeredBy(v,'playEquipmentOnReserve')&&v.found!==g.turn)?40:0)+
          (a.to<2?25:0)+rank(u)/3+(item?.if==='wearerInjured'&&recoil?20:0)+
          (item?.event==='wearerAttackKO'&&item.draw&&u.hp<60?20:0)
      }
      const item=shieldUpgrade(g,gear)??best(gear,gearScore)
      if(!options)return item
      options.push([item,gearScore(item)])
    }
    const events=play.filter(a=>cards[a.key].type==='Utility')
    const value=a=>{
      const u=p.b[a.to]
      const effects=duelCard(p,a.key).play
      if(effects)return utilityValue(effects,p,q,a)
      switch(utilityRole(a.key)){
        case 'millDamage':return q.deck.length<=3?90:12+(q.discard.length>=3?10*actives(q).length:0)
        case 'drawOrHeal':return Math.max(20,actives(p).reduce((n,t)=>n+Math.min(20,cards[t.key].hp-t.hp),0))
        case 'select':return p.deck.length<=2?0:!handAces.length?30:17
        case 'drawAndRecoverAce':return handAces.length?14:29
        case 'exchange':return !p.assembly&&p.hand.some(k=>k!==a.key&&keepValue(p,k)<20)?15:-1
        case 'findAce':return !a.pick?-1:(handAces.length?2:32)+Math.max(0,...actives(p).map(v=>rank(v,[...v.energy,a.pick])-rank(v)))
        case 'findEquipment':return !a.pick?-1:p.b.some(v=>v&&!v.gear&&cards[v.key].suit.includes(cards[a.pick].suit))?21:4
        case 'drawAndRecoverEquipment':return 22
        case 'drawVacancies':return p.b.slice(2).filter(v=>!v).length*10
        case 'wideDamage':return actives(q).some(t=>t.hp<=10)?70:actives(q).length*10
        case 'hurtAndEmpower':return u.hp<=10||!rank(u)||u.status.includes('Empowered')?-1:16
        case 'injuredDraw':return p.b.some(t=>t&&t.hp<cards[t.key].hp)?34:22
        case 'finish':return q.b[a.to].hp<=20?80:19
        case 'teamHeal':return p.b.filter(t=>t&&t.hp<cards[t.key].hp).length*10
        case 'recoverCharacter':return p.b.includes(null)?20:3
        case 'Regenerating':return u.status.includes('Regenerating')?0:20+(cards[u.key].hp-u.hp)/4
        case 'disrupt':return 14
        case 'mill':return q.deck.length<=3?90:16
        case 'breakGear':return a.to<2?18:6
        case 'Vulnerable':return q.b[a.to].status.includes('Vulnerable')?0:24-q.b[a.to].hp/15
        case 'poisonAlly':return benefitsFromStatus(u)&&!u.status.includes('Poisoned')?45:!handAces.length&&u.hp>40?8:0
        case 'chargeReserve':return 22-u.energy.length*4
        case 'drawReserves':return p.b.slice(2).filter(Boolean).length*11
        case 'recoverAce':return !handAces.length&&p.deck.length>8?13:0
        case 'recoverEquipment':return 14
        case 'draw':return p.assembly?36:handAces.length?14:32
        case 'findCharacter':
          if(a.pick&&front.some(i=>p.b[i]?.key===a.pick&&cards[p.b[1-i]?.key]?.trigger==='membership'&&!p.hand.includes(a.pick)))return 90
          return !a.pick||!canField(p,a.pick)?-1:(p.b.filter(Boolean).length<2?55:4)+duoBonus(a.pick)+fit(a.pick)/3+(cards[a.pick].legendary&&p.b.includes(null)?50:0)
        case 'enemyStatus':return q.b[a.to].status.includes(a.tag)?0:rank(q.b[a.to])*.5+(a.tag==='Confused'?12:5)
        case 'randomDamage':return actives(q).some(u=>u.hp<=20)?60:21
        case 'swap':{
          const out=p.b[a.from]
          if(g.phase==='prep2')return out.hp<=40&&u.hp>out.hp?u.hp/3:0
          if(out.hp<=40&&rank(out)&&rank(u)<rank(out))return 0
          return rank(u)-rank(out)+(duo(u.key,p.b[1-a.from]?.key)?70:0)+(out.hp<=30?23:0)+(cards[u.key].lend?25:0)+
            (cards[u.key].trigger==='forward'&&q.b.slice(2).some(Boolean)&&u.forwarded!==g.turn?30:0)
        }
        case 'heal':return Math.min(cards[u.key].hp-u.hp,30)+(u.hp<=40?18:0)
        case 'Protected':return a.clear?31:u.status.includes('Protected')?0:16+rank(u)/5+(u.hp<=40?9:0)
        case 'empower':return !rank(u)||u.status.includes('Empowered')?0:
          25+(actives(q).some(t=>t.hp>rank(u)&&t.hp<=rank(u)+20)?20:0)+rank(u)/20
      }
    }
    const event=best(events,a=>{const base=value(a);return base+adjust(g,a,null,base)})
    if(event&&value(event)>0){
      if(!options)return event
      options.push([event,value(event)])
    }
    if(options?.length)return adjust.prep(g,options,charges,rank)
    if(chars.length)return chars[0]
    const bet=moves.find(a=>a.type==='bet'&&q.b[a.to].hp<=50&&attackTargets(q).includes(a.to))
    if(bet&&g.turn>1&&p.hand.some(k=>!(p.assembly&&cards[k].golden))&&p.deck.length>3)return bet
    if(g.phase==='prep2')return {type:'end'}
  }
  const next=plan(projection(g),levels[rulesFor(g,g.side).difficulty],adjust).action
  return next.type==='end'&&g.phase==='action'?{type:'prep2'}:next
}
