import {lessonFor,lessonMoves,orderLesson} from './lessons.js'
import {clubDamage} from './starter-printings.js'
import {starter, houseEdge, practice, relay, deckFor, opponentDeck, regulars, opponents} from './decks.js'
import {cards, golden, name, pays, negatives, validDeck} from './cards.js'
import {earlierPrints,preRosterPrints} from './sets.js'
import {namedRules} from './printings.js'
import {effect} from './duel-events.js'
import {normal,seat,rulesFor} from './encounter.js'

const originalGym={...cards.M4C,...namedRules({kind:'Training Partner',
  text:'While this Character is Active and has at least three Aces attached, your partner deals 20 more attack damage.'})}
const firstSegment={...cards.RQ,moves:cards.RQ.moves.map(m=>m.effect==='breakthrough'?{...m,amount:30}:m)}
export function duelCard(context,key){
  if(context?.priorSegment&&key==='RQ')return firstSegment
  if(context?.previousFinish&&cards[key]?.golden)return {...cards[key],...namedRules({kind:'The Golden One',
    text:'You win when you have Mari, the Golden One and all four different Golden limbs in hand at the same time.'})}
  if(context?.previousRoster&&preRosterPrints[key])return preRosterPrints[key]
  if(context?.previousTraining&&key==='M4C')return originalGym
  return context?.previousText&&earlierPrints[key]||cards[key]
}

export const slots=[0,1,2,3,4], front=[0,1], bench=[2,3,4]
export const handLimit=normal.handLimit
export const actives = p => front.map(i=>p.b[i]).filter(Boolean)
export const hasRoom = p => bench.some(i=>p.b[i]) && front.includes(p.b.indexOf(null))
const unique = arr => Array.from(new Set(arr))
export function unit(key) {
  return {key,hp:cards[key].hp,energy:[],gear:null,status:[],hit:-1}
}
function randomIndex(g,count){
  g.seed=(Math.imul(1664525,g.seed)+1013904223)>>>0
  return Math.floor((g.seed/4294967296)*count)
}
function shuffle(g,list) {
  for (let i=list.length-1;i>0;i--) {
    const j=randomIndex(g,i+1)
    ;[list[i],list[j]]=[list[j],list[i]]
  }
}
function deal(g,deck) {
  const p={deck,hand:[],discard:[],prizes:[],b:Array(5).fill(null),miss:0,once:[]}
  if(g.previousText)p.previousText=true
  if(g.previousRoster)p.previousRoster=true
  if(golden.every(k=>deck.includes(k)))p.assembly=true
  const script=lessonFor(g)
  if(script)orderLesson(deck,script.order[g.players.length])
  else while(true){
    shuffle(g,deck)
    if(deck.slice(0,7).some(k=>cards[k].hp&&!(p.assembly&&cards[k].golden)))break
    log(g,(who(g.players.length,g))+' · Redraw with '+deck.slice(0,7).map(key=>name(key)).join(', ')+'.')
    p.miss++
  }
  p.hand=deck.splice(0,7)
  g.players.push(p)
}
export function createGame(list='M1A', playerDeck=starter, seed=crypto.getRandomValues(new Uint32Array(1))[0], lesson=false){
  const script=lessonFor({practice:lesson})
  if(script)playerDeck=script.decks[0]
  else if(lesson)playerDeck=lesson==='house'?houseEdge:lesson==='roller'?starter:lesson==='relay'?relay:practice
  if(!validDeck(playerDeck))throw Error('Invalid player deck')
  const g={seed,initialSeed:seed,practice:lesson,serial:0,players:[],list,playerDeck,turn:0,side:0,phase:'coin',log:[],spent:[false,false],result:null,plays:[]}
  g.wonFlip=!!(seed&1)
  // Mari chooses second to get the first attack.
  g.first=0
  return g
}
function log(g,text) {
  g.log.push({turn:g.turn,side:g.side,text})
}
function take(p,n){return p.hand.push(...p.deck.splice(0,n))}
function remove(arr,key){
  const i=arr.indexOf(key)
  if(i<0)throw Error('Missing card')
  arr.splice(i,1)
}
export const who=(s,g)=>!s?'You':regulars[g?.list]?'Opponent':'Mari'
const idFor=(g,u)=>u.id??=(g.serial=(g.serial||0)+1)
function place(g,p,key,i){
  remove(p.hand,key)
  p.b[i]=unit(key)
  idFor(g,p.b[i])
}
const without=(u,...tags)=>{u.status=u.status.filter(s=>!tags.includes(s))}
const has=(u,tag)=>u?.status.includes(tag)
function give(g,u,tag){
  if(!u)return
  const refresh=has(u,tag)
  if(!refresh)u.status.push(tag)
  if(!refresh&&negatives.includes(tag)&&g.turn&&g.phase!=='midturn'&&g.players[1-g.turnSide].b.includes(u)){
    for(const ally of actives(g.players[g.turnSide])){
      if(duelCard(g,ally.key).trigger==='research'&&ally.studied!==g.turn){
        ally.studied=g.turn
        enqueue(g,g.turnSide,ally,ally.key,'research')
      }
    }
  }
  if(!refresh&&negatives.includes(tag)&&duelCard(g,u.key).trigger==='fan'&&u.fanUsed!==g.turn){
    const side=g.players.findIndex(p=>actives(p).includes(u))
    if(side>=0){
      u.fanUsed=g.turn
      enqueue(g,side,u,u.key,'fan')
    }
  }
  if(['Locked','Weakened'].includes(tag)){
    const owner=g.players.findIndex(p=>p.b.includes(u))
    ;(u.until??={})[tag]=g.turn+(g.side===owner?2:1)
  }
  effect(g,'condition',{unit:u,tag})
  log(g,name(u.key)+' · '+tag+(refresh?' refreshed':''))
}
// A Legendary checks the whole friendly field, including reserves, on every entry.
export function canField(p,key){
  const c=cards[key]
  return !!c.hp&&(!c.legendary||!p.b.some(u=>u&&cards[u.key].name===c.name))
}
export function openingTeam(p,score){
  const team={b:[]}
  for(const key of p.hand.filter(k=>cards[k].hp&&!(p.assembly&&cards[k].golden)).sort((a,b)=>score(b)-score(a))){
    if(canField(team,key))team.b.push({key})
    if(team.b.length===slots.length)break
  }
  return team.b.map(u=>u.key)
}
export function mariOpening(p){
  const aces=p.hand.filter(k=>cards[k].type==='Ace')
  const rank=k=>Math.max(0,...duelCard(p,k).moves.map(m=>pays(aces,m.cost)?m.amount||8:0))+
    (cards[k].legendary?50:0)+cards[k].hp/10
  return openingTeam(p,rank)
}
function setupMari(g){
  const p=g.players[1]
  const team=lessonFor(g)?p.hand.slice(0,3):mariOpening(p)
  team.forEach((k,i)=>place(g,p,k,i))
}
export function optionsFor(p,from,turn){
  const actor=p.b[from]
  if(!actor)return []
  const options=[]
  const add=(src,borrow)=>{
    const source=duelCard(p,src.key)
    source.moves.forEach((base,n)=>{
      const move=(n===0&&cards[src.gear]?.replace)||base
      if(src.suppressed===n)return
      const id=(move!==base?src.gear:src.key)+'-'+n
      const locked=(actor.cooldowns?.[id]||0)>turn||move.once&&p.once?.includes(id)
      options.push({move,id,n,borrow,locked})
    })
  }
  add(actor)
  const partner=p.b[1-from]
  if(cards[partner?.key]?.lend && partner.lent!==turn){
    for(const i of bench)if(p.b[i])add(p.b[i],i)
  }
  return options
}
export function moveFor(g,a){
  return optionsFor(g.players[g.side],a.from,g.turn).find(x=>x.n===a.n&&x.borrow===a.borrow)
}
export function attackTargets(p){
  const occupied=front.filter(i=>p.b[i])
  const taunts=occupied.filter(i=>cards[p.b[i].key].taunt)
  return taunts.length?taunts:occupied
}
const distinctReserves=p=>new Set(p.b.slice(2).filter(Boolean).map(u=>name(u.key))).size
const equipped=p=>p.b.filter(v=>v?.gear).length
// Inspect the board just before the Utility resolves. Bots use this same
// check for valuation. A knockout still has to pass the survival check.
export function utilityDraw(e,p,q,to){
  const n=e.draw||0
  switch(e.drawIf){
    case 'trained':return p.b[to].energy.length>=3?n:0
    case 'diverse':return distinctReserves(p)>=3?n:0
    case 'outfits':return equipped(p)>=3?n:0
    case 'knockout':return q.b[to].hp<=e.damage&&!cards[q.b[to].gear]?.survive?n:0
    case 'both':return actives(q).length===2&&e.damage>0?n:0
    case 'anotherCondition':return q.b[to].status.some(s=>s!==e.status&&negatives.includes(s))?n:0
    default:return n
  }
}
function boosted(condition,g,p,a,partner,t){
  switch(condition){
    case 'finish':return t.hp<=50
    case 'full':return a.hp===cards[a.key].hp
    case 'healed':return p.healed===g.turn
    case 'bench':return bench.every(i=>p.b[i])
    case 'shield':return has(a,'Protected')
    case 'discard':return g.players[1-g.side].discard.length>=6
    case 'draw':return p.drawn>=2
    case 'ailment':return afflicted(a)
    case 'trained':return partner?.energy.length>=3
    case 'swap':return p.swapped===g.turn
    case 'outfits':return equipped(p)>=3
    case 'bare':return !t.gear
  }
}
function hitValue(g,from,m,t,first){
  const p=g.players[g.side], a=p.b[from], partner=p.b[1-from]
  let d=m.amount
  const enemy=g.players[1-g.side]
  const ally=enemy.b[1-enemy.b.indexOf(t)]
  // Ongoing reductions apply to each hit. Flat attack bonuses and
  // consumables still apply once per opposing Character.
  if(first||!g.previousRulings){
    if(ally?.gear==='GH3')d-=10
    if(has(a,'Weakened'))d-=20
  }
  if(first){
    if(a.clubBonus===g.turn)d+=clubDamage
    if(m.effect==='relayBonus'&&p.swapped===g.turn)d+=20
    if(m.effect==='finish' && t.hp<=50)d+=20
    if(m.effect==='full' && a.hp===cards[a.key].hp)d+=20
    if(m.effect==='answer' && partner?.hit===g.turn-1)d+=20
    const acted=g.spent[1-from]
    switch(m.effect){
      case 'memorabilia':if(p.lastDiscard===g.turn)d+=20;break
      case 'breakthrough':if(p.discard.length>=8)d+=20;break
      case 'sleepy':if(partner&&partner.lastAttack!==g.turn)d+=20;break
      case 'second':if(acted)d+=20;break
      case 'afflicted':if(afflicted(a))d+=20;break
      case 'viral':if(afflicted(a)||partner&&afflicted(partner))d+=10;break
      case 'punish':if(afflicted(t))d+=20;break
      case 'healthy':if(p.healed===g.turn)d+=20;break
      case 'memory':d+=10*Math.min(3,p.discard.filter(k=>cards[k].hp).length);break
      case 'surge':d+=10*Math.min(3,p.drawn||0);break
      case 'alone':if(!ally)d+=30;break
      case 'build':d+=10*Math.min(3,a.energy.length);break
      case 'erode':if(enemy.discard.length>=6)d+=20;break
      case 'outfit':if(a.gear)d+=20;break
      case 'camp':d+=10*p.b.slice(2).filter(Boolean).length;break
      case 'expedition':d+=10*distinctReserves(p);break
      case 'equip':d+=10*Math.min(4,equipped(p));break
    }
    if(cards[partner?.key]?.trigger==='team'&&has(a,'Protected'))d+=20
    if(cards[partner?.key]?.trigger==='training'){
      if(partner.energy.length>=3)d+=20
      else if(partner.energy.length===2&&!g.previousTraining)d+=10
    }
    if(cards[a.key].trigger==='trash')d+=10*Math.min(3,p.discard.filter(k=>cards[k].type==='Equipment').length)
    if(a.gear==='GS3'&&acted)d+=10
    const boost=duelCard(p,a.gear)?.boost
    if(boost&&boosted(boost.condition,g,p,a,partner,t))d+=boost.bonus
    if(a.gear==='GD1'&&afflicted(t))d+=10
    if(a.gear==='GC1'&&a.energy.length>=3)d+=20
    if(a.gear==='GC2'&&p.b.some(v=>v!==a&&v?.gear))d+=cards.GC2.bonus
    if(a.gear==='GS1' && a.hp<cards[a.key].hp)d+=10
    if(a.gear==='GS2' && t.hp===cards[t.key].hp)d+=10
    if(has(a,'Empowered'))d+=20
    if(has(t,'Vulnerable'))d+=20
    if(has(t,'Protected'))d-=20
    if(t.gear==='G2')d-=20
  }
  return Math.max(0,d)
}
export function damage(g,from,n,to,borrow){
  const m=moveFor(g,{from,n,borrow}).move
  const target=g.players[1-g.side].b[to]
  return hitValue(g,from,m,target,true)+(m.hits>1?(m.hits-1)*hitValue(g,from,m,target,false):0)
}
const afflicted=u=>u.status.find(tag=>negatives.includes(tag))
const inDiscard=(p,type)=>p.discard.some(k=>cards[k].type===type)
const discarded=(p,type)=>p.discard.filter(k=>cards[k].type===type)
function archivePairs(p){
  if(!discarded(p,'Character').length)return []
  const aces=unique(discarded(p,'Ace')).sort()
  return aces.flatMap((first,i)=>aces.slice(i+1).map(second=>({type:'fileAces',first,second})))
}
// Transfers in Trail Guide move existing Aces and never count as attachments.
function attachAce(g,p,u,key,fromHand=false){
  u.energy.push(key)
  const mate=p.b[1-p.b.indexOf(u)]
  if(fromHand&&p===g.players[g.turnSide]&&mate&&cards[mate.key].trigger==='dealIn'&&mate.dealt!==g.turn){
    mate.dealt=g.turn
    enqueue(g,g.turnSide,mate,mate.key,'dealIn')
  }
  effect(g,'ace',{side:g.players.indexOf(p),unit:u,key,fromHand})
  if((fromHand||!g.previousRulings)&&key==='♥'&&cards[u.key].trigger==='regen'&&
    actives(p).includes(u)&&u.energy.filter(k=>k==='♥').length===2)
    enqueue(g,g.players.indexOf(p),u,u.key,'regen')
}
function takeBack(g,p,k,attach){
  remove(p.discard,k)
  if(attach)attachAce(g,p,attach,k)
  else {p.hand.push(k);effect(g,'recover',{side:g.players.indexOf(p),key:k})}
  log(g,who(g.players.indexOf(p),g)+' recovered '+name(k)+(attach?' onto '+name(attach.key):'')+'.')
}
// Resolve the entire recovery instruction, including the player’s choices,
// before opening any trigger or Prize windows. The queue is serializable.
function recover(g,p,type,attach=null,count=1,draw=0){
  g.queue.push({type:'recover',side:g.side,category:type,slot:attach?p.b.indexOf(attach):-1,count,draw})
}
function askCard(g,side,title,text,keys,props={}){
  const picks=unique(keys).sort()
  return ask(g,side,title,picks.map(pick=>({type:'recover',pick})),{
    text,labels:picks.map(key=>name(key)),...props
  })
}
function finishRecovery(g,task,answer){
  const p=g.players[task.side],target=p.b[task.slot]
  while(task.count){
    const eligible=discarded(p,task.category)
    if(!eligible.length)break
    if(!answer&&eligible.length>task.count&&unique(eligible).length>1){
      const text=target?'Choose an Ace to attach to '+name(target.key)+'.':
        'Choose '+(task.count===2?'the first of two cards':'a card')+' to return to your hand.'
      return askCard(g,task.side,'Your discard pile',text,eligible,{slot:task.slot})
    }
    takeBack(g,p,answer?.pick??eligible[0],target)
    answer=null
    task.count--
  }
  g.queue.shift()
  if(task.draw)drawCards(g,task.side,task.draw)
  settle(g)
}
function discard(g,p,...keys){
  if(!keys.length)return
  p.lastDiscard=g.turn
  p.discard.push(...keys)
}
// A partner can keep one of this specific batch. The offer expires with the
// decision, so another copy already in the pile cannot expand the selection.
function researchDiscard(g,p,from,keys){
  discard(g,p,...keys)
  if(!keys.length)return
  const side=g.players.indexOf(p)
  effect(g,'mill',{side,keys})
  log(g,who(side,g)+' discarded '+keys.map(name).join(', ')+'.')
  const mate=p.b[1-from]
  if(side===g.turnSide&&mate&&duelCard(g,mate.key).trigger==='souvenir'&&mate.kept!==g.turn)
    g.queue.push({type:'decision',kind:'souvenir',side,from:1-from,keys:unique(keys)})
}
function mill(g,p,n){
  const lost=p.deck.splice(0,n)
  discard(g,p,...lost)
  if(lost.length)effect(g,'mill',{side:g.players.indexOf(p),keys:lost})
  if(lost.length)log(g,who(g.players.indexOf(p),g)+' milled '+lost.map(key=>name(key)).join(', ')+'.')
}
function recovery(p){
  return unique(p.discard).filter(k=>canField(p,k))
}
function cleanses(u){
  const conditions=u.status.filter(s=>negatives.includes(s))
  return conditions.length?conditions.map(clear=>({clear})):[{}]
}
function movesFor(g,p,out){
  const foe=g.players[1-g.side]
  for(const from of front){
    const u=p.b[from]
    if(!u||g.spent[from])continue
    if(!has(u,'Locked'))for(const to of bench)if(p.b[to])out.push({type:'swap',from,to})
    for(const {move:m,n,borrow,locked} of optionsFor(p,from,g.turn)){
      if(locked||!pays(u.energy,m.cost))continue
      const action={type:'move',from,n,...(borrow==null?{}:{borrow})}
      if(m.each){
        if(actives(foe).length)out.push(action)
      }else if(m.amount){
        for(const to of attackTargets(foe)){
          if(m.effect==='spend')for(const pay of unique(u.energy))out.push({...action,to,pay})
          else if(m.effect==='coffee')for(const x of cleanses(u))out.push({...action,to,...x})
          else if(m.effect==='repeat'&&foe.b[1-to]&&afflicted(foe.b[to])){
            for(const tag of foe.b[to].status.filter(t=>negatives.includes(t)))out.push({...action,to,tag})
          }else out.push({...action,to})
        }
      }else if(m.file){
        if(u.files)for(const to of front)if(foe.b[to])for(const reserve of bench)if(foe.b[reserve])out.push({...action,to,reserve})
      }else if(m.enemy){
        for(const to of front)if(foe.b[to])out.push({...action,to})
      }else if(m.kind==='Charge'){
        if(inDiscard(p,'Ace'))out.push({...action,to:from})
      }else if(m.kind==='Recall'){
        for(const pick of recovery(p))for(const to of bench)if(!p.b[to])out.push({...action,to,pick})
      }else if(m.kind==='Protect'||m.kind==='Triage'){
        const partner=p.b[1-from]
        if(partner&&(m.kind==='Protect'||partner.hp<cards[partner.key].hp))out.push({...action,to:1-from})
      }else for(const to of front){
        const t=p.b[to]
        if(!t)continue
        const injured=t.hp<cards[t.key].hp
        if(m.kind==='Cleanse'){
          for(const x of cleanses(t))if(injured||x.clear)out.push({...action,to,...x})
        }else if(injured)out.push({...action,to})
      }
    }
  }
}
function fitsEquipment(u,c,legacyPass=false){
  return u&&!u.gear&&cards[u.key].suit.includes(c.suit)&&(legacyPass||!c.replace||cards[u.key].moves.length>0)
}
function supportsUtility(g,p,c){
  if(!c.suit)return true
  const team=g.previousFieldRules?actives(p):p.b
  return team.some(u=>u&&cards[u.key].suit.includes(c.suit))
}
function handPlays(g,p,out){
  for(const key of unique(p.hand)){
    const c=duelCard(p,key)
    const add=(extra={})=>out.push({type:'play',key,...extra})
    if(c.hp){
      const destinations=g.phase==='setup'||g.previousFieldRules?slots:bench
      if(canField(p,key))for(const to of destinations)if(!p.b[to])add({to})
    }else if(g.phase==='prep'||g.phase==='prep2'){
      if(c.type==='Ace'){
        if(!g.attached)for(const to of slots)if(p.b[to])add({to})
      }else if(c.type==='Equipment'){
        for(const to of slots){
          const u=p.b[to]
          if(fitsEquipment(u,c))add({to})
        }
      }else if(!g.event&&g.turn!==1&&supportsUtility(g,p,c)){
        const enemy=g.players[1-g.side]
        if(c.play){
          const {target}=c.play
          if(target==='benchShield'){
            for(const from of bench)if(p.b[from]&&p.b[from].hp<cards[p.b[from].key].hp)
              for(const to of front)if(p.b[to])add({from,to})
          }else if(target==='ally'||target==='foe'){
            const side=target==='ally'?p:enemy
            for(const to of front)if(side.b[to])add({to})
          }else add()
          continue
        }
        if(['E1','ES4','EH3','ED2','EC4'].includes(key))add()
        if(key==='D6'||key==='B5'||key==='C10'&&p.deck.length)add()
        if(key==='EC6'&&inDiscard(p,'Ace'))add()
        if(key==='PX'&&p.prizes.length)add()
        if(key==='E7'||key==='EC5'){if(inDiscard(p,'Equipment'))add()}
        if(key==='E8'&&bench.some(i=>!p.b[i]))add()
        if(key==='EC3'&&bench.some(i=>p.b[i]))add()
        if(key==='EH4'&&inDiscard(p,'Character'))add()
        if(key==='ES2'&&actives(enemy).length)add()
        if(key==='ED1'&&enemy.hand.length)add()
        if(key==='ED3')for(const to of slots)if(enemy.b[to]?.gear)add({to})
        if(key==='ED4'||key==='ES5')for(const to of front)if(enemy.b[to]&&(key==='ED4'||enemy.b[to].hp<=50))add({to})
        if(key==='ES3'||key==='EH5'||key==='ED5')for(const to of front)if(p.b[to])add({to})
        if(key==='EC1'&&inDiscard(p,'Ace'))for(const to of bench)if(p.b[to])add({to})
        if(['E2','E6','EC2'].includes(key)){
          const type={E2:'Character',E6:'Ace',EC2:'Equipment'}[key]
          const picks=unique(p.deck).filter(k=>cards[k].type===type).sort()
          if(!picks.length)add()
          else for(const pick of picks)add({pick})
        }
        if(key==='EH1')for(const to of slots)if(p.b[to]&&p.b[to].hp<cards[p.b[to].key].hp)add({to})
        if(key==='ES1'||key==='EH2')for(const to of front)if(p.b[to]){
          for(const choice of key==='EH2'?cleanses(p.b[to]):[{}])add({to,...choice})
        }
        if(key==='E3')for(const from of front)if(p.b[from]&&!has(p.b[from],'Locked'))for(const to of bench)if(p.b[to])add({from,to})
        if(key==='E4')for(const to of front)if(g.players[1-g.side].b[to])for(const tag of ['Confused','Locked','Weakened'])add({to,tag})
        if(key==='E5'&&actives(g.players[1-g.side]).length)add()
      }
    }
  }
}
// UI, bot and validation all enumerate this same set. No state changes on an invalid proposal.
function normalPlays(g) {
  if(g.result)return []
  if(g.phase==='coin')return g.wonFlip?[{type:'deal',first:0},{type:'deal',first:1}]:[{type:'deal',first:0}]
  if(g.phase==='bonus')return Array.from({length:g.bonus+1},(_,count)=>({type:'bonus',count}))
  const p=g.players[g.side],out=[]
  if(g.phase==='promote'||(g.previousFieldRules&&['prep','prep2'].includes(g.phase))){
    for(const from of bench)if(p.b[from])for(const to of front)if(!p.b[to])out.push({type:'promote',from,to})
    if(g.phase==='promote')return out
  }
  if(g.phase!=='action')handPlays(g,p,out)
  if(g.phase==='setup'){
    for(const from of slots)if(p.b[from])out.push({type:'undo',from})
    if(actives(p).length)out.push({type:'ready'})
  }else{
    if(g.phase==='prep')for(const from of front){
      const u=p.b[from],kind=cards[u?.key]?.trigger
      if(kind==='bet'&&p.betTurn!==g.turn&&p.hand.length){
        for(const to of front)if(g.players[1-g.side].b[to])out.push({type:'bet',from,to})
      }
      if(kind==='review'&&u.reviewed!==g.turn&&p.deck.length)out.push({type:'review',from})
      if(kind==='archive'&&u.archiveTurn!==g.turn&&archivePairs(p).length)out.push({type:'archive',from})
      if(kind==='checkout'&&u.checkoutTurn!==g.turn){
        for(const to of bench)if(p.b[to]?.gear)out.push({type:'checkout',from,to})
      }
    }
    if(g.turn>1&&g.phase!=='prep2')movesFor(g,p,out)
    if(g.phase==='action')out.push({type:'prep2'})
    out.push({type:'end'})
  }
  return out
}
function endGame(g,winner,reason){
  g.result={winner,reason}
  log(g,reason)
  g.phase='over'
}

// A queue contains only data. The same replay can pause for either player during a chain.
const identical=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k])
export function legal(g){
  if(g.result)return []
  const out=g.choice?.actions??normalPlays(g)
  const moves=g.choice||!g.blocked?out:out.filter(a=>!g.blocked.some(b=>identical(a,b)))
  return lessonFor(g)?lessonMoves(g,moves):moves
}
const mark=(g,side,text)=>g.log.push({turn:g.turn,side,text})
function enqueue(g,side,u,key,kind,props={}){
  if(g.phase==='setup'||!g.turn)return
  const source=idFor(g,u)
  const stamp=source+'/'+key+'/'+kind
  if(g.path.includes(stamp))return
  g.batch.push({type:'trigger',kind,source,side,key,wearer:u.key,path:[...g.path,stamp],...props})
}
function drawCards(g,side,n,source='effect'){
  const p=g.players[side]
  const drawn=p.deck.splice(0,n)
  p.hand.push(...drawn)
  if(!drawn.length)return
  p.drawn=(p.drawn||0)+drawn.length
  effect(g,'draw',{side,count:drawn.length,opening:source==='turn'})
  mark(g,side,side?who(side,g)+' drew '+drawn.length+' card'+(drawn.length===1?'':'s')+'.':'You drew '+drawn.map(key=>name(key)).join(', ')+'.')
  for(const u of actives(p)){
    const t=cards[u.gear]?.trigger,ability=duelCard(g,u.key).trigger
    if(source==='effect'&&g.phase!=='midturn'&&side===g.turnSide&&u.cheered!==g.turn){
      if(ability==='photo'&&drawn.length===1){
        enqueue(g,side,u,u.key,'photo')
      }else if(ability==='encore'&&drawn.length>=2){
        const partner=p.b[1-p.b.indexOf(u)]
        if(partner){
          u.cheered=g.turn
          enqueue(g,side,u,u.key,'encore',{target:idFor(g,partner)})
        }
      }
    }
    if(t==='ovation'&&!g.previousRoster&&source==='effect'&&drawn.length>=2&&g.phase!=='midturn'&&side===g.turnSide&&u.ovationTurn!==g.turn){
      const partner=p.b[1-p.b.indexOf(u)]
      if(partner){
        u.ovationTurn=g.turn
        enqueue(g,side,u,u.gear,'ovation',{target:idFor(g,partner)})
      }
    }
    if(t==='spark'&&source==='effect'&&drawn.length===1)enqueue(g,side,u,u.gear,t,{targeted:true})
    if(t==='surge'&&source==='effect'&&drawn.length>=2)enqueue(g,side,u,u.gear,t)
  }
}
function healingEvent(g,u,n){
  if(n<=0)return
  const side=g.players.findIndex(p=>p.b.includes(u))
  const p=g.players[side],i=p.b.indexOf(u)
  p.healed=g.turn
  effect(g,'heal',{unit:u,amount:n})
  mark(g,side,name(u.key)+' healed '+n+' HP.')
  const partner=p.b[1-i]
  if(cards[partner?.key]?.trigger==='onHeal'&&partner.healUsed!==g.turn){
    enqueue(g,side,partner,partner.key,'onHeal',{optional:true,target:idFor(g,u)})
  }
}
function heal(g,u,n){
  if(!u)return 0
  const amount=Math.min(n,cards[u.key].hp-u.hp)
  u.hp+=amount
  healingEvent(g,u,amount)
  return amount
}
function healTogether(g,targets,n){
  const healed=targets.filter(u=>heal(g,u,n)>=10)
  const team=actives(g.players[g.turnSide])
  if(team.length!==2||!team.every(u=>healed.includes(u)))return
  for(const u of team)if(cards[u.key].trigger==='shared'&&u.sharedTurn!==g.turn){
    u.sharedTurn=g.turn
    enqueue(g,g.turnSide,u,u.key,'shared')
  }
}
function discardGear(g,p,u){
  if(!u.gear)return
  const gear=u.gear
  discard(g,p,gear)
  u.gear=null
  if(u.hp>0)effect(g,'discardGear',{side:g.players.indexOf(p),unit:u,key:gear})
  if(g.phase!=='midturn'&&g.players[g.turnSide]===p)for(const v of actives(p)){
    if(cards[v.key].trigger!=='salvage'||v.salvaged===g.turn)continue
    const picks=unique(discarded(p,'Equipment')).filter(k=>k!==gear)
    if(picks.length){
      enqueue(g,g.turnSide,v,v.key,'salvage',{picks})
    }
  }
}
function harm(g,actor,t,n,attack=false){
  const lost=Math.min(n,Math.max(0,t.hp))
  t.hp-=n
  effect(g,'damage',{unit:t,amount:n,attack})
  if(n&&attack){t.hit=g.turn;t.attackKO=t.hp<=0}
  log(g,actor+' hit '+name(t.key)+' for '+n+(lost<n?' ('+lost+' HP lost)':'')+'.')
}
function swap(g,from,to,side=g.side){
  const p=g.players[side],out=p.b[from],incoming=p.b[to]
  out.status=[]
  delete out.until
  delete out.suppressed
  p.b[to]=out
  p.b[from]=incoming
  p.swapped=g.turn
  effect(g,'swap',{side,from,to})
  log(g,name(incoming.key)+' ('+incoming.hp+' HP) replaced '+name(out.key)+' ('+out.hp+' HP).')
  if(out.energy.length)for(const u of p.b){
    if(cards[u?.key]?.trigger==='relay'&&u.relayUsed!==g.turn){
      enqueue(g,side,u,u.key,'relay',{donor:idFor(g,out),target:idFor(g,incoming)})
    }
  }
  if(cards[incoming.gear]?.trigger==='embed')enqueue(g,side,incoming,incoming.gear,'embed')
  if(side===g.turnSide&&cards[incoming.key].trigger==='forward'&&incoming.forwarded!==g.turn&&
    bench.some(i=>g.players[1-side].b[i])&&actives(g.players[1-side]).length)
    enqueue(g,side,incoming,incoming.key,'forward')
  const exit=cards[out.gear]?.trigger
  if(['aid','typing'].includes(exit))enqueue(g,side,out,out.gear,exit)
  if(out.gear&&fitsEquipment(incoming,cards[out.gear],g.previousRulings)){
    for(const u of p.b)if(cards[u?.key]?.trigger==='issue')
      enqueue(g,side,u,u.key,'issue',{donor:idFor(g,out),target:idFor(g,incoming),equipment:out.gear})
  }
  for(const u of actives(g.players[1-side]))if(cards[u.key].trigger==='plot')
    enqueue(g,1-side,u,u.key,'plot',{target:idFor(g,incoming)})
  const observer=g.players[1-side]
  if(g.turnSide===1-side&&observer.deck.length){
    for(const u of actives(observer))if(cards[u.key].trigger==='clinical'&&u.clinical!==g.turn){
      u.clinical=g.turn
      enqueue(g,1-side,u,u.key,'clinical')
    }
  }
}
function preventKO(g,side,u){
  const gear=cards[u.gear]
  if(u.hp>0||!gear?.survive)return false
  u.hp=gear.survive
  effect(g,'save',{unit:u,key:u.gear,amount:u.hp})
  delete u.attackKO
  delete u.finisher
  delete u.koReward
  discardGear(g,g.players[side],u)
  mark(g,side,gear.name+' saved '+name(u.key)+' at '+u.hp+' HP.')
  return true
}
function settle(g){
  const prizes=[0,0],memories=[]
  for(const [side,p] of g.players.entries())for(const i of slots){
    const u=p.b[i]
    if(!u)continue
    if(u.hp>0){delete u.attackKO;delete u.finisher;delete u.koReward;continue}
    const equipment=cards[u.gear]
    if(preventKO(g,side,u))continue
    if(u.koReward)enqueue(g,1-side,u,u.koReward.key,'utilityDraw',{amount:u.koReward.draw})
    if(u.attackKO&&u.finisher)enqueue(g,1-side,u.finisher,'F19','endScene')
    if(u.attackKO&&equipment?.trigger==='lastDraw')enqueue(g,side,u,u.gear,'lastDraw')
    if(equipment?.trigger==='shred'&&u.attackKO)enqueue(g,side,u,u.gear,'shred')
    if(equipment?.trigger==='mute')enqueue(g,side,u,u.gear,'mute')
    if(equipment?.trigger==='bookmark'&&u.energy.length)
      enqueue(g,side,u,u.gear,'bookmark',{picks:unique(u.energy)})
    if(cards[u.key].trigger==='memory'){
      memories.push({side,u,index:p.discard.length})
    }
    discard(g,p,u.key,...u.energy)
    discardGear(g,p,u)
    p.b[i]=null
    if(g.bet&&g.bet.target===u.id&&g.bet.side===1-side){
      const {source,side:owner}=g.bet
      enqueue(g,owner,{id:source,key:'L1'},'L1','bet')
      delete g.bet
    }
    prizes[1-side]++
    effect(g,'ko',{at:side+'-'+i,key:u.key})
    mark(g,side,name(u.key)+' was knocked out.')
  }
  // All simultaneous KOs reach discard before Memory Nag chooses. Exclude
  // only the physical source, even if another copy fell in the same batch.
  for(const {side,u,index} of memories){
    const picks=unique(g.players[side].discard.filter((k,i)=>i!==index&&cards[k].hp))
    if(picks.length)enqueue(g,side,u,u.key,'memory',{picks})
  }
  const next=[]
  if(prizes.some(Boolean)){
    for(const side of [g.turnSide,1-g.turnSide]){
      const count=Math.min(prizes[side],g.players[side].prizes.length)
      for(let i=0;i<count;i++)next.push({type:'prize',side})
    }
    next.push({type:'victory'})
  }
  if(g.batch.length){
    const order=[g.turnSide,1-g.turnSide]
    next.push({type:'group',pending:order.map(side=>g.batch.filter(t=>t.side===side)),chosen:[[],[]]})
    g.batch=[]
  }
  g.queue.unshift(...next)
  g.path=[]
}
function claim(g,side,index){
  const p=g.players[side]
  const [key]=p.prizes.splice(index,1)
  if(p.exchanged&&cards[key].golden)p.exchanged=false
  p.hand.push(key)
  effect(g,'prize',{side,index:side?0:index})
  mark(g,side,side?who(side,g)+' took a Prize.':'You took '+name(key)+' as a Prize.')
}
function win(g,prize){
  const done=g.players.map((p,s)=>prize?rulesFor(g,s).prizes>0&&!p.prizes.length:!g.players[1-s].b.some(Boolean))
  if(done.every(Boolean))endGame(g,-1,prize?'Both players claimed their final Prize.':'Both fields are empty.')
  else if(done.some(Boolean)){
    const winner=done.indexOf(true),count=rulesFor(g,winner).prizes
    endGame(g,winner,prize?(count===4?'All four Prizes claimed.':'Final Prize claimed.'):'The opposing field is empty.')
  }
}
const complete=p=>p.assembly&&golden.every(k=>p.hand.includes(k))
function goldenWin(g,winner){
  endGame(g,winner,winner===-1?'Both players assembled the Golden One.':'The Golden One · All five pieces in hand.')
  g.result.golden=true
  effect(g,'golden',{side:winner})
}
// Older replays checked both hands after each complete instruction.
function assembled(g){
  if(!g.previousFinish){
    for(const p of g.players)if(p.revealed&&!complete(p))delete p.revealed
    return false
  }
  if((!g.turn&&g.phase!=='ready'))return false
  const wins=g.players.map(complete)
  if(!wins.some(Boolean))return false
  goldenWin(g,wins.every(Boolean)?-1:wins.indexOf(true))
  return true
}
// Only the outgoing player cleans up. Midturn draws wait for their next finish.
function finishHand(g,a){
  const side=g.turnSide,p=g.players[side]
  if(a){
    // Keep the rest of the fan in place when two copies share a name.
    p.hand.splice(a.index,1)
    discard(g,p,a.pick)
    mark(g,side,who(side,g)+' discarded '+name(a.pick)+'.')
    effect(g,'discard',{side,key:a.pick,...(side?{}:{index:a.index})})
  }
  const limit=rulesFor(g,side).handLimit
  if(p.hand.length>limit){
    return ask(g,side,'Discard to '+(limit===7?'seven':limit),p.hand.map((pick,index)=>({type:'trim',pick,index})))
  }
  g.queue.shift()
  if(complete(p)){
    p.revealed=true
    mark(g,side,who(side,g)+' revealed the Golden One. Keep all five until the next turn to win.')
    effect(g,'revealGolden',{side})
  }
}
const sourceOf=(g,t)=>g.players[t.side].b.find(u=>u?.id===t.source)
const namedTriggers={M3C:'It’s Catching!',M5C:'Trail Guide',M5B:'First Response',TN:'First Response',M2B:'Paper Shredder'}
const triggerLabels={clinical:'Clinical Interest',dealIn:'One for You',countdown:'Countdown to Midnight',quiet:'Keep It Down',closeUp:'Close-Up',endScene:'End Scene',forward:'Call Forwarding',shared:'Shared Moment',photo:'He Noticed Me!!',research:'Research Notes',file:'Paper Trail',salvage:'Trash Panda',lift:'Spotter',bet:'Call Your Shot',learn:'Live and Learn',shiny:'Finders Keepers',encore:'Encore!',fan:'HE PICKED ME!!!',leave:'Paid leave',notes:'Field notes',crowd:'The crowd goes wild',memory:'You forgot someone',plot:'Plot hole',issue:'Standard issue',relay:'Relay',recoilDraw:'Lucky break',onHeal:'Second wind',regen:'Regenerating'}
export const triggerName=t=>namedTriggers[t.key]||(cards[t.key]?.trigger===t.kind&&cards[t.key]?.rules?.[0]?.kind)||triggerLabels[t.kind]||name(t.key)
function ask(g,side,title,actions,extra={}){
  g.side=side
  g.choice={title,actions,...extra}
}
// Name the position as well as the card when a team has duplicates.
function sourceLabel(g,t){
  const row=g.players[t.side].b
  const i=row.indexOf(sourceOf(g,t))
  const suffix=i>=0&&row.filter(u=>u?.key===t.wearer).length>1?' · '+(i<2?'Active '+(i+1):'Bench '+(i-1)):''
  return triggerName(t)+' · '+duelCard(g,t.wearer).name+suffix
}
// Optional limits are committed on acceptance, before resolving any of the
// group.
const optionalUses={photo:'cheered',lift:'lifted',salvage:'salvaged',relay:'relayUsed',onHeal:'healUsed',closeUp:'framed',forward:'forwarded'}
function prepareGroup(g,group,answer){
  for(const i of [0,1]){
    const pool=group.pending[i]
    while(pool.length){
      const side=pool[0].side
      const enemy=g.players[1-side]
      if(group.index==null){
        if(pool.some(t=>t.source!==pool[0].source||t.kind!==pool[0].kind)&&!answer){
          return ask(g,side,'Which resolves first?',pool.map((t,index)=>({type:'order',index})),{labels:pool.map(t=>sourceLabel(g,t))})
        }
        group.index=answer?.index??0
        answer=null
      }
      const t=pool[group.index],u=sourceOf(g,t)
      const use=optionalUses[t.kind]
      if(use&&(u?.[use]===g.turn||group.chosen[i].some(v=>v.source===t.source&&v.kind===t.kind))){
        pool.splice(group.index,1)
        delete group.index
        answer=null
        continue
      }
      const allowed=!(t.kind==='onHeal'&&u?.healUsed===g.turn)
      const selectActive=['photo','forward','closeUp'].includes(t.kind)
      if(selectActive){
        const row=t.kind==='photo'?g.players[side].b:enemy.b
        const choices=front.filter(to=>row[to]).map(to=>({type:t.kind==='photo'?'cheer':t.kind,to}))
        if(!answer&&choices.length)return ask(g,side,triggerName(t),[...choices,{type:'decline'}],{
          text:{photo:'Target a friendly Active to give them Empowered.',forward:'Target an opposing Active to swap out. Your opponent picks the replacement.',closeUp:'Target a surviving opposing Active to give them Vulnerable.'}[t.kind],
          labels:[...choices.map(a=>slotLabel(g,row,a.to)),'Decline']
        })
        if(answer?.to!=null)t.target=idFor(g,row[answer.to])
      }
      if(t.kind==='salvage'){
        if(!answer)return ask(g,side,triggerName(t),[...t.picks.map(pick=>({type:'recover',pick})),{type:'decline'}],{
          text:'Return a different Equipment card to hand?',labels:[...t.picks.map(key=>name(key)),'Decline']
        })
        t.pick=answer.pick
      }else if(t.picks){
        if(!answer&&t.picks.length>1){
          return askCard(g,side,triggerName(t),t.kind==='bookmark'?
            'Choose one of the wearer’s Aces to return to your hand.':'Return another Character from your discard pile to your hand.',t.picks)
        }
        t.pick=answer?.pick??t.picks[0]
      }
      if(t.kind==='relay'){
        const row=g.players[side].b
        const donor=row.find(v=>v?.id===t.donor),receiver=row.find(v=>v?.id===t.target)
        if(!answer){
          const choices=unique(donor.energy).map(pay=>({type:'transfer',pay}))
          return ask(g,side,t.key==='L1'?'Ace · Relay':triggerName(t),[...choices,{type:'decline'}],{
            source:t.source,text:'Move one Ace from '+name(donor.key)+' ('+donor.hp+' HP) on the Bench to '+name(receiver.key)+' ('+receiver.hp+' HP) in the Active slot?',
            labels:[...choices.map(a=>'Move '+name(a.pay)),'Keep attached Aces on the Bench']
          })
        }
        if(answer.type==='transfer'){
          t.pay=answer.pay
        }
      }
      if(allowed&&t.optional&&!answer){
        return ask(g,side,triggerName(t),[{type:'activate'},{type:'decline'}],{text:t.kind==='lift'?'Attach the discarded '+name(t.pay)+' to '+name(t.wearer)+'?':t.kind==='onHeal'?'Give your healed partner Empowered?':'Draw one card after recoil?',source:t.source})
      }
      if(allowed&&t.targeted){
        const choices=front.filter(to=>enemy.b[to]).map(to=>({type:'aim',to}))
        if(choices.length&&!answer){
          const chosen=group.chosen[i].filter(x=>x.kind===t.kind&&x.source===t.source)
          const total=chosen.length+pool.filter(x=>x.kind===t.kind&&x.source===t.source).length
          const sequence=total>1?' · '+(chosen.length+1)+' of '+total:''
          const first=chosen.length&&enemy.b.find(u=>u?.id===chosen[0].target)
          return ask(g,side,triggerName(t)+sequence,choices,{targeted:true,source:t.source,text:first?'First hit aimed at '+name(first.key)+'. Aim the next 10 damage.':'Target one opposing Active for 10 damage.'})
        }
        if(answer)t.target=idFor(g,enemy.b[answer.to])
      }
      pool.splice(group.index,1)
      delete group.index
      const needsTarget=t.targeted||selectActive
      if(allowed&&answer?.type!=='decline'&&(!needsTarget||t.target)){
        if(use&&u)u[use]=g.turn
        else if(t.kind==='onHeal'&&u)u.healUsed=g.turn
        group.chosen[i].push(t)
      }else if(allowed)mark(g,side,triggerName(t)+(needsTarget&&!answer?' · No legal target.':' declined.'))
      answer=null
    }
  }
  g.queue.shift()
  g.queue.unshift(...group.chosen[1],...group.chosen[0])
}
function trigger(g,t){
  const p=g.players[t.side],u=sourceOf(g,t)
  g.path=t.path
  const label=triggerName(t)
  effect(g,'trigger',{side:t.side,unit:u,key:t.key,label,ability:t.kind})
  mark(g,t.side,(t.path.length>1?'↳ ':'')+sourceLabel(g,t))
  switch(t.kind){
    case 'ovation':case 'photo':case 'encore':case 'learn':give(g,actives(p).find(v=>v.id===t.target),'Empowered');break
    case 'embed':if(u&&actives(p).includes(u))give(g,u,'Protected');break
    case 'haptic':for(const enemy of actives(g.players[1-t.side]))harm(g,label,enemy,10);break
    case 'countdown':{
      if(!u)break
      u.cheers=((u.cheers||0)+1)%3
      if(!u.cheers){
        const partner=actives(p).find(v=>v.id===t.recipient)
        log(g,'Happy New Year!')
        if(partner)give(g,partner,'Empowered')
      }else log(g,u.cheers+' of 3 Cheers')
      break
    }
    case 'quiet':heal(g,actives(p).find(v=>v.id===t.recipient),20);break
    case 'file':if(u)u.files=Math.min(3,(u.files||0)+1);break
    case 'lift':if(u&&p.discard.includes(t.pay))takeBack(g,p,t.pay,u);break
    case 'forward':{
      const from=front.find(i=>g.players[1-t.side].b[i]?.id===t.target)
      if(from!=null)g.queue.unshift({type:'decision',kind:'defend',side:1-t.side,from,title:label})
      break
    }
    case 'closeUp':give(g,actives(g.players[1-t.side]).find(v=>v.id===t.target),'Vulnerable');break
    case 'utilityDraw':drawCards(g,t.side,t.amount);break
    case 'endScene':drawCards(g,t.side,1);break
    case 'shared':case 'bet':drawCards(g,t.side,2);break
    case 'research':case 'shiny':drawCards(g,t.side,1);break
    case 'spark':case 'surge':{
      if(t.kind==='surge'&&!t.targeted){
        give(g,u,'Empowered')
        break
      }
      const target=actives(g.players[1-t.side]).find(v=>v.id===t.target)
      if(target)harm(g,label,target,10)
      else mark(g,t.side,label+' fizzled. The target is no longer Active.')
      break
    }
    case 'relay':{
      const donor=p.b.find(v=>v?.id===t.donor),receiver=p.b.find(v=>v?.id===t.target)
      if(receiver&&donor?.energy.includes(t.pay)){
        remove(donor.energy,t.pay)
        receiver.energy.push(t.pay)
        effect(g,'transfer',{unit:receiver,from:p.b.indexOf(donor),side:t.side,key:t.pay})
        mark(g,t.side,'Relay moved '+name(t.pay)+' to '+name(receiver.key)+'.')
      }else mark(g,t.side,'Relay fizzled.')
      break
    }
    case 'issue':{
      const donor=p.b.find(v=>v?.id===t.donor),receiver=p.b.find(v=>v?.id===t.target)
      if(donor?.gear===t.equipment&&fitsEquipment(receiver,cards[t.equipment],g.previousRulings)){
        // Follow this particular item through the ordered swap triggers.
        // The original wearer still receives the heal.
        if(!g.previousRulings)for(const pending of g.queue){
          if(pending.type==='trigger'&&pending.side===t.side&&pending.key===t.equipment&&
             (pending.kind==='aid'||pending.kind==='typing')&&(pending.holder??pending.source)===t.donor)
            pending.holder=t.target
        }
        receiver.gear=donor.gear
        donor.gear=null
        effect(g,'transfer',{unit:receiver,from:p.b.indexOf(donor),side:t.side,key:t.equipment})
      }
      break
    }
    case 'clinical':{
      if(!p.deck.length)break
      researchDiscard(g,p,p.b.indexOf(u),p.deck.splice(0,1))
      drawCards(g,t.side,1)
      break
    }
    case 'plot':give(g,actives(g.players[1-t.side]).find(v=>v.id===t.target),'Vulnerable');break
    case 'leave':heal(g,p.b.find(v=>v?.id===t.target),20);break
    case 'notes':case 'fan':case 'crowd':case 'cache':drawCards(g,t.side,1);break
    case 'salvage':case 'memory':case 'bookmark':{
      const k=t.pick
      if(k&&p.discard.includes(k)){remove(p.discard,k);p.hand.push(k);effect(g,'recover',{side:t.side,key:k});mark(g,t.side,'Recovered '+name(k)+'.')}
      break
    }
    case 'mute':for(const v of actives(g.players[1-t.side]))give(g,v,'Weakened');break
    case 'shred':mill(g,g.players[1-t.side],t.key==='M2B'?2:4);break
    case 'typing':case 'aid':{
      if(t.kind==='typing')drawCards(g,t.side,2)
      else if(u)heal(g,u,30)
      const holder=t.holder==null?u:p.b.find(v=>v?.id===t.holder)
      if(holder?.gear===t.key)discardGear(g,p,holder)
      break
    }
    case 'lastDraw':drawCards(g,t.side,2);break
    case 'recoilDraw':drawCards(g,t.side,1);break
    case 'onHeal':give(g,p.b.find(v=>v?.id===t.target),'Empowered');break
    case 'dealIn':drawCards(g,t.side,1);break
    case 'regen':give(g,u,'Regenerating');break
    case 'bandage':heal(g,u,10);break
  }
  settle(g)
}
function startDraw(g){
  if(!g.players[g.side].deck.length)return endGame(g,1-g.side,who(g.side,g)+' ran out of cards on the opening draw.')
  g.phase='prep'
  // Count before drawing. The opening bonus is a single turn draw, so it
  // never pays off Spark or Surge, even when the player draws three.
  const second=g.turn===2
  const bonus=second&&g.players[g.side].hand.filter(k=>cards[k].type==='Ace').length<=1
  effect(g,'opening',{side:g.side})
  drawCards(g,g.side,bonus?3:second?2:1,'turn')
  settle(g)
}
function beginTurn(g,side){
  delete g.bet
  g.side=g.turnSide=side
  g.turn++
  g.spent=[false,false]
  g.attached=g.event=false
  for(const p of g.players)p.drawn=0
  const p=g.players[side]
  if(p.revealed&&complete(p))return goldenWin(g,side)
  if(hasRoom(p)&&(!g.previousFieldRules||!actives(p).length))g.phase='promote'
  else startDraw(g)
}
function midturn(g){
  // turnSide only determines ordering here. Neither player owns Midturn.
  if(!g.previousRulings)g.phase='midturn'
  for(const u of actives(g.players[g.side])){
    for(const [tag,end] of Object.entries(u.until||{}))if(end<=g.turn)without(u,tag)
  }
  let shown=false
  for(const [s,p] of g.players.entries())for(const u of actives(p)){
    const n=has(u,'Poisoned')?10:0
    const restored=has(u,'Regenerating')?Math.min(10,cards[u.key].hp-u.hp+n):0
    if(!n&&!restored)continue
    if(!shown){log(g,'Midturn');shown=true}
    u.hp+=restored-n
    if(n)effect(g,'damage',{unit:u,amount:n,poison:true})
    if(n)mark(g,s,name(u.key)+' took 10 poison damage.')
    if(restored)healingEvent(g,u,restored)
  }
  settle(g)
}
const slotLabel=(g,row,i)=>(i<2?'Active '+(i+1):'Bench '+(i-1))+' · '+name(row[i].key)+' · '+row[i].hp+' HP'
// These choices belong to one instruction. Preserve only the step and card
// identities in the queue so a saved prompt can be reconstructed by replay.
function decision(g,t,a){
  const p=g.players[t.side],q=g.players[1-t.side],row=p.b
  const choose=(title,text,choices,labels,optional=true)=>ask(g,t.side,title,
    optional?[...choices,{type:'decline'}]:choices,{text,labels:optional?[...labels,'Decline']:labels})
  const hand=(title,text,type)=>{
    const keys=unique(p.hand)
    return choose(title,text,keys.map(pick=>({type,pick})),keys.map(key=>name(key)),type!=='put'&&type!=='cycle')
  }
  if(t.kind==='review'){
    const keys=unique(p.deck.slice(0,3))
    if(!a)return choose('Peer Review','Discard one card. You’ll put the rest back in any order.',keys.map(pick=>({type:'study',pick})),keys.map(name),false)
    remove(p.deck,a.pick)
    if(p.deck.length>1&&p.deck[0]!==p.deck[1])g.queue.push({type:'decision',kind:'reviewOrder',side:t.side})
    researchDiscard(g,p,t.from,[a.pick])
  }
  if(t.kind==='reviewOrder'){
    const keys=p.deck.slice(0,2)
    if(!a)return choose('Peer Review','Choose which card goes on top.',keys.map(pick=>({type:'arrange',pick})),keys.map(name),false)
    if(a.pick!==keys[0])p.deck.splice(0,2,keys[1],keys[0])
  }
  if(t.kind==='souvenir'){
    if(!a)return choose('Can I Keep That?!','Take one of the discarded cards?',t.keys.map(pick=>({type:'souvenir',pick})),t.keys.map(name))
    if(a.pick){
      row[t.from].kept=g.turn
      takeBack(g,p,a.pick)
    }
  }
  if(t.kind==='cycle'&&p.hand.length){
    if(!a)return hand('Autograph Please!','Discard one card.','cycle')
    const index=p.hand.indexOf(a.pick)
    remove(p.hand,a.pick)
    discard(g,p,a.pick)
    effect(g,'discard',{side:t.side,key:a.pick,...t.side?{}:{index}})
    log(g,who(t.side,g)+' discarded '+name(a.pick)+'.')
  }
  if(t.kind==='membership'){
    const attacker=row[t.move.from],fan=row[1-t.move.from]
    if(!a)return choose('Official Fan Club','Reveal a copy and put it on the bottom of your deck for +'+clubDamage+' damage?',
      t.keys.map(pick=>({type:'member',pick})),t.keys.map(name))
    if(a.pick){
      remove(p.hand,a.pick)
      p.deck.push(a.pick)
      fan.clubTurn=g.turn
      attacker.clubBonus=g.turn
      effect(g,'club',{side:t.side,key:a.pick,unit:attacker})
      log(g,'Official Fan Club · '+who(t.side,g)+' revealed '+name(a.pick)+' for +'+clubDamage+' damage.')
    }
    g.queue.shift()
    commitMove(g,t.move)
    return
  }
  if(t.kind==='arrange'){
    const top=p.deck.slice(0,2),picks=unique(top)
    if(!a&&top.length)return choose('Exhibit Guide',top.length===1?'Only one card remains. Keep it on top.':
      picks.length===1?'Both cards are identical. Keep their order.':'Choose the card to put on top. The other goes directly below it.',
      picks.map(pick=>({type:'arrange',pick})),picks.map(key=>name(key)),false)
    if(a&&a.pick!==top[0])p.deck.splice(0,2,top[1],top[0])
    if(top.length)mark(g,t.side,who(t.side,g)+' checked the top of the deck.')
  }
  if(t.kind==='storyboard'){
    // Only the controller sees these options, after committing the Utility.
    const top=p.deck.slice(0,3),keys=unique(top)
    if(!a&&keys.length>1)return choose('Storyboard','Keep one card. The rest go to the bottom in order.',
      keys.map(pick=>({type:'keep',pick})),keys.map(k=>name(k)),false)
    if(top.length){
      const pick=a?.pick??top[0]
      p.deck.splice(0,top.length)
      remove(top,pick)
      p.hand.push(pick)
      p.deck.push(...top)
      effect(g,'draw',{side:t.side,count:1})
      mark(g,t.side,who(t.side,g)+' kept one card and put '+top.length+' on the bottom.')
    }
  }
  if(t.kind==='path'){
    if(!a)return choose('Choose Your Path','Choose one ending.',
      [{type:'path',route:'draw'},{type:'path',route:'heal'}],['Draw two cards','Heal each friendly Active Character for 20 HP'],false)
    if(a.route==='draw')drawCards(g,t.side,2)
    else healTogether(g,actives(p),20)
  }
  if(t.kind==='volunteer'){
    // Committing the Utility and choosing the ally precede the hidden search.
    const aces=unique(p.deck.filter(k=>cards[k].type==='Ace')).sort()
    if(!a&&aces.length>1)return choose('Volunteer Application','Choose a basic Ace to reveal and put into your hand.',
      aces.map(pick=>({type:'findAce',pick})),aces.map(key=>name(key)),false)
    const pick=a?.pick??aces[0]
    if(pick){
      remove(p.deck,pick)
      p.hand.push(pick)
      effect(g,'draw',{side:t.side,count:1,reveal:pick})
      mark(g,t.side,who(t.side,g)+' revealed '+name(pick)+' and put it into hand.')
    }else mark(g,t.side,'No basic Aces in the deck.')
    shuffle(g,p.deck)
  }
  if(t.kind==='defend'){
    const reserves=bench.filter(i=>row[i])
    if(!a&&reserves.length>1)return choose(t.title,'Choose a Benched Character to swap with '+slotLabel(g,row,t.from)+'.',
      reserves.map(to=>({type:'bringIn',to})),reserves.map(to=>slotLabel(g,row,to)),false)
    if(reserves.length)swap(g,t.from,a?.to??reserves[0],t.side)
  }
  if(t.kind==='archive'){
    const pairs=archivePairs(p)
    if(!a&&pairs.length>1)return choose('Cross-Reference','Choose two Aces to put on the bottom of your deck.',pairs,
      pairs.map(({first,second})=>name(first)+' + '+name(second)))
    if(a?.type!=='decline'){
      const {first,second}=a??pairs[0]
      remove(p.discard,first)
      remove(p.discard,second)
      p.deck.push(first,second)
      row[t.from].archiveTurn=g.turn
      effect(g,'archive',{side:t.side,unit:row[t.from],keys:[first,second]})
      mark(g,t.side,'Cross-Reference · Returned '+first+' and '+second+' to the deck.')
      recover(g,p,'Character')
    }
  }
  if(t.kind==='bet'){
    if(!a)return hand('Call Your Shot','Discard one card to mark '+slotLabel(g,q.b,t.to)+'.','stake')
    if(a.pick){
      remove(p.hand,a.pick)
      discard(g,p,a.pick)
      p.betTurn=g.turn
      g.bet={source:idFor(g,row[t.from]),target:idFor(g,q.b[t.to]),side:t.side}
      effect(g,'stake',{side:t.side,unit:row[t.from],to:t.to,key:a.pick})
      log(g,'Call Your Shot · Discarded '+name(a.pick)+' to mark '+name(q.b[t.to].key)+'.')
    }
  }
  if(t.kind==='exchange'){
    if(!a){
      const picks=unique(p.prizes)
      return choose('Prize Exchange','Your face-down Prizes. Choose one to take or decline.',
        p.hand.length?picks.map(pick=>({type:'exchange',pick})):[],
        p.hand.length?picks.map(k=>name(k)+' × '+p.prizes.filter(x=>x===k).length):[])
    }
    if(a.type==='exchange'){
      t.pick=a.pick
      return hand('Prize Exchange','Put one card face down in place of '+name(a.pick)+'.','put')
    }
    if(a.type==='put'){
      remove(p.hand,a.pick)
      p.prizes[p.prizes.indexOf(t.pick)]=a.pick
      p.hand.push(t.pick)
      effect(g,'exchange',{side:t.side})
      log(g,who(t.side,g)+' exchanged one Prize.')
    }
    p.exchanged=true
    p.prizeLeft=!!(p.assembly&&p.prizes.some(k=>cards[k].golden))
    shuffle(g,p.prizes)
  }
  if(t.kind==='borrow'){
    const u=row[t.from],v=row[t.to]
    if(u?.id===t.actor&&v?.id===t.teacher&&!has(u,'Locked')){
      if(!a)return choose('Professor’s Privilege','Swap '+name(u.key)+' with '+slotLabel(g,row,t.to)+'? The action stays spent.',[{type:'follow'}],['Swap'])
      if(a.type==='follow')swap(g,t.from,t.to)
    }
  }
  if(t.kind==='trail'){
    const targets=bench.filter(i=>row[i])
    if(!a&&targets.length)return choose('Trail Marker','Return an ally to hand and discard all attachments?',targets.map(to=>({type:'return',to})),targets.map(i=>slotLabel(g,row,i)))
    if(a?.type==='return'){
      const u=row[a.to]
      p.hand.push(u.key)
      discard(g,p,...u.energy)
      discardGear(g,p,u)
      row[a.to]=null
      effect(g,'return',{side:t.side,from:a.to,key:u.key})
      log(g,name(u.key)+' returned to hand.')
    }
  }
  if(t.kind==='yeet'){
    const targets=slots.filter(i=>row[i]?.gear)
    if(!a&&targets.length&&q.b[t.to])return choose('YEET!','Discard an Equipment to deal 20 to '+slotLabel(g,q.b,t.to)+'?',
      targets.map(to=>({type:'throw',to})),targets.map(i=>name(row[i].gear)+' · '+slotLabel(g,row,i)))
    if(a?.type==='throw'){
      discardGear(g,p,row[a.to])
      harm(g,'YEET!',q.b[t.to],20)
    }
  }
  g.queue.shift()
  settle(g)
}
function drain(g,answer){
  g.side=g.turnSide
  g.choice=null
  while(g.queue.length&&!g.result&&!g.choice){
    if(assembled(g))break
    const task=g.queue[0]
    if(task.type==='finishHand'){finishHand(g,answer);answer=null;continue}
    if(task.type==='decision'){decision(g,task,answer);answer=null;continue}
    if(task.type==='recover'){finishRecovery(g,task,answer);answer=null;continue}
    if(task.type==='share'){
      if(!answer){
        ask(g,task.side,'Everyone needs to know',task.tags.map(tag=>({type:'share',tag})),
          {text:'Choose a condition to transfer to '+name(g.players[1-task.side].b[task.to].key)+'.',labels:task.tags})
        break
      }
      g.queue.shift()
      without(g.players[task.side].b[task.from],answer.tag)
      give(g,g.players[1-task.side].b[task.to],answer.tag)
      answer=null
      settle(g)
      continue
    }
    if(task.type==='group'){prepareGroup(g,task,answer);answer=null;continue}
    if(task.type==='prize'&&!answer&&g.players[task.side].prizes.length>1){
      ask(g,task.side,'Choose a Prize',g.players[task.side].prizes.map((_,index)=>({type:'claim',index})))
      break
    }
    g.queue.shift()
    switch(task.type){
      case 'prize':claim(g,task.side,answer?.index??0);answer=null;break
      case 'victory':win(g,true);break
      case 'trigger':
        if(g.chainCount>=32){
          const report=g.log.slice(g.origin.logStart).map(l=>l.text)
          const saved=g.origin
          if(saved.before){
            const plays=g.plays,logBefore=g.log.slice(0,saved.logStart)
            Object.assign(g,saved.before,{log:logBefore,plays,choice:null,queue:[],blocked:[...saved.before.blocked||[],saved.play]})
            log(g,'Chain stopped at 32. Play undone. Choose a different action.')
          }else endGame(g,-2,'No Contest · An automatic chain exceeded 32 triggers.')
          g.fault=report
          g.queue=[]
          break
        }
        g.chainCount++
        trigger(g,task)
        break
      case 'field':win(g,false);break
      case 'mid':g.chainCount=0;g.origin.before=null;midturn(g);break
      case 'start':g.chainCount=0;g.origin.before=null;beginTurn(g,1-g.side);break
    }
  }
  if(!g.choice){
    // Finish Prize, KO, and trigger choices before opening the hand again.
    if(g.phase==='action'&&front.every(i=>g.spent[i]||!g.players[g.turnSide].b[i]))g.phase='prep2'
    g.queue=[]
    delete g.origin
  }
}
function resolveMove(g,action) {
  const {from,to,pay,borrow,pick,clear}=action
  const p=g.players[g.side],foe=g.players[1-g.side]
  const a=p.b[from],partner=p.b[1-from]
  const {move:m,id}=moveFor(g,action)
  effect(g,'move',{unit:a,key:a.key,side:g.side,label:m.kind,n:action.n,borrow,
    attack:!!m.amount,power:m.amount||0,tag:m.effect,each:!!m.each,
    targets:(m.each?front.filter(i=>foe.b[i]):[to]).map(i=>(m.amount||m.enemy?1-g.side:g.side)+'-'+i)})
  if(borrow!=null){
    partner.lent=g.turn
    log(g,'Professor’s Privilege · '+name(a.key)+' borrowed '+name(p.b[borrow].key)+'’s '+m.kind+'.')
  }
  if(m.cooldown)(a.cooldowns??={})[id]=g.turn+2*(m.cooldown+1)
  if(m.once)(p.once??=[]).push(id)
  if(pay){
    remove(a.energy,pay)
    discard(g,p,pay)
    effect(g,'pay',{unit:a,side:g.side,key:pay})
    log(g,name(a.key)+' discarded '+name(pay)+'.')
    if(cards[partner?.key]?.trigger==='lift'&&partner.lifted!==g.turn){
      enqueue(g,g.side,partner,partner.key,'lift',{pay,optional:true})
    }
  }
  if(!m.amount){
    if(m.kind==='Charge')recover(g,p,'Ace',a)
    else if(m.file){
      a.files--
      swap(g,to,action.reserve,1-g.side)
      give(g,foe.b[to],'Vulnerable')
      if(m.empower&&partner)give(g,partner,'Empowered')
    }
    else if(m.enemy)give(g,foe.b[to],'Weakened')
    else if(m.kind==='Protect')give(g,partner,'Protected')
    else if(m.kind==='Recall'){
      if(!p.b[to]&&recovery(p).includes(pick)){
        remove(p.discard,pick)
        p.b[to]=unit(pick)
        idFor(g,p.b[to])
        effect(g,'place',{unit:p.b[to],side:g.side,key:pick,recalled:true})
        log(g,name(a.key)+' returned '+name(pick)+' to the Bench.')
      }
    }else{
      heal(g,p.b[to],m.kind==='Heal'?30:m.kind==='Triage'?10:20)
      if(clear){without(p.b[to],clear);log(g,name(p.b[to].key)+' cleared '+clear+'.')}
    }
    return
  }
  a.lastAttack=g.turn
  if(p.attackTurn!==g.turn){p.attackTurn=g.turn;p.attackCount=0}
  p.attackCount++
  if(has(a,'Confused')){
    const heads=randomIndex(g,2)!==0
    effect(g,'coin',{unit:a,heads})
    if(!heads){log(g,name(a.key)+' · Tails. Attack failed.');return}
    log(g,name(a.key)+' · Heads. Attack succeeds.')
  }
  let damaged=0
  for(const t of m.each?actives(foe):[foe.b[to]]){
    const before=t.hp
    for(let h=0;h<(m.hits||1);h++){
      const amount=hitValue(g,from,m,t,h===0)
      if(h===0){
        const office=foe.b[1-foe.b.indexOf(t)]
        if(has(t,'Protected')){
          without(t,'Protected')
          if(hitValue(g,from,m,t,true)>amount){
            if(cards[office?.key]?.trigger==='leave')enqueue(g,1-g.side,office,office.key,'leave',{target:idFor(g,t)})
            for(const v of actives(foe)){
              const kind=cards[v.key].trigger
              if(kind==='file'||kind==='shred')enqueue(g,1-g.side,v,v.key,kind)
            }
          }
        }
        without(t,'Protected','Vulnerable')
        if(t.gear==='G2'){discardGear(g,foe,t);log(g,'Padding absorbed up to 20 damage.')}
      }
      harm(g,name(a.key),t,amount,true)
      if(m.drawOnKO&&t.attackKO)t.finisher={id:idFor(g,a),key:a.key}
    }
    if(t.hp<before)damaged++
    if(negatives.includes(m.effect))give(g,t,m.effect)
    if(m.effect==='repeat'&&action.tag)give(g,foe.b[1-to],action.tag)
    if(m.effect==='strip')discardGear(g,foe,t)
    if(m.effect==='share'&&afflicted(a)){
      const tags=a.status.filter(s=>negatives.includes(s))
      if(tags.length>1)g.queue.push({type:'share',side:g.side,from,to,tags:tags.sort()})
      else {without(a,tags[0]);give(g,t,tags[0])}
    }
    if(m.effect==='experiment'){give(g,t,'Poisoned');give(g,partner,'Poisoned')}
    if(m.effect==='retcon'&&(t.hp>0||(!g.previousRulings&&preventKO(g,1-g.side,t)))){
      g.queue.push({type:'decision',kind:'defend',side:1-g.side,from:to,title:m.kind})
    }
  }
  const followUp=cards[partner?.key]?.trigger
  if(m.effect==='fireworks'&&has(a,'Empowered')&&foe.b[1-to])
    harm(g,m.kind,foe.b[1-to],10)
  if(m.effect==='coffee'&&clear){
    const tag=clear
    without(a,tag)
    log(g,name(a.key)+' cleared '+tag+'.')
  }
  for(const v of actives(p))if(cards[v.key].trigger==='countdown')
    enqueue(g,g.side,v,v.key,'countdown',{recipient:partner?idFor(g,partner):null})
  if(damaged===2&&m.drawOnBoth)drawCards(g,g.side,1)
  if(damaged===2&&['crowd','closeUp'].includes(followUp))enqueue(g,g.side,partner,partner.key,followUp)
  switch(m.effect){
    case 'dig':researchDiscard(g,p,from,p.deck.splice(0,2));break
    case 'cycle':drawCards(g,g.side,1);g.queue.push({type:'decision',kind:'cycle',side:g.side});break
    case 'trail':case 'yeet':g.queue.push({type:'decision',kind:m.effect,side:g.side,to:1-to});break
    case 'bond':healTogether(g,[a,partner],10);break
    case 'draw':drawCards(g,g.side,1);break
    case 'mill':mill(g,foe,m.mill);break
    case 'loot':recover(g,p,'Equipment');break
    case 'recycle':recover(g,p,'Ace');break
    case 'remember':recover(g,p,'Character');break
  }
  without(a,'Empowered')
  if(m.effect==='recoil'){
    a.hp-=10
    effect(g,'damage',{unit:a,amount:10})
    log(g,name(a.key)+' took 10 recoil damage.')
    if(cards[a.gear]?.trigger==='haptic')enqueue(g,g.side,a,a.gear,'haptic')
    for(const ally of actives(p)){
      if(duelCard(p,ally.key).trigger==='learn'&&partner)enqueue(g,g.side,ally,ally.key,'learn',{target:idFor(g,partner)})
      if(cards[ally.key].trigger==='recoilDraw')enqueue(g,g.side,ally,ally.key,'recoilDraw',{optional:true})
    }
  }
  if(m.effect==='restore')heal(g,partner,10)
  if(m.effect==='empower'||m.effect==='protect')give(g,partner,m.effect==='empower'?'Empowered':'Protected')
}
function play(g,{key,from,to,pick,tag,clear}){
  const p=g.players[g.side],c=duelCard(p,key),u=p.b[to],foe=g.players[1-g.side]
  const actor=who(g.side,g)
  if(c.hp){
    place(g,p,key,to)
    if(g.turn)effect(g,'place',{side:g.side,unit:p.b[to],key})
    if(g.turn)log(g,actor+' played '+c.name+(to>1?' on the Bench.':'.'))
    if(g.turn&&to>1)for(const v of actives(p))if(cards[v.key].trigger==='notes'&&v.noted!==g.turn){
      v.noted=g.turn
      enqueue(g,g.side,v,v.key,'notes')
    }
    return
  }
  remove(p.hand,key)
  if(c.type==='Ace'){
    g.attached=true
    attachAce(g,p,u,key,true)
    log(g,actor+' attached '+name(key)+' to '+name(u.key)+'.')
  }else if(c.type==='Equipment'){
    u.gear=key
    effect(g,'equip',{side:g.side,unit:u,key})
    if(to>=2)for(const v of actives(p))if(cards[v.key].trigger==='shiny'&&v.found!==g.turn){
      v.found=g.turn
      enqueue(g,g.side,v,v.key,'shiny')
    }
    if(c.trigger==='cache')enqueue(g,g.side,u,key,'cache')
    log(g,actor+' equipped '+name(u.key)+' with '+c.name+'.')
  }else{
    g.event=true
    effect(g,'utility',{side:g.side,key})
    log(g,actor+' played '+c.name+(pick?' for '+name(pick):'')+'.')
    if(c.play){
      const e=c.play
      const draw=utilityDraw(e,p,foe,to)
      if(e.target==='benchShield'){
        heal(g,p.b[from],e.heal)
        give(g,u,e.status)
      }
      const targets=e.target==='team'?actives(p):e.target==='foes'?actives(foe):
        e.target==='ally'?[u]:e.target==='foe'?[foe.b[to]]:[]
      if(e.heal)healTogether(g,targets,e.heal)
      for(const t of targets){
        if(e.damage)harm(g,c.name,t,e.damage)
        if(e.drawIf==='knockout'&&t.hp<=0)t.koReward={key,draw:e.draw}
        if(e.status)give(g,t,e.status)
      }
      if(e.mill)mill(g,foe,e.mill)
      if(e.dig)mill(g,p,e.dig)
      if(e.recover)recover(g,p,e.recover,null,1,draw)
      else if(draw&&e.drawIf!=='knockout')drawCards(g,g.side,draw)
      if(e.arrange)g.queue.push({type:'decision',side:g.side,kind:'arrange'})
    }
    if(key==='E1')drawCards(g,g.side,2)
    if(['E2','E6','EC2'].includes(key)){
      if(pick){remove(p.deck,pick);p.hand.push(pick);effect(g,'draw',{side:g.side,count:1,reveal:pick})}
      else log(g,'No matching card.')
      shuffle(g,p.deck)
    }
    switch(key){
      case 'D6':
        mill(g,foe,3)
        if(foe.discard.length>=6)for(const enemy of actives(foe))harm(g,c.name,enemy,10)
        break
      case 'B5':case 'C10':
        g.queue.push({type:'decision',side:g.side,kind:key==='B5'?'path':'storyboard'})
        break
      case 'EC6':recover(g,p,'Ace',null,1,1);break
      case 'PX':g.queue.push({type:'decision',side:g.side,kind:'exchange'});break
      case 'E7':recover(g,p,'Equipment',null,1,1);break
      case 'E8':drawCards(g,g.side,bench.filter(i=>!p.b[i]).length);break
      case 'ES2':for(const t of actives(foe))harm(g,c.name,t,10);break
      case 'ES3':give(g,u,'Empowered');harm(g,c.name,u,10);break
      case 'ES4':drawCards(g,g.side,p.b.some(t=>t&&t.hp<cards[t.key].hp)?3:2);break
      case 'ES5':harm(g,c.name,foe.b[to],20);break
      case 'EH3':healTogether(g,p.b,10);break
      case 'EH4':recover(g,p,'Character');break
      case 'EH5':give(g,u,'Regenerating');break
      case 'ED1':{
        const [lost]=foe.hand.splice(randomIndex(g,foe.hand.length),1)
        discard(g,foe,lost)
        effect(g,'discard',{side:1-g.side,key:lost})
        log(g,name(lost)+' was discarded.')
        break
      }
      case 'ED2':mill(g,foe,cards.ED2.mill);break
      case 'ED3':discardGear(g,foe,foe.b[to]);break
      case 'ED4':give(g,foe.b[to],'Vulnerable');break
      case 'ED5':{
        give(g,u,'Poisoned')
        g.queue.push({type:'decision',kind:'volunteer',side:g.side})
        break
      }
      case 'EC1':recover(g,p,'Ace',u);break
      case 'EC3':drawCards(g,g.side,bench.filter(i=>p.b[i]).length);break
      case 'EC4':mill(g,p,3);recover(g,p,'Ace');break
      case 'EC5':recover(g,p,'Equipment',null,2);break
    }
    if(key==='E3')swap(g,from,to)
    if(key==='EH1')heal(g,u,30)
    if(key==='ES1')give(g,u,'Empowered')
    if(key==='EH2'){
      give(g,u,'Protected')
      if(clear){without(u,clear);log(g,name(u.key)+' cleared '+clear+'.')}
    }
    if(key==='E4')give(g,foe.b[to],tag)
    if(key==='E5'){
      const eligible=actives(foe)
      harm(g,c.name,eligible[randomIndex(g,eligible.length)],20)
      if(p.deck.length){
        const top=p.deck.shift()
        discard(g,p,top)
        effect(g,'mill',{side:g.side,keys:[top]})
        log(g,actor+' milled '+name(top)+'.')
      }
    }
    discard(g,p,key)
    effect(g,'spentUtility',{side:g.side,key})
  }
}
function commitMove(g,a){
  const p=g.players[g.side]
  g.phase='action'
  g.spent[a.from]=true
  if(a.type==='swap')swap(g,a.from,a.to)
  else{
    resolveMove(g,a)
    delete p.b[a.from].clubBonus
  }
  if(!g.queue.length)settle(g)
  if(a.borrow!=null&&p.b[a.from]&&p.b[a.borrow]){
    g.queue.push({type:'decision',kind:'borrow',side:g.side,from:a.from,to:a.borrow,actor:idFor(g,p.b[a.from]),teacher:idFor(g,p.b[a.borrow])})
  }
}
export function clubCopies(g,p,from){
  const fan=p.b[1-from]
  if(!fan||duelCard(g,fan.key).trigger!=='membership'||fan.clubTurn===g.turn)return []
  return unique(p.hand.filter(k=>name(k)===name(p.b[from].key)))
}
export function perform(g,proposal) {
  const a=legal(g).find(m=>identical(m,proposal))
  if(!a)throw Error('Illegal play')
  g.plays?.push(a)
  if(g.choice){
    drain(g,a)
    return g
  }
  const p=g.players[g.side]
  const backup=g.plays&&['play','swap','move','bet','archive','checkout','review'].includes(a.type)&&g.turn?structuredClone({...g,log:[],plays:[],fault:undefined}):null
  g.turnSide=g.side
  g.chainCount=0
  g.origin={before:backup,play:a,logStart:g.log.length}
  g.queue=[]
  g.batch=[]
  g.path=[]
  g.blocked=[]
  switch(a.type) {
    case 'deal': {
      g.first=a.first
      const plan=g.previousFinish||g.previousEncounter?undefined:opponents[g.list]
      const script=lessonFor(g)
      g.seats??=script?[0,1].map(()=>seat({conditions:{prizes:2}})):[normal,seat(plan,g.difficulty)]
      deal(g,deckFor(g.playerDeck))
      const teaching=script?.decks[1]??(g.practice==='house'?starter:g.practice==='roller'?houseEdge:null)
      deal(g,deckFor(teaching??g.rival?.list??g.generated??opponentDeck(g.list,g.previousList,g.preReview,g.previousRoster,g.previousFinish,g.previousEncounter,g.priorSets)))
      const diff=g.players[1].miss-g.players[0].miss
      // The bonus is optional. Mari stops once she has a second hand’s worth.
      // Reserve the agreed Prizes even in an extreme redraw run.
      if(diff<0)take(g.players[1],Math.min(7,-diff,Math.max(0,g.players[1].deck.length-rulesFor(g,1).prizes)))
      g.bonus=Math.min(g.players[0].deck.length-rulesFor(g,0).prizes,Math.max(0,diff))
      g.phase=g.bonus?'bonus':'setup'
      break
    }
    case 'bonus':take(p,a.count);g.phase='setup';break
    case 'undo':p.hand.push(p.b[a.from].key);p.b[a.from]=null;break
    case 'ready':
      setupMari(g)
      for(const [side,player] of g.players.entries())player.prizes=player.deck.splice(0,rulesFor(g,side).prizes)
      g.phase='ready'
      if(!assembled(g))beginTurn(g,g.first)
      break
    case 'draw':startDraw(g);break
    case 'promote':
      p.b[a.to]=p.b[a.from]
      p.b[a.from]=null
      effect(g,'promote',{side:g.side,from:a.from,to:a.to})
      log(g,name(p.b[a.to].key)+' moved up from the Bench.')
      // Fill every available vacancy before taking the single opening draw.
      if(g.phase==='promote'&&(g.previousFieldRules||!hasRoom(p)))startDraw(g)
      break
    case 'review':
      p.b[a.from].reviewed=g.turn
      g.queue.push({type:'decision',kind:'review',side:g.side,from:a.from})
      break
    case 'archive':case 'bet':g.queue.push({type:'decision',side:g.side,kind:a.type,from:a.from,to:a.to});break
    case 'checkout':{
      const wearer=p.b[a.to]
      mark(g,g.side,'Check Out · Returned '+name(wearer.gear)+' from '+name(wearer.key)+' to hand.')
      p.b[a.from].checkoutTurn=g.turn
      const key=wearer.gear
      p.hand.push(key)
      wearer.gear=null
      effect(g,'return',{side:g.side,from:a.to,key,equipment:true})
      break
    }
    case 'play':play(g,a);if(g.turn&&!g.queue.length)settle(g);break
    case 'move':
    case 'swap':{
      const keys=a.type==='move'&&moveFor(g,a).move.amount&&clubCopies(g,p,a.from)
      if(keys?.length)g.queue.push({type:'decision',side:g.side,kind:'membership',keys,move:a})
      else commitMove(g,a)
      break
    }
    case 'prep2':g.phase='prep2';break
    case 'end':{
      const host=actives(p).find(v=>cards[v.key].trigger==='quiet')
      if(host&&p.attackTurn===g.turn&&p.attackCount===1){
        const slot=front.find(i=>p.b[i]?.lastAttack===g.turn)
        const resting=slot==null?null:p.b[1-slot]
        if(resting&&resting.hp<cards[resting.key].hp)
          enqueue(g,g.side,host,host.key,'quiet',{recipient:idFor(g,resting)})
      }
    }
      for(const u of actives(p))if(cards[u.gear]?.trigger==='bandage'&&u.hp<cards[u.key].hp)enqueue(g,g.side,u,u.gear,'bandage')
      settle(g)
      g.queue.push({type:'field'})
      if(!g.previousFinish)g.queue.push({type:'finishHand'})
      g.queue.push({type:'mid'},{type:'field'},{type:'start'})
      break
  }
  if(g.turn)g.queue.push({type:'field'})
  drain(g)
  return g
}
