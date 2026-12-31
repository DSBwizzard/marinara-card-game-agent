import {cards,golden} from './cards.js'
import {back,printedRows} from './felt.js'
import {arrow} from './table-input.js'

const half=s=>s?'.away':'.home'
const hand=s=>s?'.oppo':'.mine'
const slot=at=>'[data-slot="'+at+'"]'
const gold='#ffd777',mint='#6df5b4',ruby='#ff7860',violet='#d78aff'
const ease='cubic-bezier(.24,.74,.26,1)'
const cancel=Symbol('cancel')
const suit=key=>cards[key]?.suit||key
const atSlot=(side,index)=>side+'-'+index
const chip='<i class="prizeChip"><i></i></i>'
const colors={Empowered:gold,Protected:'#74d9ff',Vulnerable:ruby,Weakened:'#c6c5be',
  Regenerating:mint,Poisoned:violet,Locked:'#cbd9e4',Confused:'#f0bdff'}
const motifs={
  Empowered:'M32 2 17 35h12l-1 23 19-35H34Z',
  Protected:'M30 5 51 13v15Q48 45 30 55 12 45 9 28V13Z M20 29l7 7 14-16',
  Regenerating:'M24 8h12v16h16v12H36v16H24V36H8V24h16Z',
  Poisoned:'M30 4Q49 26 49 36a19 19 0 1 1-38 0Q11 26 30 4Z M20 37q1 7 8 8',
  Locked:'M16 26V17a14 14 0 1 1 28 0v9M9 26h42v28H9Z M30 36v9',
  Weakened:'M12 15 30 32 48 15 M12 30 30 47 48 30',
  Vulnerable:'M34 1 20 24l15 1-10 13 8 1-6 20M24 20 6 12m26 19 20 14',
  Confused:'M18 18a12 12 0 1 1 19 10q-7 4-7 12m0 8v3'
}
const badge=tag=>'<svg viewBox="0 0 60 60" class="sigil"><path d="'+motifs[tag]+'"/></svg>'
const transform=(x,y,scale=1,angle=0)=>'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+scale+')'

// Give the opponent's finished action time to register before the next one starts.
const actionGap=375, stillTime=1200
export function opponentDelay(fast,reduced){
  return reduced?(fast?240:stillTime):(fast?65:actionGap)
}

// Static feedback for reduced motion. Keep the final board immediately playable.
export function showStill(main,events,opponent=false){
  const ms=opponent?stillTime:950
  const later=new Map()
  for(const e of events){
    if(e.label&&e.at)later.set(e.at,e.label)
    if(e.at&&['ace','place','equip','trigger'].includes(e.kind)){
      const el=main.querySelector(slot(e.at))
      el?.classList.add('justPlayed')
      setTimeout(()=>el?.classList.remove('justPlayed'),ms)
    }
    for(const item of e.items||[]){
      const {amount,at}=item
      later.set(at,e.kind==='ko'?'KO':item.tag||((e.kind==='damage'?'−':'+')+amount))
    }
  }
  for(const [at,label] of later){
    const el=main.querySelector(slot(at))
    if(!el)continue
    const text=document.createElement('span')
    text.className='stillCue'
    text.textContent=label
    el.append(text)
    setTimeout(()=>text.remove(),ms)
  }
}

// The committed game and its input controls stay separate from the playback
// surface. Both use the same Pinstripe markup and responsive slot geometry.
export class TableMotion{
  constructor(table,replay){
    this.table=table
    this.replay=replay
    this.reduced=table.reduced
    this.animations=new Set()
    this.scroll=table.main.querySelector('.mine')?.scrollLeft||0
  }
  get speed(){
    if(this.table.stats.fast&&!this.replay)return .51
    return this.opponent?1.25:1
  }
  async play(actions){
    const {table,replay}=this,t=table.copy
    const menu=table.main.querySelector('nav [data-do=menu]')?.outerHTML||''
    // Keep the current instruction until the action finishes on screen.
    const coaching=table.main.querySelector('.lessonBar')?.outerHTML||''
    table.main.innerHTML=coaching+`<nav>${menu}${table.fullMarkup}</nav><div class="feltTable motion">
      <div class="wood"></div><div class="welt"></div><div class="felt"><div class="marking"></div></div><div class="inlay"></div>
      <div class="positions"></div>
      <div class="dealer"><button class="go advance" aria-label="${replay?t.stopReplay:t.skipAction}">${replay?'×':'»'}</button></div>
      <button class="timepiece" aria-label="${t.history}"><svg viewBox="0 0 24 24"><path d="M3 4v6h6M4 10a8.5 8.5 0 1 1 2 8m6-11v5l3 2"/></svg></button>
      <div class="effects"></div><span class="narration" aria-live="polite"></span></div>`
    this.board=table.main.querySelector('.motion')
    this.layer=this.el('.effects')
    const rect=this.board.getBoundingClientRect()
    this.w=rect.width
    this.h=rect.height
    try{
      for(const [index,{before,events}] of actions.entries()){
        // Live actions use the table's scheduler. Replay needs its own skippable pause.
        if(replay&&index)await this.wait(actionGap/this.speed)
        this.opponent=replay||before.side===1
        this.show(before)
        this.move=null
        for(const event of events){
          if(this.stopped)throw cancel
          this.board.dataset.event=event.kind
          this.el('.narration').textContent=event.label||cards[event.key]?.name||event.items?.map(i=>i.tag||i.amount||'KO').join(', ')||''
          if(this.reduced){
            this.show(event.frame)
            showStill(this.board,[event])
            await this.wait(510)
          }else{
            await this.run(event)
            this.layer.replaceChildren()
            this.show(event.frame)
          }
        }
      }
    }catch(error){if(error!==cancel)throw error}
  }
  stop(){
    this.stopped=true
    for(const anim of this.animations)anim.cancel()
    this.animations.clear()
  }
  pause(){
    this.paused=true
    for(const a of this.animations)a.pause()
  }
  resume(){
    this.paused=false
    for(const a of this.animations)a.play()
  }
  inspect(target){
    if(target.closest('.advance'))return this.stop()
    if(target.closest('.timepiece'))return this.table.click('history')
    if(target.closest('[data-do=menu]'))return this.table.menu()
    if(target.closest('[data-do=full]'))return
    const card=target.closest('[data-inspect]')||target.closest('.printFace,.mine .leaf,.slot,.grave')
    if(!card)return
    const pos=card.closest('.slot')?.dataset.slot
    const unit=pos&&this.frame.players[pos[0]].b[pos[2]]
    const pile=card.closest('.grave')
    const key=card.dataset.inspect||card.dataset.card||card.dataset.key||
      (target.closest('.tucked')?unit?.gear:unit?.key)||(pile&&this.frame.players[pile.closest('.away')?1:0].discard.at(-1))
    if(key)this.table.showPrint(key)
  }
  show(frame){
    this.frame=frame
    this.el('.positions').innerHTML=this.table.layout(frame)
    this.table.toys.sync()
    if(this.utility){
      const {key,side}=this.utility,pile=this.el(half(side)+' .grave')
      pile.classList.remove('space')
      pile.innerHTML=this.table.tableCard(key)+'<b>'+(frame.players[side].discard.length+1)+'</b>'
      this.highlight(pile)
    }
    this.el('.mine').scrollLeft=this.scroll
  }
  el(selector){return this.board.querySelector(selector)}
  point(el){
    const b=this.board.getBoundingClientRect(),r=el.getBoundingClientRect()
    return {x:r.left+r.width/2-b.left,y:r.top+r.height/2-b.top,w:r.width,h:r.height}
  }
  handPoint(s){
    const r=this.point(this.el(hand(s)))
    return {...r,y:s?0:this.h*.94,x:r.x||this.w/2}
  }
  item(cls,pos,html='',key){
    const el=document.createElement('span')
    el.className=cls
    el.style.left=pos.x+'px'
    el.style.top=pos.y+'px'
    if(key)el.dataset.inspect=key
    if(html)el.innerHTML=html
    this.layer.append(el)
    return el
  }
  anim(el,frames,ms,delay=0,easing=ease){
    if(!el||this.stopped)return
    const a=el.animate(frames,{duration:ms*this.speed,delay:delay*this.speed,easing,fill:'both'})
    this.animations.add(a)
    if(this.paused)a.pause()
    return a
  }
  async wait(ms){
    if(this.stopped)throw cancel
    const a=this.anim(this.layer,[{},{}],ms)
    try{await a.finished}catch{throw cancel}
    if(this.stopped)throw cancel
    for(const animation of this.animations){
      if(animation.playState==='finished')this.animations.delete(animation)
    }
  }
  highlight(el,color=gold){
    if(!el)return
    el.classList.add('lit')
    el.style.setProperty('--accent',color)
  }
  spark(p,color=gold,n=12,radius=44,delay=0){
    for(let i=0;i<n;i++){
      const theta=2*Math.PI*i/n,dist=radius*(.54+(i*7%11)*.049)
      const dot=this.item(i%3?'mote':'mote star',p)
      dot.style.color=color
      const path=f=>transform(Math.cos(theta)*dist*f,Math.sin(theta)*dist*f,f>1 ? .2 : 1,theta*57+f*60)
      this.anim(dot,[{opacity:0,transform:path(.08)},{opacity:1,offset:.21,transform:path(.48)},{opacity:0,transform:path(1.1)}],400,delay+i%4*12)
    }
  }
  ring(p,color=gold,delay=0){
    const r=this.item('ripple',p)
    r.style.width=Math.max(30,p.w||55)+'px'
    r.style.color=color
    this.anim(r,[{opacity:.95,transform:'scale(.25)'},{opacity:0,transform:'scale(1.52)'}],390,delay)
  }
  label(el,text,key,ms=680,accent=gold){
    const p=this.point(el),top=p.y>this.h*.44
    const node=this.item('moveName',{x:p.x,y:p.y+(top ? .45 : -.34)*p.h},'',key)
    node.textContent=text
    node.style.setProperty('--accent',accent)
    const width=node.offsetWidth
    node.style.left=Math.min(this.w-width/2-6,Math.max(width/2+6,p.x))+'px'
    this.anim(node,[{opacity:0,transform:'translateY(5px) scale(.87)'},{opacity:1,offset:.18,transform:'none'},
      {opacity:1,offset:.88,transform:'none'},{opacity:0,transform:'translateY(-3px)'}],ms,0,'linear')
  }
  line(from,to,color=gold,delay=0){
    if(!to||from===to)return
    const p=this.point(from),q=this.point(to),horizontal=Math.abs(q.y-p.y)<p.h*.5
    const dx=horizontal?Math.sign(q.x-p.x):0,dy=horizontal?0:Math.sign(q.y-p.y)
    const path=arrow(p.x+dx*p.w*.45,p.y+dy*p.h*.46,q.x-dx*(q.w/2+3),q.y-dy*(q.h/2+3),false)
    const line=this.item('castLine',{x:0,y:0},'<svg class="aimLine">'+path+'</svg>')
    for(const part of line.querySelectorAll('path:not([transform])')){
      const len=part.getTotalLength()
      part.style.strokeDasharray=len
      this.anim(part,[{strokeDashoffset:len},{strokeDashoffset:0}],190,delay)
    }
    this.anim(line.querySelector('path[transform]'),[{opacity:0},{opacity:1}],80,delay+135)
    this.highlight(to,color)
  }
  flight(key,start,end,ms,{delay=0,side=0,reveal=false,tilt=0,large=0,hide=false,flip=false}={}){
    const w=large||Math.max(38,Math.min(98,this.h*.108))
    const card=this.item('fly '+half(side).slice(1),start,key?this.table.tableCard(key):back,key)
    card.style.width=w+'px'
    const dx=end.x-start.x,dy=end.y-start.y
    const path=(f,scale,angle=0,lift=0)=>transform(dx*f,dy*f-lift,scale,angle)
    const small=Math.min(1,(start.w||w)/w),finish=(end.w||w)/w
    const frames=[{transform:path(0,small,tilt||-6),opacity:flip?0:1}]
    if(flip){
      const reverse=this.item('fly '+half(side).slice(1),start,back)
      reverse.style.width=w+'px'
      this.anim(reverse,[{transform:path(0,small,-8)},{transform:path(.29,.88,-3)+' rotateY(90deg)'}],ms*.3,delay,'linear')
      frames.push({transform:path(.29,.88,-3)+' rotateY(-90deg)',opacity:0,offset:.29},
        {transform:path(.31,.9,-2)+' rotateY(-80deg)',opacity:1,offset:.31})
    }
    frames.push({transform:path(reveal ? .63 : .52,reveal?1.02:1.12,tilt*.4,-Math.sign(dy)*10),opacity:1,offset:.55},
      {transform:path(1,finish),opacity:hide?0:1})
    this.anim(card,frames,ms,delay,'cubic-bezier(.35,.08,.22,1)')
    return card
  }
  async run(e){
    const {kind,side:s,key,at,from,to}=e
    const source=at&&this.el(slot(at))
    const field=i=>this.el(slot(atSlot(s,i)))
    const pile=type=>this.el(half(s)+' .'+type)
    const deck=()=>this.point(pile('drawPile')),grave=()=>this.point(pile('grave'))
    const origin=()=>{
      const row=this.el(hand(s))
      const leaf=s?row.lastElementChild:kind==='discard'&&e.index!=null?row.children[e.index]:
        [...row.children].find(c=>c.dataset.key===key)
      if(!leaf)return this.handPoint(s)
      const p=this.point(leaf.querySelector('.paperLeaf')||leaf)
      leaf.style.opacity='0'
      return {...p,x:Math.max(20,Math.min(this.w-20,p.x)),y:s?8:Math.min(p.y,this.h-18)}
    }
    switch(kind){
      case 'opening':return
      case 'draw':{
        const dest={...this.handPoint(s),w:Math.min(85,this.h*.11)}
        const ms=e.reveal?640:300
        for(let i=0;i<e.count;i++)this.flight(e.reveal,deck(),{...dest,x:dest.x+(i-(e.count-1)/2)*12},ms,
          {side:s,delay:i*92,tilt:5,flip:!!e.reveal,hide:true})
        return this.wait(ms+92*(e.count-1))
      }
      case 'prize':case 'exchange':{
        const token=pile('stakes').children[e.index||0]
        if(!token)return
        const p=this.point(token),h=this.handPoint(s)
        token.style.visibility='hidden'
        const piece=this.item('counter '+half(s).slice(1),p,chip)
        const dx=(h.x-p.x)*.28,dy=(h.y-p.y)*.27
        this.anim(piece,[{transform:'none'},{transform:transform(dx,dy,1.6,150)+' rotateY(90deg)'}],210)
        this.spark(p)
        this.flight(null,{x:p.x+dx,y:p.y+dy,w:p.w},{...h,w:64},340,{side:s,delay:190,hide:true})
        if(kind==='exchange')this.flight(null,h,p,490,{side:s,delay:50,hide:true})
        return this.wait(540)
      }
      case 'place':case 'ace':case 'equip':case 'transfer':{
        if(!source)return
        const p=this.point(source),royal=!!cards[key].legendary
        const ace=cards[key].type==='Ace',gear=cards[key].type==='Equipment'
        const start=kind==='transfer'?this.point(field(from)):e.recalled||ace&&!e.fromHand?grave():origin()
        const end=ace?{x:p.x-p.w*.47,y:p.y-p.h*.29,w:20}:gear?{...p,y:p.y+p.h*.15}:p
        const ms=royal?780:gear?630:ace?475:540
        this.highlight(source)
        const paper=this.flight(key,start,end,ms,{side:s,flip:!!s&&start.y<20,large:royal?p.w*1.35:0,reveal:true,hide:ace})
        if(gear){
          this.anim(paper,[{clipPath:'inset(0)'},{clipPath:'inset(86% 0 0)'}],ms*.23,ms*.77)
          this.anim(source,[{transform:'none'},{transform:'translateY(-7%)'},{transform:'none'}],ms*.56,ms*.44)
        }
        if(ace){
          const disc=this.item('aceDrop',end,'',key)
          disc.dataset.pip=suit(key)
          disc.textContent=suit(key)
          this.anim(disc,[{transform:'scale(0)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],200,ms-146)
        }
        if(royal)this.ring(p,gold,ms-280)
        this.spark(end,gold,royal?23:8,p.w*(royal?1.15:.45),ms-135)
        return this.wait(ms+70)
      }
      case 'utility':{
        const start=origin()
        const w=Math.min(this.w*.59,this.h*.367,285)
        const p={x:this.w/2,y:this.h*.44,w}
        const veil=this.item('veil',{x:0,y:0})
        this.anim(veil,[{opacity:0},{opacity:.74},{opacity:.74},{opacity:0}],1110)
        const card=this.flight(key,start,p,425,{large:w,side:s,flip:!!s,reveal:true})
        this.anim(card,[{filter:'brightness(1.35)'},{filter:'brightness(1)'}],250,350)
        await this.wait(935)
        const end=grave()
        this.anim(card,[{transform:transform(p.x-start.x,p.y-start.y)},
          {transform:transform(end.x-start.x,end.y-start.y,end.w/w,-5)}],235)
        await this.wait(235)
        this.utility={key,side:s}
        break
      }
      case 'spentUtility':this.utility=null;return
      case 'club':{
        this.flight(e.key,origin(),deck(),560,{side:s,reveal:true})
        return this.wait(640)
      }
      case 'mill':case 'archive':{
        for(const [i,k] of e.keys.entries())this.flight(k,kind==='mill'?deck():grave(),kind==='mill'?grave():deck(),380,
          {side:s,delay:76*i,flip:kind==='mill',tilt:-5})
        return this.wait(380+76*(e.keys.length-1))
      }
      case 'recover':case 'return':{
        const fromSlot=kind==='return'&&field(from)
        const start=fromSlot?this.point(fromSlot.querySelector('.tucked')||fromSlot):grave()
        if(fromSlot&&!e.equipment)fromSlot.style.opacity=0
        this.flight(key,start,{...this.handPoint(s),w:63},450,{side:s,hide:true})
        return this.wait(455)
      }
      case 'discardGear':case 'discard':case 'pay':{
        const gear=source?.querySelector('.tucked')
        const start=kind==='discard'?origin():this.point(kind==='discardGear'&&gear||source?.querySelector('[data-ace="'+key+'"]')||source)
        if(gear&&kind==='discardGear')gear.style.opacity=0
        if(key==='G2'&&source){
          this.sigil(this.point(source),'Protected')
          this.label(source,cards[key].name,key,495,colors.Protected)
        }
        this.flight(key,start,grave(),410,{side:s,tilt:12,delay:120,flip:kind==='discard'&&s===1})
        return this.wait(530)
      }
      case 'promote':case 'swap':{
        const a=field(from),b=field(to),p=this.point(a),q=this.point(b)
        const move=(el,x,y,sign)=>{
          el.style.zIndex=3
          el.parentElement.style.zIndex=sign===1?3:2
          this.anim(el,[{transform:'none'},{transform:transform((y.x-x.x)*.55+sign*26,(y.y-x.y)*.5,1.08,sign*7)},
            {transform:transform(y.x-x.x,y.y-x.y,y.w/x.w)}],515,0,'ease-in-out')
        }
        move(a,p,q,1)
        if(kind==='swap')move(b,q,p,-1)
        return this.wait(520)
      }
      case 'stake':{
        const p=this.point(source),target=this.el(slot(atSlot(1-s,to))),q=this.point(target)
        this.highlight(source)
        this.lightRow(source)
        this.label(source,'Call Your Shot',this.frame.players[s].b[at[2]].key,810)
        this.flight(key,origin(),grave(),410,{side:s,flip:!!s})
        const coin=this.item('wager',p,'2')
        this.line(source,target,gold,330)
        this.anim(coin,[{opacity:0,transform:'scale(.2)'},{opacity:1,transform:transform((q.x-p.x)/2,(q.y-p.y)/2,1.24,180)},
          {opacity:1,transform:transform(q.x-p.x+q.w*.34,q.y-p.y-q.h*.1,.8,360)}],520,290)
        this.spark(q,gold,15,45,675)
        return this.wait(905)
      }
      case 'trigger':{
        const actor=source||pile('grave')
        if(!actor)return
        const p=this.point(actor),win=e.ability==='bet'
        const duration=win?740:550
        this.highlight(actor)
        if(source&&cards[key]?.type==='Character')this.lightRow(source)
        const gear=actor.querySelector('.tucked')
        if(gear&&cards[key]?.type==='Equipment')this.anim(gear,[{transform:'none'},{transform:'translateY(24%)'},{transform:'none'}],duration)
        this.label(actor,e.label,key,duration)
        if(win){
          const coin=this.item('wager',{x:this.w*.5,y:this.h*.436},'2')
          this.anim(coin,[{opacity:0,transform:'scale(.6)'},{opacity:1,offset:.2,transform:'scale(1.3)'},{opacity:0,transform:transform(p.x-this.w*.5,p.y-this.h*.436,.6,360)}],430)
        }
        this.spark(p,gold,win||e.ability==='countdown'?22:9,p.w*.96,win?285:20)
        this.ring(p,gold,win?270:0)
        return this.wait(duration)
      }
      case 'move':{
        this.move=e
        if(!source)return
        const teacher=e.borrow!=null?field(e.borrow):source
        if(teacher!==source){
          this.highlight(teacher)
          this.line(teacher,source)
          this.label(teacher,'Professor’s Privilege',teacher.querySelector('.printFace')?.dataset.card,510)
          await this.wait(525)
          this.layer.replaceChildren()
        }
        this.lightRow(teacher,e.n,e.label)
        this.highlight(source)
        source.classList.add('striking')
        const accent=colors[e.tag]||gold
        const ms=e.attack?585:525
        this.label(source,e.label,e.key,ms,accent)
        for(const id of e.targets)this.line(source,this.el(slot(id)),accent,45)
        const direction=s?1:-1
        const depth=Math.max(7,Math.min(18,source.offsetHeight*.115))
        this.anim(source,[{transform:'none'},{transform:transform(0,-direction*4,1.085),offset:.27},
          {transform:transform(0,-direction*6,1.08),offset:.77},
          {transform:transform(0,direction*depth,1.04)}],ms,0,'linear')
        return this.wait(ms)
      }
      case 'coin':{
        const p=this.point(source),coin=this.item('tossToken',p,e.heads?'♠':'♥')
        coin.classList.toggle('tails',!e.heads)
        this.anim(coin,[{transform:'scale(.25) rotateX(0)'},{transform:'translateY(-55%) rotateX(510deg)'},{transform:'rotateX(1080deg)'}],465)
        this.label(source,e.heads?'Heads':'Tails',null,700)
        return this.wait(710)
      }
      case 'damage':case 'heal':case 'condition':case 'ko':
        return this.impact(e)
      case 'save':{
        const p=this.point(source)
        this.highlight(source,mint)
        this.label(source,cards[key].name,key,735,mint)
        this.ring(p,mint)
        this.spark(p,mint,18)
        this.number(p,e.amount+' HP',mint)
        return this.wait(750)
      }
      case 'revealGolden':case 'golden':{
        const w=Math.min(this.w*.27,this.h*.255),p={x:this.w/2,y:this.h*.485}
        const gap=Math.min(this.w*.306,this.h*.355)
        const rise=Math.min(this.h*.287,w*1.81)
        this.item('veil',{x:0,y:0}).style.opacity=.97
        const rays=this.item('sunburst',p)
        rays.style.width=(4.9*w)+'px'
        this.anim(rays,[{opacity:0,transform:'scale(.25)'},{opacity:.88,offset:.52,transform:'rotate(13deg)'},{opacity:.66,transform:'rotate(32deg) scale(1.16)'}],2660,0,'linear')
        for(const [i,k] of golden.entries()){
          const n=i===0?0:i%2?-1:1
          const end={x:p.x+n*gap,y:p.y+(i===0?0:i<3?-rise:rise),w:i?w:w*1.42}
          const delay=i?(i-1)*135:725
          const paper=this.flight(k,this.handPoint(s),end,570,{side:s,delay,large:end.w,flip:true})
          paper.classList.add('gilded')
          paper.style.zIndex=i?2:4
          paper.firstElementChild.style.rotate=n*(i<3?6:-6)+'deg'
          this.spark(end,gold,17,end.w,delay+450)
        }
        this.ring({...p,w:w*1.85},gold,1190)
        this.spark(p,gold,28,2*w,1320)
        return this.wait(2660)
      }
    }
  }
  lightRow(el,n=null,name){
    const face=el.querySelector('.activeStack>.printFace')
    const row=face&&printedRows(face).find(r=>r.n===n&&(!name||r.name===name))
    if(!row)return
    const light=document.createElement('span')
    light.className='rowLight'
    light.style.cssText='bottom:'+row.bottom+'%;height:'+row.height+'%'
    el.append(light)
  }
  number(p,text,color){
    const n=this.item('hitValue',p)
    n.style.color=color
    n.textContent=text
    this.anim(n,[{opacity:0,transform:'scale(.56)'},{opacity:1,transform:'scale(1.15)',offset:.18},
      {opacity:1,transform:'translateY(-7px)',offset:.76},{opacity:0,transform:'translateY(-22px)'}],495,0,'linear')
  }
  sigil(p,tag){
    if(!motifs[tag])return
    const color=colors[tag]
    if(tag==='Locked'){
      const links=this.item('lockChain',p,'<i></i>'.repeat(9))
      links.style.width=p.w*1.08+'px'
      this.anim(links,[{transform:'scaleX(.12)',opacity:0},{transform:'scaleX(1)',opacity:1,offset:.36},
        {opacity:1,offset:.85},{opacity:0}],510,0,'linear')
    }
    const mark=this.item('markFx '+tag,p,badge(tag))
    mark.style.color=color
    mark.style.width=Math.min(70,p.w*.66)+'px'
    this.anim(mark,[{opacity:0,transform:'scale(.46)'},{opacity:1,transform:'scale(1.08)',offset:.2},
      {opacity:1,transform:'scale(1)',offset:.74},{opacity:0,transform:'translateY(-16px) scale(.7)'}],510)
    this.ring(p,color)
  }
  async impact(e){
    const ko=e.kind==='ko',healing=e.kind==='heal'
    for(const {at,amount,tag,poison,attack} of e.items){
      const el=this.el(slot(at))
      if(!el)continue
      const p=this.point(el)
      if(ko){
        const pile=this.point(this.el(half(Number(at[0]))+' .grave'))
        const stack=el.querySelector('.activeStack')
        if(!stack)continue
        el.parentElement.style.zIndex=4
        for(const [i,c] of [...el.querySelectorAll('.aceChip')].entries()){
          const pt=this.point(c)
          const token=this.item('aceDrop',pt)
          token.dataset.pip=token.textContent=suit(c.dataset.ace)
          c.style.display='none'
          this.anim(token,[{transform:'none'},{transform:transform(28*(i%2?-1:1),-22,.96,85)},
            {opacity:0,transform:transform(pile.x-pt.x,pile.y-pt.y,.45,250)}],540,65)
        }
        this.anim(el,[{transform:'none'},{transform:'rotate(-10deg) translateY(7%)',offset:.36},
          {transform:transform(pile.x-p.x,pile.y-p.y,pile.w/p.w,-4)}],650,0,'ease-in-out')
        this.number(p,'KO','#ffdb96')
        continue
      }
      if(tag){
        this.highlight(el,colors[tag])
        this.sigil(p,tag)
        this.label(el,tag,null,530,colors[tag])
        if(tag==='Weakened')this.anim(el,[{filter:'none'},{filter:'grayscale(1)'},{filter:'none'}],530)
        if(tag==='Poisoned'){
          this.spark(p,violet,12,p.w*.67)
          this.anim(el,[{boxShadow:'inset 0 0 2px #b350ff'},
            {boxShadow:'0 0 13px 5px #9d35c9'},{boxShadow:'0 0 2px 1px #cb77ff'}],490)
        }
        if(tag==='Empowered'){
          const shine=this.item('shine',p)
          shine.style.width=p.w+'px'
          this.anim(shine,[{backgroundPosition:'100% 50%'},{backgroundPosition:'0% 50%'}],490)
          this.spark(p,gold,16,p.w*.71)
        }
        continue
      }
      const color=healing?mint:poison?violet:amount?ruby:colors.Protected
      const strength=amount>=60?1.4:amount>=30?1:.68
      this.highlight(el,color)
      if(attack&&this.move){
        const actor=this.el(slot(this.move.at))
        if(actor)this.anim(actor,[{transform:transform(0,(this.move.side?1:-1)*12,1.035)},{transform:'none'}],235)
      }
      const old=this.frame.players[at[0]].b[at[2]],next=e.frame.players[at[0]].b[at[2]]
      const bar=el.querySelector('.liveStats>rect:last-of-type')
      if(bar&&old?.hp&&next){
        bar.style.transformOrigin='left'
        bar.style.transformBox='fill-box'
        this.anim(bar,[{transform:'scaleX(1)'},{transform:'scaleX('+next.hp/old.hp+')'}],325,50)
      }
      if(healing){
        const beam=this.item('healing',p)
        beam.style.width=p.w+'px'
        this.anim(beam,[{opacity:0,transform:'translateY(35%)'},{opacity:.95},{opacity:0,transform:'translateY(-35%)'}],480)
      }else if(!amount||poison)this.sigil(p,poison?'Poisoned':'Protected')
      else{
        const sign=at[0]==='1'?-1:1
        this.anim(el,[{transform:'none',filter:'brightness(1.85)'},
          {transform:transform(2,sign*9*strength,.96,sign*3),offset:.22},{transform:transform(-2,-sign*2,1,-1),offset:.52},
          {transform:'none',filter:'none'}],325)
        this.spark(p,color,Math.round(12*strength),p.w*.73)
        this.ring(p,color)
      }
      this.number(p,amount?(healing?'+':'−')+amount:'0',amount?'#fff5cd':color)
    }
    await this.wait(ko?675:e.kind==='condition'?540:500)
  }
}
