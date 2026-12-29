// Keep all hit testing in viewport coordinates. The host can resize the table
// independently of the window, including while a player is choosing a target.
function targetAt(table,x,y){
  for(const el of table.main.querySelectorAll('.slot.target')){
    const r=el.getBoundingClientRect()
    if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return el
  }
}

export function arrow(x,y,tx,ty,soft){
  const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy)
  if(len<18)return ''
  const bend=Math.min(35,len*.18)*(dx<0?1:-1)
  const cx=x+dx*.5-dy/len*bend,cy=y+dy*.5+dx/len*bend
  // With a narrow gap between ranks, approach the card from below rather
  // than crossing the source's HP number or pointing along the target edge.
  const across=Math.abs(dx)>Math.abs(dy)*1.3&&Math.abs(dy)>12
  const ex=across?tx-Math.sign(dx)*Math.abs(dy)*.25:cx
  const ey=across?ty-dy*.58:cy
  const angle=Math.atan2(ty-ey,tx-ex)*180/Math.PI
  const curve=across?'C'+x+' '+(y+dy*.78)+' '+ex+' '+ey:'Q'+cx+' '+cy
  const path='M'+x+' '+y+' '+curve+' '+tx+' '+ty
  return `<g class="${soft?'branch':'trail'}">
    <path d="${path}" stroke="#472911" stroke-width="5"/>
    <path d="${path}" stroke="#dea047" stroke-width="3.5"/>
    <path d="${path}" stroke="#fff7bb" stroke-width="1.6"/>
    <path transform="translate(${tx} ${ty}) rotate(${angle})" d="M3 0 -12 -6 -9 0 -12 6Z"
      fill="#ffdf85" stroke="#6f4212" stroke-width="1.5"/>
    <circle cx="${x}" cy="${y}" r="4" fill="#fffadc" stroke="#d49946" stroke-width="2"/>
  </g>`
}

export function paintAim(table,point){
  const board=table.main.querySelector('.aiming')
  if(!board||!table.pick)return
  const r=board.getBoundingClientRect()
  const source=board.querySelector('.slot.source,.leaf.lifted .paperLeaf')
  const targets=[...board.querySelectorAll('.slot.target')]
  const over=point&&targetAt(table,point.clientX,point.clientY)
  for(const t of targets){
    t.classList.toggle('aimed',over===t)
    const bar=t.querySelector('.forecast')&&t.querySelector('.liveStats>rect:last-of-type')
    if(bar&&!bar.classList.contains('remaining')){
      const hit=table.pick.targets.find(v=>t.dataset.slot===v.side+'-'+v.slot).value
      const current=table.g.players[1].b[t.dataset.slot.split('-')[1]].hp
      const loss=bar.cloneNode()
      loss.setAttribute('fill','#ff624b')
      bar.before(loss)
      bar.classList.add('remaining')
      bar.style.setProperty('--loss',100*(1-Math.min(current,hit.left)/current)+'%')
    }
  }
  if(!source)return
  const s=source.getBoundingClientRect(),x=s.left+s.width/2-r.left
  const down=source.matches('.slot')&&!table.pick.attack&&targets[0]?.getBoundingClientRect().top>s.bottom
  const y=(down?s.bottom:s.top)-r.top
  let svg=board.querySelector('.aimLine')
  if(!svg){
    svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('class','aimLine')
    svg.setAttribute('aria-hidden','true')
    board.append(svg)
  }
  // Stop at the rim so the arrow never hides the damage or card text.
  const ends=over&&!table.pick.all?[over]:targets
  svg.innerHTML=point&&!over&&!table.pick.all?arrow(x,y,point.clientX-r.left,point.clientY-r.top,false):
    ends.map(t=>{
      if(t===source)return ''
      const b=t.getBoundingClientRect()
      if(source.matches('.slot')&&Math.abs(b.top-s.top)<s.height*.25){
        const left=b.left<s.left
        return arrow((left?s.left:s.right)-r.left,y+s.height*.48,
          (left?b.right+4:b.left-4)-r.left,y+s.height*.48,false)
      }
      const tx=b.left+b.width/2-r.left,above=b.top+b.height/2-r.top<y
      const ty=(above?b.bottom:b.top)-r.top+(above?4:-4)
      return arrow(x,y,tx,ty,!over&&targets.length>1&&!table.pick.all)
    }).join('')
}

const leafSelector='.mine .leaf,.browseLeaf,.inHand'
function cleanPrint(table,el){
  if(el.dataset.slot){
    const [s,i]=el.dataset.slot.split('-')
    const u=table.g.players[s].b[i]
    if(u&&!el.disabled)table.showPrint(u.key)
  }else if(el.dataset.key)table.showPrint(el.dataset.key)
}

// A gesture only chooses an existing legal action. slot() still owns costs,
// second targets and choices, just as it does for taps and keyboard input.
export function bindTableInput(table){
  const {root,dialog}=table
  let press,suppress=false
  const resize=new ResizeObserver(()=>paintAim(table))
  resize.observe(table.main)
  // A drag can replace the element under the finger. Keep the browser from
  // interpreting that same touch as a flick and dropping the next tap.
  const preventFlick=e=>{
    if(e.cancelable&&e.touches.length===1&&suppress)e.preventDefault()
  }
  root.addEventListener('click',e=>{
    if(suppress&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
  },true)
  root.addEventListener('touchend',e=>{
    if(suppress&&e.cancelable)e.preventDefault()
  },{passive:false})
  root.addEventListener('contextmenu',e=>{
    if(table.motion){e.preventDefault();return}
    const el=e.target.closest(leafSelector+',.slot')
    if(!el)return
    e.preventDefault()
    if(!press&&!suppress)cleanPrint(table,el)
  })
  root.addEventListener('keydown',e=>{
    if(table.motion)return
    if(e.key==='Escape'&&press)finish(e,true)
    const el=e.target.closest(leafSelector)
    if(el&&e.key==='ArrowUp'){
      e.preventDefault()
      cleanPrint(table,el)
    }
    if(dialog.open&&dialog.querySelector('.handView')&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      const i=table.handIndex+(e.key==='ArrowLeft'?-1:1)
      table.selectHand(i)
      dialog.querySelector('.browseLeaf[aria-pressed=true]')?.focus({preventScroll:true})
    }
  },true)
  root.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return
    if(press)finish(e,true)
    suppress=false
    if(table.motion)return
    if(e.button!==0)return
    const el=e.target.closest(leafSelector+',.slot,.printedMove,.cardCommand')
    if(!el||el.disabled)return
    const hand=el.matches(leafSelector)
    const action=el.dataset.do
    const canAim=/^(move|swap|bet|checkout) /.test(action)
    if(!hand&&!el.dataset.slot&&!canAim)return
    const p=press={el,hand,action,canAim,index:Number(el.dataset.index),x:e.clientX,y:e.clientY,id:e.pointerId}
    if(e.pointerType==='touch')el.addEventListener('touchmove',preventFlick,{passive:false})
    if(hand||el.dataset.slot)p.timer=setTimeout(()=>{
      if(!el.isConnected)return
      suppress=true
      p.mode='held'
      cleanPrint(table,el)
    },470)
  })
  function browse(p,x){
    if(!dialog.open)table.openHand(p.index)
    const fan=dialog.querySelector('.wideFan')
    if(!fan)return
    const first=fan.firstElementChild.getBoundingClientRect()
    const last=fan.lastElementChild.getBoundingClientRect()
    const start=first.x+first.width/2,end=last.x+last.width/2
    const index=Math.round(Math.max(0,Math.min(1,(x-start)/Math.max(1,end-start)))*(fan.children.length-1))
    if(index!==table.handIndex)table.selectHand(index)
    p.index=index
    p.mode='browse'
  }
  function lift(p){
    const key=table.g.players[0].hand[p.index]
    const move=!table.g.side&&table.moves.find(a=>a.key===key)
    if(!move||move.to==null||move.tag){
      if(!dialog.open)table.openHand(p.index)
      p.mode='held'
      return
    }
    if(table.pick)table.clear()
    table.handIndex=p.index
    table.target(key)
    if(!table.pick)return
    const board=table.main.querySelector('.aiming')
    board.insertAdjacentHTML('beforeend','<span class="carry" aria-hidden="true">'+table.tableCard(key)+'</span>')
    p.carry=board.lastElementChild
    p.mode='aim'
  }
  root.addEventListener('pointermove',e=>{
    const p=press
    if(!p){
      if(table.pick&&!dialog.open&&e.pointerType==='mouse'){
        const over=e.target.closest('.slot.target')
        if(over!==table.main.querySelector('.aimed'))paintAim(table,over?e:null)
      }
      return
    }
    if(e.pointerId!==p.id||p.mode==='held')return
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    if(!p.mode){
      if(Math.hypot(dx,dy)<10)return
      clearTimeout(p.timer)
      if(!p.el.isConnected)return
      if(!p.hand&&!p.canAim&&!p.el.matches('.source,.target'))return
      root.setPointerCapture(e.pointerId)
      suppress=true
      if(p.hand){
        if(!p.el.matches('.inHand')&&Math.abs(dx)>Math.abs(dy))browse(p,e.clientX)
        else lift(p)
      }else{
        if(p.canAim)table.click(p.action)
        p.mode=table.pick?'aim':'held'
      }
    }
    if(p.mode==='browse'){
      if(dy<-52)lift(p)
      else browse(p,e.clientX)
    }
    if(p.mode!=='aim')return
    if(p.carry){
      const r=table.main.getBoundingClientRect()
      p.carry.style.left=(e.clientX-r.x)+'px'
      p.carry.style.top=(e.clientY-r.y)+'px'
    }
    paintAim(table,e)
  })
  function finish(e,cancel=false){
    const p=press
    if(!p)return
    clearTimeout(p.timer)
    p.el.removeEventListener('touchmove',preventFlick)
    press=null
    if(p.mode!=='aim')return
    p.carry?.remove()
    const target=!cancel&&targetAt(table,e.clientX,e.clientY)
    if(target)return table.slot(...target.dataset.slot.split('-').map(Number))
    table.clear()
    if(!cancel&&p.hand&&p.y-e.clientY>36&&p.y-e.clientY<85&&!p.el.matches('.inHand'))table.openHand(p.index)
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,e=>{
    if(press?.id===e.pointerId&&(type!=='lostpointercapture'||e.target===root))finish(e,type!=='pointerup')
  })
}
