import {escape} from './binder.js'
import {visitors,venues,haunts} from './visitors.js'
import {appearance,nameOf,bond,persona,tablePair,talkMemory,promise,audience} from './life.js'
import {brief,generate,parseScene,pickModel} from './marinara.js'
import {conversationView,tableMarker} from './conversation.js'

function replyTone(text){
  if(/\b(rematch|challenge|dare|bet|revancha|apuesto)\b/i.test(text))return 'tease'
  if(text.endsWith('?'))return 'advice'
  if(/\b(loser|pathetic|idiot|shut up|tramposo|idiota|perdedor)\b/i.test(text))return 'taunt'
  return 'kind'
}
export function cafeUI(host,{button,label,challenge,propose,when,activities}){
  const state=host.progress,{life,city}=state
  const actor=id=>appearance(id,city.time)
  const canPlay=id=>id!=='L1'&&Object.hasOwn(state.league.people,id)
  let current,request,view,menu='',draft='',error='',writing=false
  const sceneOpen=()=>view&&host.dialog.open&&host.dialog.querySelector('.conversation')
  function cancel(){
    request?.abort()
    request=null
    view?.detach()
    view=null
    menu=draft=error=''
    writing=false
  }
  function marker(room){
    if(state.collection.free)return ''
    const ids=tablePair(state,room)
    if(!ids)return ''
    return button('listenIn',tableMarker(life,ids.map(actor)),'tableChat',
      'aria-label="'+host.copy.talk+' · '+ids.map(id=>label(actor(id))).join(' &amp; ')+'"')
  }
  function draw(){
    const s=current,names=s.ids.map(id=>nameOf(life,actor(id)))
    const pending=draft&&(request||error)
    view.draw({names,menu,writing,draft,error,waiting:!!request,next:!!s.pending.length,
      line:pending?{by:'Player',line:draft}:s.log.at(-1),
      extras:menu&&menu!=='pick'&&activities.select(menu)})
  }
  function back(){
    if(!sceneOpen()||(!menu&&!writing))return false
    menu=''
    writing=false
    draw()
    return true
  }
  function mount(){
    view=conversationView(host,current,{actor,label,button,canPlay,onDraft:text=>{draft=text}})
  }
  function advance(){
    const s=current,item=s.pending[0]
    if(!item)return
    const end=view.page(item.line)
    const spoken={by:item.by,line:item.line.slice(0,end).trim()}
    item.line=item.line.slice(end).trimStart()
    if(!item.line)s.pending.shift()
    s.log=[...s.log,spoken].slice(-30)
    // Reconnect a partial exchange after a reload, without recording an
    // interrupted answer or counting each page as a separate social event.
    const memory=life.conversations.find(m=>m.at===s.time&&m.room===s.room&&m.group===audience(s.ids))
    if(memory&&s.log.some(l=>l.by==='Player'))memory.replies.push(spoken)
    host.save()
    draw()
  }
  function enter(room,ids){
    cancel()
    const slot=ids.length===1?ids[0]:room
    const old=life.scenes[slot]
    // Resume real spoken dialogue from older builds, dropping suggestion data.
    const resume=old?.dialogue===2&&old.time===city.time&&old.room===room&&old.ids.join()===ids.join()
    current=life.scenes[slot]={ids,room,time:city.time,dialogue:2,
      log:resume?old.log:[],pending:resume?old.pending||[]:[]}
    if(room==='hearts')life.visitedCafe=true
    mount()
    if(current.log.length)return draw()
    return speak()
  }
  // Only a player gesture starts a request. A failure never commits a turn.
  async function speak(text=''){
    if(request)return
    const s=current,controller=request=new AbortController(),signal=controller.signal
    const active=()=>request===controller&&host.isConnected&&sceneOpen()&&s===current&&s.time===city.time
    const t=host.copy
    draft=text
    error=''
    writing=false
    draw()
    let result
    try{
      if(!life.connection&&host.capabilityProps?.ui?.pickConnection){
        view.detach()
        view=null
        host.dialog.close()
        try{await pickModel(host)}finally{
          if(request===controller&&host.isConnected&&!host.dialog.open&&!host.g&&s.time===city.time){
            mount()
            draw()
          }
        }
      }
      if(!active())return
      if(!life.connection)throw Error('No model')
      const log=text?[...s.log,{by:'Player',line:text}]:s.log
      const timer=setTimeout(()=>controller.abort('timeout'),45000)
      try{
        const payload=brief(state,{...s,log},host.root.lang||'en')
        const response=await generate(life.connection,payload,signal)
        if(!active())return
        signal.throwIfAborted()
        result=parseScene(response,s.ids.length)
      }finally{clearTimeout(timer)}
    }catch{
      if(!active())return
      error=!life.connection?t.chooseChat:signal.aborted?t.chatTimeout:text?t.sendFailed:t.chatFailed
      request=null
      return draw()
    }
    if(!active())return
    request=null
    draft=''
    if(text){
      s.log.push({by:'Player',line:text})
      talkMemory(state,s.ids,text,replyTone(text),[],s.room)
    }
    s.pending=result.lines.map(({index,text})=>({by:nameOf(life,actor(s.ids[index])),line:text}))
    advance()
  }
  function click(action,k){
    const t=host.copy
    switch(action){
      case 'listenIn':{
        const ids=tablePair(state,city.room)
        if(ids&&!state.collection.free)return enter(city.room,ids)
        return
      }
      case 'coffee':{
        if(state.collection.free||!Object.hasOwn(state.league.people,k)&&k!=='L1')return
        const room=venues.find(v=>visitors(city)[v].includes(k))||haunts[k]?.[0]||'vesper'
        return enter(room,[k])
      }
      case 'nextLine':
        if(sceneOpen()&&!request&&!writing&&!error&&!menu)return advance()
        return
      case 'writeLine':
        if(!sceneOpen()||request||menu)return
        writing=true
        error=''
        return draw()
      case 'sendLine':
        if(sceneOpen()&&writing&&draft.trim())return speak(draft.trim().slice(0,420))
        return
      case 'retryLine':
        if(sceneOpen()&&error)return speak(draft)
        return
      case 'changeVoice':
        if(!host.dialog.open||!host.dialog.querySelector('[data-do=changeVoice]'))return
        host.dialog.close()
        return pickModel(host).catch(()=>false).then(()=>{
          if(host.isConnected&&!host.g&&!host.dialog.open&&host.progress===state)host.menu()
        })
      case 'stopChat':
        if(!sceneOpen()||!request||!draft)return
        request.abort()
        request=null
        writing=true
        return draw()
      case 'pickDuel':case 'socialMenu':{
        if(!sceneOpen()||request||error)return
        if(writing)return back()
        const ids=current.ids.filter(canPlay)
        if(!ids.length||k&&!ids.includes(k))return
        menu=k||(ids.length===1?ids[0]:'pick')
        return draw()
      }
      case 'moreActivities':{
        if(!sceneOpen()||!canPlay(menu))return
        const id=menu
        cancel()
        return activities.more(id)
      }
      case 'promise':{
        if(!Object.hasOwn(state.league.people,k)||!host.dialog.querySelector('.activities'))return
        const room=venues.find(v=>visitors(city)[v].includes(k))
        if(room&&promise(state,k,room,propose(k).options[0])){
          host.save()
          return host.modal('<h2>'+label(k)+'</h2><p>'+t.rematchInvite+' · '+when(city.invite.at)+'</p><p>'+locations[room][0]+'</p>'+button('close',t.done,'gold'))
        }
        return
      }
      case 'personalStory':{
        if(!Object.hasOwn(state.league.people,k))return
        const r=bond(life,k),p=persona(life,actor(k))
        if(!r.familiarity)return
        const n=r.familiarity>=5&&r.story?1:0
        r.story=n+1
        host.save()
        return host.modal('<section class="guests"><h2>'+label(actor(k))+'</h2><p>“'+escape(p.stories[n])+'”</p>'+
          button('coffee '+k,t.talk,'gold')+button('activities '+k,'‹ '+t.done,'link')+'</section>')
      }
      case 'sitDown':cancel();return challenge(k)
      default:return false
    }
  }
  return {click,cancel,marker,back}
}
