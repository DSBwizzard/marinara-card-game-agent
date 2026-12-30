import {cards,retired,limit,countList,validDeck,suits as suitKeys,suitNames,foundation,expansion,setOf} from './cards.js'
import {aceSplit,starter,rivals,opponents,knownOpponents,regulars,strategies,variants} from './decks.js'
import {prints} from './art.js'
import {firstMessageGuests} from './visitors.js'
import {available,canUse,missing,openRival,owned,protectedCopies,earned,canCraft,craft,dustOne,dustExtras,surplus,firstReward,rewardSet} from './collection.js'
import {price,rarity,hasFullArt} from './rarity.js'
import {levels,conditions,seat,rulesFor} from './encounter.js'
export const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function specialRules(rules){
  const lines=conditions(rules)
  return lines.length?'<section class="specialRules"><b>Special Conditions</b><ul>'+lines.map(text=>'<li>'+escape(text)+'</li>').join('')+'</ul></section>':''
}
export function introduction(plan,difficulty=seat(plan).difficulty){
  if(!plan.quote)return ''
  return '<div class="rivalQuote">'+(difficulty==='Standard'?'':'<strong>'+escape(difficulty)+'</strong>')+
    '<q>'+escape(plan.quote)+'</q></div>'
}
const types=['Character','Utility','Equipment','Ace']
const sets={first:foundation,professor:expansion}
const typeLabel=t=>t==='Ace'?'Aces':t
const catalogue=[...Object.keys(cards),...retired].sort((a,b)=>types.indexOf(cards[a].type)-types.indexOf(cards[b].type)||Number(!!cards[b].legendary)-Number(!!cards[a].legendary)||cards[a].name.localeCompare(cards[b].name,'en'))
const printable=Object.fromEntries(catalogue.map(k=>[k,[cards[k].name,cards[k].legendary?'legendary':'',limit(k)===1?'restricted one per deck':'',typeLabel(cards[k].type),cards[k].text,cards[k].passive,...cards[k].themes||[],...cards[k].moves?.map(m=>m.kind+' '+m.text)||[]].join(' ').toLowerCase()]))
const counts=list=>{
  const c=countList(list)
  return `${c.Character} Characters · ${c.Utility} Utilities · ${c.Equipment} gear · ${c.Ace} ${c.Ace===1?'Ace':'Aces'}`
}
const starterDeck={title:'Call Your Shot',list:starter}
function restore(data){
  if(data===undefined)return {decks:[],selected:-1,rival:'M1A'}
  const {decks,selected,rival}=data
  const valid=d=>typeof d?.title==='string'&&d.title.length<=36&&countList(d.list)?.total<=60
  if(!Array.isArray(decks)||!decks.every(valid)||!Number.isInteger(selected)||
    (selected!==-1&&!validDeck(decks[selected]?.list))||typeof rival!=='string'||!Object.hasOwn(opponents,rival)){
    throw Error('Invalid deck collection')
  }
  return {decks,selected,rival}
}
function collectionUI(host,{button,card,face,suits,info,print}){
  const state=host.collection
  const playable=list=>canUse(state,list)
  const shortage=list=>host.copy.missing+' · '+missing(state,list)
  const buttonRow=(k,list,total=countList(list).total)=>{
    const n=list[k]||0,c=cards[k],max=available(state,k)
    const quantity=!state.free&&c.type!=='Ace'
      ?`<strong class="${n>max?'short':''}" title="${host.copy.inDeck} / ${host.copy.owned}">${n}/${owned(state,k)}</strong>`
      :max===1?`<strong title="${host.copy.onePerDeck}">${n}/${max}</strong>`:`<strong>${n}</strong>`
    return `<span class="adjust">${button('minus '+k,'−','',`aria-label="${host.copy.remove} ${c.name}" ${n?'':'disabled'}`)}${quantity}${button('plus '+k,'+','',`aria-label="${host.copy.add} ${c.name}" ${n>=max||total>=60?'disabled':''}`)}</span>`
  }
  const deck=()=>host.book.decks[host.book.selected]||starterDeck
  const rival=()=>opponents[host.book.rival]
  const chosen=on=>on?' aria-pressed="true"':' aria-pressed="false"'
  const preference=new Map()
  const level=()=>state.free&&preference.get(host.book.rival)||seat(rival()).difficulty
  const levelsUI=(draft=false)=>!state.free?'':'<div class="skillLevels" role="group" aria-label="Difficulty">'+
    Object.keys(levels).map(k=>button((draft?'generateLevel ':'setLevel ')+k,k,'skill',chosen(k===level()))).join('')+'</div>'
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
      <p class="hint">${t.packInfo}</p>
      <h3>${t.victories} · ${Object.keys(opponents).filter(k=>k!=='L1'&&state.wins[k]).length}/${Object.keys(opponents).length-1}</h3>
      <h3>First Message</h3>
      ${firstMessageGuests.map(k=>`<div class="record"><span class="thumb">${face(k)}</span><b>${cards[k].name}</b><span>${state.wins[k]||0}</span></div>`).join('')}
      <h3>Professor Mari</h3>
      ${rivals.map(m=>`<div class="record"><span class="thumb">${face(m)}</span><b>${cards[m].name}</b>${variants.map(v=>`<span>${v} · ${state.wins[m+v]||0}</span>`).join('')}</div>`).join('')}
      ${Object.keys(state.wins).filter(k=>!Object.hasOwn(opponents,k)).map(k=>'<p class="hint">'+t.retired+' · '+cards[knownOpponents[k].form].name+' · '+state.wins[k]+'</p>').join('')}
      <p class="hint">${t.switchInfo}</p>`)
  }
  function victory(id){
    const {form,variant}=knownOpponents[id],n=state.wins[id],t=host.copy
    const bonus=state.last.originalGift?[state.last.originalGift]:n===1?firstReward(id):[]
    const strip=(keys,art)=>'<div class="pack">'+keys.map(k=>{
      const full=k===art
      const label=[cards[k].name,tier(k),edition(full)].join(' · ')
      return '<div>'+button('reward '+k+(full?' full':''),card(k),'held',`aria-label="${label}"`)+badge(k,full)+'</div>'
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
    const roster=mari?rivals:firstMessageGuests
    const currentSet=rewardSet(host.book.rival)
    const switchHint=host.copy.switchSet+' '+(mari?foundation:expansion)
    const headline=over?.winner===-2?'No Contest':over?['Draw','You win!',mari?'Mari wins':'Opponent wins'][over.winner+1]:cards[display].name
    const pre=over?'Turn '+g.turn+' · '+(rulesFor(g,0).prizes-g.players[0].prizes.length)+' – '+(rulesFor(g,1).prizes-g.players[1].prizes.length)+' prizes':currentSet+'  /  '+host.copy.chooseRival
    const showcase=over?.golden
      ? `<div class="hero assembled" role="img" aria-label="The Golden One assembled"><div>${['RA','LA','RL','LL','M4'].map(k=>face(k)).join('')}</div></div>`
      : `<div class="hero"><i class="back"></i><i class="back blue"></i><div>${card(plan.form)}</div></div>`
    return `<div class="lobby lounge">
      <div class="showcase">${showcase}
        <div class="lineup" style="max-width:100%">${roster.map(k=>button('rival '+k,face(k===m?display:k),'rival',`style="flex-shrink:1;min-width:0" aria-label="${cards[k===m?display:k].name}" title="${cards[k===m?display:k].name}"`+chosen(k===m))).join('')}</div>
      </div>
      <div class="lobbyInfo">${button('modes',(state.free?host.copy.free:host.copy.collection)+' ▾','modePicker','aria-label="'+host.copy.playMode+'"')}
      ${button('roster',currentSet+' ⇄','modePicker roster',`aria-label="${currentSet}. ${switchHint}" title="${switchHint}"`)}
      <div class="eyebrow">${pre}</div><h1>${headline}</h1>
      ${over?`<p>${over.reason}${host.resultDust?' · <b class="payout">+'+host.resultDust+' '+host.copy.dust+'</b>':''}</p>`:introduction(plan,level())+(plan.conditions?'<p>'+escape(plan.description)+'</p>':'')}
      ${specialRules(seat(plan))+levelsUI()}
      ${button('chooseList',`<span><small>${over?cards[display].name:host.copy.opponent} · ${mari?host.copy.deck+' '+plan.variant:foundation}</small><b>${plan.title}</b></span><i class="onDark">${suits(cards[plan.form].suit)} ›</i>`,'selector')}
      ${button('shelf',`<span><small>${host.copy.yourDeck} · 60 ${host.copy.cards}</small><b>${escape(deck().title)}</b></span><i>${host.copy.change} ›</i>`,'selector')}
      <div class="lobbyActions">${button('new',over?host.copy.again:host.copy.duel,'gold')+button('build',host.copy.build,'lesson')}</div>
      <div class="secondary">${button('visit city','‹ '+host.copy.city,'link')+button('guide',host.copy.guide,'link')+button('practice',host.copy.practice,'link')+button(over?'history':'deck',over?host.copy.history:host.copy.list,'link')}</div>
      </div></div>`
  }
  function shelf(){
    const {book}=host
    const row=(d,i)=>{
      const current=book.selected===i,ready=playable(d.list)
      return `<div class="saved"><div><strong>${escape(d.title)}</strong><small>${ready?(current?host.copy.selected:host.copy.ready):missing(state,d.list)?shortage(d.list):host.copy.draft} · ${countList(d.list).total}/60</small></div>
      ${button('edit '+i,i===-1?host.copy.copy:host.copy.edit,'link')+button('use '+i,current?'✓':host.copy.use,'lesson',!ready||current?'disabled':'')}</div>`
    }
    host.modal(`<h2>${host.copy.myDecks}</h2><p>Mix First Message and Professor Mari in a 60-card deck with at least one Character. Use up to four copies of each card and any number of basic Aces. Restricted cards allow one copy each. A full Golden set needs another Character to open.</p>
      <p class="hint">${state.free?host.copy.freeInfo:host.copy.countInfo}</p>
      ${state.free?'':'<h3>'+wallet()+'</h3><p>'+host.copy.dustInfo+'</p>'+button('extras',host.copy.extras+' · +'+surplus(state),'row',surplus(state)?'':'disabled')}
      ${button('blank','+ '+host.copy.addDeck,'gold')}
      ${button('catalogue',host.copy.yourCards,'row')}
      ${host.book.rival==='L1'?'':button('copyRival',host.copy.copy+' '+cards[rival().form].name+' · '+rival().title,'row')}
      ${row(starterDeck,-1)}${book.decks.map(row).join('')}`)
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
    const summary=entry?'<p class="verifiedLevel">'+(entry.difficulty!==level()?'Closest verified level · ':'')+
      escape(entry.difficulty)+' · '+(100*entry.check.wins/entry.check.games).toFixed(1)+'% wins in '+entry.check.games+' test games</p>':''
    host.modal('<div class="eyebrow">'+t.free+' · '+t.generatedTitle+'</div><h2>'+escape(cards[rival().form].name)+'</h2>'+specialRules(seat(rival()))+levelsUI(true)+
      (active?'<p data-draft-status>'+draftStatus()+'</p><p class="hint">'+t.backgroundHint+'</p>'+button('stopDraft',t.cancel,'row'):
        (notice?'<p role="status">'+notice+'</p>':'')+
        (entry?summary+'<h3>'+counts(entry.list)+'</h3>'+button('playGenerated',t.playGenerated+' · '+entry.difficulty,'gold'):'')+
        button('redraft',entry?t.another:t.retry,'row'))+
      button('new',t.official+' · '+level(),'row')+
      (entry&&!active?'<div class="grid">'+Object.entries(entry.list).map(([k,n])=>
        '<div class="held">'+card(k)+'<b>× '+n+'</b></div>').join('')+'</div>':''))
  }
  function chooseList(){
    const r=rival()
    const generate=state.free?button('draftRival',host.copy.generated+' · '+cards[r.form].name,'row'):''
    const packs=state.free?'':'<p class="hint">'+host.copy.winPacks+' · '+rewardSet(host.book.rival)+'</p>'
    if(!r.mari)return host.modal(`<div class="eyebrow">First Message</div><h2>${cards[r.form].name}</h2><p>${r.description}</p>${packs}`+
      firstMessageGuests.map(k=>regulars[k]).map(p=>button('rival '+p.form,`<b>${cards[p.form].name}${r===p?' ✓':''}</b><small>${p.title}</small>`,'move')).join('')+
      button('opponentList',host.copy.view+' '+r.title,'row')+button('copyRival',host.copy.copyRival,'gold')+generate)
    host.modal(`<div class="eyebrow">${host.copy.chooseStrategy}</div><h2>${cards[r.mari==='M7'?r.form:r.mari].name}</h2><p>${cards[r.form].passive}</p>${packs}`+
      variants.map(v=>{
        const id=r.mari+v,p=strategies[id]
        const open=openRival(state,id)
        return button('list '+v,`<b>${v} · ${p.title}${v===r.variant?' ✓':''}</b><small>${cards[p.form].name} · ${p.description}</small>${open?'':'<small class="lock">'+host.copy.beatA+'</small>'}`,'move'+(v===r.variant?' learned':''),open?'':'disabled')
      }).join('')+button('opponentList',host.copy.view+' '+r.title,'row')+button('copyRival',host.copy.copyRival,'gold')+generate)
  }
  function viewList(opponent){
    const g=host.g,inGame=g&&!g.result
    let d=opponent?rival():deck()
    if(inGame){
      d={title:g.practice?host.copy.practice:deck().title,list:g.playerDeck}
    }
    host.modal(`<h2>${escape(d.title)}</h2><p>${counts(d.list)}</p>
      ${opponent?button('copyRival',host.copy.copyRival,'gold'):inGame?'':button('duplicate','Edit a copy','gold')}
      <div class="grid">${catalogue.filter(k=>d.list[k]).map(k=>button('peek '+k+' '+Number(opponent),card(k)+`<span class="count">×${d.list[k]}</span>`,'held')).join('')}</div>`)
  }
  const draft=()=>host.editing.browse?{list:{}}:host.book.decks[host.editing.index]
  function browse(browse){
    host.editing={browse,query:'',suit:'',type:'',set:browse==='catalogue'&&!state.free?'owned':'all',tab:'pool'}
    host.dialog.close()
    render()
  }
  function editor(index,source){
    if(source){
      host.book.decks.push({title:source.title.slice(0,36),list:{...source.list}})
      index=host.book.decks.length-1
    }
    host.editing={index,query:'',suit:'',type:'',set:'all',tab:'pool'}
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
  function filter(){
    const {query,type,suit,set}=host.editing
    const list=draft().list,total=countList(list).total
    const term=query.trim().toLowerCase()
    const keys=catalogue.filter(k=>(!retired.has(k)||owned(state,k)||list[k])&&(set==='all'||(set==='owned'?owned(state,k)>0:setOf(k)===sets[set]))&&(!type||type===cards[k].type)&&
      (!suit||(suit==='neutral'?!cards[k].suit:cards[k].suit.includes(suit)))&&matches(k,term))
    const grid=host.main.querySelector('.album')
    // Keep the mixed collection at the same compact scale as the hand.
    // When all matches have print art we can show actual 5:7 cards.
    const gallery=keys.length>0&&keys.every(k=>prints[k])
    const full=fullArtSearch(term)
    grid.classList.toggle('printAlbum',gallery)
    grid.classList.toggle('fullArtAlbum',full)
    grid.innerHTML=keys.map(k=>`<div class="catalogueItem ${list[k]?'included':''}">
      ${button('examine '+k,'<span hidden>'+(gallery?print(k,full||undefined):card(k))+'</span>','sheetCard',`aria-label="${host.copy.inspect} ${cards[k].name} ${tier(k)}"`)}
      ${rarity(k)?badge(k,!state.free&&earned(state,k,true)>0):''}
      ${host.editing.browse?'<div class="inventoryCount">'+(host.editing.browse==='shop'&&!state.free&&cards[k].type!=='Ace'?price(k,full).craft+' '+host.copy.dust:host.copy.owned+' × '+(owned(state,k)===Infinity?'∞':owned(state,k)))+'</div>':buttonRow(k,list,total)}</div>`).join('')||`<p class="noResult">${host.copy.noMatches}</p>`
    observeAlbum(grid)
    host.main.querySelector('.found').textContent=keys.length+' '+(keys.length===1?host.copy.card:host.copy.cards)
  }
  function matches(k,term){
    if(term==='pinstripe')return prints[k]
    if(fullArtSearch(term))return state.free?!!prints[k]&&!prints[k].standardOnly:hasFullArt(k)
    if(['Common','Uncommon','Rare','Legendary'].some(r=>[r,host.copy[r]].some(t=>t.toLowerCase()===term))){
      return term===tier(k).toLowerCase()||term===rarity(k)?.toLowerCase()
    }
    return printable[k].includes(term)
  }
  function render(){
    const {tab,suit,type,query,set,browse}=host.editing,d=draft(),list=d.list,c=countList(list),ok=playable(list)
    const filtersBySet=state.free?{all:host.copy.bothSets,...sets}:{all:host.copy.all,owned:host.copy.owned,...sets}
    const albumY=host.main.querySelector('.album')?.scrollTop||0
    const sideY=host.main.querySelector('.stackList')?.scrollTop||0
    const tabs=['pool','list'].map((id,i)=>button('tab '+id,i?host.copy.deck+' · '+c.total+'/60':host.copy.allCards,'',chosen(id===tab))).join('')
    const filters=['',...suitKeys,'neutral'].map(k=>button('suit '+(k||'all'),k==='neutral'?'☆':k?suits(k):host.copy.all,k===suit?'':'onDark',chosen(k===suit)+` aria-label="${suitNames[k]||k||host.copy.allSuits}"`)).join('')
    const summary=[['Character','Characters'],['Utility','Utilities'],['Equipment','Gear'],['Ace','Aces']].map(([t,label])=>`<span><b>${c[t]}</b> ${label}</span>`).join('')
    const grouped=types.map(t=>{
      const items=catalogue.filter(k=>cards[k].type===t&&list[k])
      if(!items.length)return ''
      return `<h3>${typeLabel(t)} · ${c[t]}</h3>`+items.map(k=>`<div class="stackItem">${button('examine '+k,`<span class="thumb">${face(k)}</span><span>${cards[k].name}</span>`,'inspectRow')}${buttonRow(k,list,c.total)}</div>`).join('')
    }).join('')
    const header=browse?button('exitBrowse','‹ '+host.copy.done,'link')+'<b>'+(browse==='catalogue'?host.copy.yourCards:host.copy[browse])+'</b>'+
      (state.free?host.copy.free:wallet()):button('backShelf','‹ '+host.copy.decks,'link')+button('rename',escape(d.title)+' ✎','draftName')+button('done',ok?host.copy.useDeck:host.copy.done,'gold')
    host.main.innerHTML=`<section class="builder ${tab}${browse?' shopping':''}">
      <header>${header}${host.fullMarkup}</header>
      <div class="totals">${summary}</div>
      <div class="switchView">${tabs}</div>
      <section class="poolPanel">
      <div class="searchBar"><input type="search" placeholder="${host.copy.find}" aria-label="${host.copy.search}" maxlength="90" value="${escape(query)}">
        <select aria-label="${host.copy.type}">${['',...types].map(t=>`<option value="${t}" ${type===t?'selected':''}>${typeLabel(t)||host.copy.allTypes}</option>`).join('')}</select></div>
      <div class="setFilter">${Object.entries(filtersBySet).map(([id,label])=>button('set '+id,label,'',chosen(set===id))).join('')}</div>
      <div class="filters">${filters}<span class="found"></span></div>
      <div class="album"></div></section>
      <section class="listPanel">
        <div class="stackHead"><span>${c.total} / 60</span>${button('fill',host.copy.suggest,'lesson',!c.Character||!Object.keys(aceSplit(list,60-c.total+c.Ace)).length?'disabled':'')}</div>
        <div class="stackList">${grouped||'<p>Pick cards to add them to your deck.</p>'}${button('removeDeck',host.copy.removeDeck,'link danger')}</div>
      </section>
      <footer>${host.volatile?host.copy[host.progress.problem]:(ok?host.copy.fullDeck:missing(state,list)?shortage(list):!c.Character?'Add at least one Character':c.total===60?'Add a non-piece Character':(60-c.total)+' cards to go')+'  ·  '+host.copy.saved}</footer>
    </section>`
    filter()
    const get=s=>host.main.querySelector(s)
    get('.album').scrollTop=albumY
    get('.stackList').scrollTop=sideY
    get('input').oninput=e=>{host.editing.query=e.target.value;filter();get('.album').scrollTop=0}
    get('select').onchange=e=>{host.editing.type=e.target.value;filter();get('.album').scrollTop=0}
  }
  function exit(openShelf){
    albumObserver?.disconnect()
    albumObserver=null
    host.editing=null
    host.save()
    host.clear()
    if(openShelf)shelf()
  }
  function inspect(k){
    const label=limit(k)===1?host.copy.onePerDeck:host.copy.inDeck
    const sources=Object.keys(strategies).filter(id=>strategies[id].list[k])
    const copies=owned(state,k),locked=protectedCopies(state,k),t=host.copy
    const bonus=sources.find(id=>firstReward(id).includes(k))
    const access=t.owned+' · '+(copies===Infinity?'∞':copies)
    const origin=retired.has(k)?t.retired+' · '+access:setOf(k)+(sources.length?' · '+t.inLists+' '+sources.join(' · '):'')+'<br>'+access+
      (copies===Infinity?'':' · '+setOf(k)+' '+t.boosters+(bonus?' · '+t.firstWin+' '+bonus:''))
    const tradeRow=full=>{
      const id=k+(full?' full':''),cost=price(k,full)
      const n=earned(state,k,full)+(full?0:locked)
      return `<section class="trade"><b>${edition(full)} × ${n}</b>
        ${button('make '+id,(host.editing.browse==='shop'?t.buy:t.craft)+' · −'+cost.craft,'row',canCraft(state,k,full)?'':'disabled')}
        ${host.editing.browse==='shop'?'':button('dust '+id,t.dustOne+' · +'+cost.dust,'row',earned(state,k,full)?'':'disabled')}</section>`
    }
    const trade=state.free||copies===Infinity?'':`<h3>${wallet()}</h3>
      ${tradeRow(false)}${hasFullArt(k)?tradeRow(true):''}
      <p class="hint">${locked?t.protected+' · '+locked+'<br>':''}${t.dustInfo}</p>`
    const preview=hasFullArt(k)&&fullArtSearch(host.editing.query.trim().toLowerCase())
    host.modal(info(k,preview||undefined)+`<p class="hint">${rarity(k)?tier(k)+' · ':''}${origin}</p>${host.editing.browse?'':'<div class="inspectAdd"><span>'+label+'</span>'+buttonRow(k,draft().list)+'</div>'}${trade}`)
  }
  function confirm(k,make,full){
    const t=host.copy,n=owned(state,k),cost=price(k,full)
    const decks=host.book.decks.filter(d=>d.list[k]===n).map(d=>escape(d.title))
    const warning=make?'':(n===1?'<p class="short">'+t.lastCopy+'</p>':full&&earned(state,k,true)===1?'<p class="short">'+t.lastArt+'</p>':'')+
      (decks.length?'<p>'+t.affected+' '+decks.join(' · ')+'</p>':'')
    host.modal(`<h2>${cards[k].name}</h2><h3>${tier(k)} · ${edition(full)}</h3><p>${t.owned} · ${n} → ${n+(make?1:-1)}<br>${wallet()} → ${state.dust+(make?-cost.craft:cost.dust)}</p>${warning}`+
      button((make?'craftOne ':'dustOne ')+k+(full?' full':''),make?(host.editing.browse==='shop'?t.buy:t.craft):t.dustOne,make?'gold':'row danger')+button('examine '+k,t.cancel,'row'))
  }
  function click(action,k,arg){
    const {book,editing}=host
    const index=Number(k),full=arg==='full'
    switch(action){
      case 'modes':return modes()
      case 'receipt':if(state.last)return victory(state.last.id);return
      case 'reward':return host.modal(info(k,full)+badge(k,full)+button('receipt',host.copy.lastPacks,'row'))
      case 'roster':book.rival=rival().mari?firstMessageGuests[0]:'M1A';host.save();return host.clear()
      case 'shop':case 'trades':
        if(state.free)return host.modal('<h2>'+host.copy[action]+'</h2><p>'+host.copy.shopMode+'</p>'+
          button('switch collection '+action,host.copy.toCollection,'gold')+
          button('catalogue',host.copy.browse,'row'))
        return browse(action)
      case 'catalogue':return browse(action)
      case 'exitBrowse':return exit(false)
      case 'extras':
        if(state.free||editing||!surplus(state))return
        return host.modal('<h2>'+host.copy.extras+'</h2><p>'+host.copy.extrasInfo+'</p>'+
          button('dustAll',host.copy.confirm+' · +'+surplus(state)+' '+host.copy.dust,'row danger')+button('shelf',host.copy.cancel,'gold'))
      case 'dustAll':
        if(state.free||editing||!surplus(state))return
        dustExtras(state);host.save();return shelf()
      case 'switch':
        if(editing||host.g&&!host.g.result)return
        state.free=k==='free'
        if(!state.free)host.rivalCache.stop()
        if(!openRival(state,book.rival))book.rival=rival().mari+'A'
        if(!playable(deck().list))book.selected=-1
        host.save()
        if(arg==='shop'||arg==='trades')return browse(arg)
        return host.clear()
      case 'shelf':case 'build':return shelf()
      case 'setLevel':case 'generateLevel':case 'draftRival':case 'redraft':{
        if(!state.free||editing||host.g&&!host.g.result)return
        if(action==='setLevel'||action==='generateLevel'){
          if(!Object.hasOwn(levels,k))return
          preference.set(book.rival,k)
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
        if(!rivals.includes(k)&&!firstMessageGuests.includes(k))return
        book.rival=rivals.includes(k)?k+'A':k;host.save();return host.clear()
      case 'deck':return viewList(false)
      case 'opponentList':return viewList(true)
      case 'peek':{
        const back=arg==='1'?'opponentList':'deck'
        if(host.g&&!host.g.result)return host.showPrint(k,'',back)
        return host.modal(info(k)+button(back,'Back to list','row'))
      }
      case 'blank':return editor(null,{title:'Deck '+(book.decks.length+1),list:{}})
      case 'edit':return editor(index,index===-1?starterDeck:null)
      case 'duplicate':return editor(null,{title:deck().title+' copy',list:deck().list})
      case 'copyRival':return editor(null,rival())
      case 'use':
        if(index!==-1&&!playable(book.decks[index]?.list))return
        book.selected=index;return exit(false)
    }
    if(!editing)return false
    const d=draft(),list=d.list,c=countList(list)
    const split=()=>aceSplit(list,60-c.total+c.Ace)
    switch(action){
      case 'tab':editing.tab=k;break
      case 'set':editing.set=k;host.main.querySelector('.album').scrollTop=0;break
      case 'suit':editing.suit=k==='all'?'':k;host.main.querySelector('.album').scrollTop=0;break
      case 'examine':return inspect(k)
      case 'make':case 'dust':
        if(state.free||(action==='make'?!canCraft(state,k,full):!earned(state,k,full)))return
        return confirm(k,action==='make',full)
      case 'craftOne':case 'dustOne':
        if(state.free||(action==='craftOne'?!canCraft(state,k,full):!earned(state,k,full)))return
        if(action==='craftOne')craft(state,k,full)
        else dustOne(state,k,full)
        if(!playable(deck().list))book.selected=-1
        inspect(k)
        break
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
        if(host.dialog.open)inspect(k)
        break
      }
      case 'fill':
        return host.modal(`<h2>Suggested Aces</h2><p>Fill the remaining slots with Aces based on your Characters’ move costs. This replaces your current Aces.</p>
          <h3>${Object.entries(split()).map(([s,n])=>n+' × '+cards[s].name).join(' · ')}</h3>`+button('acceptAces','Apply mix','gold'))
      case 'acceptAces':{
        const mix=split()
        for(const s of suitKeys)delete list[s]
        Object.assign(list,mix)
        host.dialog.close()
        break
      }
      case 'removeDeck':return host.modal(`<h2>Delete ${escape(d.title)}?</h2><p>This removes this saved deck from this browser.</p>`+button('confirmRemove',host.copy.removeDeck,'row danger')+button('close','Keep deck','gold'))
      case 'confirmRemove':
        book.decks.splice(editing.index,1)
        if(book.selected===editing.index)book.selected=-1
        if(book.selected>editing.index)book.selected--
        return exit(true)
      case 'backShelf':return exit(true)
      case 'done':
        if(playable(list))book.selected=editing.index
        return exit(!playable(list))
      default:return false
    }
    if(book.selected===editing.index&&!playable(list))book.selected=-1
    host.save()
    render()
  }
  return {render,welcome,click,deck,victory,onDraft,level,levelsUI}
}
export {restore,collectionUI}
