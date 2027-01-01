// Simulation only. The duel engine and the regular pilot stay unmodified.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cards,pays} from '../src/cards.js'
import {moveFor,perform} from '../src/duel.js'
import {mechanics} from '../src/mechanics.js'
import {think} from '../src/mari.js'

// Install four scoring hooks into a private, in-memory copy of the current
// pilot. Fail on an upstream edit instead of silently dropping a decision.
export async function loadPilot(rewrite=null){
  const path=new URL('../src/mari.js',import.meta.url)
  const url=path.href+(rewrite?'?review':'?tactics')
  const code=(rewrite||instrument)(readFileSync(path,'utf8'))
  const h=registerHooks({load(u,context,next){return u===url?{format:'module',source:code,shortCircuit:true}:next(u,context)}})
  try{return (await import(url)).withBias}finally{h.deregister()}
}
export function instrument(code){
  if(code.includes('export function withBias('))return code
  function hook(key,next){
    assert.equal(code.split(key).length,2,key)
    code=code.replace(key,()=>next)
  }
  hook('const next=projection(g)','score+=adjust(g,a,mFor(g,a),score)\n    const next=projection(g)')
  hook('const candidate=best(charges,value)','const candidate=best(charges,a=>{const base=value(a);return base+adjust(g,a,null,base)})')
  hook('return (item?.event===\'wearerRecoil\'','return adjust(g,a,null,24)+(item?.event===\'wearerRecoil\'')
  hook('const event=best(events,value)','const event=best(events,a=>{const base=value(a);return base+adjust(g,a,null,base)})')
  code+="\nconst mFor=(g,a)=>a.type==='move'?moveFor(g,a).move:null\nlet adjust\nexport function withBias(g,fn){adjust=fn;try{return think(g)}finally{adjust=null}}"
  return code
}
const clamp=(x,n=1)=>Math.min(n,Math.max(-n,x))
const blank=n=>Array(n).fill(0)
export const categories=['attack','ace','gear','utility']
export const features=['injured target','funded target','multi-target','draw','disable','protect','attack synergy','attacker exposed',
 'ready move','stack aces','prepare reserve','invest injured','fund partner effect','gear on reserve','gear on injured','gear on funded',
 'draw utility','aggressive utility','recovery utility','setup utility']
const slot=[0,0,0,0,0,0,0,0,1,1,1,1,1,2,2,2,3,3,3,3]
export function mind(arm){
  return {arm,counts:blank(features.length),credit:blank(features.length),total:blank(4),points:blank(4),profiles:{},games:0}
}
const well=u=>!!u&&u.hp<cards[u.key].hp
const rich=u=>!!u&&u.energy.length>=2
const payable=(u,energy)=>cards[u.key].moves.some(m=>m.amount&&pays(energy,m.cost))
const pair=(c,v)=>v&&c.offers.some(t=>!['damage','partner','benchPlay','benchMove','attachedAce'].includes(t)&&mechanics[v.key].needs.includes(t))
export function extract(g,a,m){
  const p=g.players[g.side],q=g.players[1-g.side]
  if(a.type==='move'&&m?.amount){
    const u=p.b[a.from],v=p.b[1-a.from],target=q.b[a.to]
    const line=mechanics[u.key].lines.find(x=>x.kind==='move'&&x.index===a.n)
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
export const habits=['focus','stack','spread','reserve','funded']
export function tendencies(p){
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
// through the next reply, with a small terminal component.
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
  if(brain.arm!=='B')update(brain,seen,.5,-result)
  if(brain.arm!=='D')return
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
export function tune(brain,other,observeOnly=false){
  if(!brain||brain.arm==='A')return null
  const values=rates(brain)
  const special=brain.arm==='D'&&!observeOnly?tendencies(brain.profiles['npc:'+other]):blank(5)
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

// Mark only changes to visible units. Empty-slot deployments give no free
// health points. When a unit leaves play we count the exposed board loss.
function snapshot(p){
  return p.b.filter(Boolean).map(u=>[u.id,u.hp,u.energy.length])
}
function loss(old,p){
  let lost=0
  for(const [id,hp,n] of old){
    const now=p.b.find(u=>u&&u.id===id)
    lost+=now?hp-now.hp:hp+55+n*8
  }
  return lost
}
export function lesson(brains,ids,withBias,trial=false,overrides=[]){
  const tuneFor=brains.map((b,i)=>tune(b,ids[1-i]))
  const samples=[[],[]],frames=[null,null]
  const pilot=g=>{
    const i=g.side
    const chosen=tuneFor[i]?withBias(g,tuneFor[i]):think(g)
    return overrides[i]?.(g,chosen)??chosen
  }
  function finish(g,i){
    const frame=frames[i]
    if(!frame)return
    const net=loss(frame.them,g.players[1-i])-loss(frame.us,g.players[i])
    for(const x of frame.examples){x.reward=clamp(net/100);samples[i].push(x)}
    frames[i]=null
  }
  function commit(g,a){
    const i=g.side
    if(g.turn&&g.turnSide===i&&!g.choice&&(a.type==='move'||a.type==='play')){
      if(frames[i]&&frames[i].turn!==g.turn)finish(g,i)
      const context=extract(g,a,a.type==='move'?moveFor(g,a).move:null)
      if(context){
        if(!frames[i])frames[i]={turn:g.turn,us:snapshot(g.players[i]),them:snapshot(g.players[1-i]),examples:[]}
        const [u,v]=g.players[1-i].b
        frames[i].examples.push({context,injured:!!(u&&v&&well(u)!==well(v)),funded:!!(u&&v&&rich(u)!==rich(v))})
      }
    }
    const r=perform(g,a)
    if(g.result){finish(g,0);finish(g,1)}
    return r
  }
  return {pilot,commit,samples,settle(winner){
    if(trial)return
    brains.forEach((b,i)=>{
      if(b&&b.arm!=='A')learn(b,ids[1-i],samples[i],samples[1-i],winner<0?0:winner===i?1:-1)
    })
  }}
}
export function weights(b){return rates(b)}
