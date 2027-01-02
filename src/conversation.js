import {escape} from './binder.js'
import {cityIcon} from './city-map.js'
import {sprite} from './scenes.js'
import {guestSprite} from './locals.js'

const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+path+'</svg>'
const pen=svg('<path d="M15.5 5.5 19 9m-16 12 4.9-1.4L21 6.5a2.5 2.5 0 0 0-3.5-3.6L4.3 16Z"/>')
const send=svg('<path d="m4 12 8-8 8 8m-8-8v16"/>')
const stop=svg('<rect fill="currentColor" x="6" y="6" width="12" height="12" rx="2"/>')
const retry=svg('<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>')
const bubble='<svg aria-hidden="true" viewBox="0 0 56 44"><path fill="#fff1c9" stroke="#49301e" stroke-width="1.5" d="M3 17.5C3 7.8 14 2 28 2s25 6 25 16c0 10-12 16-24 16h-3l-11 7 2-9C10 30 3 25 3 17.5Z"/><g fill="#132031" stroke="none"><circle cx="17" cy="18" r="2.6"/><circle cx="28" cy="18" r="2.6"/><circle cx="39" cy="18" r="2.6"/></g></svg>'
const face=(life,id)=>life.locals[id]?guestSprite(life.locals[id]):sprite(id)
const title=name=>'<span class="lineTitle"><strong>'+name+'</strong>'+cityIcon('spade')+'</span>'

export function tableMarker(life,actors){
  return actors.map(id=>'<span class="cameo">'+face(life,id)+'</span>').join('')+bubble
}

// Track the Home tab inside the visual viewport. The keyboard can resize either
// the tab or just the visible window. Keep the pre-focus scale in both cases.
function fit(host,scene){
  const {dialog,root}=host,view=window.visualViewport
  let scale
  function layout(){
    const r=root.getBoundingClientRect()
    const top=Math.max(r.top,view?.offsetTop||0),left=Math.max(r.left,view?.offsetLeft||0)
    const width=Math.min(r.right,(view?.offsetLeft||0)+(view?.width||innerWidth))-left
    const height=Math.min(r.bottom,(view?.offsetTop||0)+(view?.height||innerHeight))-top
    if(width<=0||height<=0)return
    if(!scale||!scene.classList.contains('writing')){
      scale=Math.min(width*.73,height*.57)
      scene.classList.toggle('wide',width>=height*1.2)
    }
    Object.assign(dialog.style,{top:top+'px',left:left+'px',width:width+'px',height:height+'px'})
    scene.style.setProperty('--figure',scale+'px')
  }
  const observer=new ResizeObserver(layout)
  observer.observe(root)
  const targets=[window,view].filter(Boolean)
  for(const target of targets)for(const event of ['resize','scroll'])target.addEventListener(event,layout)
  layout()
  return ()=>{
    observer.disconnect()
    for(const target of targets)for(const event of ['resize','scroll'])target.removeEventListener(event,layout)
    for(const key of ['top','left','width','height'])dialog.style.removeProperty(key)
  }
}

// Split unusually long lines where this phone really wraps. Do this only
// when showing a page, so an interruption can't turn unseen words into memory.
function pageEnd(probe,text){
  const limit=parseFloat(getComputedStyle(probe).lineHeight)*3+.5
  const fits=str=>{
    probe.textContent=str
    return probe.offsetHeight<=limit
  }
  if(fits(text))return text.length
  const letters=Array.from(text)
  let lo=1,hi=letters.length
  while(hi-lo>1){
    const mid=(lo+hi)>>1
    if(fits(letters.slice(0,mid).join('')))lo=mid
    else hi=mid
  }
  const chunk=letters.slice(0,lo).join('')
  const sentence=chunk.match(/^.*[.!?…]["’”]?\s/u)?.[0]
  return sentence?.length||chunk.lastIndexOf(' ')+1||chunk.length
}

export function conversationView(host,s,{actor,label,button,canPlay,onDraft}){
  const {dialog,copy:t}=host,life=host.progress.life
  const speaker=id=>label(actor(id))
  const opponents=s.ids.filter(canPlay)
  const cast=s.ids.map(id=>button('socialMenu '+id,face(life,actor(id)),'participant',
    'aria-label="'+speaker(id)+' · '+t.activities+'"'+(canPlay(id)?'':' disabled'))).join('')
  host.modal('<section class="conversation" data-room="'+s.room+'"><div class="venue"><div class="scenery"></div></div>'+
    '<div class="cast">'+cast+'</div><div class="sceneShade"></div><div class="script"></div>'+
    '<span class="measureLine" aria-hidden="true"></span></section>',false,t.talk)
  const scene=dialog.querySelector('.conversation'),script=scene.querySelector('.script')
  const detach=fit(host,scene)
  const dots='<span role="status" aria-label="'+t.thinking+'" class="waitingDots"><i></i><i></i><i></i></span>'
  const action=(cmd,icon,alt)=>button(cmd,icon,'lineIcon','aria-label="'+alt+'"')
  function controls({writing,draft,waiting,error}){
    if(waiting)return dots+(draft?action('stopChat',stop,t.cancel):'')
    if(error)return '<span role="status">'+error+'</span>'+(draft?button('writeLine',t.edit):'')+
      button('retryLine',retry+t.retryChat)
    if(writing)return '<input maxlength="420" enterkeyhint="send" autocomplete="off" aria-label="'+t.say+
      '" placeholder="'+t.say+'">'+action('sendLine',send,t.send)
    return button('writeLine',pen+'<span>'+escape(draft||t.say)+'</span>','reply')+
      (opponents.length?button('pickDuel',cityIcon('pickup')+t.duel,'chatDuel'):'')
  }
  function draw(state){
    const {menu,writing,waiting,error,draft,line,next,extras}=state
    const player=line?.by==='Player'
    scene.classList.toggle('writing',writing)
    scene.classList.toggle('choosing',!!menu)
    const selected=menu&&menu!=='pick'
    scene.classList.toggle('solo',s.ids.length===1||!!selected)
    scene.querySelectorAll('.participant').forEach((el,i)=>{
      const id=s.ids[i]
      el.classList.toggle('quiet',!!line&&!menu&&!player&&line.by!==state.names[i])
      el.classList.toggle('absent',!!selected&&menu!==id)
      el.disabled=!canPlay(id)||waiting||!!error||!!selected
    })
    if(menu==='pick'){
      script.innerHTML=title(t.duelWith)+'<div class="sceneOptions">'+opponents.map(id=>
        button('socialMenu '+id,speaker(id))).join('')+'</div>'
    }else if(selected){
      script.innerHTML=title(speaker(menu))+'<div class="sceneOptions activities">'+
        button('sitDown '+menu,cityIcon('pickup')+t.duel,'dealNow')+button('seriesMatch '+menu,t.bestThree)+
        (extras?button('moreActivities',svg('<g fill="currentColor" stroke="none"><circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="20" cy="12" r="2"/></g>'),'lineIcon','aria-label="'+t.activities+'"'):'')+'</div>'
    }else{
      const more=next&&!writing&&!waiting&&!error
      const text=line?title(player?t.you:escape(line.by))+'<span class="spoken">'+escape(line.line)+'</span>':''
      const beat=more?button('nextLine',text+'<i class="advanceMark" aria-hidden="true"></i>','beat'):
        '<div class="beat">'+text+'</div>'
      script.innerHTML='<div aria-live="polite">'+beat+'</div><div class="lineControls">'+controls(state)+'</div>'
    }
    if(writing){
      const field=script.querySelector('input'),submit=script.querySelector('[data-do=sendLine]')
      field.value=draft
      field.oninput=()=>{submit.disabled=!field.value.trim();onDraft(field.value)}
      field.oninput()
      field.onkeydown=e=>{
        if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit.click()}
      }
      field.focus({preventScroll:true})
    }
  }
  return {draw,detach,page:text=>pageEnd(scene.querySelector('.measureLine'),text)}
}
