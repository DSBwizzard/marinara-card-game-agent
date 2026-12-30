import {cards,foundation,expansion} from './cards.js'
import {owned} from './collection.js'
import {hasFullArt,rarity} from './rarity.js'
import {pageKeys,pages,progress,discovered} from './discovery.js'

const first=pageKeys(foundation),second=pageKeys(expansion)
export function albumView(host,{button,print,escape,matches}){
  const state=host.collection
  const visible=k=>state.free||discovered(state,k)
  let width=0
  const observer=new ResizeObserver(()=>{
    if(host.editing?.browse==='catalogue'&&(width>=760)!==(host.root.clientWidth>=760))render()
  })
  function render(){
    const e=host.editing,t=host.copy
    const set=e.section||'recent'
    const sections={recent:t.recent,first:foundation,professor:expansion,pinned:t.pinned,foils:t.fullArt}
    const selected=set==='first'?first:set==='professor'?second:null
    const keys=selected||(set==='foils'?(state.free?pages.filter(hasFullArt):state.foils):
      set==='pinned'?state.pinned:state.free?pages:state.recent)
    const menu=Object.entries(sections).map(([id,label])=>'<option value="'+id+'" '+(id===set?'selected':'')+'>'+label+'</option>').join('')
    width=host.root.clientWidth
    const wide=width>=760,size=wide?18:6
    const head=state.free?t.free:selected?progress(state,sections[set])+'/125':t.collection
    host.main.innerHTML='<section class="journal">'+
      '<header>'+button('exitBrowse','‹ '+t.done,'link')+'<b>'+head+'</b>'+button('shelf',t.myDecks+' ›','link')+'</header>'+
      '<div class="albumTools"><select aria-label="'+t.collection+'">'+menu+'</select>'+
      '<input type="search" aria-label="'+t.search+'" maxlength="90" placeholder="'+t.find+'" value="'+escape(e.query)+'">'+
      button('albumFilters','☷','refine', 'aria-label="'+t.filters+'" aria-pressed="'+!!(e.type||e.suit||e.tier||e.onlyOwned)+'"')+'</div>'+
      '<div class="binding"></div><footer></footer></section>'
    observer.observe(host.main)
    const node=host.main.querySelector('.journal'),cover=node.querySelector('.binding')
    const leaf=k=>{
      if(!k)return '<i class="sleeve vacant"></i>'
      if(!visible(k))return '<i class="sleeve unknown">№ '+String(selected.indexOf(k)+1).padStart(3,'0')+'</i>'
      const full=set==='foils'||undefined,n=full?state.fullArt[k]||0:owned(state,k)
      const number=n===Infinity?'∞':n?'×'+n:t.seen
      const label=cards[k].name+(state.free?'':' · '+number)
      return button('examine '+k,print(k,full)+(state.free?'':'<b>'+number+'</b>')+
        (state.pinned.includes(k)?'<i>★</i>':''),'sleeve'+(!n&&!state.free?' unowned':''),'aria-label="'+escape(label)+'"')
    }
    function turn(delta=0){
      const term=e.query.toLowerCase().trim()
      const filtered=term||e.type||e.suit||e.tier||e.onlyOwned
      const result=filtered?keys.filter(k=>visible(k)&&(!term||matches(k,term))&&(!e.type||cards[k].type===e.type)&&
        (!e.tier||rarity(k)===e.tier)&&(!e.suit||cards[k].suit.includes(e.suit))&&(!e.onlyOwned||owned(state,k))):keys
      const count=Math.max(1,Math.ceil(result.length/size))
      e.page=Math.min(count-1,Math.max(0,(e.page||0)+delta))
      const start=e.page*size
      const page=offset=>'<div class="pockets">'+Array.from({length:wide?9:6},(_,i)=>leaf(result[start+offset+i])).join('')+'</div>'
      cover.innerHTML=result.length?page(0)+'<div class="spine"><i></i><i></i><i></i></div>'+(wide?page(9):''):'<p>'+t.noMatches+'</p>'
      node.querySelector('footer').innerHTML=button('turn -1','‹','turn','aria-label="'+t.previousPage+'" '+(e.page?'':'disabled'))+
        '<span>'+(e.page+1)+' / '+count+'</span>'+button('turn 1','›','turn','aria-label="'+t.nextPage+'" '+(e.page+1<count?'':'disabled'))
    }
    node.querySelector('select').onchange=event=>{e.section=event.target.value;e.page=0;e.query='';render()}
    node.querySelector('input').oninput=event=>{e.query=event.target.value;e.page=0;turn()}
    e.turn=turn
    turn()
    let touch
    cover.ontouchstart=event=>{touch=event.touches.length===1?event.touches[0]:null}
    cover.ontouchend=event=>{
      if(!touch)return
      const tip=event.changedTouches[0],dx=tip.clientX-touch.clientX
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(tip.clientY-touch.clientY)*1.5)turn(-Math.sign(dx))
      touch=null
    }
  }
  function filters(){
    const e=host.editing,t=host.copy
    const menu=(key,label,options)=>'<label>'+label+'<select data-field="'+key+'">'+['',...options].map(v=>
      '<option value="'+v+'" '+(e[key]===v?'selected':'')+'>'+(t[v]||v||t.all)+'</option>').join('')+'</select></label>'
    host.modal('<h2>'+t.filters+'</h2><div class="narrow">'+menu('type',t.type,['Character','Equipment','Utility','Ace'])+
      menu('suit',t.allSuits,['♠','♥','♣','♦'])+menu('tier',t.rarityLabel,['Common','Uncommon','Rare','Legendary'])+
      '<label>'+t.owned+'<input type="checkbox" '+(e.onlyOwned?'checked':'')+'></label></div>'+
      button('albumApply',t.done,'gold')+button('albumReset',t.resetFilters,'row'))
  }
  return {filters,render}
}
