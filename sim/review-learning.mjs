// Local learning policies. Only the in-memory sparring pilot receives the
// optional Prep selector and exports its existing public projection methods.
import {mind,lesson,tune,learn,extract,loadPilot,instrument} from './tactical-learning.mjs'
import {cards,pays,negatives} from '../src/cards.js'
import {levels,rulesFor} from '../src/encounter.js'
import {legal,moveFor,perform,optionsFor,damage,attackTargets} from '../src/duel.js'
import {replyRisk} from '../src/decision.js'
import {think} from '../src/mari.js'
const clamp=(x,n=1)=>Math.max(-n,Math.min(n,x))
const blank=()=>Array(10).fill(0)
export function student(variant){
  if(variant==='A'||variant==='D')return mind(variant)
  return {...mind('D'),variant,review:blank(),evidence:blank(),audited:0,alternatives:0,missed:0,paid:0,spent:0,flex:0,changed:0}
}
export function inject(source){
  if(source.includes('export function withBias('))return source+'\nObject.assign(withBias,{projection,decide,rank})'
  // Keep mandatory choices, special objectives, setup and promotions intact.
  let code=instrument(source)
  const hook=(from,to)=>{
    if(code.split(from).length!==2)throw Error('Changed pilot source at '+from)
    code=code.replace(from,()=>to)
  }
  hook('    if(chars.length){','    const options=adjust.prep&&!p.assembly?[]:null\n    if(chars.length){')
  hook('canField(p,a.pick)))return candidate','canField(p,a.pick))){if(!options)return candidate;options.push([candidate,fit(candidate.key)])}')
  hook('u.energy.length<1)))return candidate','u.energy.length<1))){if(!options)return candidate;options.push([candidate,value(candidate)])}')
  hook('if(gear.length)return shieldUpgrade(g,gear)??best(gear,a=>{','if(gear.length){const gearScore=a=>{')
  hook('    })\n    const events=play.filter','    };const item=shieldUpgrade(g,gear)??best(gear,gearScore);if(!options)return item;options.push([item,gearScore(item)])}\n    const events=play.filter')
  hook('if(event&&value(event)>0)return event','if(event&&value(event)>0){if(!options)return event;options.push([event,value(event)])}\n    if(options?.length)return adjust.prep(g,options,charges,rank)')
  return code+'\nObject.assign(withBias,{projection,decide,rank})'
}
export async function pilotForStudy(){
  const pilot=await loadPilot(inject)
  pilot.lesson=studyLesson
  return pilot
}
// Experience only expands choices within the existing encounter level.
const experience=(brain,g)=>Math.min(1,brain.games/24)*(.5+.25*levels[rulesFor(g,g.side).difficulty].replies)
const ready=(u,m)=>u&&pays(u.energy,m.cost)
function ceiling(p,index,turn,energy){
  if(!p.b[index])return 0
  let top=0
  for(const {move,locked} of optionsFor(p,index,turn)){
    if(move.amount&&!locked&&pays(energy,move.cost))top=Math.max(top,move.amount*(move.hits||1))
  }
  return top
}
// G. Each legal family nominates its best play. Also compare Ace targets
// for immediate threats and KOs. No hand sampling or forward simulation.
export function prepare(g,options,charges,rank,freedom,stats){
  const first=options[0][0],p=g.players[g.side],q=g.players[1-g.side]
  if(options.length===1&&cards[first.key].type!=='Ace')return first
  const primary=options.find(x=>cards[x[0].key].type==='Ace')
  let ace=primary?.[0],bonus=0
  if(ace&&g.phase==='prep'&&g.turn>1){
    const targets=attackTargets(q).map(i=>q.b[i])
    const threat=Math.max(0,...[0,1].map(i=>q.b[i]?ceiling(q,i,g.turn+1,q.b[i].energy):0))
    let best=-Infinity
    const funded=[0,1].map(i=>p.b[i]?ceiling(p,i,g.turn,p.b[i].energy):0)
    for(const a of charges){
      const u=p.b[a.to]
      if(a.to>1&&a!==primary[0])continue
      const before=funded[a.to]||0
      const after=a.to>1?0:ceiling(p,a.to,g.turn,[...u.energy,a.key])
      const finish=targets.some(t=>before<t.hp&&after>=t.hp&&!cards[t.gear]?.survive)
      const risk=u.hp<=threat&&!cards[u.gear]?.survive
      const gain=after-before+(after&&!before?14:0)+(finish?47:0)-(risk&&!finish?15:0)
      const score=gain+(a===primary[0]?24/freedom:0)
      if(score>best){best=score;ace=a;bonus=finish?35:0}
    }
    primary[0]=ace
  }
  let highest=-Infinity,pick
  for(const [action,raw] of options){
    const c=cards[action.key]
    // Value a played reserve by the value of its open slot. The existing
    // Utility estimate already measures draw, healing, searches and KOs.
    const value=c.hp?Math.min(50,raw*.4)+(p.b.slice(2).some(Boolean)?0:14):
      c.type==='Equipment'?raw*.72:raw+(c.type==='Ace'?bonus:0)
    const score=value+(action===options[0][0]?12/freedom:0)
    if(score>highest){highest=score;pick=action}
  }
  stats.flex++
  if(pick!==first)stats.changed++
  return pick
}
// Attribute a play to its own resolution chain, including forced choices.
// Record only publicly visible counts and field changes. An investment
// can also pay off by enabling a move through the next friendly turn.
function before(g,a){
  const side=g.side,p=g.players[side],q=g.players[1-side]
  const move=a.type==='move'?moveFor(g,a).move:null
  const context=extract(g,a,move)
  if(!context)return
  const [u,v]=q.b,split=f=>!!(u&&v&&f(u)!==f(v))
  const kind=context[0],unit=kind===1||kind===2?p.b[a.to]:null
  const row={context,injured:split(x=>x.hp<cards[x.key].hp),funded:split(x=>x.energy.length>=2),
    turn:g.turn,side,kind,board:[],reward:0}
  for(const s of [side,1-side])for(const x of g.players[s].b)if(x){
    row.board.push([s,x.id,x.hp,x.energy.length,x.gear,x.status.slice()])
  }
  if(unit){
    row.id=unit.id
    row.item=a.key
  }
  row.draw=p.hand.length-(a.type==='play'?1:0)
  row.away=q.hand.length
  return row
}
function resolve(row,g){
  const s=row.side,p=g.players[s],q=g.players[1-s]
  let credit=0
  for(const [team,id,hp,energy,gear,status] of row.board){
    const unit=g.players[team].b.find(x=>x?.id===id)
    const sign=team===s?1:-1
    if(!unit)credit-=sign*(hp+50+energy*6)
    else{
      credit+=sign*(unit.hp-hp+(unit.energy.length-energy)*7+(+!!unit.gear-Number(!!gear))*8)
      const value=tag=>negatives.includes(tag)?-14:14
      for(const tag of unit.status)if(!status.includes(tag))credit+=sign*value(tag)
      for(const tag of status)if(!unit.status.includes(tag))credit-=sign*value(tag)
    }
  }
  credit+=12*(p.hand.length-row.draw+row.away-q.hand.length)
  row.immediate=credit
  row.reward=clamp(credit/(row.kind===0?105:55)-.32)
  delete row.board
}
function used(row,u,m){
  if(row.id!==u.id||row.used)return
  if(row.kind===1&&ready(u,m)&&u.energy.includes(row.item)){
    const minus=u.energy.slice()
    minus.splice(minus.indexOf(row.item),1)
    if(!pays(minus,m.cost))row.used=true
  }
  if(row.kind===2&&u.gear===row.item&&m.amount)row.used=true
}
function settleInvestments(samples,g,side,end=false){
  const p=g.players[side]
  for(let j=samples.length-1;j>=0;j--){
    const x=samples[j]
    if(!end&&g.turn-x.turn>4)break
    if(!x.id||x.done)continue
    const unit=p.b.find(u=>u?.id===x.id)
    if(!end&&unit&&g.turn<=x.turn+2)continue
    x.reward=clamp((x.immediate-7)/65+(x.used ? .68 : unit ? .08 : -.62))
    x.done=true
  }
}
// F. Keep at most one unresolved example per side. Compare the chosen
// final attack with up to two other damaging moves from that slot.
function traits(g,a,m){
  const q=g.players[1-g.side],u=g.players[g.side].b[a.from]
  const t=m.each?null:q.b[a.to],d=t?damage(g,a.from,a.n,a.to,a.borrow):0
  const ko=t&&d>=t.hp&&!cards[t.gear]?.survive
  return [!!ko,!!(t&&t.energy.length>=2),!!(t&&t.hp<cards[t.key].hp),!!m.each,
    !!(t&&t.energy.length),!!(t&&t.gear),!!(t&&d<t.hp&&t.hp-d<=20),
    !!a.pay,!!(t&&t.status.includes('Protected')),!!(m.effect&&u.hp<=40)].map(Number)
}
export function remember(g,a,pilot,prior){
  const p=g.players[g.side],u=p.b[a.from]
  if(!g.spent[1-a.from]&&p.b[1-a.from]||u.status.includes('Confused'))return prior
  const foe=g.players[1-g.side],target=foe.b[a.to]
  const priority=(target&&target.energy.length?2:0)+Number(u.hp<=40)+Number(foe.b[0]&&!!foe.b[1])+(g.turn/100)
  if(prior&&priority<=prior.priority)return prior
  const actions=[a]
  for(const move of legal(g)){
    if(move.type!=='move'||move.from!==a.from||!moveFor(g,move).move.amount)continue
    if(actions.some(x=>x.n===move.n&&x.to===move.to&&x.borrow===move.borrow))continue
    actions.push(move)
    if(actions.length===3)break
  }
  if(actions.length<2)return prior
  const board=pilot.projection(g)
  for(const player of board.players)delete player.assembly
  return {priority,board,actions}
}
function estimate(board,a,pilot){
  const g=pilot.projection(board),s=g.side
  const features=traits(g,a,moveFor(g,a).move)
  const row=before(g,a)
  perform(g,a)
  while(g.choice&&!g.result)perform(g,pilot.decide(g,legal(g)))
  resolve(row,g)
  const score=g.result?(g.result.winner===s?240:g.result.winner<0?0:-240):
    row.immediate-replyRisk(g,1,pilot.decide,pilot.rank)
  return {features,score}
}
export function reflect(brain,example,pilot){
  if(!example)return
  const {actions,board}=example
  const [actual,...other]=actions.map(a=>estimate(board,a,pilot))
  const better=other.sort((a,b)=>b.score-a.score)[0]
  const gap=better.score-actual.score
  brain.audited++
  brain.alternatives+=other.length
  if(gap<8)return
  brain.missed++
  for(let i=0;i<10;i++){
    const difference=better.features[i]-actual.features[i]
    brain.evidence[i]+=Math.abs(difference)
    brain.review[i]+=difference*Math.min(1,gap/65)
  }
}
function learnAttack(brain){
  const rates=brain.review.map((v,i)=>clamp(v/(5+brain.evidence[i]),.7))
  return (g,a,m)=>{
    const features=traits(g,a,m)
    let net=0
    for(let i=0;i<10;i++)net+=rates[i]*features[i]
    return clamp(net*18,12)
  }
}
export function studyLesson(brains,ids,pilot,trial=false,overrides=[]){
  if(!brains.some(x=>x?.variant))return lesson(brains,ids,pilot,trial,overrides)
  const samples=[[],[]],reviews=[null,null],stats=brains.map(()=>({flex:0,changed:0}))
  const adjust=brains.map((b,i)=>{
    if(!b||b.arm==='A')return null
    const score=tune(b,ids[1-i])
    const review=b.variant==='F'||b.variant==='G'?learnAttack(b):null
    const fn=(g,a,m,base)=>{
      const bonus=score(g,a,m,base)
      if(!review||!m?.amount||base<=0||!b.audited)return bonus
      return clamp(bonus+experience(b,g)*review(g,a,m),Math.min(base*.7,20))
    }
    if((b.variant==='G'||b.variant==='P')&&b.games>=6)fn.prep=(g,opts,aces,rank)=>prepare(g,opts,aces,rank,experience(b,g),stats[i])
    return fn
  })
  let pending,turn=-1
  function commit(g,a){
    const s=g.side
    if(g.turn&&g.turnSide===s&&!g.choice){
      if(g.turn!==turn){
        turn=g.turn
        for(const i of [0,1])settleInvestments(samples[i],g,i)
      }
      if(a.type==='move'||a.type==='play'){
        pending=before(g,a)
        if(a.type==='move'){
          const u=g.players[s].b[a.from],m=moveFor(g,a).move
          for(let k=samples[s].length-1;k>=0;k--){
            const row=samples[s][k]
            if(g.turn-row.turn>2)break
            if(row.id&&!row.done)used(row,u,m)
          }
          const b=brains[s]
          if(m.amount&&(b?.variant==='F'||b?.variant==='G'))reviews[s]=remember(g,a,pilot,reviews[s])
        }
      }
    }
    const r=perform(g,a)
    if(pending&&(!g.choice||g.result)){
      resolve(pending,g)
      samples[pending.side].push(pending)
      pending=null
    }
    if(g.result)for(const i of [0,1])settleInvestments(samples[i],g,i,true)
    return r
  }
  return {samples,stats,reviews,commit,pilot(g){
    const i=g.side
    const a=adjust[i]?pilot(g,adjust[i]):think(g)
    return overrides[i]?.(g,a)??a
  },settle(winner){
    if(trial)return
    for(const [i,b] of brains.entries()){
      if(!b?.variant)continue
      for(const row of samples[i])if(row.kind===1){b.spent++;b.paid+=Number(!!row.used)}
      b.flex+=stats[i].flex
      b.changed+=stats[i].changed
      learn(b,ids[1-i],samples[i],samples[1-i],winner<0?0:winner===i?1:-1)
      for(const arr of [b.review,b.evidence])for(let k=0;k<arr.length;k++)arr[k]*=.985
      reflect(b,reviews[i],pilot)
    }
  }}
}
