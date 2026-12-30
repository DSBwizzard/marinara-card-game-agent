import {advance,body,clamp,confine,shake} from './felt-physics.js'

// The board is redrawn for each public replay frame. Keep motion and pointer
// capture on the permanent host and rebind each chip to its current anchor.
export class TableToys{
  constructor(table){
    this.table=table
    this.chips=[[],[]]
    this.loose=[]
    const root=table.root
    root.addEventListener('pointerdown',e=>this.down(e))
    root.addEventListener('pointermove',e=>this.move(e))
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
      root.addEventListener(type,e=>{
        if(type!=='lostpointercapture'||e.target===root)this.up(e,type!=='pointerup')
      })
    root.addEventListener('click',e=>{
      if(e.target.closest('.stakes,.loosePiece')){
        if(e.detail||!e.target.closest('button[data-do]'))e.stopImmediatePropagation()
      }
    },true)
    root.addEventListener('contextmenu',e=>{
      if(e.target.closest('.stakes,.loosePiece'))e.preventDefault()
    })
    this.observer=new ResizeObserver(()=>{
      if(this.board?.isConnected&&(this.w!==root.clientWidth||this.h!==root.clientHeight))this.sync()
    })
  }
  reset(){
    this.cancel()
    this.observer.disconnect()
    cancelAnimationFrame(this.raf)
    this.raf=null
    this.board=null
    this.claims=[]
    this.chips=[[],[]]
    this.clear()
  }
  clear(){
    if(this.drag&&this.drag.b.kind!=='chip')this.cancel()
    for(const b of this.loose)b.el.remove()
    this.loose=[]
    this.lastTap=null
  }
  get all(){return [...this.chips[0],...this.chips[1],...this.loose]}
  // Replays use their own historical counts. Only a live claim removes a
  // physical prize. This also handles skip, reduced motion and multiple KOs.
  queue(action){
    this.claims=action?.events.filter(e=>e.kind==='prize')||[]
  }
  sync(){
    const board=this.table.main.querySelector('.feltTable')
    if(!board)return
    this.board=board
    this.observer.observe(this.table.root)
    const r=board.getBoundingClientRect()
    if(!r.width||!r.height)return
    const sx=r.width/(this.w||r.width),sy=r.height/(this.h||r.height)
    this.w=r.width;this.h=r.height
    for(const b of this.all){
      b.x*=sx;b.y*=sy
    }
    if(this.table.motion?.replay){
      this.cancel()
      return
    }
    for(const [s,sel] of ['.home','.away'].entries()){
      const row=board.querySelector(sel+' .stakes'),group=this.chips[s]
      if(!row)continue
      while(group.length>row.children.length){
        const i=this.claims?.findIndex(e=>e.side===s)??-1
        const index=i>=0?this.claims.splice(i,1)[0].index:group.length-1
        const gone=group.splice(Math.min(group.length-1,index),1)[0]
        if(this.drag?.b===gone)this.cancel()
      }
      const homes=[...row.children]
      for(const el of homes)el.style.transform='none'
      const bounds=homes.map(el=>el.getBoundingClientRect())
      for(const [i,el] of homes.entries()){
        const box=bounds[i],x=box.x+box.width/2-r.x,y=box.y+box.height/2-r.y
        const b=group[i]??=body('chip',x,y,box.width)
        if(!b.moved){b.x=x;b.y=y;b.a=i%2*.28}
        Object.assign(b,{el,w:box.width,h:box.width,ox:x,oy:y,side:s})
        el.classList.toggle('gripped',!!b.held)
      }
    }
    for(const b of this.loose)this.measure(b)
    for(const b of this.all)if(!b.flying)confine(b,this.w,this.h)
    this.paint()
    this.wake()
  }
  measure(b){
    b.w=b.el.offsetWidth;b.h=b.el.offsetHeight
    b.ox=b.w/2;b.oy=b.h/2
    if(b.kind==='pack'){
      const actions=this.board.querySelector('.packActions')
      if(actions)b.floor=actions.offsetTop-4
    }
  }
  add(kind,el,x,y){
    const b=body(kind,x,y,1)
    b.el=el
    el.classList.add('loosePiece')
    this.measure(b)
    this.loose.push(b)
    this.paint()
    return b
  }
  remove(b){
    if(this.drag?.b===b)this.cancel()
    this.loose=this.loose.filter(x=>x!==b)
    b.el.remove()
  }
  paint(){
    for(const b of this.all){
      const lift=b.z||0,scale=1+lift*.42+(b.held ? .078 : 0)
      b.el.style.transform='translate3d('+(b.x-b.ox)+'px,'+(b.y-b.oy-lift*b.h*.6)+'px,0) rotate('+b.a+'rad) scale('+scale+')'
      if(b.kind==='chip'){
        b.el.style.zIndex=b.held?'8':b.pile?String(b.level+1):''
        if(Math.abs(b.x-b.ox)+Math.abs(b.y-b.oy)>1)b.moved=true
      }else if(b.kind==='pack'){
        b.el.style.setProperty('--gloss',clamp(50+Math.sin(b.a)*52+(b.x/this.w-.5)*85,0,100)+'%')
      }
    }
  }
  wake(){
    if(this.raf||!this.board)return
    this.last=performance.now()
    this.raf=requestAnimationFrame(now=>this.tick(now))
  }
  tick(now){
    this.raf=null
    if(!this.board?.isConnected||this.table.motion?.replay)return
    const dt=clamp((now-this.last)/1000,0,.045)
    this.last=now
    const all=this.all
    for(const b of all){
      if(!b.flying)continue
      const t=clamp((now-b.start)/b.duration,0,1)
      const fly=b.flying
      b.x=fly.x+fly.dx*(1-(1-t)**2)
      b.y=fly.y+fly.dy*(1-(1-t)**2)
      b.a=fly.a+fly.da*t
      b.z=Math.sin(Math.PI*t)
      if(t===1){
        b.flying=null;b.z=0
        b.vx=fly.dx*.24;b.vy=fly.dy*.15;b.spin=fly.da*.55
        this.sound('drop')
      }
    }
    advance(all,this.w,this.h,dt,(a,b,speed)=>{
      if(now-(this.clack||0)<55)return
      this.clack=now
      this.sound(a.kind==='chip'||b.kind==='chip'?'chip':'drop',Math.min(1,speed/430))
    })
    this.paint()
    if(all.some(b=>b.flying||b.vx||b.vy||b.spin))this.raf=requestAnimationFrame(t=>this.tick(t))
  }
  down(e){
    if(!e.isPrimary||e.button!==0||this.table.motion?.replay)return
    const el=e.target.closest('.stakes .prizeChip,.loosePiece')
    if(!el)return
    const b=this.all.find(b=>b.el===el)
    if(!b||b.flying)return
    if(this.drag)this.cancel()
    this.unlockAudio()
    const board=this.board.getBoundingClientRect()
    const dx=e.clientX-board.x-b.x,dy=e.clientY-board.y-b.y
    const top=-Math.sin(b.a)*dx+Math.cos(b.a)*dy
    this.drag={b,id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy,board,t:e.timeStamp,
      seam:b.kind==='pack'&&top<-.27*b.h,shake:shake(),strain:0,length:0}
    this.table.root.setPointerCapture(e.pointerId)
    b.vx=b.vy=b.spin=0
    b.held=true
    if(b.kind==='chip'){
      b.lifted=!!b.pile
      b.pile=null
      b.level=0
      // A short hold lifts a chip above its neighbours. A flick stays on
      // the cloth so it can push them around instead.
      this.drag.timer=setTimeout(()=>{
        if(this.drag?.b===b&&this.drag.length<7){
          b.lifted=true
          b.el.classList.add('raisedChip')
        }
      },245)
    }
    el.classList.add('gripped')
    this.paint()
  }
  move(e){
    const d=this.drag
    if(!d||e.pointerId!==d.id)return
    const {b}=d,x=e.clientX-d.x,y=e.clientY-d.y,dt=Math.max(6,e.timeStamp-d.t)
    const dist=Math.hypot(x,y),speed=dist/dt
    d.length+=dist;d.x=e.clientX;d.y=e.clientY;d.t=e.timeStamp
    if(b.kind==='pack'&&d.seam){
      d.cut=(d.cut||0)+x*Math.cos(b.a)+y*Math.sin(b.a)
      d.cross=(d.cross||0)+y*Math.cos(b.a)-x*Math.sin(b.a)
      if(Math.abs(d.cross)<b.h*.14){
        b.el.style.setProperty('--cut',Math.min(1,Math.abs(d.cut)/b.w*1.8))
        if(Math.abs(d.cut)>b.w*.49)this.table.opening.open(b,false)
        return
      }
      d.seam=false
      b.el.style.removeProperty('--cut')
    }
    const limit=Math.min(this.w,this.h)*2.35
    b.vx=clamp(b.vx*.28+720*x/dt,-limit,limit)
    b.vy=clamp(b.vy*.28+720*y/dt,-limit,limit)
    b.x=d.x-d.board.x-d.dx;b.y=d.y-d.board.y-d.dy
    confine(b,this.w,this.h)
    if(b.kind==='pack'){
      const hits=d.shake(speed>.42?x:0,speed>.42?y:0,e.timeStamp,b.w)
      if(hits!==d.strain){
        d.strain=hits
        b.el.dataset.strain=String(hits)
        this.sound('rustle')
      }
      if(hits>=4)return this.table.opening.open(b,true)
    }
    this.paint()
    this.wake()
  }
  cancel(){
    const d=this.drag
    if(!d)return
    this.drag=null
    clearTimeout(d.timer)
    d.b.lifted=false
    d.b.held=false
    d.b.el.classList.remove('gripped','raisedChip')
    d.b.el.style.removeProperty('--cut')
    delete d.b.el.dataset.strain
    if(this.table.root.hasPointerCapture(d.id))this.table.root.releasePointerCapture(d.id)
    this.paint()
  }
  up(e,abort){
    const d=this.drag
    if(!d||e.pointerId!==d.id)return
    const {b}=d,raised=b.lifted
    this.cancel()
    const tap=d.length<9
    if(abort||tap||e.timeStamp-d.t>84||this.table.reduced)b.vx=b.vy=0
    b.spin=clamp((d.dx*b.vy-d.dy*b.vx)/(b.w*b.h)*1.6,-9,9)
    if(!abort&&raised&&!b.vx&&!b.vy){
      const near=this.chips[b.side].filter(c=>c!==b&&!c.vx&&!c.vy&&Math.hypot(c.x-b.x,c.y-b.y)<b.w*.73)
        .sort((a,b)=>(b.level||0)-(a.level||0))[0]
      if(near){
        near.pile??={}
        b.pile=near.pile
        near.level??=0
        b.level=near.level+1
        b.x=near.x+b.w*.19;b.y=near.y-b.h*.25
        confine(b,this.w,this.h)
        this.sound('chip')
      }
    }
    if(!abort&&tap){
      if(b.kind==='chip'&&!this.table.g.result&&!this.table.motion)this.table.click('prizes')
      if(b.kind==='card')this.table.opening.early(b)
      if(b.kind==='pack'){
        if(this.lastTap?.b===b&&e.timeStamp-this.lastTap.t<370)this.table.opening.open(b,false)
        else this.lastTap={b,t:e.timeStamp}
      }
    }
    if(!abort&&b.kind==='foil'&&(tap||Math.hypot(b.vx,b.vy)>220))this.remove(b)
    this.wake()
  }
  unlockAudio(){
    if(this.muted||!globalThis.AudioContext)return
    try{
      this.audio??=new AudioContext()
      if(this.audio.state==='suspended')this.audio.resume().catch(()=>{})
    }catch{}
  }
  sound(kind,strength=1){
    const ctx=this.audio
    if(this.muted||ctx?.state!=='running')return
    const [duration,freq,volume]={
      chip:[.048,2400,.094],rustle:[.115,4800,.06],tear:[.28,3400,.12],
      drop:[.135,410,.16],burst:[.4,1280,.24],flip:[.09,1900,.08]
    }[kind]
    const n=Math.ceil(ctx.sampleRate*duration),buffer=ctx.createBuffer(1,n,ctx.sampleRate)
    const samples=buffer.getChannelData(0)
    for(let i=0;i<n;i++)samples[i]=(Math.random()*2-1)*Math.exp(-4*i/n)*(kind==='rustle'||kind==='tear'?Math.sin(i*.002)**4:1)
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=kind==='chip'?3:.58
    gain.gain.value=volume*strength
    source.buffer=buffer
    source.connect(filter).connect(gain).connect(ctx.destination)
    source.start()
  }
  stop(){
    this.reset()
    this.audio?.close().catch(()=>{})
    this.audio=null
  }
}
