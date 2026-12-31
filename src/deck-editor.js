import {cards,suits,suitNames,countList,retired,setOf,foundation,expansion,validDeck} from './cards.js'
import {available,owned,missing,canUse} from './collection.js'
import {aceSplit} from './decks.js'
import {cuts,exchange} from './workshop.js'
import {swipe,toolIcon} from './album.js'

export const deckTypes=['Character','Utility','Equipment','Ace']
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const glyph={
  plus:icon('M5 12h14M12 5v14'),minus:icon('M5 12h14'),check:icon('M4 12l5 5L20 6'),
  swap:icon('M3 7h18m-5-5 5 5-5 5M21 17H3m5-5-5 5 5 5'),
  undo:icon('M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3'),
  more:'<svg aria-hidden="true" viewBox="0 0 24 24">'+[4,12,20].map(x=>'<circle cx="'+x+'" cy="12" r="1.9" stroke="none" fill="currentColor"/>').join('')+'</svg>',
  two:icon('M2 5h8v14H2zM14 5h8v14h-8z'),three:icon('M1 5h5v14H1zM9.5 5h5v14h-5zM18 5h5v14h-5z')
}
const pressed=on=>'aria-pressed="'+!!on+'"'
const disabled=off=>off?' disabled':''
const sets={first:foundation,professor:expansion}

// The draft is the only saved state. Closing the collection keeps its filters
// and scroll position until the player leaves this editor.
export function deckEditor(host,{button,print,escape,draft,catalogue,known,matches,fullArtSearch,observeAlbum}){
  const $=s=>host.main.querySelector(s)
  const label=s=>'aria-label="'+escape(s)+'"'
  const cap=k=>available(host.collection,k)
  const tool=(action,id,name)=>button(action,glyph[id]||toolIcon(id),'deckTool',label(name))
  function begin(e){
    Object.assign(e,{group:'Character',type:'',drawer:false,large:false,history:[],offsets:{},scroll:0})
  }
  function remember(e){
    const rail=$('.deckRail')
    if(rail)e.offsets[e.group]=rail.scrollLeft
    if(e.drawer&&$('.deckTray .album'))e.scroll=$('.deckTray .album').scrollTop
    e.below=$('.deckLanes')?.scrollTop||0
    for(const row of host.main.querySelectorAll('[data-lane]'))e.offsets[row.dataset.lane]=row.scrollLeft
  }
  function tabs(e,list){
    const t=host.copy,c=countList(list)
    return deckTypes.map(type=>button('deckGroup '+type,t['deck'+type]+'<strong>'+c[type]+'</strong>','',pressed(e.group===type))).join('')
  }
  function byType(list,type){
    return catalogue.filter(k=>list[k]&&cards[k].type===type)
  }
  function amount(k,list){
    return '<b'+(list[k]>cap(k)?' class="short"':'')+'>×'+list[k]+'</b>'
  }
  function slot(k,list,active){
    const t=host.copy
    const face=button('deckRead '+k,print(k)+(active?'':amount(k,list)),'deckFace',label(cards[k].name+' · '+t.inDeck+' '+list[k]))
    if(!active)return face
    return '<div class="deckSlot" data-id="'+k+'">'+face+
      button('minus '+k,glyph.minus+amount(k,list),'takeCopy',label(t.remove+' '+cards[k].name))+'</div>'
  }
  function trayTools(e){
    const t=host.copy
    const choices=['',...deckTypes].map(type=>'<option value="'+type+'" '+(e.type===type?'selected':'')+'>'+
      (type?t['deck'+type]:t.allTypes)+'</option>').join('')
    const marks=['',...suits,'neutral'].map(s=>button('suit '+(s||'all'),
      !s?t.all:'<span class="symbol" data-pip="'+s+'">'+(s==='neutral'?'☆':s)+'</span>',
      '',pressed(s===e.suit)+' '+label(suitNames[s]||(s?t.neutralSuit:t.allSuits)))).join('')
    return '<div class="drawerTools">'+(e.out?'<b>'+t.replaceCard+' '+escape(cards[e.out].name)+'</b>':'')+
      '<div class="findLine"><label>'+toolIcon('search')+'<input type="search" maxlength="512" autocomplete="off" spellcheck="false" '+
      label(t.search)+' placeholder="'+t.find+'" value="'+escape(e.query)+'"></label>'+
      tool('cardSize',e.large?'three':'two',e.large?t.compactCards:t.largeCards)+tool('hideCards','close',t.close)+'</div>'+
      '<div class="filterLine"><label><select '+label(t.type)+'>'+choices+'</select>'+icon('M6 9l6 6 6-6')+'</label>'+
      '<div class="suitRow">'+marks+'</div><span class="found" aria-live="polite"></span></div></div>'
  }
  function filter(e){
    const state=host.collection,t=host.copy,list=draft().list,term=e.query.trim().toLowerCase()
    const grid=$('.deckTray .album'),full=fullArtSearch(term),swap=countList(list).total===60
    const keys=catalogue.filter(k=>{
      if(!known(k)||retired.has(k)&&!owned(state,k)&&!list[k])return false
      if(e.set==='owned'?!owned(state,k):sets[e.set]&&setOf(k)!==sets[e.set])return false
      if(e.type&&cards[k].type!==e.type)return false
      if(e.suit&&(e.suit==='neutral'?cards[k].suit:!cards[k].suit.includes(e.suit)))return false
      if(e.out&&(e.out===k||(list[k]||0)>=cap(k)||!validDeck(exchange(list,k,e.out))))return false
      return matches(k,term)
    })
    e.visibleKeys=keys
    grid.classList.toggle('fullArtAlbum',full)
    grid.innerHTML=keys.map(k=>{
      const maxed=(list[k]||0)>=cap(k)
      const action=maxed?'check':swap?'swap':'plus'
      const title=maxed?(cap(k)?t.allInDeck:t.missing):swap?t.swapCard:t.add
      return '<div class="catalogueItem" data-result="'+k+'">'+
        button('examine '+k,'<span hidden>'+print(k,full||undefined)+'</span>','sheetCard',label(t.inspect+' '+cards[k].name))+
        button('insert '+k,glyph[action],'insert '+action,label(title+' '+cards[k].name)+disabled(maxed))+'</div>'
    }).join('')||'<div class="noResult">'+t.noMatches+button('clearQuery',t.resetFilters,'link')+'</div>'
    $('.deckTray .found').textContent=keys.length+' '+(keys.length===1?t.card:t.cards)
    observeAlbum(grid)
    grid.scrollTop=e.scroll
  }
  function show(e,open){
    const tray=$('.deckTray')
    if(!open){
      remember(e)
      if(e.out){e.out=null;tray.querySelector('.drawerTools>b')?.remove()}
    }
    e.drawer=open
    tray.inert=!open
    $('.deckRest').inert=open
    $('.deckAdd').setAttribute('aria-expanded',String(open))
    if(open)filter(e)
    $('.deckDesk').classList.toggle('drawerOpen',open)
    if(open)$('[data-do="hideCards"]').focus({preventScroll:true})
    else $('.deckAdd').focus({preventScroll:true})
  }
  function render(){
    const e=host.editing,t=host.copy,d=draft(),list=d.list,c=countList(list)
    if(!e.history)begin(e)
    const other=deckTypes.filter(type=>type!==e.group).map(type=>{
      const faces=byType(list,type).map(k=>slot(k,list,false)).join('')
      return '<section class="quickLane">'+button('laneGroup '+type,t['deck'+type]+'<i></i>','laneLabel')+
        '<div class="shortRail" data-lane="'+type+'">'+(faces||button('newGroup '+type,'+','emptySlot',label(t.add+' '+t['deck'+type])))+'</div></section>'
    }).join('')
    const active=byType(list,e.group).map(k=>slot(k,list,true)).join('')
    const short=missing(host.collection,list)
    const status=short?t.missing+' · '+short:c.total===60&&!playable(list)?t.noStarter:''
    host.main.innerHTML='<div class="wood"></div><div class="felt"></div><div class="inlay"></div>'+
      '<section class="deckDesk'+(e.drawer?' drawerOpen':'')+'">'+
      '<header>'+tool('deckBack','back',t.myDecks)+'<h1>'+escape(d.title)+'</h1><strong class="deckTotal" aria-live="polite">'+c.total+'/60</strong>'+
      (e.history.length?tool('undoDeck','undo',t.undoDeck):'')+tool('deckTools','more',t.menu)+'</header>'+
      '<div class="typeTabs">'+tabs(e,list)+'</div><div class="deckRail">'+(active||'<span class="emptySide">'+t.emptyType+'</span>')+'</div>'+
      '<div class="bottomStage"><div class="deckRest" '+(e.drawer?'inert':'')+'><div class="deckLanes">'+other+'</div>'+
      '<footer>'+(status?'<span class="short">'+status+'</span>':'')+button('showCards',glyph.plus+t.addCards,'deckAdd gold','aria-expanded="'+e.drawer+'"')+'</footer></div>'+
      '<section class="deckTray" '+label(t.collection)+' '+(e.drawer?'':'inert')+'>'+trayTools(e)+
      '<div class="album printAlbum'+(e.large?' largeCards':'')+'"></div></section></div></section>'
    $('.deckRail').scrollLeft=e.offsets[e.group]||0
    $('.deckLanes').scrollTop=e.below||0
    for(const row of host.main.querySelectorAll('[data-lane]'))row.scrollLeft=e.offsets[row.dataset.lane]||0
    if(e.drawer)filter(e)
    const input=$('.deckTray input')
    input.oninput=()=>{e.query=input.value;e.scroll=0;filter(e)}
    input.onkeydown=event=>{if(event.key==='Enter')input.blur()}
    $('.deckTray select').onchange=event=>choose(e,event.target.value)
    swipe($('.deckTray .album'),step=>{if(step===-1&&e.drawer)show(e,false)})
    for(const row of host.main.querySelectorAll('.deckRail,.shortRail')){
      row.onwheel=event=>{
        if(row.scrollWidth<=row.clientWidth||!event.deltaY||Math.abs(event.deltaX)>Math.abs(event.deltaY))return
        row.scrollLeft+=event.deltaY;event.preventDefault()
      }
    }
    if(e.reveal){
      const target=$('.deckSlot[data-id="'+e.reveal+'"]')
      if(target){
        target.scrollIntoView({block:'nearest',inline:'nearest'})
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches)target.animate([{filter:'brightness(1.55)'},{filter:'brightness(1)'}],{duration:310})
      }
      e.reveal=null
    }
  }
  function playable(list){return canUse(host.collection,list)}
  function choose(e,type){
    remember(e)
    if(type)e.group=type
    e.type=type;e.scroll=0
    render()
  }
  function menu(e){
    const t=host.copy,d=draft(),list=d.list,c=countList(list)
    const entries=host.collection.free?{all:t.bothSets,...sets}:{owned:t.owned,all:t.all,...sets}
    const mark=Object.entries(entries).map(([id,name])=>button('set '+id,name,'',pressed(e.set===id))).join('')
    host.modal('<div class="deckMenu"><h2>'+escape(d.title)+'</h2>'+
      button('done',playable(list)?t.useDeck:t.done,'gold')+
      button('details',t.analysis)+button('rename',t.rename)+
      button('fill',t.suggest,'',disabled(!Object.keys(aceSplit(list,60-c.total+c.Ace)).length))+
      button('suggestList',t.finishDeck,'',disabled(c.total>=60||missing(host.collection,list)))+
      button('copyDraft',t.deckCopy)+host.fullMarkup+
      '<div class="setFilter">'+mark+'</div>'+button('removeDeck',t.removeDeck,'danger')+'</div>')
  }
  function swaps(key,all=false){
    const t=host.copy,list=draft().list
    if(!known(key)||(list[key]||0)>=cap(key)||countList(list).total!==60)return
    const options=cuts(list,key)
    const rows=(all?options:options.slice(0,3)).map(({cut})=>button('tradeSlot '+key+' '+cut,
      print(cut)+amount(cut,list),'deckFace',label(t.remove+' '+cards[cut].name))).join('')
    host.modal('<div class="cutThree"><h2>'+t.swapFor+' '+escape(cards[key].name)+'</h2><div>'+rows+'</div>'+
      (options.length>3&&!all?button('allCuts '+key,t.moreCuts+' ›','link'):'')+'</div>')
  }
  function click(action,k){
    const e=host.editing
    if(!e||e.browse)return false
    switch(action){
      case 'showCards':return show(e,true)
      case 'hideCards':return show(e,false)
      case 'deckBack':return e.drawer?show(e,false):host.click('backShelf')
      case 'deckTools':return menu(e)
      case 'laneGroup':case 'deckGroup':return choose(e,k)
      case 'newGroup':choose(e,k);return show(e,true)
      case 'cardSize':{
        const grid=$('.deckTray .album'),top=grid.getBoundingClientRect().top
        const first=[...grid.children].find(n=>n.getBoundingClientRect().bottom>top+30)
        e.large=!e.large
        grid.classList.toggle('largeCards',e.large)
        $('[data-do=cardSize]').outerHTML=tool('cardSize',e.large?'three':'two',e.large?host.copy.compactCards:host.copy.largeCards)
        if(first)grid.scrollTop+=first.getBoundingClientRect().top-top-12
        return
      }
      case 'clearQuery':
        e.query=e.type=e.suit='';e.set=host.collection.free?'all':'owned';e.scroll=0;return render()
      case 'suit':case 'set':
        remember(e)
        if(action==='suit')e.suit=k==='all'||k===e.suit?'':k
        else{e.set=k;host.dialog.close();e.drawer=true}
        e.scroll=0;return render()
      case 'swapCard':case 'allCuts':return swaps(k,action==='allCuts')
      case 'swapOut':
        host.dialog.close();remember(e)
        e.out=k;e.suit=e.query='';e.group=e.type=cards[k].type;e.drawer=true;e.scroll=0
        return render()
    }
    return false
  }
  return {render,click,remember,swaps,byType}
}
