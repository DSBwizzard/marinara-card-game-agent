import wrappers from '../assets/boosters.webp'
import {formatLine} from './activities.js'
import {cards,casino,expansion} from './cards.js'
import {back} from './felt.js'
import {rarity} from './rarity.js'
import {rewardSet,firstReward,owned,lossDust,winDust} from './collection.js'
import {escape} from './binder.js'
import {cityIcon} from './city-map.js'

const foil='<span class="foilFront"></span>'
const arc=(el,frames,duration,delay=0)=>el.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'})
const material=(k,full)=>rarity(k)+(full?' premium':'')

// The only input is an already-settled receipt. No game actions, booster rolls
// or save writes are needed to open, skip, inspect or resume an opening.
export class Opening{
  constructor(table,button){
    this.table=table
    this.toys=table.toys
    this.button=button
  }
  get wrappers(){return wrappers}
  get t(){return this.table.copy}
  get quick(){return this.table.reduced}
  fromCounter(){
    const h=this.table,c=h.collection
    const {pack,set,full}=c.shop.receipt
    this.stop()
    this.toys.reset()
    this.game=h.g
    this.purchase=true
    this.receipt={packs:[pack]}
    this.set=set
    this.bonus=[]
    this.rows=pack.map(k=>({k,full:full===k,count:full===k?c.fullArt[k]:owned(c,k)-(c.fullArt[k]||0)}))
    h.main.innerHTML='<div class="feltTable finished"><section class="afterDuel"></section></div>'
    this.layer=h.main.querySelector('.afterDuel')
    this.layer.classList.toggle('openingSet',set===casino)
    this.layer.classList.toggle('professor',set===expansion)
    this.layer.style.setProperty('--wrappers','url("'+wrappers+'")')
    this.toys.sync()
    this.opened=new Set()
    this.stage='result'
    this.toss()
  }
  leaveCounter(){
    this.stop()
    this.toys.reset()
    this.table.binder.render()
  }
  start(){
    this.purchase=false
    const h=this.table,g=this.game=h.g,c=h.collection,t=this.t
    this.toys.cancel()
    const {reason,winner:w,golden}=g.result
    const paid=!c.free&&!g.generated&&!g.practice&&g.terms?.kind!=='trial'
    this.receipt=paid&&w===0&&c.last?.id===g.list?c.last:null
    const dust=h.resultDust??(this.receipt?this.receipt.dust??winDust:paid&&w===1?lossDust:0)
    const board=this.toys.board
    board.classList.add('finished')
    for(const el of h.main.querySelectorAll('nav,.dealer,.timepiece,.fan,.actives,.reserves,.piles,.callout'))el.inert=true
    for(const el of board.querySelectorAll('.stakes'))el.tabIndex=-1
    const layer=this.layer=document.createElement('section')
    layer.className='afterDuel'
    board.append(layer)
    this.opened=new Set()
    this.bonus=[]
    this.rows=[]
    if(this.receipt){
      const {id,packs,fullArt,originalGift}=this.receipt
      this.set=rewardSet(id)
      this.bonus=originalGift?[originalGift]:c.wins[id]===1?firstReward(id):[]
      layer.classList.toggle('openingSet',this.set===casino)
      layer.classList.toggle('professor',this.set===expansion)
      layer.style.setProperty('--wrappers','url("'+wrappers+'")')
      const pending={}
      this.rows=packs.flatMap((p,i)=>p.map(k=>({k,full:fullArt?.[i]===k})))
      for(const item of this.rows.slice().reverse()){
        const {k,full}=item,id=(full?'*':'')+k
        const art=c.fullArt[k]||0
        item.count=(full?art:owned(c,k)-art)-(pending[id]||0)
        pending[id]=(pending[id]||0)+1
      }
      this.rows.push(...this.bonus.map(k=>({k,full:false})))
    }
    this.stage='result'
    const title=w===0?t.won:w===1?t.lost:w===-1?t.drawn:t.noContest
    const gift=this.bonus.length?'<div class="gift"><b>'+t.firstBonus+'</b> · '+escape(cards[this.bonus[0]].name)+
      (this.bonus.length>1?' '+t.andPieces:'')+'<small>'+t.unlocked+'</small></div>':''
    layer.innerHTML='<div class="meeting"><section role="dialog" aria-label="'+title+'" class="invitation outcome">'+
      (golden?h.city.assembled():'<div class="flourish">♦ <i>♠</i> ♦</div>')+
      '<h2>'+title+'</h2><p>'+escape(reason)+'</p>'+(g.terms?'<p>'+formatLine(t,g.terms,g.result)+'</p>':'')+
      (dust?'<div class="payout">'+cityIcon('dust')+' +'+dust+' '+t.dust+'</div>':'')+
      (this.receipt?'<div class="setLine">2 '+this.set+' '+t.boosters+'</div>'+gift+
        this.button('loot toss',t.collectPacks,'gold')+this.button('loot summary',t.revealAll,'link'):h.city.resultLinks())+
      '</section></div>'
    this.focus('.gold,.row')
  }
  focus(selector='.gold'){
    this.layer.querySelector(selector)?.focus({preventScroll:true})
  }
  stop(){
    clearTimeout(this.timer)
    this.purchase=false
    if(this.layer){
      this.layer.remove()
      this.toys.clear()
      this.layer=null
      this.game=null
    }
  }
  wait(ms,fn){
    clearTimeout(this.timer)
    if(this.quick)fn()
    else this.timer=setTimeout(fn,ms)
  }
  back(){
    if(this.layer.querySelector('.showPull'))return this.dismiss()
    if(this.stage==='result')return this.receipt?this.toss():this.table.click(this.table.city.quick?'quick':'dismiss')
    if(this.stage==='summary'&&this.purchase)return this.leaveCounter()
    if(this.stage==='summary')return this.table.click(this.table.city.quick?'quick':'dismiss')
    this.summary()
  }
  act(value){
    const [what,index]=value.split(' '),i=Number(index)
    this.toys.unlockAudio()
    switch(what){
      case 'toss':return this.toss()
      case 'summary':return this.summary()
      case 'unseal':return this.open(this.toys.loose.find(b=>b.kind==='pack'&&(index===undefined||i===b.pack)),false)
      case 'flip':return this.flip(i)
      case 'flipAll':return this.flipAll()
      case 'next':return this.returnToTable()
      case 'inspect':return this.inspect(i)
      case 'dismiss':return this.dismiss()
      case 'counter':return this.leaveCounter()
      case 'collection':
        if(this.purchase){this.leaveCounter();return this.table.click('catalogue')}
        this.table.click(this.table.city.quick?'quick':'dismiss')
        return this.table.click('catalogue')
    }
  }
  footer(){
    const t=this.t
    return '<div class="packActions">'+this.button('loot unseal',t.openPack,'gold')+this.button('loot summary',t.revealAll,'link')+'</div>'
  }
  toss(){
    if(this.stage!=='result'||!this.receipt)return
    const layer=this.layer,board=this.toys
    this.stage='table'
    layer.innerHTML='<div class="loose"></div>'+this.footer()
    this.toys.board.classList.add('withPacks')
    this.loose=layer.querySelector('.loose')
    for(let i=0;i<this.receipt.packs.length;i++){
      this.loose.insertAdjacentHTML('beforeend',this.button('loot unseal '+i,
        '<span class="wrapping">'+foil+'<span class="rip"></span></span>',
        'booster','aria-label="'+this.set+' · '+this.t.pack+' '+(i+1)+'"'))
      const el=this.loose.lastElementChild
      const dir=this.purchase?0:i?1:-1,w=board.w,h=board.h
      const b=board.add('pack',el,w*.5,h*.44)
      b.pack=i
      const tx=w*.5+dir*b.w*.59,ty=h*.448+dir*b.h*.056
      b.a=dir*.115;b.x=tx;b.y=ty
      if(!this.quick){
        const x=tx+dir*b.w*.85,y=-b.h*.62
        b.x=x;b.y=y
        b.start=performance.now()+i*190;b.duration=625
        b.flying={x,y,dx:tx-x,dy:ty-y,a:-dir*.57,da:dir*.69}
      }
    }
    board.paint();board.wake()
    this.focus()
  }
  open(b,feral){
    if(!b||this.stage!=='table')return
    if(b.flying){
      const {x,y,dx,dy,a,da}=b.flying
      Object.assign(b,{x:x+dx,y:y+dy,a:a+da,z:0,flying:null})
      this.toys.paint()
    }
    const toys=this.toys
    toys.cancel()
    this.stage='opening'
    this.current=b.pack
    this.opened.add(b.pack)
    this.up=new Set()
    this.layer.querySelector('.packActions').remove()
    for(const pack of this.layer.querySelectorAll('.booster'))pack.inert=true
    const {x,y,a,w,h}=b
    b.vx=b.vy=b.spin=0
    toys.sound(feral?'burst':'tear')
    this.order=Array.from({length:5},(_,i)=>b.pack*5+i)
    // Shuffle presentation order alone, including the last rarity slot.
    for(let i=4;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[this.order[i],this.order[j]]=[this.order[j],this.order[i]]
    }
    if(!feral&&!this.quick){
      b.el.classList.add('unsealed')
      this.shards(b,1)
    }
    if(feral&&!this.quick)this.shards(b,24)
    this.wait(feral?0:395,()=>{
      toys.remove(b)
      if(this.quick)return this.deal()
      if(!feral){
        this.loose.insertAdjacentHTML('beforeend','<span class="emptyFoil" aria-hidden="true">'+foil+'</span>')
        const foilBody=toys.add('foil',this.loose.lastElementChild,x,y)
        foilBody.vx=-w*2.6;foilBody.vy=h*1.45;foilBody.spin=-4;foilBody.a=a
      }
      const force=Math.min(toys.w,toys.h)
      const theta=Math.random()*.7
      this.order.forEach((index,i)=>{
        const {k,full}=this.rows[index]
        this.loose.insertAdjacentHTML('beforeend',this.button('loot flip '+index,back,'unpacked','aria-label="'+this.t.turnOver+' '+(i+1)+'"'))
        const el=this.loose.lastElementChild
        const card=toys.add('card',el,x,y)
        card.index=index
        const angle=theta+i*Math.PI*.4
        if(feral){
          const speed=force*(1.28+Math.random()*.8)
          card.x+=Math.cos(angle)*card.w*.62
          card.y+=Math.sin(angle)*card.w*.62
          card.vx=Math.cos(angle)*speed;card.vy=Math.sin(angle)*speed
          card.spin=(i%2?-1:1)*(5+Math.random()*6)
          card.a=a+angle*.38
          if(full||cards[k].legendary)el.classList.add('glint')
        }else{
          card.start=performance.now()+i*54;card.duration=420
          card.flying={x,y,dx:toys.w*.5-x+(i-2)*card.w*.67,dy:toys.h*.39-y+Math.abs(i-2)*card.w*.12,a,da:-a+(i-2)*.12}
        }
      })
      toys.wake()
      this.wait(feral?1760:655,()=>this.deal())
    })
  }
  shards(b,count){
    for(let i=0;i<count;i++){
      const scrap=document.createElement('i')
      scrap.className=count===1?'tornLip':'shred'
      scrap.style.left=b.x+'px';scrap.style.top=b.y+'px'
      this.loose.append(scrap)
      const size=b.w,t=Math.PI*2*i/count,d=size*(.7+Math.random()*1.85)
      if(count===1)scrap.innerHTML=foil
      const start='translate(-50%,-50%) rotate('+b.a+'rad)'
      const frames=count===1?[
        {transform:start+' translateY(-700%)'},
        {transform:start+' translate(54%,-1120%) rotate(34deg)',opacity:0}
      ]:[{transform:start},{transform:'translate('+Math.cos(t)*d+'px,'+Math.sin(t)*d+'px) rotate('+i*43+'deg)',opacity:0}]
      arc(scrap,frames,count===1?520:680+Math.random()*410).onfinish=()=>scrap.remove()
    }
  }
  early(b){
    if(this.stage!=='opening'||this.up.has(b.index))return
    this.up.add(b.index)
    b.el.innerHTML=this.face(b.index)
    this.toys.sound('flip')
  }
  face(i){
    const {k,full}=this.rows[i]
    return this.table.print(k,full)+(full?'<i class="foilShine"></i>':'')
  }
  deal(){
    const positions=new Map()
    for(const b of this.toys.loose.filter(b=>b.kind==='card')){
      positions.set(b.index,{r:b.el.getBoundingClientRect(),a:b.a})
      this.toys.remove(b)
    }
    this.stage='deal'
    const t=this.t
    this.loose.inert=true
    this.layer.insertAdjacentHTML('beforeend','<div class="spread"><header><div>'+t.pack+' '+this.opened.size+' / '+this.receipt.packs.length+'</div><h2>'+this.set+'</h2></header>'+
      '<div class="pullLine">'+this.order.map((n,i)=>{
        const c=this.rows[n],lit=c.full||cards[c.k].legendary
        return this.button('loot flip '+n,back,'pull'+(lit?' glint':''),'aria-label="'+t.turnOver+' '+(i+1)+'"')
      }).join('')+'</div><div class="dealActions"></div></div>')
    const els=this.layer.querySelectorAll('.pull')
    els.forEach((el,j)=>{
      const n=this.order[j],origin=positions.get(n)
      if(this.up.has(n))this.reveal(el,n)
      if(!origin||this.quick)return
      const r=el.getBoundingClientRect(),s=origin.r
      const dx=s.x+s.width/2-r.x-r.width/2,dy=s.y+s.height/2-r.y-r.height/2
      arc(el,[{transform:'translate('+dx+'px,'+dy+'px) rotate('+origin.a+'rad) scale(.68)'},{transform:'none'}],460,j*32)
    })
    this.actions()
    this.focus('.pull')
  }
  actions(){
    const t=this.t,done=this.up.size===5,last=this.opened.size===this.receipt.packs.length
    this.layer.querySelector('.dealActions').innerHTML=(done?
      this.button(last?'loot summary':'loot next',last?t.results:t.nextPack,'gold'):
      this.button('loot flipAll',t.flipPack,'gold'))+(done&&last?'':this.button('loot summary',t.results,'link'))
  }
  reveal(el,n){
    const {k,full}=this.rows[n],t=this.t
    el.dataset.do='loot inspect '+n
    el.className='pull faceUp '+material(k,full)
    el.setAttribute('aria-label',cards[k].name+' · '+(full?t.fullArt+' · ':'')+t[rarity(k)])
    el.innerHTML=this.face(n)+'<span class="rarity">'+(full?'✦ ':'')+t[rarity(k)]+'</span>'
  }
  flip(n){
    if(this.stage==='opening'){
      const b=this.toys.loose.find(x=>x.index===n)
      if(b)this.early(b)
      return
    }
    if(this.stage!=='deal'||!this.order.includes(n)||this.up.has(n))return
    const el=this.layer.querySelector('[data-do="loot flip '+n+'"]')
    this.up.add(n)
    this.reveal(el,n)
    this.toys.sound('flip')
    this.actions()
    const {k,full}=this.rows[n]
    if(cards[k].legendary||full)this.inspect(n)
  }
  flipAll(){
    if(this.stage!=='deal')return
    this.toys.sound('flip')
    this.order.forEach((n,i)=>{
      if(this.up.has(n))return
      this.up.add(n)
      const el=this.layer.querySelector('[data-do="loot flip '+n+'"]')
      this.reveal(el,n)
      el.style.animationDelay=i*55+'ms'
    })
    this.actions()
    this.focus()
  }
  inspect(i){
    if(!this.rows[i]||this.layer.querySelector('.showPull'))return
    const {k,full}=this.rows[i],t=this.t
    this.previous=this.table.shadowRoot.activeElement
    this.layer.lastElementChild.inert=true
    this.layer.insertAdjacentHTML('beforeend',this.button('loot dismiss','<span class="closePull">×</span><span class="bigPull">'+
      this.face(i)+'</span><span class="rarity">'+(full?'✦ '+t.fullArt+' · ':'')+t[rarity(k)]+'</span>',
      'showPull '+material(k,full),'aria-label="'+escape(cards[k].name)+' · '+t.close+'"'))
    this.focus('.showPull')
  }
  dismiss(){
    this.layer.querySelector('.showPull')?.remove()
    this.layer.lastElementChild.inert=false
    this.previous?.focus({preventScroll:true})
  }
  returnToTable(){
    if(this.stage!=='deal')return
    this.layer.querySelector('.spread').remove()
    this.stage='table'
    this.loose.inert=false
    for(const el of this.loose.querySelectorAll('.booster'))el.inert=false
    this.layer.insertAdjacentHTML('beforeend',this.footer())
    this.toys.sync()
    this.focus()
  }
  summary(){
    if(!this.receipt)return
    clearTimeout(this.timer)
    this.toys.clear()
    this.stage='summary'
    const t=this.t
    const row=(start,end)=>'<div class="pullRow">'+this.rows.slice(start,end).map(({k,full,count},j)=>
      this.button('loot inspect '+(start+j),this.face(start+j)+(count?'<small class="'+(count===1?'fresh':'')+'">'+(count===1?t.newCopy:'× '+count)+'</small>':''),
        'collected '+material(k,full),'aria-label="'+escape(cards[k].name)+' · '+(full?t.fullArt:t.standard)+'"')).join('')+'</div>'
    this.layer.innerHTML='<div class="receiptView"><div class="receiptBody"><h2>'+this.set+'</h2>'+
      (this.purchase?row(0,5):'<p>'+t.earned+' · +'+(this.receipt.dust??winDust)+' '+t.dust+'</p>'+row(0,5)+row(5,10))+
      (this.bonus.length?'<b>'+t.firstBonus+'</b>'+row(10):'')+
      '<div class="afterLinks">'+(this.purchase?this.button('loot counter',t.shop,'gold'):this.table.city.resultLinks())+this.button('loot collection',t.collection,'link')+'</div></div></div>'
    this.focus()
  }
}
