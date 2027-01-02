import {cards,setOf,casino,expansion} from './cards.js'
import {earned,owned} from './collection.js'
import {price,rarity} from './rarity.js'
import {progress} from './discovery.js'
import {quote,sets,packCost} from './offers.js'
import {visit,order,canBuy,buy,buyPack,reserve} from './counter.js'

export function counterView(host,{button,print}){
  const c=host.collection,s=c.shop
  const item=id=>id==='held'?s.held:id.startsWith('d')?s.desk[+id.slice(1)]:s.stock[+id]
  function render(){
    const t=host.copy
    visit(c)
    host.save()
    const offer=(o,id)=>{
      const {k,full,sold}=o
      const label=sold?(s.held?.k===k?t.reserved:t.sold):quote(o)+' '+t.dust
      const n=full?earned(c,k,true):owned(c,k)
      return button('offer '+id,print(k,full)+'<b>'+label+'</b><small>'+(full?'✦ ':'')+t[rarity(k)]+' · ×'+n+'</small>','stockCard',sold?'disabled':'aria-label="'+cards[k].name+' · '+label+'"')
    }
    const pack=(set,i)=>button('packOffer '+i,'<i class="'+(set===casino?'openingSet':'')+'" style="--setX:'+(set===expansion?'86.7':'13.28')+'%"><span class="foilFront"></span></i><span>'+set+'<small>'+packCost+' '+t.dust+'</small></span>','buyPack')
    const request=sets.map((set,i)=>{
      const n=progress(c,set)
      return n<100||n>=125?'':button('specialOrder '+i,set+' · '+n+'/125','row')
    }).join('')
    host.main.innerHTML='<section class="counter" style="--wrappers:url(&quot;'+host.opening.wrappers+'&quot;)">'+
      '<header>'+button('exitBrowse','‹ '+t.done,'link')+'<h2>'+t.shop+'</h2><b>✦ '+c.dust+'</b></header>'+
      '<div class="counterStock">'+s.stock.map(offer).join('')+'</div>'+
      '<p>'+t.restock+' '+(3-s.played)+' '+t.duelsLeft+'</p>'+
      (s.held?'<div class="hold">'+button('offer held',t.reserved+' · '+cards[s.held.k].name+' · '+quote(s.held)+' '+t.dust,'row')+'</div>':'')+
      '<div class="sealed">'+sets.map(pack).join('')+'</div>'+
      (s.receipt?button('reopenPack',t.lastPurchase,'link'):'')+
      (s.desk.length?'<h3>'+t.chooseOne+'</h3><div class="counterStock desk">'+s.desk.map((o,i)=>offer(o,'d'+i)).join('')+'</div>':
        s.asked!==s.day&&request?'<h3>'+t.ask+'</h3><p>'+t.onceDaily+'</p>'+request:'')+'</section>'
  }
  function click(action,id){
    const t=host.copy
    if(c.free||host.editing?.browse!=='shop')return false
    const o=id&&item(id)
    switch(action){
      case 'specialOrder':
        if(order(c,sets[id]))render()
        return
      case 'offer':{
        if(!o||o.sold)return
        const {k,full}=o,held=o===s.held
        return host.modal('<div class="offerPrint">'+print(k,full)+'</div><p>'+setOf(k)+' · '+t[rarity(k)]+(full?' · '+t.fullArt:'')+' · '+t.owned+' ×'+owned(c,k)+'</p>'+
          button('buyOffer '+id,t.buy+' · '+quote(o)+' '+t.dust+' <s>'+price(k,full).craft+'</s>','gold',canBuy(c,o)&&!host.volatile?'':'disabled')+
          (held||!s.held&&s.stock.includes(o)?button('holdOffer '+id,held?t.release:t.reserve,'row'):''))
      }
      case 'holdOffer':case 'buyOffer':
        if(!host.volatile&&(action==='holdOffer'?reserve(c,o):buy(c,o))){host.dialog.close();render()}
        return
      case 'packOffer':
        return host.modal('<h2>'+sets[id]+'</h2><p>'+t.packInfo+'</p><p>'+t.dust+' · '+c.dust+'</p>'+
          button('buyPack '+id,t.buy+' · '+packCost+' '+t.dust,'gold',c.dust>=packCost&&!host.volatile?'':'disabled'))
      case 'buyPack':
        if(host.volatile||!host.dialog.open||!buyPack(c,sets[id]))return
        host.save()
        host.dialog.close()
        if(!host.volatile)host.opening.fromCounter()
        return
      case 'reopenPack':
        if(s.receipt)host.opening.fromCounter()
        return
      default:return false
    }
  }
  return {click,render}
}
