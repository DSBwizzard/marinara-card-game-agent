import {cards} from './cards.js'
import {createGame,perform,mariOpening} from './duel.js'
import {think} from './mari.js'
import {opponents} from './decks.js'
import {seat} from './encounter.js'
import {observeEffects} from './duel-events.js'

// Only the exact official list identifies a simulated encounter. A player's
// copy of that list in a normal duel never adopts a rival's privileges.
const byList=new Map(Object.values(opponents).map(d=>[d.list,seat(d)]))

const ace=k=>cards[k].type==='Ace'
const stats=()=>({turns:0,early:0,dry:0,plays:[],front:[],revealed:false})
function inventory(p){
  return [...p.deck,...p.hand,...p.discard,...p.prizes,...p.b.filter(Boolean).flatMap(u=>[u.key,...u.energy,...(u.gear?[u.gear]:[])])].sort().join(',')
}
const expected=new WeakMap()
function contents(deck){
  if(!expected.has(deck))expected.set(deck,Object.entries(deck).flatMap(([k,n])=>Array(n).fill(k)).sort().join(','))
  return expected.get(deck)
}
export function battle(decks,seed,first,pilot=think,trace=false,previousRulings=false,playerOpening=mariOpening,commit=perform,seats){
  if(!(seed&1))throw Error('Need a won flip to choose either order')
  const g=createGame(decks[1],decks[0],seed)
  if(previousRulings)g.previousRulings=true
  g.seats=seats??decks.map(d=>byList.get(d)??seat())
  perform(g,{type:'deal',first})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:Math.min(7,g.bonus)})
  const sides=[stats(),stats()]
  const [player]=g.players
  const start=playerOpening(player)
  start.forEach((key,to)=>perform(g,{type:'play',key,to}))
  commit(g,{type:'ready'})
  for(const [i,p] of g.players.entries())for(const u of p.b)if(u)sides[i].plays.push(u.key)
  let turn=0,used=false,available=false,firstKO=0
  const fronts=()=>g.players.forEach((p,i)=>{
    for(const u of p.b.slice(0,2))if(u&&cards[u.key].legendary&&!sides[i].front.includes(u.key))sides[i].front.push(u.key)
  })
  for(let step=0;!g.result;step++){
    if(step>=900)throw Error('900-step limit')
    const side=g.side,s=sides[side],p=g.players[side]
    if(turn!==g.turn){
      turn=g.turn
      const active=sides[g.turnSide]
      active.turns++
      used=false;available=false
    }
    fronts()
    const a=pilot(g)
    if(!a)throw Error('No pilot action')
    if(side===g.turnSide&&!g.choice&&['prep','prep2'].includes(g.phase)&&p.hand.some(ace))available=true
    if(a.type==='play'){
      s.plays.push(a.key)
      if(ace(a.key))used=true
    }
    // Completed own turns only. Exclude truncated final turns on either side.
    if(a.type==='end'&&s.turns<=3){
      s.early++
      if(!used&&!available)s.dry++
    }
    if(firstKO)commit(g,a)
    else observeEffects(g,kind=>{if(kind==='ko')firstKO=turn},()=>commit(g,a))
    for(const i of [0,1])if(g.players[i].revealed)sides[i].revealed=true
    if(g.fault)throw Error('Chain cap reached')
  }
  for(const [i,p] of g.players.entries()){
    if(inventory(p)!==contents(decks[i]))throw Error('Card conservation failure')
  }
  const reason=g.result.reason
  const end=reason.includes('Golden One')?'golden':/[Pp]rize/.test(reason)?'prizes':/field/.test(reason)?'field':/ran out/.test(reason)?'deck':'unknown'
  if(g.result.winner< -1||end==='unknown')throw Error(reason)
  return {winner:g.result.winner,end,turns:g.turn,firstKO,sides,...trace?{openers:start.slice(0,2),log:g.log,actions:g.plays}:{}}
}
