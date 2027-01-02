import {cards} from './cards.js'
import {opponents} from './decks.js'
import {dayAt,periodAt,inviteGuest} from './visitors.js'
import {edition} from './history.js'
import {escape} from './binder.js'

const fill=(line,fields)=>line.replace(/\{(\w+)\}/g,(_,k)=>fields[k])
const other=(r,id)=>r.a===id?r.b:r.a
const against=(r,id)=>r.a===id||r.b===id

export function greeting(t,history,who,offer,fallback){
  const r=history.duels[offer?.id]
  if(!r)return fallback
  const last=r.recent[0],previous=r.decks[offer.lead]
  if(previous&&offer.edits>previous.edits)return t.changeLine
  if(last.winner===-1)return t.tieLine
  if(last.broken&&last.winner===0)return t.breakLine
  if(last.close)return t.closeLine
  if(r.wins&&r.games===2*r.wins+r.draws)return t.evenLine
  // Rotate back to the deck's own opening line. Never manufacture a result.
  if(r.games%3===0||last.lead!==offer.lead)return fallback
  return t.greeting[who]?.[last.winner]||fallback
}

export function playersUI(host,{button,portrait,label,when,challenge}){
  const {history:h,league,city}=host.progress
  const starred=id=>h.favorites.includes(id)
  const recent=id=>h.duels[id]?.recent[0].at??-1
  let source='players',issue,selected,inspecting
  const date=time=>host.copy.week+' '+(Math.floor(dayAt(time)/7)+1)+' · '+when(time,true)
  const stamp=day=>host.copy.weekdays[day%7]+' · '+host.copy.week+' '+(Math.floor(day/7)+1)
  const quantity=(key,n)=>n+' '+host.copy.totals[key][Number(n!==1)]
  const score=r=>[quantity('win',r.wins),quantity('loss',r.games-r.wins-r.draws),quantity('draw',r.draws)].join(' · ')
  const back=(cmd,text)=>button(cmd,'‹ '+text,'returnPage')
  const crown=id=>starred(id)?'<i aria-label="'+host.copy.pinPlayer+'">★</i> ':''
  const actions=()=>'<div class="cityPages">'+button('players',host.copy.players)+button('daily',host.copy.paper)+'</div>'
  function index(){
    const t=host.copy
    source='players'
    const order=Object.keys(league.people).sort((a,b)=>Number(starred(b))-Number(starred(a))||recent(b)-recent(a)||label(a).localeCompare(label(b)))
    const list=order.map(id=>{
      const r=h.duels[id]
      return button('profile '+id,portrait(id)+'<span><strong>'+crown(id)+label(id)+'</strong>'+
        (r?'<small>'+score(r)+'</small>':'')+'</span><b>›</b>','guest playerRow')
    }).join('')
    host.modal('<div class="guests players">'+back('directory',t.directory)+'<h2>'+t.players+'</h2>'+(host.collection.free?'':button('addLocal','+ '+t.addLocal,'link'))+list+'</div>')
  }
  function title(id,lead){
    const r=h.duels[id]?.decks[lead]
    const key=league.people[id].decks.find(d=>d.lead===lead)?.key
    if(key)return opponents[key].title
    return r?.shown.includes(lead)&&host.collection.seen.includes(lead)?cards[lead].name:host.copy.unknownDeck
  }
  function deckRow(id,lead,current){
    const t=host.copy,d=h.duels[id]?.decks[lead],edits=current?.edits??d.edits
    const changed=d&&edits>d.edits
    const extra=changed?t.editedDeck:edits?quantity('edit',edits):''
    const content='<span>'+escape(title(id,lead))+(extra?'<small>'+extra+'</small>':'')+'</span>'
    return d?button('knownDeck '+lead,content+'<b>'+fill(t.cardCount,{n:d.shown.length})+' ›</b>','knownDeck'):
      '<div class="knownDeck">'+content+'</div>'
  }
  function profile(id){
    if(!Object.hasOwn(league.people,id))return
    selected=id
    const t=host.copy,p=league.people[id],r=h.duels[id]
    const past=Object.keys(r?.decks||{}).filter(k=>!p.decks.some(d=>d.lead===k))
    const copies=Object.values(p.c.copies).filter(n=>n>0).length
    const meetings=r?r.recent.map(m=>'<li><div><strong>'+t.gameResults[m.winner+1]+'</strong> · '+escape(title(id,m.lead))+
      '<small>'+date(m.at)+' · '+quantity('turn',m.turns)+'</small>'+
      (m.close||m.invited?'<small>'+[m.close?t.oneAway:'',m.invited?t.rematchInvite:''].filter(Boolean).join(' · ')+'</small>':'')+'</div></li>').join(''):''
    const pairs=Object.values(h.pairs).filter(row=>against(row,id)).sort((a,b)=>b.time-a.time).slice(0,3)
    const activity=pairs.map(pair=>{
      const k=other(pair,id),wins=pair.a===id?pair.wins:pair.games-pair.wins-pair.draws
      return button('profile '+k,'<span>'+label(k)+'<small>'+score({...pair,wins})+'</small></span>›','knownDeck')
    }).join('')
    const run=r?.run>=2?'<div>'+fill(r.last===0?t.wonSeries:t.lostSeries,{n:r.run})+'</div>':''
    const pending=city.invite&&inviteGuest(city.invite)===id
    const update=h.news.find(e=>!e.b&&e.a===id)
    const highlight=update?'<p>'+escape(fill(t.paperHead[update.kind],{a:label(id)}))+' · '+date(update.time)+'</p>':''
    const goBack=source==='daily'?back('issue',t.paper):back('players',t.players)
    host.modal('<div class="guests profile">'+goBack+'<header>'+portrait(id)+'<h2>'+label(id)+'</h2>'+
      button('starPlayer',starred(id)?'★':'☆','starPlayer','aria-pressed="'+starred(id)+'" aria-label="'+(starred(id)?t.unpinPlayer:t.pinPlayer)+'"')+'</header>'+
      '<div class="myRecord">'+(r?'<strong>'+t.yourGames+'</strong><br>'+score(r)+run+'<small>'+t.lastSeen+' · '+date(recent(id))+'</small>':t.noGames)+'</div>'+
      (pending?'<p class="dateLine">'+t.rematchInvite+' · '+date(city.invite.at)+'</p>':'')+
      button('askPlayer '+id,t.playNow,'gold')+
      (host.progress.life.locals[id]?button('illustrate '+id,t.artTitle,'row'):'')+
      (host.collection.free?'':'<div class="cityPages">'+button('coffee '+id,t.talk)+button('activities '+id,t.activities)+'</div>')+
      (r?'<details><summary>'+t.recentGames+'</summary><ul>'+meetings+'</ul></details>':'')+
      '<h3>'+t.playedDecks+'</h3>'+p.decks.map(d=>deckRow(id,d.lead,d)).join('')+
      (past.length?'<details><summary>'+t.archiveDeck+'</summary>'+past.map(k=>deckRow(id,k)).join('')+'</details>':'')+
      '<h3>'+t.otherTables+'</h3><p>'+quantity('game',p.games)+' · '+quantity('card',copies)+'</p>'+highlight+activity+'</div>')
  }
  function deck(lead){
    const t=host.copy,r=h.duels[selected]?.decks[lead]
    if(!r?.shown)return
    inspecting=lead
    const faces=r.shown.filter(k=>host.collection.seen.includes(k)).map(k=>
      button('knownCard '+k,host.print(k,false),'sheetCard','aria-label="'+escape(cards[k].name)+'"')).join('')
    host.modal('<div class="guests sighting">'+back('profile '+selected,label(selected))+
      '<h2>'+escape(title(selected,lead))+'</h2><p>'+score(r)+'</p><h3>'+t.knownCards+'</h3><div class="seenGrid">'+faces+'</div></div>')
  }
  function newspaper(day){
    const t=host.copy
    source='daily'
    const days=[...new Set(h.news.map(e=>dayAt(e.time)))].sort((a,b)=>b-a)
    const i=Math.max(0,days.indexOf(day))
    issue=days[i]
    const articles=edition(h,issue)
    const page=(dir,cmd,text)=>button(cmd,dir===1?'‹':'›','turnIssue','aria-label="'+text+'"'+(days[i+dir]==null?' disabled':''))
    const story=(e,index)=>{
      const group=index===1?'<h3>'+t.cityScores+'</h3>':''
      const headline=fill(t.paperHead[e.draw?'draw':e.kind],{a:label(e.a),b:e.b?label(e.b):'',n:e.n})
      const favorite=starred(e.a)||starred(e.b)
      const key=e.lead&&h.duels[e.a]?.decks[e.lead]
      const finish=Object.hasOwn(t.finishBy,e.end)?t.finishBy[e.end]:''
      const credit=[t.periods[periodAt(e.time)],key&&escape(title(e.a,e.lead)),finish,e.turns&&quantity('turn',e.turns)].filter(Boolean).join(' · ')
      return group+button('profile '+e.a,(index===0?portrait(e.a):'')+'<span><small>'+(favorite?'★ ':'')+credit+'</small>'+
        '<strong>'+escape(headline)+'</strong></span>','dispatch')
    }
    const note=city.invite
    const reminder=note?button('profile '+inviteGuest(note),'<b>'+t.rematchInvite+'</b><span>'+label(inviteGuest(note))+' · '+date(note.at)+'</span>','paperNote'):''
    const [lead,...rest]=articles
    rest.sort((a,b)=>b.round-a.round)
    const pending=league.pending.length?'<p aria-live="polite">'+t.roundPending+'…</p>':''
    host.modal('<div class="newspaper" data-latest="'+(i===0)+'">'+
      back('players',t.players)+'<h2>'+t.paper+'</h2><div class="issue">'+page(1,'olderIssue',t.older)+
      stamp(issue??dayAt(city.time))+page(-1,'newerIssue',t.newer)+'</div>'+
      (i===0?reminder:'')+(lead?[lead,...rest].map(story).join(''):'')+(i===0?pending:'')+
      (!articles.length&&!pending?'<p>'+t.unseenTable+'</p>':'')+'</div>')
  }
  function click(action,k){
    switch(action){
      case 'players':return index()
      case 'profile':return profile(k)
      case 'starPlayer':
        if(!selected||!host.dialog.open||!host.dialog.querySelector('.profile'))return
        h.favorites=starred(selected)?h.favorites.filter(k=>k!==selected):[...h.favorites,selected]
        host.save()
        profile(selected)
        host.dialog.querySelector('.starPlayer')?.focus({preventScroll:true})
        return
      case 'askPlayer':if(k===selected&&Object.hasOwn(league.people,k))return challenge(k)
        return
      case 'knownDeck':return deck(k)
      case 'knownCard':
        if(!h.duels[selected]?.decks[inspecting]?.shown.includes(k)||!host.collection.seen.includes(k))return
        return host.modal('<div class="sighting">'+back('knownDeck '+inspecting,host.copy.knownCards)+
          '<div class="sheetCard">'+host.print(k,false)+'</div></div>',false,cards[k].name)
      case 'daily':return newspaper()
      case 'issue':return newspaper(issue)
      case 'olderIssue':case 'newerIssue':{
        const days=h.news.map(e=>dayAt(e.time))
        const next=action==='olderIssue'?days.find(d=>d<issue):days.findLast(d=>d>issue)
        if(next!=null)return newspaper(next)
        return
      }
      default:return false
    }
  }
  function refresh(){
    const dialog=host.dialog
    if(!dialog.open||!dialog.querySelector('.newspaper[data-latest="true"],.profile'))return
    const top=dialog.scrollTop,focus=host.shadowRoot.activeElement?.dataset.do
    const opened=Array.from(dialog.querySelectorAll('details'),el=>el.open)
    if(dialog.querySelector('.profile'))profile(selected)
    else newspaper()
    dialog.querySelectorAll('details').forEach((el,i)=>el.open=!!opened[i])
    if(focus)Array.from(dialog.querySelectorAll('button')).find(el=>el.dataset.do===focus)?.focus({preventScroll:true})
    dialog.scrollTop=top
  }
  return {actions,click,refresh}
}
