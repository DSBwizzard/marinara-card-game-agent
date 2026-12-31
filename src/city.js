import {cards} from './cards.js'
import {opponents} from './decks.js'
import {firstReward,openRival,rewardSet,winDust} from './collection.js'
import {dialogue} from './scenes.js'
import {escape,specialRules} from './binder.js'
import {seat} from './encounter.js'
import {haunts,venues,visitors,finishVisit} from './visitors.js'
import {locations,signs,cityIcon as icon} from './city-map.js'

const label=id=>id==='M4'?'Golden Mari':cards[id].name.split(',')[0]
const first=id=>opponents[id]?id:id+'A'
export function cityUI(host,{button,face,ib}){
  const state=host.progress.city,inventory=host.collection
  // Older matches resume at their original table, without changing their replay.
  let quick=!!host.g&&!state.match,selection=null,details=false,speaking=null,transition='',openSeats
  // Old saves can still finish a High Roller game, but can't queue a new one.
  if(host.book.rival==='L1')host.book.rival='F19'
  const paper=(action,text,glyph)=>button(action,icon(glyph)+text,'cityLink')
  const portrait=id=>'<span class="guestPortrait">'+face(id)+'</span>'
  const name=room=>locations[room]?.[0]||host.copy.city
  const address=room=>'<div class="address">'+icon(locations[room][1])+name(room)+'</div>'
  const focus=cmd=>host.main.querySelector('[data-do="'+cmd+'"]')?.focus({preventScroll:true})

  function render(){
    const t=host.copy,room=state.room,map=room==='city'
    const overlay=!!selection||!!speaking
    const mode=inventory.free?t.free:inventory.dust.toLocaleString(host.root.lang)+' '+t.dust
    const top=map?paper('catalogue',t.collection,'collection')+paper('modes',mode+' ▾','dust'):
      paper('visit city',t.city,'next')+'<h1>'+icon(locations[room][1])+name(room)+'</h1>'
    const nav='<nav>'+ib('menu',t.menu)+host.fullMarkup+'</nav>'
    const step=transition
    transition=''
    return '<div class="town"><section class="district '+step+'" data-room="'+room+'" aria-label="'+name(room)+'"'+(overlay?' inert':'')+'>'+
      '<div class="streets"><div class="scenery"></div></div>'+
      '<div class="venue"><div class="scenery"></div><div class="points">'+signs(room,t)+'</div></div>'+
      '<header class="skyline">'+top+nav+'</header>'+
      (map?paper('directory',t.directory,'pickup'):'')+'</section>'+
      (speaking?dialogue(speaking.actor,speaking.line,'listen'):selection?'<div class="meeting">'+match()+'</div>':'')+'</div>'
  }

  function visit(room){
    if(room!=='city'&&!venues.includes(room))return
    const previous=state.room
    transition=room==='city'?'leaving from-'+previous:previous==='city'?'entering':''
    host.g=null
    details=false
    selection=speaking=null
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
    host.save()
    const roster=room=>openSeats[room].map(id=>{
      const current=opponents[host.book.rival]
      const plan=current.mari===id?current:opponents[first(id)]
      const who=id==='M7'?plan.form:id
      const info=all?rewardSet(first(id)):plan.title+' · '+rewardSet(first(id))
      return button('guest '+id+' '+room,portrait(who)+'<span><strong>'+label(who)+'</strong><small>'+info+'</small></span>'+icon('next'),'guest')
    }).join('')
    const list=all?venues.map(v=>address(v)+roster(v)).join(''):roster(state.room)
    host.modal('<div class="guests">'+(all?'':address(state.room))+'<h2 tabindex="-1" autofocus>'+(all?t.directory:t.pickup)+'</h2>'+list+'</div>')
  }
  function speak(actor,line,next){
    speaking={actor,line,next}
    host.clear()
    focus('listen')
  }
  function greet(){
    const r=opponents[host.book.rival]
    return speak(r.mari==='M7'?r.form:r.mari||r.form,r.quote,'offer')
  }
  function choose(id,room,kind){
    if(!Object.hasOwn(haunts,id))return
    if(kind==='pickup'&&!openSeats?.[room]?.includes(id))return
    if(kind==='desk'&&(id!=='M1'||state.room!=='club'))return
    const current=opponents[host.book.rival]
    if((current.mari||current.form)!==id)host.book.rival=first(id)
    details=false
    selection=kind
    state.room=room
    host.save()
    if(kind==='pickup')return greet()
    host.clear()
    focus('new')
  }
  function match(){
    const t=host.copy,id=host.book.rival,r=opponents[id],m=r.mari
    const title=label(m==='M7'?r.form:m||r.form)
    const difficulty=host.binder.level()
    if(!details){
      const level=difficulty==='Standard'?'':'<span class="difficulty">'+escape(difficulty)+'</span>'
      return '<section class="invitation" aria-label="'+title+'">'+
        '<h2>'+title+'</h2>'+
        button('duelInfo',escape(r.title)+level+icon('next'),'opposingDeck','aria-description="'+t.duelInfo+'"')+
        specialRules(seat(r))+
        button('shelf','<span>'+t.yourDeck+'</span><b>'+escape(host.binder.deck().title)+'</b>'+icon('next'),'playerDeck')+
        '<div class="answer">'+button(selection==='pickup'?'others':'dismiss',t.declineDuel,'decline')+button('new',t.acceptDuel,'gold')+'</div></section>'
    }
    const options=m?'<div class="plans">'+['A','B'].map(v=>{
      const plan=opponents[m+v],locked=!openRival(inventory,m+v)
      const note=locked?t.beatA:inventory.free?'':seat(plan).difficulty
      return button('plan '+v,'<b>'+v+'</b><span>'+escape(plan.title)+'</span>'+(note?'<small>'+escape(note)+'</small>':''),'plan',
        'aria-pressed="'+(v===r.variant)+'"'+(locked?' disabled':''))
    }).join('')+'</div>':'<h3>'+escape(r.title)+(inventory.free?'':' · '+escape(difficulty))+'</h3>'
    const gift=firstReward(id),bonus=gift.length&&!inventory.wins[id]?
      '<small>'+t.firstBonus+' · '+cards[gift[0]].name+(gift.length>1?' '+t.andPieces:'')+'</small>':''
    const payout=inventory.free?button('draftRival',t.generated,'link'):
      '<div class="winnings">'+icon('dust')+t.winLabel+' · '+winDust+' '+t.dust+' + 2 '+rewardSet(id)+' '+t.boosters+bonus+'</div>'
    return '<section class="invitation breakdown" aria-label="'+title+'"><h2>'+title+'</h2>'+options+
      (inventory.free?host.binder.levelsUI()+button('opponentList',t.list,'link'):'')+
      specialRules(seat(r))+payout+button('doneInfo',t.done,'gold')+'</section>'
  }
  function resultLinks(){
    const t=host.copy,g=host.g
    return (g.practice?button('practice',t.practice,'gold'):g.list!=='L1'?button('rematch',t.rematch,'gold'):'')+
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
        host.g=null
        selection=state.match=null
        state.room='city'
        host.save();return host.clear()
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
        if(!selection||!m||!openRival(inventory,m+k))return
        const changed=host.book.rival!==m+k
        host.book.rival=m+k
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
        return host.startDuel(g.generated,g.difficulty)
      }
      case 'dismiss':
        if(details&&selection)return click('doneInfo')
        return visit(state.room)
      default:return false
    }
  }
  return {
    render,click,resultLinks,
    assembled:()=>'<div class="hero assembled"><div>'+['RA','LA','RL','LL','M4'].map(k=>face(k)).join('')+'</div></div>',
    get quick(){return quick},
    get selected(){return !!selection||!!speaking},
    get active(){return !quick&&!host.g},
    start(practice){
      state.match=quick?null:practice?'practice':selection||state.match
      selection=null
      details=false
    },
    finish(g){finishVisit(state,g)},
    leave(){state.match=null}
  }
}
