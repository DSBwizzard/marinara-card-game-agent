import {cards,casino,foundation,expansion} from './cards.js'
import {owned} from './collection.js'
import {hasFullArt,rarity} from './rarity.js'
import {pageKeys,pages,progress,discovered} from './discovery.js'

const paths={
  back:'M15 5l-7 7 7 7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
  close:'M6 6l12 12M6 18L18 6',filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z'
}
export const toolIcon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'

export function swipe(surface,step){
  let start
  surface.addEventListener('touchstart',event=>{start=event.touches.length===1?event.touches[0]:null},{passive:true})
  surface.addEventListener('touchcancel',()=>{start=null})
  surface.addEventListener('touchend',event=>{
    if(!start)return
    const tip=event.changedTouches[0],dx=tip.clientX-start.clientX
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(tip.clientY-start.clientY)*1.5)step(-Math.sign(dx))
    start=null
  })
}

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
    const sections={recent:t.recent,opening:casino,first:foundation,professor:expansion,pinned:t.pinned,foils:t.fullArt}
    const selected=set==='opening'?pageKeys(casino):set==='first'?first:set==='professor'?second:null
    const keys=selected||(set==='foils'?(state.free?pages.filter(hasFullArt):state.foils):
      set==='pinned'?state.pinned:state.free?pages:state.recent)
    const menu=Object.entries(sections).map(([id,label])=>'<option value="'+id+'" '+(id===set?'selected':'')+'>'+label+'</option>').join('')
    width=host.root.clientWidth
    const wide=width>=760,size=wide?18:9
    const head=state.free?t.free:selected?progress(state,sections[set])+'/'+selected.length:''
    const tool=(id,name,label,extra='')=>button(id,toolIcon(name),'icon','aria-label="'+label+'" '+extra)
    const applied=!!(e.type||e.suit||e.tier||e.onlyOwned)
    host.main.innerHTML='<section class="journal">'+
      '<header class="albumTools">'+tool('exitBrowse','back',t.done)+
      '<div class="albumSet"><select aria-label="'+t.collection+'">'+menu+'</select></div>'+
      (head?'<b>'+head+'</b>':'')+
      '<input type="search" aria-label="'+t.search+'" maxlength="512" placeholder="'+t.find+'" value="'+escape(e.query)+'">'+
      tool('albumSearch',e.search?'close':'search',e.search?t.close:t.search,'aria-expanded="'+!!e.search+'"')+
      tool('albumFilters','filter',t.filters,'aria-pressed="'+applied+'"')+'</header>'+
      '<div class="binding"></div><footer></footer></section>'
    observer.observe(host.main)
    const node=host.main.querySelector('.journal'),cover=node.querySelector('.binding')
    const search=node.querySelector('input')
    function toggle(open){
      e.search=open
      node.querySelector('.albumTools').classList.toggle('searching',open)
      const toggle=node.querySelector('[data-do="albumSearch"]')
      toggle.setAttribute('aria-expanded',String(open))
      toggle.setAttribute('aria-label',open?t.close:t.search)
      toggle.innerHTML=toolIcon(open?'close':'search')
    }
    toggle(!!e.search)
    e.toggleSearch=()=>{
      toggle(!e.search)
      if(e.search)search.focus()
      else if(e.query){search.value=e.query='';e.page=0;turn()}
    }
    const leaf=k=>{
      if(!k)return '<i class="sleeve vacant"></i>'
      if(!visible(k))return '<i class="sleeve unknown">№ '+String(selected.indexOf(k)+1).padStart(3,'0')+'</i>'
      const full=set==='foils'||undefined,n=full?state.fullArt[k]||0:owned(state,k)
      const number=n===Infinity?'∞':n?'×'+n:t.seen
      const label=cards[k].name+(state.free?'':' · '+number)
      const mark=(state.pinned.includes(k)?'★ ':'')+(n===Infinity?'':number)
      return button('examine '+k,print(k,full)+(state.free||!mark?'':'<b>'+mark+'</b>'),'sleeve'+(!n&&!state.free?' unowned':''),'aria-label="'+escape(label)+'"')
    }
    function turn(delta=0){
      const term=e.query.toLowerCase().trim()
      const filtered=term||e.type||e.suit||e.tier||e.onlyOwned
      const result=filtered?keys.filter(k=>visible(k)&&(!term||matches(k,term))&&(!e.type||cards[k].type===e.type)&&
        (!e.tier||rarity(k)===e.tier)&&(!e.suit||cards[k].suit.includes(e.suit))&&(!e.onlyOwned||owned(state,k))):keys
      e.visibleKeys=result.filter(visible)
      const count=Math.max(1,Math.ceil(result.length/size))
      e.page=Math.min(count-1,Math.max(0,(e.page||0)+delta))
      const start=e.page*size
      const page=offset=>'<div class="pockets">'+Array.from({length:9},(_,i)=>leaf(result[start+offset+i])).join('')+'</div>'
      cover.innerHTML=result.length?page(0)+'<div class="spine"><i></i><i></i><i></i></div>'+(wide?page(9):''):'<p>'+t.noMatches+'</p>'
      node.querySelector('footer').innerHTML='<div class="turns">'+button('turn -1','‹','turn','aria-label="'+t.previousPage+'" '+(e.page?'':'disabled'))+
        '<span>'+(e.page+1)+' / '+count+'</span>'+button('turn 1','›','turn','aria-label="'+t.nextPage+'" '+(e.page+1<count?'':'disabled'))+'</div>'+button('shelf',t.myDecks+' ›','link')
    }
    node.querySelector('select').onchange=event=>{e.section=event.target.value;e.search=false;e.page=0;e.query='';render()}
    node.querySelector('input').oninput=event=>{e.query=event.target.value;e.page=0;turn()}
    e.turn=turn
    turn()
    swipe(cover,turn)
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
  return {filters,render,disconnect:()=>observer.disconnect()}
}
