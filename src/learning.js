// Decisions use only the pilot's hand, visible plays and the public board.
// Match notes live for one duel. Each rival keeps only aggregate evidence.
import {cards,pays,negatives} from './cards.js'
import {mechanics} from './mechanics.js'
import {levels,rulesFor} from './encounter.js'
import {moveFor,perform,optionsFor,attackTargets} from './duel.js'
import {withBias} from './mari.js'
import {links} from './generator.js'

const clamp=(x,n=1)=>Math.min(n,Math.max(-n,x))
const blank=n=>Array(n).fill(0)
export const features=['injured target','funded target','multi-target','draw','disable','protect','attack synergy','attacker exposed',
 'ready move','stack aces','prepare reserve','invest injured','fund partner effect','gear on reserve','gear on injured','gear on funded',
 'draw utility','aggressive utility','recovery utility','setup utility']
const slot=[0,0,0,0,0,0,0,0,1,1,1,1,1,2,2,2,3,3,3,3]
export function mind(){
  return {counts:blank(features.length),credit:blank(features.length),total:blank(4),points:blank(4),profiles:{},games:0}
}
const well=u=>!!u&&u.hp<cards[u.key].hp
const rich=u=>!!u&&u.energy.length>=2
const payable=(u,energy)=>cards[u.key].moves.some(m=>m.amount&&pays(energy,m.cost))
const pair=(c,v)=>v&&c.offers.some(t=>!['damage','partner','benchPlay','benchMove','attachedAce'].includes(t)&&mechanics[v.key].needs.includes(t))
function extract(g,a,m){
  const p=g.players[g.side],q=g.players[1-g.side]
  if(a.type==='move'&&m?.amount){
    const u=p.b[a.from],v=p.b[1-a.from],target=q.b[a.to]
    const line=mechanics[p.b[a.borrow??a.from].key].lines.find(x=>x.kind==='move'&&x.index===a.n)
    const offers=line?.offers||[]
    return [0,[!m.each&&well(target),!m.each&&rich(target),!!m.each,
      offers.includes('singleDraw')||offers.includes('multiDraw'),offers.includes('negative'),
      offers.includes('protect')||offers.includes('heal'),line&&pair(line,v),well(u)],0]
  }
  if(a.type!=='play')return
  const c=mechanics[a.key],u=p.b[a.to]
  if(c.type==='Ace'&&u){
    return [1,[!payable(u,u.energy)&&payable(u,[...u.energy,a.key]),u.energy.length>0,a.to>1,well(u),
      a.to<2&&pair(mechanics[u.key],p.b[1-a.to])],8]
  }
  if(c.type==='Equipment'&&u)return [2,[a.to>1,well(u),rich(u)],13]
  if(c.type==='Utility'){
    const has=(...jobs)=>c.offers.some(t=>jobs.includes(t))
    return [3,[has('singleDraw','multiDraw','select','searchAce','searchCharacter'),has('negative','damage','forceSwap','removeGear'),
      has('heal','protect','healBoth','cleanse'),has('empower','attachExtra','swap','benchPlay')],16]
  }
}
function tendencies(p){
  const v=p?.v||blank(5)
  return v.map((x,i)=>x/(3+(p?.n[i]||0)))
}
function rates(brain){
  return brain.counts.map((n,i)=>{
    const group=slot[i],total=brain.total[group]
    const difference=brain.credit[i]-n*brain.points[group]/(total||1)
    return clamp(difference/(12+n*(1-n/(total||1))),.55)
  })
}
// Personal experience updates general action values. Observation adds
// public evidence at half weight. Each decision learns the net change
// through resolution, with a small terminal component.
function update(brain,samples,weight,outcome){
  for(const {context:[group,flags,start],reward} of samples){
    const value=weight*(.78*reward+.22*outcome)
    brain.total[group]+=weight
    brain.points[group]+=value
    for(let j=0;j<flags.length;j++)if(flags[j]){
      brain.counts[start+j]+=weight
      brain.credit[start+j]+=value
    }
  }
}
export function learn(brain,other,own,seen,result){
  brain.games++
  for(const arr of [brain.total,brain.points,brain.counts,brain.credit])for(let i=0;i<arr.length;i++)arr[i]*=.985
  update(brain,own,1,result)
  update(brain,seen,.5,-result)
  const key='npc:'+other
  if(!brain.profiles[key]&&Object.keys(brain.profiles).length>=16)delete brain.profiles[Object.keys(brain.profiles)[0]]
  const prev=brain.profiles[key]||{v:blank(5),n:blank(5)}
  delete brain.profiles[key]
  brain.profiles[key]=prev
  const net=blank(5),count=blank(5)
  for(const x of seen){
    const [group,f]=x.context
    function sample(i,y){net[i]+=y?1:-1;count[i]++}
    if(group===0){
      if(x.injured&&!f[2])sample(0,f[0])
      if(x.funded&&!f[2])sample(4,f[1])
      sample(2,f[2])
    }
    if(group===1){sample(1,f[1]);sample(3,f[2])}
  }
  // Discount by meeting, so a very long match carries at most one vote.
  for(let i=0;i<net.length;i++){
    prev.v[i]=prev.v[i]*.76+(count[i]?net[i]/count[i]:0)
    prev.n[i]=prev.n[i]*.76+Number(count[i]>0)
  }
}
function tune(brain,other){
  const values=rates(brain)
  const special=tendencies(brain.profiles['npc:'+other])
  const [focus,stack,spread,reserve,funded]=special
  return function adjust(g,a,m,base){
    if(!(base>0))return 0
    const desc=extract(g,a,m)
    if(!desc)return 0
    const [group,f,start]=desc
    let general=0
    for(let i=0;i<f.length;i++)if(f[i])general+=values[start+i]
    // Anticipate exposure and where investment will go. No named cards,
    // opponent identity exceptions, hidden hand, prizes or draw order.
    let personal=0
    if(group===0){
      if(f[1])personal+=stack
      if(f[0])personal-=reserve*.4
      if(f[2])personal+=reserve*.55
      if(f[5])personal+=spread*.4
    }
    if(group===1){
      if(f[3])personal-=focus
      if(f[1])personal-=funded
      if(f[2])personal+=(focus+spread)*.4
    }
    if(group===2){
      if(f[1])personal-=focus
      if(f[2])personal-=funded*.7
    }
    if(group===3&&f[2])personal+=spread*.5
    return clamp(clamp(general*24,12)+clamp(personal*13,9),Math.min(16,base*.6))
  }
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
// Each legal family nominates its best play. Also compare Ace targets
// for immediate threats and KOs. No hand sampling or forward simulation.
function prepare(g,options,charges,freedom){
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
const affinities=new WeakMap()
function leaning(profile,effect){
  if(!effect)return 0
  if(!affinities.has(profile))affinities.set(profile,new WeakMap())
  const memo=affinities.get(profile)
  if(!memo.has(effect)){
    let w=0
    for(const t of [...effect.needs,...effect.offers])w=Math.max(w,profile[t]||0)
    memo.set(effect,w)
  }
  return memo.get(effect)
}
// The personality bonus cannot turn an otherwise worthless move into a play.
export function policy({brain,likes},other){
  const score=tune(brain,other)
  const adjust=(s,a,m,base)=>{
    const value=score(s,a,m,base)
    if(!(base>0))return value
    const p=s.players[s.side]
    let bias=0
    if(m){
      const k=p.b[a.borrow??a.from].key
      const line=mechanics[k].lines.find(x=>x.kind==='move'&&x.index===a.n)
      bias=leaning(likes,line)
    }else if(a.type==='play'){
      const item=mechanics[a.key],u=p.b[a.to]
      if(item.type==='Ace')bias=leaning(likes,mechanics[u.key])
      if(item.type==='Equipment')bias=.5*(leaning(likes,item)+leaning(likes,mechanics[u.key]))
      if(item.type==='Utility')bias=leaning(likes,item)
    }
    return value+Math.min(10*bias,base*.25)
  }
  if(brain.games>=6)adjust.prep=(g,options,charges)=>prepare(g,options,charges,experience(brain,g))
  return g=>withBias(g,adjust)
}

const generic=new Set(['attack','damage','quick','partner','benchPlay','benchMove','attachedAce','attackBonus','win'])

const records=new WeakMap()
export function matchNotes(game){
  if(!records.has(game))records.set(game,notebook())
  return records.get(game)
}
export function recordPlay(g,a){
  return g.rival?matchNotes(g).commit(g,a):perform(g,a)
}
export function notebook(){
  const pairs=[new Map(),new Map()],plays=[new Set(),new Set()],samples=[[],[]]
  function watch(g,a){
    const side=g.side,b=g.players[side].b
    const k=a.type==='play'?a.key:a.type==='move'?b[a.from]?.key:undefined
    if(k&&mechanics[k].type!=='Ace'){
      plays[side].add(k)
      const visible=b.flatMap(u=>u?[u.key,...u.gear?[u.gear]:[]]:[])
      for(const other of visible){
        if(k===other)continue
        for(const [from,to] of [[k,other],[other,k]]){
          const code=from+'|'+to
          if(pairs[side].has(code))continue
          const jobs=links(mechanics[from],mechanics[to]).filter(t=>!generic.has(t))
          if(jobs.length)pairs[side].set(code,{from,to,jobs})
        }
      }
    }
  }
  let pending,turn=-1
  function commit(g,a){
    const s=g.side
    if(g.turn&&g.turnSide===s&&!g.choice){
      if(g.turn!==turn){
        turn=g.turn
        for(const i of [0,1])settleInvestments(samples[i],g,i)
      }
      if(a.type==='move'||a.type==='play'){
        watch(g,a)
        pending=before(g,a)
        if(a.type==='move'){
          const u=g.players[s].b[a.from],m=moveFor(g,a).move
          for(let k=samples[s].length-1;k>=0;k--){
            const row=samples[s][k]
            if(g.turn-row.turn>2)break
            if(row.id&&!row.done)used(row,u,m)
          }
        }
      }
    }
    const r=perform(g,a)
    if(a.type==='ready')g.players.forEach((p,i)=>{
      for(const u of p.b)if(u)plays[i].add(u.key)
    })
    if(pending&&(!g.choice||g.result)){
      resolve(pending,g)
      samples[pending.side].push(pending)
      pending=null
    }
    if(g.result)for(const i of [0,1])settleInvestments(samples[i],g,i,true)
    return r
  }
  // The background worker never receives a player's list, hand or draw order.
  function report(winner){
    const sides=samples.map((rows,i)=>({
      plays:[...plays[i]],pairs:[...pairs[i]],
      samples:rows.map(({context,injured,funded,reward})=>({context,injured,funded,reward}))
    }))
    return {winner,sides}
  }
  return {report,commit}
}
