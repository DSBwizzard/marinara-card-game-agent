// Local prototype for the browser and the simulator. An availability map
// counts usable copies (all editions together). Basic Aces are shared.
import {suits,foundation} from './cards.js'
import {mechanics} from './mechanics.js'
import {priorities,rate,findPartner,change} from './generator.js'
import {auditDeck} from './activation.js'

function randomSource(seed){
  let n=seed>>>0
  return ()=>{
    n=(n+0x6D2B79F5)>>>0
    let x=Math.imul(n^(n>>>15),1|n)
    x^=x+Math.imul(x^(x>>>7),61|x)
    return ((x^(x>>>14))>>>0)/4294967296
  }
}
const total=list=>Object.values(list).reduce((s,n)=>s+n,0)
const fits=(c,palette)=>[...c.suit].every(s=>palette.includes(s))
function aces(list,book,palette){
  const need=Object.fromEntries(palette.map(s=>[s,0]))
  for(const [k,n] of Object.entries(list)){
    const c=book[k]
    if(c.offers.includes('win'))continue
    for(const s of palette){
      const demand=c.lines.filter(a=>a.phase==='action').map(a=>
        [...a.cost].filter(x=>x===s).length*(a.cost.length===1?1.5:1))
      need[s]+=n*Math.max(0,...demand)
    }
  }
  const count=60-total(list)
  if(!total(need))need[palette[0]]=1
  // Leave room for the second colour even when only the leader needs it.
  const colours=palette.filter(s=>need[s]).length
  const floor=colours<=2?4:3
  const share=s=>need[s]?floor+(count-colours*floor)*need[s]/total(need):0
  const amounts=Object.fromEntries(palette.map(s=>[s,Math.floor(share(s))]))
  let spare=count-total(amounts)
  const order=[...palette].sort((a,b)=>(share(b)-amounts[b])-(share(a)-amounts[a]))
  for(const s of order)if(spare-->0)amounts[s]++
  for(const s of palette)if(amounts[s])list[s]=amounts[s]
}
// Inspect the complete list, including the actual Ace split. Prefer adding
// a missing source. If the pool cannot do that, replace the stranded card.
// Only accept a strict improvement so sparse collections always terminate.
function supportDraft(list,book,eligible,capacity,locked,score,reasons){
  let audit=auditDeck(list,book)
  while(audit.missing.length||audit.thin.length){
    const gaps=audit.missing.length?audit.missing:audit.thin
    const pool=eligible.filter(c=>capacity(c)>(list[c.key]||0))
    const values=new Map()
    function value(c){
      if(!values.has(c))values.set(c,score(c,list).score)
      return values.get(c)
    }
    const options=[]
    for(const gap of gaps)for(const c of pool){
      const supplies=c.offers.includes(gap.job)
      const free=capacity(c)-(list[c.key]||0)
      for(const [from,n] of Object.entries(list)){
        if(locked.has(from)||from===c.key||book[from].type!==c.type)continue
        const replace=from===gap.key&&gap.status==='missing'&&free>=n
        if(!replace&&(!supplies||gap.key===from))continue
        const count=replace?n:Math.min(n,free,Math.max(1,3-gap.count))
        options.push({from,c,count,replace,job:gap.job,gain:value(c)-value(book[from])})
      }
    }
    options.sort((a,b)=>Number(a.replace)-Number(b.replace)||b.gain-a.gain)
    let improved=false
    for(const {from,c,count,replace,job} of options){
      const next=change(list,from,c.key,count)
      const test=auditDeck(next,book)
      if(test.missing.some(t=>!audit.missing.some(r=>r.key===t.key&&r.index===t.index)))continue
      if(test.missing.length===audit.missing.length&&test.thin.length>=audit.thin.length)continue
      if(!next[from])delete reasons[from]
      const jobs=score(c,list).jobs
      reasons[c.key]=replace?(jobs.length?jobs:['support']):[...new Set([...reasons[c.key]||[],job])]
      list=next
      audit=test
      improved=true
      break
    }
    if(!improved)break
  }
  return {list,audit}
}
export function generate({book=mechanics,seed=1,available,baseOnly=false,lead,partners=[],weights,inspectDraft}={}){
  const rand=randomSource(seed)
  const pick=arr=>arr[Math.floor(rand()*arr.length)]
  const capacity=c=>{
    if(!c||baseOnly&&c.set!==foundation)return 0
    const n=available?available[c.key]??0:c.limit
    return Number.isSafeInteger(n)&&n>0?Math.min(c.limit,n):0
  }
  const pool=Object.values(book).filter(c=>c.type!=='Ace'&&capacity(c)>0)
  const pieces=c=>c.lines.find(l=>l.allDifferent)?.allDifferent
  const complete=c=>pieces(c)?.[0]===c.key&&pieces(c).every(k=>capacity(book[k]))
  const heads=pool.filter(c=>c.type==='Character'&&(!c.offers.includes('win')||complete(c)))
  const legends=heads.filter(c=>c.legendary)
  const leader=lead?heads.find(c=>c.key===lead):pick(legends.length?legends:heads)
  if(!leader)throw Error('No playable leader in this pool')
  const assembly=leader.offers.includes('win')
  const plan=weights??priorities(leader)
  // A hand-only win condition has no attacking suit. Choose the two suits
  // that provide the most of the effects this particular hand needs.
  const palette=assembly?suits.map(s=>({s,n:pool.filter(c=>c.suit===s&&!c.offers.includes('win'))
    .reduce((n,c)=>n+c.offers.reduce((v,k)=>v+(plan[k]||0),0),0)}))
    .sort((a,b)=>b.n-a.n).slice(0,2).map(t=>t.s):[...leader.suit]
  const list={},reasons={},warnings=[]
  const include=(c,n,why)=>{
    if(!c||capacity(c)<n||list[c.key])throw Error('Unavailable or repeated required card')
    list[c.key]=n
    reasons[c.key]=why
  }
  if(assembly){
    for(const k of pieces(leader))include(book[k],1,['hold'])
  }else include(leader,Math.min(3,capacity(leader)),['lead'])
  const required=new Set(partners)
  if(!assembly&&!required.size){
    const mate=findPartner(leader,pool)
    if(mate)required.add(mate.key)
  }
  for(const k of required){
    const c=book[k]
    if(!c||c.type!=='Character'||c.offers.includes('win'))throw Error('Invalid partner')
    include(c,Math.min(3,capacity(c)),['partner'])
    for(const s of c.suit)if(!palette.includes(s))palette.push(s)
  }
  if(total(list)>20)throw Error('Too many required partners for this draft')
  const support=pool.filter(c=>!list[c.key]&&!c.legendary&&!c.offers.includes('win'))
  // An ordinary single-suit guest may borrow a second suit. Widen a sparse
  // collection only when the narrower one cannot supply enough Characters.
  const count=()=>support.filter(c=>c.type==='Character'&&fits(c,palette)).reduce((s,c)=>s+capacity(c),0)
  while(palette.length<2||count()+total(list)-(assembly?pieces(leader).length:0)<15){
    const more=suits.filter(s=>!palette.includes(s)).map(s=>({s,n:support.filter(c=>
      c.type==='Character'&&c.suit.includes(s)&&fits(c,[...palette,s])).reduce((t,c)=>t+capacity(c),0)+rand()}))
    if(!more.length)break
    palette.push(more.sort((a,b)=>b.n-a.n)[0].s)
  }
  const eligible=support.filter(c=>fits(c,palette))
  // Reserve ways to find pieces before the random picks use those slots.
  const reserve=(job,n)=>{
    const c=eligible.find(c=>c.type==='Utility'&&c.offers.includes(job)&&!list[c.key])
    if(c)include(c,Math.min(n,capacity(c)),[job])
  }
  reserve('searchCharacter',assembly?4:2)
  if(assembly){
    reserve('prizeExchange',3)
    reserve('select',2)
    reserve('multiDraw',2)
  }else{
    reserve('searchAce',2)
    if(leader.needs.some(k=>['gear','benchGear','discardGear'].includes(k)))reserve('searchGear',2)
    for(const k of leader.needs)if(!['partner','attachedAce','benchPlay','benchMove','gear','benchGear'].includes(k)){
      if(total(list)<12)reserve(k,2)
    }
  }
  const locked=new Set(Object.keys(list))
  const focus=Object.fromEntries(Object.entries(plan).map(([k,v])=>[k,v*(.75+rand()*.5)]))
  const target=38+Math.floor(rand()*3)
  const characterCount=18+Math.floor(rand()*3)+(assembly?2:0)
  const utilityCount=assembly?14:11+Math.floor(rand()*3)
  const countType=type=>Object.entries(list).filter(([k])=>book[k].type===type).reduce((n,[,v])=>n+v,0)
  function fill(type,goal){
    let need=goal-countType(type)
    const candidates=eligible.filter(c=>c.type===type&&!list[c.key])
    if(type!=='Character'){
      const allies=Object.keys(list).map(k=>book[k]).filter(c=>c.type==='Character'&&!c.offers.includes('win'))
      for(let i=candidates.length-1;i>=0;i--){
        const c=candidates[i]
        if(!allies.some(a=>a.suit.includes(c.suit)&&(!c.lines[0].needsFirstMove||a.offers.includes('benchMove'))))candidates.splice(i,1)
      }
    }
    while(need>0&&candidates.length){
      const quick=Object.keys(list).some(k=>book[k].type==='Character'&&!book[k].offers.includes('win')&&book[k].offers.includes('quick'))
      const missing=Object.keys(plan).filter(token=>!Object.keys(list).some(k=>k!==leader.key&&book[k].offers.includes(token)))
      let best=-Infinity,chosen,why
      for(const c of candidates){
        const v=rate(c,focus,list,book,leader)
        // An opening attacker is essential even for assembly and control.
        const safety=!quick&&type==='Character'&&c.offers.includes('quick')?30:0
        const payoff=missing.some(k=>v.jobs.includes(k))?10:0
        const penalty=c.offers.includes('prizeExchange')&&!assembly?9:0
        const value=v.score+safety+payoff-penalty-2.5*Math.log(-Math.log(Math.max(.000001,rand())))
        if(value>best){best=value;chosen=c;why=v.jobs}
      }
      // Situational Utilities compete for a single play. Start with one
      // when they depend on a particular board or discard pile.
      const narrow=chosen.type==='Utility'&&(chosen.lines[0].requires||chosen.lines[0].drawIf)
      const n=Math.min(need,capacity(chosen),narrow?1:rand()<.45?2:3)
      include(chosen,n,why.length?why:[chosen.offers.includes('quick')?'quick':'support'])
      need-=n
      candidates.splice(candidates.indexOf(chosen),1)
    }
  }
  fill('Character',characterCount)
  if(countType('Character')<=(assembly?pieces(leader).length:0))throw Error('Need a playable opening Character')
  fill('Utility',utilityCount)
  fill('Equipment',Math.min(9,target-total(list)))
  if(total(list)<target)fill('Utility',countType('Utility')+target-total(list))
  if(total(list)<target)fill('Character',countType('Character')+target-total(list))
  // Preserve usable copies in a small pool such as the starter.
  for(const key of Object.keys(list)){
    if(total(list)>=target)break
    const c=book[key]
    if(!c.legendary)list[key]+=Math.min(target-total(list),capacity(c)-list[key])
  }
  const playable=countType('Character')-(assembly?pieces(leader).length:0)
  if(playable<12)warnings.push('Only '+playable+' opening Characters available in this draft.')
  if(total(list)<35)warnings.push('The available pool left more than 25 Ace slots.')
  if(assembly&&!Object.keys(list).some(k=>book[k].offers.includes('prizeExchange')))warnings.push('No Prize recovery. A piece may start in the Prizes.')
  aces(list,book,palette)
  inspectDraft?.({...list})
  const draft=supportDraft(list,book,eligible,capacity,locked,(c,d)=>rate(c,focus,d,book,leader),reasons)
  if(!Object.keys(draft.list).some(k=>book[k].type==='Character'&&book[k].offers.includes('quick')))warnings.push('No cheap opening attack.')
  for(const {key,job} of draft.audit.missing)warnings.push(book[key].name+' lacks support for '+job+'.')
  return {list:draft.list,lead:leader.key,seed,reasons,warnings}
}
