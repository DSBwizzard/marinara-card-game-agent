import {cards,suits,suitNames,countList,retired,setOf,casino,foundation,expansion,validDeck} from './cards.js'
import {available,owned,missing,canUse} from './collection.js'
import {aceSplit} from './decks.js'
import {cuts,exchange} from './workshop.js'
import {swipe,toolIcon} from './album.js'

import {deckTypes,costSymbols,moveCosts,costChanges} from './deck-costs.js'
import {deckOverview,fitSpread,pip} from './deck-overview.js'
export {deckTypes}
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const glyph={
  grid:icon('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'),
  sort:icon('M3 6h12M3 11h9M3 16h5M18 7v13m-4-4 4 4 4-4'),
  forward:icon('M3 12h17m-6-6 6 6-6 6'),back:toolIcon('back'),next:icon('M9 5l7 7-7 7'),down:icon('M6 9l6 6 6-6'),
  plus:icon('M5 12h14M12 5v14'),minus:icon('M5 12h14'),check:icon('M4 12l5 5L20 6'),
  swap:icon('M3 7h18m-5-5 5 5-5 5M21 17H3m5-5-5 5 5 5'),
  undo:icon('M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3'),
  more:'<svg aria-hidden="true" viewBox="0 0 24 24">'+[4,12,20].map(x=>'<circle cx="'+x+'" cy="12" r="1.9" stroke="none" fill="currentColor"/>').join('')+'</svg>',
  two:icon('M2 5h8v14H2zM14 5h8v14h-8z'),three:icon('M1 5h5v14H1zM9.5 5h5v14h-5zM18 5h5v14h-5z')
}
const pressed=on=>'aria-pressed="'+!!on+'"'
const disabled=off=>off?' disabled':''
const sets={opening:casino,first:foundation,professor:expansion}

// The draft is the only saved state. Closing the collection keeps its filters
// and scroll position until the player leaves this editor.
export function deckEditor(host,{button,print,escape,draft,catalogue,known,matches,fullArtSearch,observeAlbum}){
  const $=s=>host.main.querySelector(s)
  const label=s=>'aria-label="'+escape(s)+'"'
  const cap=k=>available(host.collection,k)
  const tool=(action,id,name)=>button(action,glyph[id]||toolIcon(id),'deckTool',label(name))
  const overview=deckOverview(host,{button,print,escape,label,amount,disabled,pressed,glyph})
  const resize=new ResizeObserver(entries=>{
    for(const {target} of entries)if(target.isConnected)fitSpread(target)
  })
  function remember(e){
    if(e.drawer&&$('.deckTray .album'))e.scroll=$('.deckTray .album').scrollTop
    const view=$('.spreadWindow')
    if(view)e[e.drawer?'miniTop':'deckTop']=view.scrollTop
    if(e.costSuit)e.detailTop=$('.costScroll')?.scrollTop||0
  }
  function byType(list,type){
    return Object.keys(list).filter(k=>cards[k].type===type)
  }
  function amount(k,list){
    return '<b'+(list[k]>cap(k)?' class="short"':'')+'>×'+list[k]+'</b>'
  }
  function preview(e,k){
    const t=host.copy,list=draft().list,bar=$('.projection')
    for(const el of host.main.querySelectorAll('.previewed'))el.classList.remove('previewed')
    const old=$('.previewCopy[aria-pressed=true]')
    old?.setAttribute('aria-pressed','false')
    e.preview=k
    if(!k){bar.innerHTML='';return}
    const item=$('[data-result="'+k+'"]')
    item.classList.add('previewed')
    item.querySelector('.previewCopy').setAttribute('aria-pressed','true')
    $('.deckSpread [data-id="'+k+'"]')?.classList.add('previewed')
    const changed=costChanges(list,k,e.out).map(({s,from,to})=>
      '<span>'+pip(s)+from+glyph.forward+'<b>'+to+'</b></span>').join('')
    const verb=e.out?t.otherCard:t.addCopy
    bar.innerHTML='<div class="budget">'+(changed||escape(cards[k].name))+'</div>'+
      button('insert '+k,(e.out?glyph.swap:glyph.plus)+verb,'commitCopy',label(verb+' '+cards[k].name))
    item.scrollIntoView({block:'nearest',inline:'nearest'})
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
      const maxed=(list[k]||0)>=cap(k),cut=swap&&!e.out
      const action=maxed?'check':swap?'swap':'plus'
      const title=maxed?(cap(k)?t.allInDeck:t.missing):cut?t.swapCard:t.previewCopy
      const qty=(list[k]||0)+' / '+(suits.includes(k)?'∞':state.free?cap(k):owned(state,k))
      return '<div class="catalogueItem" data-result="'+k+'">'+
        button('examine '+k,'<span hidden>'+print(k,full||undefined)+'</span>','sheetCard',label(t.inspect+' '+cards[k].name))+
        button((cut?'insert ':'previewCopy ')+k,glyph[action]+qty,'previewCopy '+action,
          label(title+' '+cards[k].name+' · '+qty)+disabled(maxed)+(cut?'':' '+pressed(false)))+'</div>'
    }).join('')||'<div class="noResult">'+t.noMatches+button('clearQuery',t.resetFilters,'link')+'</div>'
    $('.deckTray .found').textContent=keys.length+' '+(keys.length===1?t.card:t.cards)
    preview(e,null)
    observeAlbum(grid)
    grid.scrollTop=e.scroll
  }
  function show(e,open){
    remember(e)
    if(!open)e.out=null
    e.drawer=open;e.costSuit=null
    render()
    $(open?'[data-do="hideCards"]':'.deckAdd').focus({preventScroll:true})
  }
  function render(){
    const e=host.editing,t=host.copy,d=draft(),list=d.list,c=countList(list)
    if(!e.history)Object.assign(e,{type:'',drawer:false,large:false,history:[],scroll:0})
    resize.disconnect()
    const body=overview(e,list)
    const tray='<section class="deckTray" '+label(t.collection)+'>'+trayTools(e)+
      '<div class="album printAlbum'+(e.large?' largeCards':'')+'"></div><div class="projection" aria-live="polite"></div></section>'
    host.main.innerHTML='<div class="wood"></div><div class="felt"></div><div class="inlay"></div>'+
      '<section class="deckDesk'+(e.drawer?' drawerOpen':'')+'">'+
      '<header>'+tool('deckBack','back',e.drawer?t.close:e.costSuit?t.wholeDeck:t.myDecks)+'<h1>'+escape(d.title)+'</h1><strong class="deckTotal" aria-live="polite">'+c.total+'/60</strong>'+
      (e.history.length?tool('undoDeck','undo',t.undoDeck):'')+tool('deckTools','more',t.menu)+'</header>'+
      body+(e.drawer?tray:'')+'</section>'
    const view=$('.spreadWindow')
    if(view){
      fitSpread(view);resize.observe(view)
      view.scrollTop=(e.drawer?e.miniTop:e.deckTop)||0
    }
    if(e.costSuit){
      const row=$('.contributors'),selected=$('.contributor[aria-pressed=true]')
      if(row&&selected)row.scrollLeft=selected.offsetLeft-(row.clientWidth-selected.offsetWidth)/2
      $('.costScroll').scrollTop=e.detailTop||0
    }
    if(e.drawer){
      filter(e)
      const input=$('.deckTray input')
      input.oninput=()=>{e.query=input.value;e.scroll=0;filter(e)}
      input.onkeydown=event=>{if(event.key==='Enter')input.blur()}
      $('.deckTray select').onchange=event=>choose(e,event.target.value)
      swipe($('.deckTray .album'),step=>{if(step===-1&&e.drawer)show(e,false)})
      if(e.entering&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
        $('.deckTray').animate([{transform:'translateX(100%)'},{transform:'none'}],{duration:265,easing:'cubic-bezier(.24,.79,.18,1)'})
      e.entering=false
    }
    if(e.reveal){
      const target=$('.deckFace[data-id="'+e.reveal+'"]')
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
    e.type=type;e.scroll=0
    if(!e.drawer){e.suit=e.query='';e.entering=true;e.drawer=true}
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
      case 'showCards':e.entering=true;return show(e,true)
      case 'hideCards':case 'wholeDeck':return show(e,false)
      case 'deckBack':return e.drawer||e.costSuit?show(e,false):host.click('backShelf')
      case 'deckTools':return menu(e)
      case 'deckGroup':return choose(e,k)
      case 'deckView':{
        const t=host.copy
        return host.modal('<h2>'+t.deckView+'</h2>'+[t.byType,t.allCopies].map((name,i)=>
          button('setView '+i,name+(i===Number(!!e.expanded)?' ✓':''),'row',pressed(!!i===!!e.expanded))).join(''))
      }
      case 'setView':
        host.dialog.close();e.expanded=k==='1';e.deckTop=0;return render()
      case 'showCosts':case 'costSuit':{
        remember(e)
        const list=draft().list,counts=moveCosts(list)
        e.costSuit=k||costSymbols.find(p=>counts[p])||costSymbols.find(p=>list[p])
        e.source=null;e.detailTop=0;e.drawer=false;e.out=null;return render()
      }
      case 'costSource':
        if(e.source===k)return host.click('deckRead '+k)
        remember(e);e.source=k;return render()
      case 'previewCopy':
        if(!e.drawer||!e.visibleKeys.includes(k)||(draft().list[k]||0)>=cap(k))return
        return preview(e,e.preview===k?null:k)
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
        else{e.set=k;host.dialog.close();e.drawer=true;e.costSuit=null}
        e.scroll=0;return render()
      case 'swapCard':case 'allCuts':return swaps(k,action==='allCuts')
      case 'swapOut':
        host.dialog.close();remember(e)
        e.out=k;e.suit=e.query='';e.costSuit=null;e.type=cards[k].type;e.drawer=true;e.scroll=0
        return render()
    }
    return false
  }
  return {render,click,remember,byType,swaps,disconnect:()=>resize.disconnect()}
}
