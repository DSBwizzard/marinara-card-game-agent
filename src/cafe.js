import {escape} from './binder.js'
import {sprite} from './scenes.js'
import {locations} from './city-map.js'
import {visitors,venues,haunts} from './visitors.js'
import {appearance,nameOf,bond,persona,tablePair,talkMemory,promise} from './life.js'
import {brief,generate,parseScene,pickModel} from './marinara.js'
import {guestSprite} from './locals.js'

function replyTone(text,t){
  if(text===t.tease||/\b(rematch|challenge|dare|bet|revancha|apuesto)\b/i.test(text))return 'tease'
  if(text===t.tellMe||text.endsWith('?'))return 'advice'
  if(/\b(loser|pathetic|idiot|shut up|tramposo|idiota|perdedor)\b/i.test(text))return 'taunt'
  return 'kind'
}
export function cafeUI(host,{button,label,portrait,challenge,propose,when}){
  const state=host.progress,{life,city}=state
  const actor=id=>appearance(id,city.time)
  const speaker=id=>label(actor(id))
  let current,request,status='',typing=false,draft='',trace=null,inspect=false,failed=false
  const sceneOpen=()=>host.dialog.open&&host.dialog.querySelector('.conversation')
  function cancel(){
    request?.abort()
    request=null
    typing=false
    trace=null
    draft=''
    inspect=failed=false
  }
  function marker(room){
    if(state.collection.free)return ''
    const ids=tablePair(state,room)
    if(!ids)return ''
    return button('listenIn',ids.map(id=>portrait(actor(id))).join('')+'<b>'+host.copy.joinTable+'</b>','tableChat',
      'aria-label="'+host.copy.joinTable+' · '+ids.map(speaker).join(' &amp; ')+'"')
  }
  const draw=()=>{
    const s=current,t=host.copy
    const arriving=!sceneOpen()
    const head='<section class="conversation"><header>'+locations[s.room][0]+'<div>'+
      (trace&&!typing?button('inspectChat',inspect?t.done:t.inspectChat,'voice','aria-expanded="'+inspect+'"'):'')+
      (typing||inspect?'':button('changeVoice',t.chatModel,'voice'))+'</div></header>'
    if(inspect&&trace){
      const block=(title,text)=>'<h3>'+title+'</h3><pre>'+escape(String(text??'—'))+'</pre>'
      const details=block(t.chatValidation,trace.validation)+(trace.runId?block(t.chatRun,trace.runId):'')+
        block(t.chatRaw,trace.raw)+block(t.chatPrompt,JSON.stringify(trace.messages,null,2))
      return host.modal(head+'<div class="inspectChat"><p>'+t.chatTraceHint+'</p>'+details+'</div></section>',false,t.inspectChat)
    }
    const cast=s.ids.map(id=>'<div>'+(life.locals[id]?guestSprite(life.locals[id]):sprite(actor(id)))+'</div>').join('')
    const spoken=s.log.map(item=>'<p class="'+(item.by==='Player'?'playerLine':item.by===nameOf(life,actor(s.ids[0]))?'firstLine':'secondLine')+'"><b>'+escape(item.by)+'</b> '+escape(item.line)+'</p>').join('')
    const replies=s.choices.map((v,i)=>button('say '+i,escape(v),'quip')).join('')
    const table=s.ids.filter(id=>id!=='L1').map(id=>button('socialMenu '+id,speaker(id)+' ›','personActions')).join('')
    const input='<div class="chatInput"><input maxlength="420" aria-label="'+t.say+'" placeholder="'+t.say+'">'+button('sendLine',failed?t.retry:t.send)+'</div>'
    host.modal(head+'<div class="cast'+(arriving?' enteringCast':'')+'">'+cast+'</div><section class="banter"><div class="exchange" tabindex="0" aria-live="polite">'+spoken+'</div>'+
      (status?'<small role="status">'+status+'</small>':'')+
      (typing?button('stopChat',t.cancel,'link'):!s.log.length?button('joinChat',failed?t.retry:t.joinTable,'gold'):
        '<div class="answers">'+replies+'</div>'+input)+
      '<div class="chatPeople">'+table+'</div>'+button('close',t.walkAway,'link')+'</section></section>',false,t.joinTable)
    const field=host.dialog.querySelector('.chatInput input')
    if(field){
      field.value=draft
      field.oninput=()=>{draft=field.value}
      field.onkeydown=e=>{
        if(e.key==='Enter'&&!e.isComposing){e.preventDefault();click('sendLine')}
      }
    }
    const view=host.dialog.querySelector('.exchange')
    // Show the start of a long new answer. Earlier turns remain scrollable.
    if(view){
      const first=view.children[s.lastStart??0]
      view.scrollTop=first?first.offsetTop:view.scrollHeight
    }
  }
  function enter(room,ids){
    cancel()
    status=''
    const slot=ids.length===1?ids[0]:room
    const old=life.scenes[slot]
    // A legacy turn may contain invented fallback text. Don't feed it back.
    if(old?.dialogue===2&&old.time===city.time&&old.room===room&&old.ids.join()===ids.join())current=old
    else current=life.scenes[slot]={ids,room,time:city.time,log:[],choices:[],dialogue:2}
    if(room==='hearts')life.visitedCafe=true
    if(current.log.length)return draw()
    return speak()
  }
  // Only a player gesture starts a request. A failure never commits a turn.
  async function speak(text='',tone='kind'){
    if(typing)return
    const s=current,controller=request=new AbortController(),signal=controller.signal
    const active=()=>request===controller&&host.isConnected&&sceneOpen()&&s===current&&s.time===city.time
    const t=host.copy
    status=t.thinking
    draft=text
    trace=null
    failed=false
    typing=true
    draw()
    let result
    try{
      if(!life.connection&&host.capabilityProps?.ui?.pickConnection){
        host.dialog.close()
        try{await pickModel(host)}finally{
          if(request===controller&&host.isConnected&&!host.dialog.open&&!host.g)draw()
        }
      }
      if(!active())return
      if(!life.connection)throw Error('No model')
      const log=text?[...s.log,{by:'Player',line:text}]:s.log
      const timer=setTimeout(()=>controller.abort('timeout'),45000)
      trace={}
      try{
        const payload=brief(state,{...s,log},host.root.lang||'en')
        const response=await generate(life.connection,payload,signal,trace)
        if(!active())return
        signal.throwIfAborted()
        result=parseScene(response,s.ids.length)
        trace.validation=t.chatValid
      }finally{clearTimeout(timer)}
    }catch(error){
      if(!active())return
      if(trace)trace.validation=signal.aborted?t.chatTimeout:String(error?.message||t.chatInvalid)
      status=!life.connection?t.chooseChat:signal.aborted?t.chatTimeout:trace?.raw!=null?t.chatInvalid:t.chatFailed
      failed=true
      request=null
      typing=false
      return draw()
    }
    if(!active())return
    request=null
    draft=status=''
    typing=false
    const replies=result.lines.map(({index,text})=>({by:nameOf(life,actor(s.ids[index])),line:text}))
    if(text){
      s.log.push({by:'Player',line:text})
      talkMemory(state,s.ids,text,tone,replies,s.room)
    }
    s.log=[...s.log,...replies].slice(-30)
    s.lastStart=s.log.length-replies.length-(text?1:0)
    s.choices=result.choices
    host.save()
    draw()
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
      case 'say':case 'sendLine':{
        if(!sceneOpen()||typing)return
        const choice=action==='say'?current.choices[Number(k)]:host.dialog.querySelector('.chatInput input')?.value
        if(choice?.trim())return speak(choice.trim().slice(0,420),replyTone(choice.trim(),t))
        return
      }
      case 'inspectChat':
        if(sceneOpen()&&trace&&!typing){inspect=!inspect;draw()}
        return
      case 'changeVoice':{
        if(!sceneOpen()||typing)return
        host.dialog.close()
        const s=current
        return pickModel(host).catch(()=>false).then(ok=>{
          if(!host.isConnected||s!==current||host.g||host.dialog.open||s.time!==city.time)return
          status=ok||life.connection?'':t.chooseChat
          draw()
        })
      }
      case 'joinChat':if(sceneOpen())return speak()
        return
      case 'stopChat':if(sceneOpen()){const text=draft;cancel();draft=text;status='';draw()}
        return
      case 'socialMenu':if(current&&sceneOpen()&&current.ids.includes(k)){
        cancel()
        return host.click('activities '+k)
      }
        return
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
        return host.modal('<section class="guests"><h2>'+speaker(k)+'</h2><p>“'+escape(p.stories[n])+'”</p>'+
          button('coffee '+k,t.talk,'gold')+button('activities '+k,'‹ '+t.done,'link')+'</section>')
      }
      case 'sitDown':cancel();return challenge(k)
      default:return false
    }
  }
  return {click,cancel,marker}
}
