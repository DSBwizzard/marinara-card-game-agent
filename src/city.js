import {activitiesUI,seriesOpen,trial,formatLine} from './activities.js'
import {cafeUI} from './cafe.js'
import {importsUI,guestSprite} from './locals.js'
import {nameOf,inviteLine} from './life.js'
import {playersUI,greeting} from './players.js'
import {cards} from './cards.js'
import {opponents} from './decks.js'
import {firstReward,openRival,rewardSet,winDust} from './collection.js'
import {dialogue} from './scenes.js'
import {escape,specialRules} from './binder.js'
import {seat} from './encounter.js'
import {offers,anchor,ratings,snapshot} from './residents.js'
import {haunts,venues,visitors,finishVisit,advancePeriod,periodAt,dayAt,inviteGuest} from './visitors.js'
import {locations,signs,cityIcon as icon} from './city-map.js'

const first=id=>opponents[id]?id:id+'A'
export function cityUI(host,{button,face,ib}){
  const state=host.progress.city,inventory=host.collection,life=host.progress.life
  const label=id=>escape(nameOf(life,id))
  // Older matches resume at their original table, without changing their replay.
  let quick=!!host.g&&!state.match,selection=null,details=false,speaking=null,transition='',openSeats
  // Old saves can still finish a High Roller game, but can't queue a new one.
  if(host.book.rival==='L1')host.book.rival='F19'
  const paper=(action,text,glyph)=>button(action,icon(glyph)+text,'cityLink')
  const portrait=id=>'<span class="guestPortrait">'+(life.locals[id]?guestSprite(life.locals[id]):face(id))+'</span>'
  const name=room=>locations[room]?.[0]||host.copy.city
  const address=room=>'<div class="address">'+icon(locations[room][1])+name(room)+'</div>'
  const focus=cmd=>host.main.querySelector('[data-do="'+cmd+'"]')?.focus({preventScroll:true})

  let table,terms,proposals={}
  function offer(){
    if(inventory.free)return
    if(selection&&table)return table.chosen
    const key=host.book.rival,r=opponents[key]
    if(!r)return
    const id=r.guest||r.mari||r.form,people=host.progress.league.people
    const d=people[id]?.decks.find(d=>d.key===key)
    if(d)return snapshot(id,d,ratings(people))
  }
  function propose(id,appointment){
    const seed=state.seed^Math.imul(state.time,0x25e391)
    const result=offers(host.progress.league,id,inventory.wins,seed,appointment?.offer)
    if(appointment&&!appointment.offer)result.chosen=result.options.find(d=>d.key===appointment.list)
    return result
  }
  function deckName(d){
    if(!d)return
    if(d.key)return opponents[d.key].title
    return inventory.seen.includes(d.lead)?cards[d.lead].name:cards[d.lead].suit+' '+host.copy.deck
  }
  const meeting=()=>!inventory.free&&state.invite?.at===state.time&&state.invite.room===state.room&&
    state.invite.list===host.book.rival&&(!state.invite.offer||state.invite.offer.lead===offer()?.lead)&&(selection==='invite'||selection==='pickup'||(!selection&&state.match==='pickup'))
  let proceed
  function warnBeforeSkip(labelForAction,action){
    const note=state.invite,t=host.copy
    if(!note||state.time!==note.at)return false
    const who=label(actor(opponents[note.list]))
    const warning=t.missInvite.replace('{who}',who).replace('{venue}',name(note.room))
    proceed=action
    host.modal('<h2>'+t.rematchInvite+'</h2><p>'+escape(warning)+'</p>'+
      button('proceedAnyway',labelForAction,'row')+button('close',t.cancel,'gold'))
    return true
  }
  function wait(){
    advancePeriod(state)
    openSeats=null
    host.save()
    host.clear()
    focus('calendar')
  }
  const actor=r=>r.guest?r.guest:r.mari==='M7'?r.form:r.mari||r.form
  const when=(time,short=false)=>{
    const t=host.copy
    return (short?t.shortDays:t.weekdays)[dayAt(time)%7]+' · '+t.periods[periodAt(time)]
  }
  function challenge(id,mode){
    if(!Object.hasOwn(host.progress.league.people,id))return
    openSeats=visitors(state)
    proposals={}
    const room=venues.find(v=>openSeats[v].includes(id))
    if(room)return choose(id,room,'pickup',mode)
    choose(id,haunts[id][0],'pickupRequest',mode)
  }
  const players=playersUI(host,{button,portrait,label,when,challenge})
  const cafe=cafeUI(host,{button,label,portrait,when,challenge,propose})
  const activities=activitiesUI(host,{button,label,challenge,propose})
  const imports=importsUI(host,{button})
  function clockBar(){
    const t=host.copy,note=state.invite
    const stamp=(note?icon('letter'):icon(periodAt(state.time)))+when(state.time,true)
    const title=t.calendar+' · '+when(state.time)+(note?' · '+t.rematchInvite:'')
    return '<div class="cityBar">'+button('calendar',stamp,'cityLink'+(note?' hasMail':''),'aria-label="'+title+'"')+
      button('daily',icon('news'),'cityLink dailyLink','aria-label="'+t.paper+'" title="'+t.paper+'"')+
      paper('directory',t.directory,'pickup')+'</div>'
  }
  function calendar(){
    const t=host.copy,time=state.time,today=dayAt(time),week=Math.floor(today/7),note=state.invite
    const days=t.shortDays.map((label,i)=>{
      const day=week*7+i
      return '<span'+(day===today?' aria-current="date"':'')+'>'+label+
        (note&&dayAt(note.at)===day&&note.at>time?icon('letter'):'')+'</span>'
    }).join('')
    let letter=''
    if(note){
      const who=actor(opponents[note.list]),ready=time===note.at
      letter='<section class="dateNote"><div class="dateSender">'+portrait(who)+'<div><small>'+t.rematchInvite+
        '</small><strong>'+escape(label(who))+'</strong></div></div>'+
        '<div class="address">'+icon(locations[note.room][1])+name(note.room)+'</div>'+
        '<b>'+(ready?t.atTable:when(note.at))+'</b>'+
        '<div class="dateAnswer">'+button('declineInvite',t.declineDuel,'link')+
        (ready?inventory.free?button('switch collection',t.toCollection,'meet'):button('meetRival',t.meetRival+icon('next'),'meet'):'')+'</div></section>'
    }
    host.modal('<div class="datebook"><header data-period="'+periodAt(time)+'"><small>'+t.week+' '+(week+1)+'</small>'+
      '<h2>'+icon(periodAt(time))+when(time)+'</h2></header><div class="weekdayStrip">'+days+'</div>'+letter+
      button('waitPeriod',icon(periodAt(time+1))+t.waitPeriod[periodAt(time+1)],note?.at===time?'link':'gold')+'</div>',false,t.calendar)
  }
  function render(){
    const t=host.copy,room=state.room,map=room==='city'
    const overlay=!!selection||!!speaking
    const mode=inventory.free?t.free:inventory.dust.toLocaleString(host.root.lang)+' '+t.dust
    const top=map?paper('catalogue',t.collection,'collection')+paper('modes',mode+' ▾','dust'):
      paper('visit city',t.city,'next')+'<h1>'+icon(locations[room][1])+name(room)+'</h1>'
    const nav='<nav>'+ib('menu',t.menu)+host.fullMarkup+'</nav>'
    const step=transition
    transition=''
    return '<div class="town"><section class="district '+step+'" data-room="'+room+'" data-period="'+periodAt(state.time)+'" aria-label="'+name(room)+'"'+(overlay?' inert':'')+'>'+
      '<div class="streets"><div class="scenery"></div></div>'+
      '<div class="venue"><div class="scenery"></div><div class="points">'+signs(room,t)+'</div></div>'+
      '<header class="skyline">'+top+nav+'</header>'+
      (map?clockBar():cafe.marker(room))+'</section>'+
      (speaking?dialogue(speaking.actor,speaking.line,'listen',life.locals[speaking.actor]):selection?'<div class="meeting">'+match()+'</div>':'')+'</div>'
  }

  function visit(room){
    if(room!=='city'&&!venues.includes(room))return
    const previous=state.room
    transition=room==='city'?'leaving from-'+previous:previous==='city'?'entering':''
    host.g=null
    details=false
    terms=selection=speaking=null
    quick=false
    state.room=room
    state.match=null
    host.save()
    host.clear()
    focus(room==='city'?'visit '+previous:'visit city')
  }
  function guests(all){
    const t=host.copy
    openSeats=visitors(state)
    proposals={}
    host.save()
    const roster=room=>openSeats[room].map(id=>{
      const current=opponents[host.book.rival],note=state.invite
      const invited=!inventory.free&&note&&state.time===note.at&&inviteGuest(note)===id
      if(!inventory.free)proposals[id]=propose(id,invited?note:null)
      const d=proposals[id]?.chosen
      const plan=d?opponents[anchor(id,d)]:current.mari===id?current:opponents[first(id)]
      const who=actor(plan)
      const info=(invited?t.rematchInvite:all?rewardSet(first(id)):(deckName(d)||plan.title)+' · '+rewardSet(first(id)))
      return button('guest '+id+' '+room,portrait(who)+'<span><strong>'+label(who)+'</strong><small>'+info+'</small></span>'+icon('next'),'guest')
    }).join('')
    const list=all?venues.map(v=>address(v)+roster(v)).join(''):roster(state.room)
    host.modal('<div class="guests">'+(all?'':address(state.room))+'<h2 tabindex="-1" autofocus>'+(all?t.directory:t.pickup)+'</h2>'+(all?players.actions():'')+list+'</div>')
  }
  function speak(actor,line,next){
    speaking={actor,line,next}
    host.clear()
    focus('listen')
  }
  function greet(){
    const r=opponents[host.book.rival]
    const who=actor(r)
    const line=selection==='invite'?host.copy.rematchLines[who]||r.quote:
      greeting(host.copy,host.progress.history,who,offer(),who==='M7B'?r.quote:
        inviteLine(host.progress,r.guest||r.mari||r.form,r.guest?'I brought '+r.title+'. Shall I deal?':r.quote))
    return speak(who,line,'offer')
  }
  function choose(id,room,kind,mode){
    if(!Object.hasOwn(haunts,id))return
    if(kind==='pickup'&&!openSeats?.[room]?.includes(id))return
    if(kind==='desk'&&(id!=='M1'||state.room!=='club'))return
    const current=opponents[host.book.rival],note=state.invite
    terms=mode
    if(!mode&&!inventory.free&&kind!=='desk'&&note&&state.time===note.at&&inviteGuest(note)===id&&note.room===room){
      host.book.rival=note.list
      kind='invite'
    }else if((current.guest||current.mari||current.form)!==id)host.book.rival=first(id)
    table=null
    if(!inventory.free){
      table=kind==='invite'?propose(id,note):kind==='pickup'&&proposals[id]?proposals[id]:propose(id)
      if(mode?.kind==='trial'){
        const test=trial(host.progress.league.people[id],table.options[0])
        if(!test){terms=null;return}
        table={options:[test],chosen:test}
      }else if(mode)table.options=[table.chosen]
      host.book.rival=anchor(id,table.chosen)
    }
    details=false
    selection=kind
    state.room=room
    host.save()
    if(kind!=='desk')return greet()
    host.clear()
    focus('new')
  }
  function match(){
    const t=host.copy,id=host.book.rival,r=opponents[id],m=r.mari
    const title=label(actor(r))
    if(!details){
      return '<section class="invitation" aria-label="'+title+'">'+
        '<h2>'+title+'</h2>'+
        button('duelInfo',escape(deckName(offer())||r.title)+icon('next'),'opposingDeck','aria-description="'+t.duelInfo+'"')+
        specialRules(seat(r))+(terms?'<p class="format">'+formatLine(t,terms)+'</p>':'')+
        button('shelf','<span>'+t.yourDeck+'</span><b>'+escape(host.binder.deck().title)+'</b>'+icon('next'),'playerDeck')+
        '<div class="answer">'+button(selection==='pickup'?'others':'dismiss',t.declineDuel,'decline')+button('new',t.acceptDuel,'gold')+'</div></section>'
    }
    const owner=r.guest||m||r.form
    const choices=inventory.free?(m?[{key:m+'A'},{key:m+'B'}]:[{key:id}]):
      table.options.filter(d=>d.key||inventory.wins[first(owner)])
    const options=choices.length>1?'<div class="plans">'+choices.map((d,i)=>{
      const locked=d.key&&!openRival(inventory,d.key)
      const note=locked?t.beatA:''
      const code=opponents[d.key]?.variant||String(i+1)
      const chosen=inventory.free?d.key===id:d===table.chosen
      return button('plan '+code,'<b>'+code+'</b><span>'+escape(deckName(d))+'</span>'+(note?'<small>'+escape(note)+'</small>':''),'plan',
        'aria-pressed="'+chosen+'"'+(locked?' disabled':''))
    }).join('')+'</div>':'<h3>'+escape(r.title)+'</h3>'
    const gift=firstReward(id),bonus=gift.length&&!inventory.wins[id]?
      '<small>'+t.firstBonus+' · '+cards[gift[0]].name+(gift.length>1?' '+t.andPieces:'')+'</small>':''
    const payout=terms?.kind==='trial'?'<p>'+t.trialNote+'</p>':inventory.free?(r.guest?'':button('draftRival',t.generated,'link')):
      '<div class="winnings">'+icon('dust')+t.winLabel+' · '+winDust+' '+t.dust+' + 2 '+rewardSet(id)+' '+t.boosters+bonus+'</div>'
    return '<section class="invitation breakdown" aria-label="'+title+'"><h2>'+title+'</h2>'+options+
      (inventory.free?host.binder.levelsUI()+button('opponentList',t.list,'link'):'')+
      specialRules(seat(r))+payout+button('doneInfo',t.done,'gold')+'</section>'
  }
  function resultLinks(){
    const t=host.copy,g=host.g
    return (g.practice?button('practice',t.practice,'gold'):g.list!=='L1'?button('rematch',seriesOpen(g.terms)?t.nextMatch:t.rematch,'gold'):'')+
      (quick?button('quick',t.quick,'row'):button('dismiss',t.backToRoom+' '+name(state.room),'row'))+
      button('history',t.history,'link')
  }
  function click(action,k,arg){
    if(host.g&&!host.g.result||host.editing)return false
    const t=host.copy
    switch(action){
      case 'visit':return visit(k)
      case 'quick':
        quick=true
        terms=null
        if(opponents[host.book.rival]?.guest)host.book.rival=opponents[host.book.rival].form
        host.g=null
        selection=state.match=null
        state.room='city'
        host.save();return host.clear()
      case 'calendar':
        if(state.room==='city'&&!quick&&!selection&&!host.g)return calendar()
        return
      case 'proceedAnyway':{
        if(!proceed||!host.dialog.open||!host.dialog.querySelector('[data-do=proceedAnyway]'))return
        const resume=proceed
        proceed=null
        return resume()
      }
      case 'waitPeriod':
      case 'meetRival':
      case 'declineInvite':{
        if(state.room!=='city'||quick||selection||host.g||!host.dialog.open||!host.dialog.querySelector('.datebook'))return
        const note=state.invite
        if(action==='meetRival'){
          if(!inventory.free&&note&&state.time===note.at)return choose(inviteGuest(note),note.room,'invite')
          return
        }
        if(action==='waitPeriod'){
          if(!warnBeforeSkip(t.waitAnyway,wait))wait()
          return
        }
        if(note)state.invite=null
        openSeats=null
        host.save()
        host.clear()
        return focus('calendar')
      }
      case 'directory':return guests(true)
      case 'pickup':return guests(false)
      case 'desk':if(state.room==='club')return speak('M1',t.clubLine,'club')
        return
      case 'highroller':if(state.room==='vesper')return speak('L1',t.rollerLine,'challenge')
        return
      case 'listen':{
        if(!speaking)return
        const {next}=speaking
        speaking=null
        host.clear()
        if(next==='offer')return focus('new')
        if(next==='challenge')return host.modal('<div class="guests">'+address('vesper')+'<h2>'+t.challenge+'</h2><p>'+t.unavailableChallenge+'</p></div>')
        return host.modal('<div class="guests">'+address('club')+'<h2>Classic Mari</h2>'+
          button('personal',t.duelMari,'gold')+button('teach',t.tutorial,'row')+button('records',t.victories,'row')+button('guide',t.learn,'row')+button('practice',t.practice,'row')+'</div>')
      }
      case 'tournament':
        return host.modal('<div class="guests">'+address(state.room)+'<h2>'+t.tournament+'</h2><p>'+
          t.unavailableTournament+'</p>'+button('pickup',t.pickup,'gold')+'</div>')
      case 'personal':return choose('M1','club','desk')
      case 'guest':return choose(k,arg,'pickup')
      case 'duelInfo':
      case 'doneInfo':
        if(!selection||speaking)return
        details=action==='duelInfo'
        host.draw()
        return focus(details?'doneInfo':'duelInfo')
      case 'plan':{
        const m=opponents[host.book.rival].mari
        if(!selection)return
        const id=m||host.book.rival
        const next=inventory.free?{key:m+k}:table.options.find((d,i)=>(opponents[d.key]?.variant||String(i+1))===k)
        if(!next||(!next.key&&!inventory.wins[first(id)])||!openRival(inventory,anchor(id,next)))return
        const changed=inventory.free?host.book.rival!==next.key:table.chosen!==next
        if(changed&&selection==='invite')selection='pickup'
        if(!inventory.free)table.chosen=next
        host.book.rival=anchor(id,next)
        host.save()
        if(changed&&m==='M7'){
          details=false
          return greet()
        }
        host.draw();return focus('plan '+k)
      }
      case 'others':
        visit(state.room)
        return guests(false)
      case 'rematch':{
        const g=host.g
        if(!g?.result||g.practice||g.list==='L1')return
        if(g.generated&&(g.previousEncounter||g.previousFinish))return host.click('draftRival')
        const next=seriesOpen(g.terms)?{kind:'series',score:[...g.terms.score]}:g.terms?.kind==='trial'?{kind:'trial'}:null
        return host.startDuel(g.generated,g.difficulty,false,g.rival||offer(),next)
      }
      case 'dismiss':
        if(details&&selection)return click('doneInfo')
        return visit(state.room)
      default:
        if(selection||speaking||host.g||quick)return false
        for(const panel of [players,cafe,imports,activities])if(panel.click(action,k)!==false)return
        return false
    }
  }
  return {
    render,click,resultLinks,offer,deckName,refresh:players.refresh,cancel(){cafe.cancel();imports.cancel()},
    assembled:()=>'<div class="hero assembled"><div>'+['RA','LA','RL','LL','M4'].map(k=>face(k)).join('')+'</div></div>',
    get terms(){return terms},
    get quick(){return quick},
    get selected(){return !!selection||!!speaking},
    get active(){return !quick&&!host.g},
    warnBeforeDuel(action){return (!!terms||!meeting())&&warnBeforeSkip(host.copy.playAnyway,action)},
    start(practice){
      const appointment=!practice&&!terms&&meeting()
      if(appointment)state.invite=null
      terms=null
      if(selection==='invite'||selection==='pickupRequest')selection='pickup'
      state.match=quick?null:practice?'practice':selection||state.match
      selection=null
      details=false
      return appointment
    },
    finish(g){finishVisit(state,g,host.resultDust>0)},
    leave(){state.match=null}
  }
}
