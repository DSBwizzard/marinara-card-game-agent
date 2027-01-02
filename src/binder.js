import {deckEditor,deckTypes as types} from './deck-editor.js'
import {matchesText} from './card-search.js'
import {cards,retired,limit,countList,validDeck,suits as suitKeys,suitNames,casino,foundation,expansion,setOf} from './cards.js'
import {aceSplit,starters,rivals,opponents,knownOpponents,regulars,strategies,variants} from './decks.js'
import {albumView,swipe,toolIcon} from './album.js'
import {counterView} from './counter-view.js'
import {discovered} from './discovery.js'
import {completeDeck,exchange} from './workshop.js'
import {prints} from './art.js'
import {needsArt} from './illustrations.js'
import {firstMessageGuests} from './visitors.js'

const guestsBySet={[casino]:Object.keys(regulars).filter(k=>k!=='L1'&&setOf(k)===casino),[foundation]:firstMessageGuests,[expansion]:rivals}
const nextRoster={[expansion]:foundation,[foundation]:casino,[casino]:expansion}
import {available,canUse,missing,openRival,owned,protectedCopies,earned,canCraft,craft,dustOne,dustExtras,surplus,firstReward,rewardSet} from './collection.js'
import {price,rarity,hasFullArt} from './rarity.js'
import {playLevels,conditions,seat,rulesFor} from './encounter.js'
export const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function specialRules(rules){
  const lines=conditions(rules)
  return lines.length?'<section class="specialRules"><b>Special Conditions</b><ul>'+lines.map(text=>'<li>'+escape(text)+'</li>').join('')+'</ul></section>':''
}
export function introduction(plan){
  if(!plan.quote)return ''
  return '<div class="rivalQuote">'+
    '<q>'+escape(plan.quote)+'</q></div>'
}
const sets={opening:casino,first:foundation,professor:expansion}
const typeLabel=t=>t==='Ace'?'Aces':t
const catalogue=[...Object.keys(cards),...retired].sort((a,b)=>types.indexOf(cards[a].type)-types.indexOf(cards[b].type)||Number(!!cards[b].legendary)-Number(!!cards[a].legendary)||cards[a].name.localeCompare(cards[b].name,'en'))
const counts=list=>{
  const c=countList(list)
  return `${c.Character} Characters · ${c.Utility} Utilities · ${c.Equipment} gear · ${c.Ace} ${c.Ace===1?'Ace':'Aces'}`
}
const templates=Object.values(starters)
const template=i=>templates.find(d=>d.index===i)
export const homeDeck=state=>starters[state.starter]||starters.roller
function restore(data){
  if(data===undefined)return {decks:[],selected:-1,rival:'M1A'}
  const {decks,selected,rival}=data
  const valid=d=>typeof d?.title==='string'&&d.title.length<=36&&countList(d.list)?.total<=60
  if(!Array.isArray(decks)||!decks.every(valid)||!Number.isInteger(selected)||
    (selected!==-1&&selected!==-2&&!validDeck(decks[selected]?.list))||typeof rival!=='string'||!Object.hasOwn(opponents,rival)){
    throw Error('Invalid deck collection')
  }
  return {decks,selected,rival}
}
function collectionUI(host,{button,face,suits,info,print}){
  const state=host.collection
  const counter=counterView(host,{button,print})
  const journal=albumView(host,{button,print,escape,matches})
  const playable=list=>canUse(state,list)
  const shortage=list=>host.copy.missing+' · '+missing(state,list)
  const buttonRow=(k,list,total=countList(list).total)=>{
    const n=list[k]||0,c=cards[k],max=available(state,k)
    const quantity=!state.free&&c.type!=='Ace'
      ?`<strong class="${n>max?'short':''}" title="${host.copy.inDeck} / ${host.copy.owned}">${n}/${owned(state,k)}</strong>`
      :max===1?`<strong title="${host.copy.onePerDeck}">${n}/${max}</strong>`:`<strong>${n}</strong>`
    return `<span class="adjust">${button('minus '+k,'−','',`aria-label="${host.copy.remove} ${c.name}" ${n?'':'disabled'}`)}${quantity}${button('plus '+k,'+','',`aria-label="${host.copy.add} ${c.name}" ${n>=max||total>=60?'disabled':''}`)}</span>`
  }
  const home=homeDeck(state)
  const deck=()=>entry(host.book.selected)||home
  const readyStarters=()=>templates.filter(d=>playable(d.list))
  const rival=()=>opponents[host.book.rival]
  const chosen=on=>on?' aria-pressed="true"':' aria-pressed="false"'
  const preference=new Map()
  const level=()=>state.free?preference.get(host.book.rival)||seat(rival()).difficulty:
    host.city?.offer()?.difficulty||seat(rival()).difficulty
  const levelsUI=(draft=false)=>!state.free?'':'<div class="skillLevels" role="group" aria-label="'+host.copy.planning+'">'+
    ['auto',...playLevels].map(k=>button((draft?'generateLevel ':'setLevel ')+k,host.copy.depth[k],'skill',
      chosen(k===(preference.get(host.book.rival)||'auto')))).join('')+'</div>'
  const lead=()=>rival().mari||rival().form
  const wallet=()=>host.copy.dust+' · '+state.dust
  const tier=k=>host.copy[rarity(k)]||''
  const edition=full=>full?host.copy.fullArt:host.copy.standard
  function badge(k,full=false){
    return '<span class="tier '+rarity(k)+'">'+(full?'✦ ':'')+tier(k)+'</span>'
  }
  function modes(){
    const t=host.copy
    host.modal(`<div class="eyebrow">Professor Mari</div><h2>${t.playMode}</h2>
      ${button('switch collection',`<b>${t.collection}${state.free?'':' ✓'}</b><small>${t.collectionInfo}</small>`,'move',chosen(!state.free))}
      ${button('switch free',`<b>${t.free}${state.free?' ✓':''}</b><small>${t.freeInfo}</small>`,'move',chosen(state.free))}
      ${state.last?button('receipt',t.lastPacks+' · '+rewardSet(state.last.id),'row'):''}
      <p class="hint">${t.switchInfo}</p>`)
  }
  function records(){
    const t=host.copy
    host.modal(`<h3>${t.victories} · ${Object.keys(opponents).filter(k=>k!=='L1'&&state.wins[k]).length}/${Object.keys(opponents).length-1}</h3>
      ${[casino,foundation].map(set=>`<h3>${set}</h3>`+guestsBySet[set].map(k=>`<div class="record"><span class="thumb">${face(k)}</span><b>${cards[k].name}</b><span>${state.wins[k]||0}</span></div>`).join('')).join('')}
      <h3>Professor Mari</h3>
      ${rivals.map(m=>`<div class="record"><span class="thumb">${face(m)}</span><b>${cards[m].name}</b>${variants.map(v=>`<span>${v} · ${state.wins[m+v]||0}</span>`).join('')}</div>`).join('')}
      ${Object.entries(state.extraWins||{}).map(([k,n])=>'<p class="hint">'+cards[knownOpponents[k].mari||knownOpponents[k].form].name+' · '+t.alternate+' × '+n+'</p>').join('')}
      ${Object.keys(state.wins).filter(k=>!Object.hasOwn(opponents,k)).map(k=>'<p class="hint">'+t.retired+' · '+cards[knownOpponents[k].form].name+' · '+state.wins[k]+'</p>').join('')}
      `)
  }
  function victory(id){
    const {form,variant}=knownOpponents[id],n=(state.last.alternate?state.extraWins:state.wins)[id],t=host.copy
    const bonus=state.last.originalGift?[state.last.originalGift]:n===1?firstReward(id):[]
    const strip=(keys,art)=>'<div class="pack">'+keys.map(k=>{
      const full=k===art
      const label=[cards[k].name,tier(k),edition(full)].join(' · ')
      return '<div>'+button('reward '+k+(full?' full':''),print(k,full),'held',`aria-label="${label}"`)+badge(k,full)+'</div>'
    }).join('')+'</div>'
    host.modal(`<div class="eyebrow">${rewardSet(id)} · ${t.wins} ${n}</div><h2>${t.earned}</h2>
      ${state.last.dust?'<p class="payout">+'+state.last.dust+' '+t.dust+'</p>':''}
      ${bonus.length?`<h3>${cards[form].name}</h3>${strip(bonus)}${variant==='A'?'<p>'+(opponents[id].mari==='M7'?'You unlocked Five More Minutes against After-Party Mari.':t.unlocked)+'</p>':''}` : ''}
      ${state.last.packs.map((pack,i)=>'<h3>'+t.pack+' '+(i+1)+'</h3>'+strip(pack,state.last.fullArt?.[i])).join('')}
      ${state.last.fullArt?.some(Boolean)?'<p class="hint">✦ '+t.fullArt+'</p>':''}
      <p class="hint">${t.packInfo}</p>
      ${button('build',t.build,'gold')+button('close',t.close,'row')}`)
  }
  function welcome(){
    const {g}=host,over=g?.result,m=lead(),plan=rival(),mari=!!plan.mari
    const display=m==='M7'?plan.form:m
    const currentSet=rewardSet(host.book.rival)
    const roster=guestsBySet[currentSet]
    const switchHint=host.copy.switchSet+' '+nextRoster[currentSet]
    const headline=over?.winner===-2?'No Contest':over?['Draw','You win!',mari?'Mari wins':'Opponent wins'][over.winner+1]:cards[display].name
    const pre=over?'Turn '+g.turn+' · '+(rulesFor(g,0).prizes-g.players[0].prizes.length)+' – '+(rulesFor(g,1).prizes-g.players[1].prizes.length)+' prizes':currentSet+'  /  '+host.copy.chooseRival
    const showcase=over?.golden
      ? `<div class="hero assembled" role="img" aria-label="The Golden One assembled"><div>${['RA','LA','RL','LL','M4'].map(k=>face(k)).join('')}</div></div>`
      : `<div class="hero"><i class="back"></i><i class="back blue"></i><div>${print(plan.form)}</div></div>`
    return `<div class="lobby lounge">
      <div class="showcase">${showcase}
        <div class="lineup" style="max-width:100%">${roster.map(k=>button('rival '+k,face(k===m?display:k),'rival',`style="flex-shrink:1;min-width:0" aria-label="${cards[k===m?display:k].name}" title="${cards[k===m?display:k].name}"`+chosen(k===m))).join('')}</div>
      </div>
      <div class="lobbyInfo">${button('modes',(state.free?host.copy.free:host.copy.collection)+' ▾','modePicker','aria-label="'+host.copy.playMode+'"')}
      ${button('roster',currentSet+' ⇄','modePicker roster',`aria-label="${currentSet}. ${switchHint}" title="${switchHint}"`)}
      <div class="eyebrow">${pre}</div><h1>${headline}</h1>
      ${over?`<p>${over.reason}${host.resultDust?' · <b class="payout">+'+host.resultDust+' '+host.copy.dust+'</b>':''}</p>`:introduction(plan)+(plan.conditions?'<p>'+escape(plan.description)+'</p>':'')}
      ${specialRules(seat(plan))+levelsUI()}
      ${button('chooseList',`<span><small>${over?cards[display].name:host.copy.opponent} · ${mari?host.copy.deck+' '+plan.variant:setOf(plan.form)}</small><b>${plan.title}</b></span><i class="onDark">${suits(cards[plan.form].suit)} ›</i>`,'selector')}
      ${button('shelf',`<span><small>${host.copy.yourDeck} · 60 ${host.copy.cards}</small><b>${escape(deck().title)}</b></span><i>${host.copy.change} ›</i>`,'selector')}
      <div class="lobbyActions">${button('new',over?host.copy.again:host.copy.duel,'gold')+button('build',host.copy.build,'lesson')}</div>
      <div class="secondary">${button('visit city','‹ '+host.copy.city,'link')+button('guide',host.copy.guide,'link')+button('practice',host.copy.practice,'link')+button(over?'history':'deck',over?host.copy.history:host.copy.list,'link')}</div>
      </div></div>`
  }
  const known=k=>state.free||discovered(state,k)
  const visible=d=>Object.keys(d.list).every(known)
  const unlocked=id=>id!=='L1'&&openRival(state,id)&&(state.free||state.wins[id])
  function entry(i){return i<0?template(i):host.book.decks[i]}
  function shelf(){
    const {book,copy:t}=host
    const box=(d,i)=>{
      if(!visible(d))return ''
      const keys=Object.keys(d.list),ready=playable(d.list)
      const cover=keys.find(k=>cards[k].legendary)||keys.find(k=>cards[k].type==='Character')||keys[0]
      const palette=suitKeys.filter(k=>keys.some(id=>cards[id].type==='Character'&&cards[id].suit.includes(k)))
      const label=book.selected===i?t.selected:ready?t.ready:t.draft+' · '+countList(d.list).total+'/60'
      return button('preview '+i,'<div>'+(cover?print(cover):'♠')+'</div><span><strong>'+escape(d.title)+'</strong><small>'+label+'</small></span><b class="onDark">'+suits(palette.join(''))+'</b>','deckBox',chosen(book.selected===i))
    }
    host.modal('<h2>'+t.myDecks+'</h2><div class="deckShelf">'+readyStarters().map(d=>box(d,d.index)).join('')+book.decks.map(box).join('')+'</div>'+
      button('newDeck','+ '+t.addDeck,'gold')+button('catalogue',t.collection,'link'))
  }
  function preview(i){
    const d=entry(i),t=host.copy
    if(!d||!visible(d))return
    host.modal('<h2>'+escape(d.title)+'</h2><p>'+counts(d.list)+'</p>'+
      (missing(state,d.list)?'<p>'+shortage(d.list)+'</p>':'')+
      button('use '+i,host.book.selected===i?t.selected:t.useDeck,'gold',playable(d.list)&&host.book.selected!==i?'':'disabled')+
      button('edit '+i,i<0?t.copy:t.edit,'row')+button('shelf','‹ '+t.myDecks,'link')+
      '<div class="grid">'+Object.entries(d.list).map(([k,n])=>button('previewCard '+k+' '+i,print(k)+'<span class="count">×'+n+'</span>','held')).join('')+'</div>')
  }
  function sources(){
    const t=host.copy
    host.modal('<h2>'+t.copy+'</h2>'+readyStarters().map(d=>button('edit '+d.index,d.title,'row')).join('')+
      host.book.decks.map((d,i)=>visible(d)?button('copyDeck '+i,escape(d.title),'row'):'').join('')+
      Object.entries(opponents).filter(([id])=>unlocked(id)).map(([id,d])=>button('inspire '+id,escape(d.title)+(visible(d)?'':' · '+t.knownOnly),'row')).join(''))
  }
  function inspire(id){
    if(!unlocked(id))return
    const d=opponents[id]
    return editor(null,{title:d.title,list:Object.fromEntries(Object.entries(d.list).filter(([k])=>known(k)))})
  }
  function suggest(k){
    const t=host.copy,e=host.editing
    const base=k?{}:draft().list
    const list=completeDeck(state,base,k,Math.floor(Math.random()*4294967296))
    if(!list)return host.modal('<h2>'+t.draft+'</h2><p>'+t.noBuild+'</p>')
    e.suggestion={list,title:k?cards[k].name:draft().title}
    const changes=Object.entries(list).filter(([id,n])=>n>(base[id]||0))
    host.modal('<h2>'+escape(e.suggestion.title)+'</h2><p>'+counts(list)+'</p>'+
      button('acceptDraft',t.edit,'gold')+button('suggestList'+(k?' '+k:''),t.another,'row')+
      '<div class="grid">'+changes.map(([id,n])=>'<div class="held">'+print(id)+'<b>+'+(n-(base[id]||0))+'</b></div>').join('')+'</div>')
  }
  function draftStatus(){
    const t=host.copy,cache=host.rivalCache
    return t.attempt+' '+cache.job.attempt+' / 3 · '+cache.job.played+' '+t.gamesChecked
  }
  function onDraft(id){
    if(!host.dialog.open||id!==host.book.rival||!state.free)return
    const status=host.dialog.querySelector('[data-draft-status]')
    if(!status)return
    if(host.rivalCache.job?.id===id&&host.rivalCache.job.difficulty===level())status.textContent=draftStatus()
    else showDraft()
  }
  function showDraft(){
    if(!state.free||host.g&&!host.g.result)return
    const id=host.book.rival,t=host.copy,cache=host.rivalCache
    const active=cache.job?.id===id&&cache.job.difficulty===level(),entry=cache.read(id,level())
    const notice=cache.problem?.id===id&&cache.problem.difficulty===level()?t[cache.problem.error]:''
    const summary=entry&&preference.has(id)&&entry.difficulty!==level()?'<p>'+t.otherPlan+'</p>':''
    host.modal('<div class="eyebrow">'+t.free+' · '+t.generatedTitle+'</div><h2>'+escape(cards[rival().form].name)+'</h2>'+specialRules(seat(rival()))+levelsUI(true)+
      (active?'<p data-draft-status>'+draftStatus()+'</p><p class="hint">'+t.backgroundHint+'</p>'+button('stopDraft',t.cancel,'row'):
        (notice?'<p role="status">'+notice+'</p>':'')+
        (entry?summary+'<h3>'+counts(entry.list)+'</h3>'+button('playGenerated',t.playGenerated,'gold'):'')+
        button('redraft',entry?t.another:t.retry,'row'))+
      button('new',t.official,'row')+
      (entry&&!active?'<div class="grid">'+Object.entries(entry.list).map(([k,n])=>
        '<div class="held">'+print(k)+'<b>× '+n+'</b></div>').join('')+'</div>':''))
  }
  function chooseList(){
    const r=rival()
    const actions=(state.free?button('opponentList',host.copy.view+' '+r.title,'row'):'')+
      (unlocked(host.book.rival)?button('copyRival',host.copy.copyRival,'gold'):'')
    const generate=state.free?button('draftRival',host.copy.generated+' · '+cards[r.form].name,'row'):''
    const packs=state.free?'':'<p class="hint">'+host.copy.winPacks+' · '+rewardSet(host.book.rival)+'</p>'
    if(!r.mari)return host.modal(`<div class="eyebrow">${setOf(r.form)}</div><h2>${cards[r.form].name}</h2><p>${r.description}</p>${packs}`+
      guestsBySet[rewardSet(host.book.rival)].map(k=>regulars[k]).map(p=>button('rival '+p.form,`<b>${cards[p.form].name}${r===p?' ✓':''}</b><small>${p.title}</small>`,'move')).join('')+
      actions+generate)
    host.modal(`<div class="eyebrow">${host.copy.chooseStrategy}</div><h2>${cards[r.mari==='M7'?r.form:r.mari].name}</h2><p>${cards[r.form].passive}</p>${packs}`+
      variants.map(v=>{
        const id=r.mari+v,p=strategies[id]
        const open=openRival(state,id)
        return button('list '+v,`<b>${v} · ${p.title}${v===r.variant?' ✓':''}</b><small>${cards[p.form].name} · ${p.description}</small>${open?'':'<small class="lock">'+host.copy.beatA+'</small>'}`,'move'+(v===r.variant?' learned':''),open?'':'disabled')
      }).join('')+actions+generate)
  }
  function viewList(opponent){
    if(opponent&&!state.free)return
    const g=host.g,inGame=g&&!g.result
    let d=opponent?rival():deck()
    if(inGame){
      d={title:g.practice?host.copy.practice:deck().title,list:g.playerDeck}
    }
    host.modal(`<h2>${escape(d.title)}</h2><p>${counts(d.list)}</p>
      ${opponent?button('copyRival',host.copy.copyRival,'gold'):inGame?'':button('duplicate','Edit a copy','gold')}
      <div class="grid">${catalogue.filter(k=>d.list[k]).map(k=>button('peek '+k+' '+Number(opponent),print(k)+`<span class="count">×${d.list[k]}</span>`,'held')).join('')}</div>`)
  }
  const draft=()=>host.editing.browse?{list:{}}:host.book.decks[host.editing.index]
  function browse(browse){
    host.editing={browse,query:'',suit:'',type:'',set:!state.free&&browse!=='trades'?'owned':'all',tab:'pool'}
    host.dialog.close()
    render()
  }
  function editor(index,source){
    if(source){
      host.book.decks.push({title:source.title.slice(0,36),list:{...source.list}})
      index=host.book.decks.length-1
    }
    host.editing={index,query:'',suit:'',set:state.free?'all':'owned'}
    host.dialog.close()
    host.save()
    render()
  }
  // Keep card sizes, search, counts and accessible names in the album.
  // Only paint nearby faces. A cold album otherwise fetches more illustrations
  // than the Engine can serve in a single request window.
  let albumObserver
  function observeAlbum(grid){
    albumObserver?.disconnect()
    albumObserver=new IntersectionObserver((entries,observer)=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue
        observer.unobserve(target)
        const cover=target.firstElementChild
        if(cover?.hidden)cover.replaceWith(...cover.childNodes)
      }
    },{root:grid,rootMargin:'400px 0px'})
    for(const button of grid.querySelectorAll('.sheetCard'))albumObserver.observe(button)
  }
  const fullArtSearch=term=>term===host.copy.fullArt.toLowerCase()||term==='full art'
  const desk=deckEditor(host,{button,print,escape,draft,catalogue,known,matches,fullArtSearch,observeAlbum})
  function filter(){
    const {query,type,suit,set}=host.editing
    const list=draft().list
    const term=query.trim().toLowerCase()
    const keys=catalogue.filter(k=>known(k)&&(!retired.has(k)||owned(state,k)||list[k])&&(set==='all'||(set==='owned'?owned(state,k)>0:setOf(k)===sets[set]))&&(!type||type===cards[k].type)&&
      (!suit||(suit==='neutral'?!cards[k].suit:cards[k].suit.includes(suit)))&&matches(k,term))
    const grid=host.main.querySelector('.album')
    host.editing.visibleKeys=keys
    const full=fullArtSearch(term)
    grid.classList.toggle('fullArtAlbum',full)
    grid.innerHTML=keys.map(k=>`<div class="catalogueItem ${list[k]?'included':''}">
      ${button('examine '+k,'<span hidden>'+print(k,full||undefined)+'</span>','sheetCard',`aria-label="${host.copy.inspect} ${cards[k].name} ${tier(k)}"`)}
      ${list[k]||!state.free&&owned(state,k)!==Infinity?'<div class="inventoryCount">'+(list[k]?'×'+list[k]:(owned(state,k)?'×'+owned(state,k):host.copy.seen))+'</div>':''}</div>`).join('')||`<p class="noResult">${host.copy.noMatches}</p>`
    observeAlbum(grid)
    host.main.querySelector('.found').textContent=keys.length+' '+(keys.length===1?host.copy.card:host.copy.cards)
  }
  function matches(k,term){
    if(term==='pinstripe')return cards[k].type!=='Ace'
    if(fullArtSearch(term))return state.free?!!prints[k]&&!prints[k].standardOnly:discovered(state,k,true)
    if(['Common','Uncommon','Rare','Legendary'].some(r=>[r,host.copy[r]].some(t=>t.toLowerCase()===term))){
      return term===tier(k).toLowerCase()||term===rarity(k)?.toLowerCase()
    }
    return matchesText(k,term)
  }
  function render(){
    if(!host.editing.browse){albumObserver?.disconnect();return desk.render()}
    if(host.editing.browse==='catalogue')return journal.render()
    if(host.editing.browse==='shop')return counter.render()
    const {suit,type,query,set,browse}=host.editing
    const filtersBySet=state.free?{all:host.copy.bothSets,...sets}:{all:host.copy.all,owned:host.copy.owned,...sets}
    const albumY=host.main.querySelector('.album')?.scrollTop||0
    const filters=['',...suitKeys,'neutral'].map(k=>button('suit '+(k||'all'),k==='neutral'?'☆':k?suits(k):host.copy.all,k===suit?'':'onDark',chosen(k===suit)+` aria-label="${suitNames[k]||k||host.copy.allSuits}"`)).join('')
    const header=button('exitBrowse','‹ '+host.copy.done,'link')+'<b>'+host.copy[browse]+'</b>'+(state.free?host.copy.free:wallet())
    host.main.innerHTML=`<section class="builder pool shopping">
      <header>${header}${host.fullMarkup}</header>
      ${browse?'<div class="totals">'+(browse==='trades'?button('extras',host.copy.extras+' · +'+surplus(state),'link',surplus(state)?'':'disabled')+
        button('catalogue',host.copy.collection,'link'):'')+'</div>':''}
      <section class="poolPanel">
      <div class="searchBar"><input type="search" placeholder="${host.copy.find}" aria-label="${host.copy.search}" maxlength="512" value="${escape(query)}">
        ${button('refine',toolIcon('filter'),'refine','aria-label="'+host.copy.filters+'"'+chosen(host.editing.refine))}</div>
      <section class="extraFilters" ${host.editing.refine?'':'hidden'}>
        <select aria-label="${host.copy.type}">${['',...types].map(t=>`<option value="${t}" ${type===t?'selected':''}>${typeLabel(t)||host.copy.allTypes}</option>`).join('')}</select>
      <div class="setFilter">${Object.entries(filtersBySet).map(([id,label])=>button('set '+id,label,'',chosen(set===id))).join('')}</div></section>
      <div class="filters">${filters}<span class="found"></span></div>
      <div class="album printAlbum"></div></section>
    </section>`
    filter()
    const get=s=>host.main.querySelector(s)
    get('.album').scrollTop=albumY
    get('input').oninput=e=>{host.editing.query=e.target.value;filter();get('.album').scrollTop=0}
    get('select').onchange=e=>{host.editing.type=e.target.value;filter();get('.album').scrollTop=0}
  }
  function disconnect(){
    journal.disconnect()
    desk.disconnect()
    albumObserver?.disconnect()
    albumObserver=null
  }
  function exit(openShelf){
    disconnect()
    host.editing=null
    host.save()
    host.clear()
    if(openShelf)shelf()
  }
  const editionCount=(k,full)=>earned(state,k,full)+(full?0:protectedCopies(state,k))
  function tradeLimit(k,make,full){
    const cost=price(k,full)
    if(state.free||!cost||!known(k))return 0
    if(!make)return earned(state,k,full)
    return canCraft(state,k,full)?Math.min(limit(k)-editionCount(k,full),Math.floor(state.dust/cost.craft)):0
  }
  function tradeButton(k,make,full){
    const cost=price(k,full),t=host.copy
    if(!cost||state.free)return ''
    if(make&&(retired.has(k)||editionCount(k,full)>=limit(k))||!make&&!earned(state,k,full))return ''
    const label=make?t.craft+' <b>'+cost.craft+'</b>':t.dustOne+' <b>+'+cost.dust+'</b>'
    return button((make?'make ':'dust ')+k+(full?' full':''),label,make?'makeCopy':'dustCopy',tradeLimit(k,make,full)?'':'disabled')
  }
  function options(k){
    const t=host.copy,locked=protectedCopies(state,k)
    const rows=(hasFullArt(k)?[false,true]:[false]).map(full=>
      '<section class="editionRow"><b>'+edition(full)+' ×'+editionCount(k,full)+'</b><div class="cardActions">'+
      tradeButton(k,true,full)+tradeButton(k,false,full)+'</div>'+
      (!full&&locked?'<small>'+t.protected+' · '+locked+'</small>':'')+'</section>').join('')
    host.modal('<h2>'+escape(cards[k].name)+'</h2><span class="balance">'+wallet()+'</span>'+rows+
      button('resumeCard '+k,'‹ '+t.done,'link'))
  }
  function inspect(k,selected){
    if(!known(k))return
    const copies=owned(state,k),t=host.copy,e=host.editing
    const list=draft().list,n=list[k]||0,max=available(state,k)
    const preview=e.section==='foils'||fullArtSearch(e.query.trim().toLowerCase())&&(state.free||discovered(state,k,true))
    const full=selected??(preview||!!host.fullPrint(k))
    e.viewFull=full
    const ace=copies===Infinity,trade=!state.free&&!ace
    const pinned=state.pinned.includes(k)
    const pin=state.free?'':button('pin '+k,pinned?'★':'☆','star','aria-label="'+t.pinned+'"'+chosen(pinned))
    const count=state.free?setOf(k):ace?'∞':t.owned+' ×'+editionCount(k,full)
    const meta='<div class="cardMeta">'+pin+'<span>'+count+'</span>'+(ace?'':badge(k,full))+
      (trade?'<span class="balance">'+state.dust+' '+t.dust+'</span>':'')+'</div>'
    const more=trade?button('cardOptions '+k,'•••','moreCard','aria-label="'+t.trades+'"'):''
    const make=trade?tradeButton(k,true,full):''
    let controls=''
    if(state.free&&e.browse==='catalogue'&&needsArt(k))controls=button('illustrate '+k,t.artTitle,'makeCopy')
    if(e.browse==='lead')controls=button('suggestList '+k,t.buildAround,'makeCopy',copies||state.free?'':'disabled')
    else if(!e.browse){
      const fullDeck=countList(list).total===60
      const swap=fullDeck&&(e.out?e.visibleKeys.includes(k):n>0||n<max)
      const rule=limit(k)===1?'<small>'+t.onePerDeck+'</small>':''
      controls='<div class="inspectAdd">'+buttonRow(k,list)+rule+'</div>'+
        (swap?button((e.out?'insert ':n?'swapOut ':'swapCard ')+k,e.out?t.swapCard:t.otherCard,'makeCopy'):'')
    }else if(trade){
      const workbench=e.browse==='trades'
      const dust=workbench?tradeButton(k,false,full):''
      controls=make+dust+(!make&&!dust&&protectedCopies(state,k)?'<small>'+t.protected+'</small>':'')+
        (!workbench||hasFullArt(k)||protectedCopies(state,k)?more:'')
    }
    host.modal('<div class="inspectCard'+(!e.browse?' deckReader':'')+'">'+info(k,full)+(e.browse?meta:'')+
      (controls?'<div class="cardActions">'+controls+'</div>':'')+'</div>')
    const reader=host.dialog.querySelector('.printReader')
    swipe(reader,delta=>{
      const keys=e.deckSource?desk.byType(list,e.deckSource):e.visibleKeys||[]
      const i=keys.indexOf(k)
      if(i>=0&&keys[i+delta])inspect(keys[i+delta])
    })
  }
  function refreshEdition(k){
    if(!host.dialog.querySelector('.inspectCard'))return
    inspect(k,host.editions[k])
    if(host.editing.browse==='catalogue'&&host.editing.section!=='foils')host.editing.turn()
  }
  function confirm(k,make,full,qty=1){
    const max=tradeLimit(k,make,full)
    if(!Number.isInteger(qty)||qty<1||qty>max)return
    const t=host.copy,n=owned(state,k),count=editionCount(k,full),cost=price(k,full),delta=make?qty:-qty
    const decks=[...readyStarters(),...host.book.decks].filter(d=>visible(d)&&d.list[k]<=n&&d.list[k]>n-qty).map(d=>escape(d.title))
    const warning=make?'':(n===qty?'<p class="short">'+t.lastCopy+'</p>':'')+
      (full&&earned(state,k,true)===qty?'<p class="short">'+t.lastArt+'</p>':'')+
      (decks.length?'<p>'+t.affected+' '+decks.join(' · ')+'</p>':'')
    const step=max===1?'':'<div class="adjust">'+button('quantity -1','−','','aria-label="'+t.remove+'" '+(qty===1?'disabled':''))+
      '<strong>'+qty+'</strong>'+button('quantity 1','+','','aria-label="'+t.add+'" '+(qty===max?'disabled':''))+'</div>'
    const verb=make?t.craft:t.dustOne
    const change=qty*(make?-cost.craft:cost.dust)
    const label=verb+' ×'+qty+' · '+(change>0?'+':'−')+Math.abs(change)
    host.modal('<div class="tradeConfirm" data-qty="'+qty+'" data-key="'+k+'" data-make="'+Number(make)+'" data-full="'+Number(full)+'">'+
      '<h2>'+escape(cards[k].name)+'</h2><small>'+tier(k)+' · '+edition(full)+'</small>'+step+
      '<div class="ledger"><span>'+t.owned+'</span><b>'+count+' → '+(count+delta)+'</b><span>'+t.dust+
      '</span><b>'+state.dust+' → '+(state.dust+change)+'</b></div>'+warning+
      button((make?'craftOne ':'dustOne ')+k+(full?' full':''),label,make?'gold':'row danger')+
      button('resumeCard '+k,t.cancel,'link')+'</div>')
  }
  function click(action,k,arg){
    const {book,editing}=host
    const t=host.copy
    if(counter.click(action,k)!==false||desk.click(action,k)!==false)return
    const index=Number(k),full=arg==='full'
    switch(action){
      case 'modes':return modes()
      case 'records':return records()
      case 'turn':return editing?.turn?.(index)
      case 'albumSearch':return editing?.toggleSearch?.()
      case 'albumFilters':return journal.filters()
      case 'albumApply':case 'albumReset':
        for(const input of host.dialog.querySelectorAll('[data-field]'))editing[input.dataset.field]=action==='albumApply'?input.value:''
        editing.onlyOwned=action==='albumApply'&&host.dialog.querySelector('input').checked
        editing.page=0;host.dialog.close();return render()
      case 'pin':
        if(state.free||!known(k))return
        state.pinned=state.pinned.includes(k)?state.pinned.filter(id=>id!==k):[k,...state.pinned]
        host.save();render();return inspect(k,editing.viewFull)
      case 'preview':return preview(index)
      case 'previewCard':if(known(k))return host.modal(info(k)+button('preview '+arg,'‹ '+t.myDecks,'row'));return
      case 'newDeck':return host.modal('<h2>'+t.addDeck+'</h2>'+button('lead',t.buildAround,'gold')+
        button('copySource',t.copyDeck,'row')+button('blank',t.startEmpty,'row'))
      case 'lead':return browse('lead')
      case 'copySource':return sources()
      case 'copyDeck':if(entry(index)&&visible(entry(index)))return editor(null,entry(index));return
      case 'inspire':return inspire(k)
      case 'receipt':if(state.last)return victory(state.last.id);return
      case 'reward':return host.modal(info(k,full)+badge(k,full)+button('receipt',host.copy.lastPacks,'row'))
      case 'roster':book.rival=nextRoster[rewardSet(book.rival)]===expansion?'M1A':guestsBySet[nextRoster[rewardSet(book.rival)]][0];host.save();return host.clear()
      case 'shop':case 'trades':
        if(state.free)return host.modal('<h2>'+host.copy[action]+'</h2><p>'+host.copy.shopMode+'</p>'+
          button('switch collection '+action,host.copy.toCollection,'gold')+
          button('catalogue',host.copy.browse,'row'))
        return browse(action)
      case 'catalogue':return browse(action)
      case 'exitBrowse':return exit(false)
      case 'extras':
        if(state.free||editing?.browse!=='trades'||!surplus(state))return
        return host.modal('<h2>'+t.extras+'</h2><p>'+t.extrasInfo+'</p>'+
          button('dustAll',t.confirm+' · +'+surplus(state)+' '+t.dust,'row danger')+button('close',t.cancel,'gold'))
      case 'dustAll':
        if(state.free||editing?.browse!=='trades'||!surplus(state))return
        dustExtras(state);host.save();host.dialog.close();return render()
      case 'switch':
        if(editing||host.g&&!host.g.result)return
        state.free=k==='free'
        if(!state.free)host.rivalCache.stop()
        if(!openRival(state,book.rival))book.rival=rival().mari+'A'
        if(!playable(deck().list))book.selected=home.index
        host.save()
        if(arg==='shop'||arg==='trades')return browse(arg)
        return host.clear()
      case 'shelf':case 'build':return shelf()
      case 'setLevel':case 'generateLevel':case 'draftRival':case 'redraft':{
        if(!state.free||editing||host.g&&!host.g.result)return
        if(action==='setLevel'||action==='generateLevel'){
          if(k==='auto')preference.delete(book.rival)
          else if(playLevels.includes(k))preference.set(book.rival,k)
          else return
          if(action==='setLevel')return host.clear()
        }
        const cache=host.rivalCache,busy=cache.job?.id===book.rival&&cache.job.difficulty===level()
        if(action==='redraft'||(!cache.read(book.rival,level())&&!busy))cache.start(book.rival,level())
        return showDraft()
      }
      case 'stopDraft':host.rivalCache.stop();return host.city.selected?host.close():chooseList()
      case 'chooseList':return chooseList()
      case 'list':
        if(!openRival(state,rival().mari+k))return
        book.rival=rival().mari+k;host.save();return host.clear()
      case 'rival':
        if(!rivals.includes(k)&&!firstMessageGuests.includes(k)&&!guestsBySet[casino].includes(k))return
        book.rival=rivals.includes(k)?k+'A':k;host.save();return host.clear()
      case 'deck':return viewList(false)
      case 'opponentList':return viewList(true)
      case 'peek':{
        const back=arg==='1'?'opponentList':'deck'
        if(host.g&&!host.g.result)return host.showPrint(k,'',back)
        return host.modal(info(k)+button(back,'Back to list','row'))
      }
      case 'blank':return editor(null,{title:'Deck '+(book.decks.length+1),list:{}})
      case 'edit':if(entry(index)&&visible(entry(index))&&(index>=0||playable(entry(index).list)))return editor(index,index<0?entry(index):null);return
      case 'duplicate':return editor(null,{title:deck().title+' copy',list:deck().list})
      case 'copyRival':return inspire(book.rival)
      case 'use':
        if(!entry(index)||!playable(entry(index).list))return
        book.selected=index;return exit(false)
    }
    if(!editing)return false
    const d=draft(),list=d.list,c=countList(list)
    const modifying=!editing.browse&&['plus','minus','insert','acceptDraft','tradeSlot','acceptAces'].includes(action)
    const prior=modifying?{list:{...list},selected:book.selected}:null
    if(!editing.browse)desk.remember(editing)
    const split=()=>aceSplit(list,60-c.total+c.Ace)
    switch(action){
      case 'details':return host.modal('<h2>'+escape(d.title)+'</h2><p>'+counts(list)+'</p><p>'+t.countInfo+'</p>')
      case 'refine':editing.refine=!editing.refine;break
      case 'suggestList':if(!k||known(k))return suggest(k);return
      case 'acceptDraft':
        if(!editing.suggestion)return
        if(editing.browse==='lead')return editor(null,editing.suggestion)
        d.list=editing.suggestion.list;delete editing.suggestion
        host.dialog.close();break
      case 'copyDraft':return editor(null,{title:d.title+' copy',list})
      case 'undoDeck':{
        const step=editing.history.pop()
        if(!step)return
        d.list=step.list
        if(step.selected===editing.index&&playable(d.list))book.selected=editing.index
        editing.out=null
        break
      }
      case 'insert':
        if(!editing.drawer||!editing.visibleKeys.includes(k)||(list[k]||0)>=available(state,k))return
        if(editing.out)return click('tradeSlot',k,editing.out)
        if(c.total===60)return desk.swaps(k)
        list[k]=(list[k]||0)+1
        editing.reveal=k
        break
      case 'tradeSlot':
        if(!known(k)||c.total!==60||(list[k]||0)>=available(state,k)||!list[arg]||arg===k)return
        if(!validDeck(exchange(list,k,arg)))return
        d.list=exchange(list,k,arg);editing.reveal=k;editing.out=null;host.dialog.close();break
      case 'set':editing.set=k;host.main.querySelector('.album').scrollTop=0;break
      case 'suit':editing.suit=k==='all'?'':k;host.main.querySelector('.album').scrollTop=0;break
      case 'deckRead':
        if(!list[k])return
        editing.deckSource=cards[k].type
        return inspect(k)
      case 'examine':editing.deckSource=null;return inspect(k)
      case 'cardOptions':if(!state.free&&known(k)&&price(k))return options(k);return
      case 'resumeCard':return inspect(k,editing.viewFull)
      case 'make':case 'dust':return confirm(k,action==='make',full)
      case 'quantity':case 'craftOne':case 'dustOne':{
        const pending=host.dialog.querySelector('.tradeConfirm')?.dataset
        if(!pending)return
        const qty=Number(pending.qty),make=pending.make==='1'
        if(action==='quantity')return confirm(pending.key,make,pending.full==='1',qty+index)
        if(k!==pending.key||make!==(action==='craftOne')||full!==(pending.full==='1')||
          !Number.isInteger(qty)||qty<1||qty>tradeLimit(k,make,full))return
        for(let i=0;i<qty;i++)(make?craft:dustOne)(state,k,full)
        if(!playable(deck().list))book.selected=home.index
        inspect(k,full)
        break
      }
      case 'rename':
        host.modal(`<h2>${host.copy.rename}</h2><input class="deckTitle" maxlength="36" aria-label="${host.copy.deckName}" value="${escape(d.title)}">${button('named',host.copy.saveName,'gold')}`)
        host.dialog.querySelector('input').select()
        host.dialog.querySelector('input').onkeydown=e=>{if(e.key==='Enter')click('named')}
        return
      case 'named':d.title=host.dialog.querySelector('input').value.trim()||d.title;host.dialog.close();break
      case 'plus':case 'minus':{
        const n=(list[k]||0)+(action==='plus'?1:-1)
        if(n<0||action==='plus'&&(n>available(state,k)||c.total>=60))return
        if(!n)delete list[k]
        else list[k]=n
        if(action==='plus'&&editing.drawer)editing.reveal=k
        if(editing.out&&c.total===60)editing.out=null
        if(host.dialog.open)inspect(k,editing.viewFull)
        break
      }
      case 'fill':
        return host.modal(`<h2>Suggested Aces</h2><p>Fill the remaining slots with Aces based on your Characters’ move costs. This replaces your current Aces.</p>
          <div class="aceMix">${Object.entries(split()).map(([s,n])=>'<div>'+print(s)+'<small>'+n+' × '+cards[s].name+'</small></div>').join('')}</div>`+button('acceptAces','Apply mix','gold'))
      case 'acceptAces':{
        const mix=split()
        for(const s of suitKeys)delete list[s]
        Object.assign(list,mix)
        host.dialog.close()
        break
      }
      case 'removeDeck':return host.modal(`<h2>Delete ${escape(d.title)}?</h2>`+button('confirmRemove',host.copy.removeDeck,'row danger')+button('close','Keep deck','gold'))
      case 'confirmRemove':
        book.decks.splice(editing.index,1)
        if(book.selected===editing.index)book.selected=home.index
        if(book.selected>editing.index)book.selected--
        return exit(true)
      case 'backShelf':return exit(true)
      case 'done':
        host.dialog.close()
        if(playable(list))book.selected=editing.index
        return exit(!playable(list))
      default:return false
    }
    if(prior){
      editing.out=null
      editing.history.push(prior)
      if(editing.history.length>60)editing.history.shift()
    }
    if(book.selected===editing.index&&!playable(d.list))book.selected=home.index
    host.save()
    render()
  }
  return {render,welcome,refreshEdition,click,deck,victory,onDraft,level,levelsUI,disconnect}
}
export {restore,collectionUI}
