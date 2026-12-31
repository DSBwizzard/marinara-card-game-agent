import {cards,suits,suitNames,countList} from './cards.js'
import {available,missing,canUse} from './collection.js'
import {costSymbols,moveCosts,costSources,gridFit,spreadKeys,deckTypes} from './deck-costs.js'

export function fitSpread(node){
  const grid=node.querySelector('.deckSpread')
  if(!grid)return
  const view=node.closest('.deckDesk')
  const fit=gridFit(grid.children.length,node.clientWidth-12,node.clientHeight-18,
    view.classList.contains('drawerOpen'),grid.classList.contains('eachCopy'))
  grid.style.gridTemplateColumns='repeat('+fit.columns+','+fit.size+'px)'
  grid.style.gap=fit.rowGap+'px '+fit.gap+'px'
}

export const pip=s=>'<span class="deckPip" data-pip="'+s+'">'+s+'</span>'
const num=(s,n)=>'<span class="suitCount">'+pip(s)+n+'</span>'

export function deckOverview(host,{button,print,escape,label,amount,disabled,pressed,glyph}){
  function slot(k,list,each=false){
    const title=cards[k].name+' · '+host.copy.inDeck+' '+list[k]
    return button('deckRead '+k,print(k)+(each?'':amount(k,list)),'deckFace',
      label(title)+' data-id="'+k+'"')
  }
  function counts(list,compact){
    const t=host.copy,cost=moveCosts(list)
    const used=costSymbols.filter(s=>cost[s]||list[s])
    const total=used.map(s=>button('costSuit '+s,num(s,cost[s]),'',label((suitNames[s]||t.anySuit)+' · '+cost[s]))).join('')||'—'
    const field='<div class="costField onDark'+(used.length>3?' multi':'')+'">'+
      button('showCosts',t.moveCosts+glyph.next,'costLink',disabled(!used.length))+
      '<span class="costNumbers">'+total+'</span></div>'
    const aces=suits.filter(s=>list[s]).map(k=>slot(k,list)).join('')
    return '<div class="aceBand">'+(!compact&&aces?'<div class="acePair">'+aces+'</div>':'')+field+'</div>'
  }
  function detail(e,list){
    const t=host.copy,cost=moveCosts(list),used=costSymbols.filter(s=>cost[s]||list[s])
    const s=e.costSuit
    const sources=costSources(list,s)
    const rows=used.map(p=>button('costSuit '+p,num(p,cost[p])+
      '<b>'+(p==='☆'?t.anySuit:list[p]||0)+'</b>','costTab'+(s===p?'':' onDark'),
      pressed(s===p)+' '+label((suitNames[p]||t.anySuit)+' · '+t.moveCosts+' '+cost[p]+(p==='☆'?'':' · '+t.acesInDeck+' '+(list[p]||0))))).join('')
    const summary='<div class="costBalance"><div><span>'+t.moveCosts+'</span><span>'+t.acesInDeck+'</span></div>'+rows+'</div>'
    if(!sources.length)return summary+'<div class="emptySide">'+t.noMoveCosts+'</div>'
    if(!sources.some(r=>r.key===e.source))e.source=sources[0].key
    const k=e.source,card=cards[k],n=list[k],index=sources.findIndex(r=>r.key===k)
    const strip=sources.map(({key,count})=>button('costSource '+key,
      '<span class="deckFace">'+print(key)+amount(key,list)+'</span>'+num(s,count),
      'contributor onDark',pressed(key===k)+' '+label(cards[key].name+' · '+count+' '+s))).join('')
    const step=(delta,icon,name)=>button('costSource '+sources[(index+delta+sources.length)%sources.length].key,
      icon,'deckTool',label(name)+disabled(sources.length===1))
    const moves=card.moves.map(m=>'<div class="costMove"><span>'+escape(m.kind)+'</span><span>'+
      ([...m.cost].map(pip).join('')||t.freeMove)+'</span></div>').join('')
    const line=(copies,title)=>{
      const value=moveCosts({[k]:copies})
      return '<div class="equation"><span>'+title+'</span><div>'+
        costSymbols.filter(p=>value[p]).map(p=>num(p,value[p])).join('')+'</div></div>'
    }
    const full=countList(list).total===60
    return summary+'<div class="contributors">'+strip+'</div><div class="calcs">'+
      '<div class="calcTitle">'+step(-1,glyph.back,t.prevCard)+button('deckRead '+k,escape(card.name),'sourceName')+
      step(1,glyph.next,t.nextCard)+'</div>'+moves+line(1,t.perCopy)+
      (n>1?line(n,n+' '+t.copies):'')+
      '<div class="change"><div>'+button('minus '+k,glyph.minus,'',label(t.remove+' '+card.name))+
      '<strong>'+n+'</strong>'+button('plus '+k,glyph.plus,'',label(t.add+' '+card.name)+disabled(full||n>=available(host.collection,k)))+'</div>'+
      (full?button('swapOut '+k,glyph.swap+t.otherCard,'tradeSource'):'')+'</div></div>'
  }
  function overview(e,list){
    const t=host.copy,c=countList(list),compact=e.drawer,each=e.expanded&&!compact
    if(e.costSuit&&!moveCosts(list)[e.costSuit]&&!list[e.costSuit])e.costSuit=null
    const short=missing(host.collection,list)
    const status=short?t.missing+' · '+short:c.total===60&&!canUse(host.collection,list)?t.noStarter:''
    const view=e.costSuit?button('wholeDeck',glyph.grid+t.wholeDeck,'viewSelect'):
      button('deckView',(each?glyph.grid+t.allCopies:glyph.sort+t.byType)+glyph.down,'viewSelect')
    const footer='<footer>'+view+button('showCards',glyph.plus+t.addCards,'deckAdd gold')+'</footer>'
    if(e.costSuit)return '<section class="costPage"><div class="costScroll">'+detail(e,list)+'</div>'+footer+'</section>'
    const tabs=deckTypes.map(type=>button('deckGroup '+type,t['deck'+type]+' <strong>'+c[type]+'</strong>')).join('')
    const keys=spreadKeys(list,each)
    if(compact)keys.push(...suits.filter(k=>list[k]))
    const spread=keys.length?'<div class="deckSpread'+(each?' eachCopy':'')+'">'+keys.map(k=>slot(k,list,each)).join('')+'</div>':
      '<div class="emptySide">'+t.emptyType+'</div>'
    return '<section class="wholeDeck">'+(!compact?'<div class="typeTabs">'+tabs+'</div>':'')+
      '<div class="spreadWindow">'+spread+'</div>'+counts(list,compact)+
      (!compact?(status?'<div class="short deckStatus">'+status+'</div>':'')+footer:'')+'</section>'
  }
  return overview
}
