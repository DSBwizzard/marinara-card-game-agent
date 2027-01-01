import {engine} from './marinara.js'
import {escape} from './binder.js'
import {opponents} from './decks.js'
import {resident,stream} from './residents.js'
import {registerLocals,attachLocals,firstMessageGuests,venues,periods} from './visitors.js'
import {locations} from './city-map.js'

import {clean,fields,takeFields} from './character-profile.js'

const name=s=>String(s??'').replace(/[^\p{L}\p{M}\p{N} .’'-]/gu,'').trim().slice(0,36)
const media=s=>typeof s==='string'&&/^\/api\/(?:sprites\/[a-zA-Z0-9_%.+~-]+\/file|avatars\/file)\/[a-zA-Z0-9_%.+~-]+(?:\?[a-zA-Z0-9=&_-]+)?$/.test(s)&&!s.includes('..')?s:''
const blocks=items=>Array.isArray(items)?items.map(clean).filter(Boolean).join('\n\n'):''
const identity=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('')
const number=n=>Math.max(0,Math.min(3,Number.parseInt(n,10)||0))
export function localDraft(c,sprites=[]){
  const text=[c.name,c.personality,c.summary,c.description,c.tags?.join(' ')].filter(Boolean).join(' ')
  let seed=0
  for(const ch of text)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0
  const choose=(options,list)=>list.find(([pattern])=>pattern.test(text))?.[1]||options[seed%options.length]
  const home=choose(venues,[[/study|school|professor|historian|book|library/i,'club'],[/gamb|rogue|casino|pirate/i,'vesper'],[/hotel|fashion|luxur|champion/i,'diamond'],[/café|coffee|cook|friendly/i,'hearts']])
  const base=choose(firstMessageGuests,[[/repair|engineer|tool|craft/i,'F26'],[/heal|kind|support|nurse/i,'F24'],[/archive|histor|book|quiet/i,'F20'],[/chaos|witch|trick/i,'F22'],[/actress|theater|movie|director/i,'F19']])
  const path=c.avatarPath||''
  const artwork=media(sprites.find(x=>x.expression==='neutral')?.url)||media(sprites.find(x=>media(x.url))?.url)
  const avatar=media(path)||media(path?'/api/avatars/file/'+encodeURIComponent(path.split('/').pop()):'')
  return {source:c.id,name:name(c.name),base,home,period:/nocturnal|night/i.test(text)?'night':periods[(seed>>>4)%4],
    warmth:/kind|warm|cheerful|generous/i.test(text)?3:/shy|aloof/i.test(text)?0:1,
    drive:/ambitious|competit|warrior|pirate|champion/i.test(text)?3:1,
    voice:clean(c.personality),interests:clean(c.tags?.join(', ')),description:clean(c.description),
    backstory:clean(c.extensions?.backstory),appearance:clean(c.extensions?.appearance),scenario:clean(c.scenario),
    greetings:blocks([c.first_mes,...(Array.isArray(c.alternate_greetings)?c.alternate_greetings:[])]),
    examples:clean(c.mes_example),lore:blocks(Array.isArray(c.character_book?.entries)?
      c.character_book.entries.filter(e=>e?.enabled!==false).map(e=>e?.content):[]),
    story:'I nearly turned around at the door on my first day here.',
    interest:'Then someone offered me a seat. I’m glad I stayed.',artwork,avatar,shade:seed%360}
}
export function guestSprite(g){
  const url=media(g.artwork)||media(g.avatar)
  const hue=numberHue(g.shade)
  // An original cut-paper figure for a character with no saved illustration.
  const cutout='<svg viewBox="0 0 160 320" aria-hidden="true"><path fill="hsl('+hue+' 42% 26%)" d="M55 75Q80 68 105 75L136 177L116 182L106 149L109 298H88L80 196L71 298H49L54 150L42 184L23 178Z"/><path fill="#e8bb85" d="M57 35a23 29 0 1 0 46 0a23 29 0 1 0-46 0M64 51V78L80 97L96 78V51"/><path fill="#28202c" d="M52 48Q43 2 78 3Q119 2 106 50L99 26Q66 41 62 23Z M48 293H72V310H32Q30 303 48 293M88 293H109L126 310H88Z"/><path fill="#ffebaf" d="M55 75L78 98L106 75L80 138Z M20 153L54 136L66 184L33 193Z"/><path fill="#b43335" d="M42 158L52 164L47 176L38 167Z"/></svg>'
  return '<span class="speakerSprite localSprite">'+cutout+(url?'<img alt="" src="'+url+'">':'')+'</span>'
}
const numberHue=v=>Number.isInteger(v)?v%360:180
export function introduce(state,draft){
  const {league,life,history,city,collection}=state
  if(state.problem||league.pending.length||collection.free||!name(draft.name)||!draft.source||
    !firstMessageGuests.includes(draft.base)||!venues.includes(draft.home)||!periods.includes(draft.period))return
  const prior=Object.keys(life.locals).find(k=>life.locals[k].source===draft.source)
  const id=prior||'U'+identity()
  const g={...takeFields(draft),source:draft.source,name:name(draft.name),voice:clean(draft.voice),interests:clean(draft.interests),story:clean(draft.story),interest:clean(draft.interest),
    home:draft.home,period:draft.period,drive:number(draft.drive),warmth:number(draft.warmth),
    base:life.locals[id]?.base||draft.base,shade:numberHue(draft.shade),avatar:media(draft.avatar),artwork:media(draft.artwork)}
  life.locals[id]=g
  life.scenes={}
  registerLocals({[id]:g})
  attachLocals(city,life.locals)
  if(!prior){
    const p=league.people[id]=resident(id,stream(city.seed^Number.parseInt(id.slice(1,9),16)))
    p.baseKey=g.base
    p.experiment=Math.min(2,g.drive)
    history.news=[{a:id,kind:'arrival',time:city.time,round:league.round},...history.news].slice(0,96)
  }else league.people[id].experiment=Math.min(2,g.drive)
  return id
}

export function importsUI(host,{button}){
  const state=host.progress
  let available=[],draft,request,search=''
  function cancel(){request?.abort();request=null}
  async function load(offset=0){
    cancel()
    const pending=request=new AbortController()
    const t=host.copy
    host.modal('<h2>'+t.addLocal+'</h2><p>'+t.loadingLocals+'</p>')
    try{
      const query=new URLSearchParams({limit:24,offset,search})
      const data=await engine('characters/catalog?'+query,pending.signal)
      if(request!==pending||!host.dialog.open)return
      available=data.items
      host.modal('<section class="importList"><h2>'+t.addLocal+'</h2><div class="chatInput"><input maxlength="90" placeholder="'+t.searchLocal+'" value="'+escape(search)+'">'+button('findLocal',t.searchLocal)+'</div>'+
        (available.map((c,i)=>button('reviewLocal '+i,escape(c.name),'row')).join('')||'<p>'+t.noMatches+'</p>')+
        (offset?button('localPage '+Math.max(0,offset-24),'‹','icon'):'')+(data.hasMore?button('localPage '+(offset+24),'›','icon'):'')+'</section>')
    }catch{
      if(request===pending)host.modal('<h2>'+t.addLocal+'</h2><p>'+t.localError+'</p>'+button('addLocal',t.retry,'row'))
    }
  }
  function review(){
    const t=host.copy
    const prior=Object.values(state.life.locals).find(g=>g.source===draft.source)
    if(prior)draft.base=prior.base
    const choice=(key,caption,items,format)=>'<label>'+caption+'<select name="'+key+'"'+(prior&&key==='base'?' disabled':'')+'>'+
      items.map(v=>'<option value="'+v+'"'+(draft[key]===v?' selected':'')+'>'+escape(format(v))+'</option>').join('')+'</select></label>'
    const field=(k,caption)=>'<label>'+caption+'<textarea name="'+k+'"'+(k==='name'?' maxlength="36"':'')+'>'+escape(draft[k])+'</textarea></label>'
    host.modal('<section class="reviewLocal"><h2>'+t.addLocal+'</h2>'+guestSprite(draft)+field('name',t.localName)+field('voice',t.localVoice)+field('interests',t.interests)+
      '<details><summary>'+t.characterFields+'</summary>'+fields.map(k=>field(k,t.characterLabels[k])).join('')+'</details>'+
      choice('base',t.localDeck,firstMessageGuests,k=>opponents[k].title)+choice('home',t.haunt,venues,k=>locations[k][0])+
      choice('period',t.myTime,periods,k=>t.periods[k])+choice('warmth',t.warmth,[0,1,2,3],n=>t.warmLevels[n])+
      choice('drive',t.drive,[0,1,2,3],n=>t.driveLevels[n])+'<details><summary>'+t.story+'</summary>'+field('story',t.openLine)+field('interest',t.nextLine)+'</details>'+
      '<p class="hint">'+t.voicePrivacy+'</p><small role="status"></small>'+button('confirmLocal',prior?t.updateLocal:t.addLocal,'gold')+'</section>')
  }
  async function pick(i){
    const c=available[i]
    if(!c)return
    cancel()
    const pending=request=new AbortController()
    const key=encodeURIComponent(c.id)
    host.modal('<h2>'+host.copy.addLocal+'</h2><p>'+host.copy.loadingLocals+'</p>')
    let card
    try{
      const result=await engine('characters/'+key,pending.signal)
      if(result.id!==c.id||!result.data?.name)throw Error('Invalid character')
      card=result.data
    }catch{
      if(request===pending&&host.dialog.open)host.modal('<p>'+host.copy.cardUnavailable+'</p>'+button('reviewLocal '+i,host.copy.retry,'row'))
      return
    }
    if(request!==pending||!host.dialog.open)return
    const path='sprites/'+key
    const match=await engine(path+'/match?kind=full-body',pending.signal).catch(()=>null)
    if(request!==pending||!host.dialog.open)return
    const sprites=media(match?.sprite?.url)?[match.sprite]:await engine(path,pending.signal).catch(()=>[])
    if(request!==pending||!host.dialog.open)return
    const previous=Object.values(state.life.locals).find(x=>x.source===c.id)
    draft=localDraft({...card,id:c.id,avatarPath:c.avatarPath},Array.isArray(sprites)?sprites:[])
    if(previous){
      for(const key of ['name','base','home','period','warmth','drive','story','interest'])draft[key]=previous[key]
    }
    available=[]
    review()
  }
  function click(action,k){
    if(state.collection.free)return false
    switch(action){
      case 'addLocal':search='';return load()
      case 'localPage':return load(Number(k))
      case 'findLocal':search=host.dialog.querySelector('.importList input').value.trim();return load()
      case 'reviewLocal':return pick(Number(k))
      case 'confirmLocal':{
        const panel=host.dialog.querySelector('.reviewLocal')
        if(!draft||!panel||!host.dialog.open)return
        for(const el of panel.querySelectorAll('[name]'))draft[el.name]=el.value
        const id=introduce(state,draft)
        if(!id){host.leagueWorker.resume();panel.querySelector('[role=status]').textContent=state.league.pending.length?host.copy.roundPending:host.copy.localError;return}
        draft=null
        host.save()
        host.draw()
        return host.click('profile '+id)
      }
      default:return false
    }
  }
  return {click,cancel}
}
