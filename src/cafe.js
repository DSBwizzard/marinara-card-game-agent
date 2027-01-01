import {escape} from './binder.js'
import {sprite} from './scenes.js'
import {locations} from './city-map.js'
import {visitors,venues,haunts} from './visitors.js'
import {appearance,bond,persona,tablePair,talkMemory,promise} from './life.js'
import {brief,generate,parseScene,pickModel} from './marinara.js'
import {guestSprite} from './locals.js'

const opening={
  hearts:['You can tell who’s bluffing by who lets their coffee go cold.','You’ve been staring at my coffee for ten minutes.'],
  club:['If I let you see my opening hand, will you tell me what you’d play?','Sure. Deal me the same seven. We’ll see where we disagree.'],
  diamond:['Do you practice your victory speech?','Only in the elevator. The acoustics are excellent.'],
  vesper:['Want to make a prediction before we cut the deck?','Sure. You’ll ask for a rematch.']
}
function replyTone(text,t){
  if(text===t.tease||/\b(rematch|challenge|dare|bet|revancha|apuesto)\b/i.test(text))return 'tease'
  if(text===t.tellMe||text.endsWith('?'))return 'advice'
  if(/\b(loser|pathetic|idiot|shut up|tramposo|idiota|perdedor)\b/i.test(text))return 'taunt'
  return 'kind'
}
function localLines(state,scene,reply){
  const {life}=state,[a,b]=scene.ids
  if(reply)return {lines:b?['I’ll have to think about that.','How about a game while we wait?']:['Let’s talk over a game.'],choices:[]}
  if(!b)return {lines:[persona(life,a).stories[0]],choices:[]}
  const last=bond(life,a,b).memories.find(m=>m.kind==='win'||m.kind.endsWith('loss'))
  if(last)return {lines:last.kind==='win'?['Did you ever figure out how to beat me?','I was hoping for a volunteer to test my theory.']:
    ['I need a second opinion about our last game.','I liked the result just fine.'],choices:[]}
  return {lines:opening[scene.room],choices:[]}
}
export function cafeUI(host,{button,label,portrait,challenge,propose,when}){
  const state=host.progress,{life,city}=state
  const actor=id=>appearance(id,city.time)
  const speaker=id=>label(actor(id))
  let current,request,status='',typing=false
  const sceneOpen=()=>host.dialog.open&&host.dialog.querySelector('.conversation')
  function cancel(){
    request?.abort()
    request=null
    typing=false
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
    const cast=s.ids.map(id=>'<div>'+(life.locals[id]?guestSprite(life.locals[id]):sprite(actor(id)))+'</div>').join('')
    const spoken=s.log.slice(-(s.ids.length+(s.log.length>s.ids.length?1:0))).map(item=>'<p><b>'+escape(item.by)+'</b> '+escape(item.line)+'</p>').join('')
    const replies=s.choices.map((v,i)=>button('say '+i,escape(v),'quip')).join('')
    const table=s.ids.filter(id=>id!=='L1').map(id=>button('socialMenu '+id,speaker(id)+' ›','personActions')).join('')
    const input='<div class="chatInput"><input maxlength="420" aria-label="'+t.say+'" placeholder="'+t.say+'">'+button('sendLine',t.send)+'</div>'
    host.modal('<section class="conversation"><header>'+locations[s.room][0]+button('changeVoice',t.chatModel,'voice')+'</header>'+
      '<div class="cast'+(arriving?' enteringCast':'')+'">'+cast+'</div><section class="banter"><div class="exchange" aria-live="polite">'+spoken+'</div>'+
      (status?'<small role="status">'+escape(status)+'</small>':'')+
      (typing?button('stopChat',t.cancel,'link'):!s.log.length?button('joinChat',t.joinTable,'gold'):
        '<div class="answers">'+replies+'</div>'+input)+
      '<div class="chatPeople">'+table+'</div>'+button('close',t.walkAway,'link')+'</section></section>',false,t.joinTable)
    const field=host.dialog.querySelector('.chatInput input')
    if(field)field.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();click('sendLine')}
    }
  }
  function enter(room,ids){
    cancel()
    status=''
    const slot=ids.length===1?ids[0]:room
    const old=life.scenes[slot]
    if(old?.time===city.time&&old.ids.join()===ids.join())current=old
    else current=life.scenes[slot]={ids,room,time:city.time,log:[],choices:[]}
    if(room==='hearts')life.visitedCafe=true
    if(current.log.length)return draw()
    return speak()
  }
  // Generation is always a consequence of an explicit gesture. Navigation,
  // another conversation and a reset invalidate outstanding requests.
  async function speak(text='',tone='kind'){
    if(typing)return
    const s=current,controller=request=new AbortController(),signal=controller.signal
    const active=()=>request===controller&&!signal.aborted&&host.isConnected&&sceneOpen()&&s===current
    const t=host.copy
    status=t.thinking
    typing=true
    draw()
    let result
    try{
      if(!life.connection&&host.capabilityProps?.ui?.pickConnection){
        // The Engine picker lives outside our modal dialog.
        host.dialog.close()
        let ok=false
        try{ok=await pickModel(host)}finally{
          if(request===controller&&host.isConnected&&!host.dialog.open&&!host.g)draw()
        }
        if(!ok)throw Error('No selection')
      }
      if(!life.connection)throw Error('No model')
      if(!active())return
      const log=text?[...s.log,{by:'Player',line:text}]:s.log
      const timer=setTimeout(()=>controller.abort('timeout'),45000)
      try{
        result=parseScene(await generate(life.connection,brief(state,{...s,log},host.root.lang||'en'),signal),s.ids.length)
      }finally{clearTimeout(timer)}
      if(!active())return
      status=''
    }catch{
      if(request!==controller||!host.isConnected||!sceneOpen())return
      status=t.tableFallback
      result=localLines(state,s,text)
    }
    if(request!==controller||!host.isConnected||!sceneOpen())return
    cancel()
    if(text){
      s.log.push({by:'Player',line:text})
      talkMemory(state,s.ids,text,tone)
    }
    for(const [i,id] of s.ids.entries()){
      s.log.push({by:state.life.locals[id]?.name||speaker(id),line:result.lines[i]})
      if(text){
        const m=bond(life,id)
        m.lastWords=text.slice(0,180)
        m.audience=s.ids.slice().sort().join('|')
        m.reply=result.lines[i]
        m.exchanges=[{audience:m.audience,text:m.lastWords,line:m.reply},...(m.exchanges||[]).filter(x=>x.audience!==m.audience)].slice(0,5)
      }
    }
    s.log=s.log.slice(-12)
    s.choices=result.choices.length?result.choices:[t.tellMe,t.tease]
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
      case 'changeVoice':{
        if(!sceneOpen())return
        cancel()
        host.dialog.close()
        const s=current
        return pickModel(host).catch(()=>false).then(ok=>{
          if(!host.isConnected||s!==current||host.g||host.dialog.open||s.time!==city.time)return
          status=ok?'':t.tableFallback
          draw()
        })
      }
      case 'joinChat':if(sceneOpen())return speak()
        return
      case 'stopChat':if(sceneOpen()){cancel();status='';draw()}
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
