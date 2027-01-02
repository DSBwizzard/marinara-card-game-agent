import {cards,limit,retired} from './cards.js'
import {earned,grant,owned} from './collection.js'
import {rarity} from './rarity.js'
import {bond,remember} from './life.js'
import {usable,special} from './residents.js'
import {visitors} from './visitors.js'

const stake=25
const ready=(s,id)=>!s.problem&&!s.collection.free&&!s.league.pending.length&&Object.hasOwn(s.league.people,id)
const count=(s,id)=>s.history.duels[id]?.games||0
const spares=(c,lists)=>Object.keys(c.copies).filter(k=>!retired.has(k)&&limit(k)===4&&earned(c,k)>0&&
  owned(c,k)>Math.max(1,...lists.map(list=>list[k]||0)))

// A trade must help both collections. No blind offers, last copies,
// protected starter cards, special prints, or cards from saved lists.
export function exchanges(s,id){
  if(!ready(s,id))return []
  const r=bond(s.life,id),p=s.league.people[id],games=count(s,id),c=s.collection
  const used=s.life.offers[id]||{}
  if(!r.familiarity||!games)return []
  const lists=p.decks.map(d=>d.list)
  if(s.city.invite?.offer?.id===id)lists.push(s.city.invite.offer.list)
  const needed=(owner,k)=>owned(owner,k)<limit(k)
  const mine=spares(c,s.book.decks.map(d=>d.list)).filter(k=>needed(p.c,k)).sort((a,b)=>owned(p.c,a)-owned(p.c,b))
  const theirs=spares(p.c,lists).filter(k=>c.seen.includes(k)&&needed(c,k)).sort((a,b)=>owned(c,a)-owned(c,b))
  const out=[]
  if(r.respect>=2&&games!==used.trade){
    for(const take of theirs){
      const give=mine.find(k=>k!==take&&rarity(k)===rarity(take))
      if(give)out.push({kind:'trade',give,take})
      if(out.length===3)break
    }
  }
  if(games!==used.give)for(const give of mine.slice(0,3))out.push({kind:'give',give})
  if(theirs.length&&r.affection>=4&&games>=(used.receive??-3)+5)out.push({kind:'receive',take:theirs[0]})
  return out
}
export function exchange(s,id,choice){
  const found=exchanges(s,id).find(o=>o.kind===choice?.kind&&o.take===choice.take&&o.give===choice.give)
  if(!found)return false
  const {give,take,kind}=found,p=s.league.people[id],c=s.collection
  if(give){c.copies[give]--;grant(p.c,give)}
  if(take){p.c.copies[take]--;grant(c,take)}
  const used=s.life.offers[id]??={}
  used[kind]=count(s,id)
  for(const [a,b] of [[id,'you'],['you',id]])remember(s.life,a,b,{trust:1,affection:kind==='trade'?1:2},
    kind==='trade'?'traded cards':(a===id?give:take)?'received a gift':'gave a gift',s.city.time)
  return true
}

// Try a different support card from the opponent's collection in a copy of
// the deck. A test game never edits the actual deck or enters league play.
export function trial(p,d){
  if(!d||special(d))return
  const pool=Object.keys(p.c.copies).filter(k=>!retired.has(k)&&!d.list[k]&&['Utility','Equipment'].includes(cards[k].type))
  for(const add of pool)for(const cut of Object.keys(d.list)){
    if(cards[cut].type!==cards[add].type||cards[add].suit&&!Object.keys(d.list).some(k=>cards[k].hp&&cards[k].suit?.includes(cards[add].suit)))continue
    const list={...d.list,[add]:1}
    if(!--list[cut])delete list[cut]
    const candidate={...d,list}
    if(usable(p,candidate))return candidate
  }
}
export const seriesOpen=m=>m?.kind==='series'&&Math.max(...m.score)<2
export function validTerms(m){
  return m&&(['stake','trial'].includes(m.kind)||m.kind==='series'&&Array.isArray(m.score)&&m.score.length===2&&
    m.score.every(n=>[0,1,2].includes(n))&&Math.min(...m.score)<2)
}
export const funded=(s,id)=>ready(s,id)&&s.collection.dust>=stake&&s.league.people[id].c.dust>=stake
export function beginTerms(s,id,m){
  if(!validTerms(m)||m.settled||s.collection.free)return false
  if(m.kind==='stake'){
    if(!funded(s,id))return false
    s.collection.dust-=stake
    s.league.people[id].c.dust-=stake
  }
  return true
}
export function settle(s,g,forfeit=false){
  const m=g?.terms
  if(!m||m.settled||(!forfeit&&!g.result))return
  const winner=forfeit?1:g.result.winner,id=g.rival.id
  m.settled=true
  if(m.kind==='stake'){
    s.collection.dust+=winner<0?stake:winner===0?2*stake:0
    s.league.people[id].c.dust+=winner<0?stake:winner===1?2*stake:0
  }
  if(m.kind==='series'&&winner>=0&&!forfeit&&++m.score[winner]===2){
    s.history.news=[{a:id,kind:winner?'seriesWin':'seriesLoss',time:s.city.time,round:s.league.round},...s.history.news].slice(0,96)
    for(const [i,a,b] of [[0,'you',id],[1,id,'you']])
      remember(s.life,a,b,{respect:2,competition:2},winner===i?'won a best of three':'lost a best of three',s.city.time)
  }
}
export function formatLine(t,m,result){
  if(!m)return ''
  if(m.kind==='trial')return t.trialNote
  if(m.kind==='series')return (seriesOpen(m)?t.bestThree:t.seriesOver)+' · '+m.score.join(' – ')
  return !result?t.stakeNote:result.winner<0?t.stakeBack:t.stakeName+' '+(result.winner===0?'+25':'−25')
}
export function activitiesUI(host,{button,label,challenge,propose}){
  const s=host.progress
  let offers=[],selected,person
  function panel(id,content){
    person=id
    host.modal('<section class="guests activities"><h2>'+label(id)+'</h2>'+content+'</section>')
  }
  function extras(id){
    const t=host.copy,r=bond(s.life,id),p=s.league.people[id]
    const action=(cmd,title)=>button(cmd+' '+id,title,'row')
    const options=[]
    if(r.familiarity){
      if(!s.city.invite&&Object.values(visitors(s.city)).some(row=>row.includes(id)))options.push(action('promise',t.arrange))
      if(trial(p,propose(id).options[0]))options.push(action('trialMatch',t.testDeck))
      if(r.competition>=2&&funded(s,id))options.push(action('stakeMatch',t.stakeName+' · 25 '+t.dust))
      options.push(action('personalStory',t.story))
      if(count(s,id))options.push(action('browseGifts',t.swap))
    }
    return options.join('')
  }
  function show(id){
    const t=host.copy
    panel(id,(bond(s.life,id).competition>=4?'<p>“'+t.seriesInvite+'”</p>':'')+button('sitDown '+id,t.duel,'gold')+
      button('seriesMatch '+id,t.bestThree,'row')+extras(id))
  }
  function select(id){
    person=id
    return bond(s.life,id).familiarity>0
  }
  function browse(id){
    const t=host.copy
    offers=exchanges(s,id)
    selected=null
    if(s.league.pending.length)host.leagueWorker.resume()
    const row=(item,i)=>button('checkGift '+i,(item.give?host.print(item.give,false):'')+
      '<b>'+t.swapLabels[item.kind]+'</b>'+(item.take?host.print(item.take,false):''),'cardExchange')
    panel(id,(offers.length?'<p>'+t.swapHelp+'</p>'+offers.map(row).join(''):
      '<p>'+(s.league.pending.length?t.exchangePending:t.noSwap)+'</p>')+button('activities '+id,t.done,'link'))
  }
  function click(action,k){
    const t=host.copy,id=person
    if(s.collection.free)return false
    if(action==='activities'&&Object.hasOwn(s.league.people,k))return show(k)
    if(!host.dialog.open||!host.dialog.querySelector('.activities'))return false
    if(action==='checkGift'&&offers[k]){
      selected=offers[k]
      const {give,take,kind}=selected
      const card=(key,caption)=>'<div><b>'+caption+'</b>'+host.print(key,false)+'</div>'
      return panel(id,'<div class="inspectExchange">'+(give?card(give,t.youGive):'')+(take?card(take,t.youGet):'')+'</div>'+
        button('confirmGift',t.swapLabels[kind],'gold')+button('browseGifts '+id,t.cancel,'link'))
    }
    if(action==='confirmGift'&&selected){
      const ok=exchange(s,id,selected)
      selected=null;offers=[]
      if(ok)host.save()
      return panel(id,'<p>'+(ok?t.swapDone:t.noSwap)+'</p>'+button('activities '+id,t.done,'gold'))
    }
    if(k!==id)return false
    switch(action){
      case 'browseGifts':return browse(id)
      case 'seriesMatch':return challenge(id,{kind:'series',score:[0,0]})
      case 'stakeMatch':if(funded(s,id))return challenge(id,{kind:'stake'})
        return show(id)
      case 'trialMatch':return challenge(id,{kind:'trial'})
      default:return false
    }
  }
  return {click,select,more:id=>panel(id,extras(id))}
}
