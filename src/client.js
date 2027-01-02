import {guestSprite} from './locals.js'
import {clubDamage} from './starter-printings.js'
import {artStudio} from './art-studio.js'
import {expansionUI} from './expansion-ui.js'
import studioCSS from './art-studio.css'
import editorCSS from './deck-editor.css'
import {cards,pays,statusText,negatives,aceStacks,golden} from './cards.js'
import {createGame,damage,legal,perform,who,front,bench,moveFor,openingTeam,duelCard} from './duel.js'
import {think} from './mari.js'
import {recordPlay} from './learning.js'
import {beginTerms,settle} from './activities.js'
import {playerMemory} from './life.js'
import {scheduleRound,rivalMove,leagueWorker} from './league.js'
import journalCSS from './album.css'
import {observeTable,discovered} from './discovery.js'
import css from './table.css'
import framingCSS from './illustration-frames.css'
import feltCSS from './felt.css'
import {back,fan,printedRows} from './felt.js'
import {bindTableInput,paintAim} from './table-input.js'
import {recordAction,TurnReplay} from './duel-events.js'
import {TableMotion,showStill,opponentDelay} from './table-motion.js'
import motionCSS from './motion.css'
import {TableToys} from './table-toys.js'
import {Opening} from './opening.js'
import openingCSS from './opening.css'
import {lessonFor,lessonStep} from './lessons.js'
import {dialogue,sprite} from './scenes.js'
import scenesCSS from './scenes.css'
import cityCSS from './city.css'
import socialCSS from './social.css'
import playersCSS from './players.css'
import {cityUI} from './city.js'
import {packageAssets as assets,prints,packagedMaster as printMaster,paintingRevision} from './art.js'
import {printPaints,activePrint} from './pinstripe.js'
import printCSS from './pinstripe.css'

import {collectionUI,escape,specialRules} from './binder.js'
import {rulesFor} from './encounter.js'
import {openProgress} from './progress.js'
import {campaignHost} from './campaign-ui.js'
import {canUse,openRival,recordResult,winDust,lossDust} from './collection.js'
import {messages} from './locale.js'
import {symbol,face,cardPrint} from './card-view.js'
import {starters,knownOpponents as opponents} from './decks.js'
import {rivalCache} from './rival-cache.js'
const tags={Empowered:'+20',Protected:'−20',Regenerating:'↟10',Poisoned:'☠10',Confused:'?',Locked:'Lock',Vulnerable:'!+20',Weakened:'↓20'}
const unique=values=>Array.from(new Set(values))
const icon = {
  menu:'M4 6h16M4 12h16M4 18h16',
  full:'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5',
  shrink:'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5',
  close:'M6 6l12 12M6 18L18 6',
  history:'M3 4v6h6M4 10a8.5 8.5 0 1 1 2 8m6-11v5l3 2',
  hand:'M3 17l-2-9 4-1m3 11V5h8v13Zm11-11 4 1-2 9',
  promote:'M12 20V4m-7 7 7-7 7 7',
  borrow:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  swap:'M4 8h16l-4-4m4 12H4l4 4',
  play:'M12 3l6 9-6 9-6-9Z'
}
const svg=id=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icon[id]}"/></svg>`
const button=(action,label,cl='',attr='')=>`<button type="button" data-do="${action}" class="${cl}" ${attr}>${label}</button>`
const command=(action,label,icon='play')=>button(action,svg(icon)+escape(label),'cardCommand')
const ib=(action,label,id=action)=>button(action,svg(id),'icon',`aria-label="${label}" title="${label}"`)
const suitText=text=>escape(text).replace(/[♠♥♦♣☆]/gu,s=>`<span class="onDark">${symbol(s)}</span>`)
const suits=str=>[...str].map(symbol).join('')
const conditions=u=>u?.status.length?`<span class="boost">${u.status.map(s=>'<span class="'+(negatives.includes(s)?'bad':'good')+'">'+tags[s]+'</span>').join('')}</span>`:''
const guide=(legacy,previousFinish)=>`<h2>How to play</h2>
<p><b>Take four Prizes.</b> Each knockout lets you choose one of your own face-down Prizes. Clear the opposing field to win, or leave your opponent unable to draw on their turn.</p>
<p><b>Rivals.</b> Each Collection duel gives six other players time for three games around town. Rivals collect cards, try deck changes and learn from public plays. Open Players for your past matches or The Daily Deal for news from the other tables. Tap a rival’s deck to see your choices.</p>
<p><b>Play modes.</b> Tap the mode or Dust balance on the map. Free play opens every card and strategy. You can adjust how far your opponent plans ahead. Special Conditions still apply. Choose Who’s playing? to find a rival. In Collection, each win gives ${winDust} Dust and two five-card boosters from the opponent’s set. A completed loss gives ${lossDust} Dust. Leaving, practice and Free play give no rewards. Win Deck A to earn the Standard leader once and open B. Golden A includes all four limbs. Prizes stay inside the duel.</p>
<p><b>Build decks.</b> Tap a portrait to pick your opponent, then tap the deck to see the strategies. Build from scratch or copy a list. In the editor, tap a card for its rules, use + and − to change quantities, and open Deck and tap Suggest Aces.</p>
<p><b>Build a team.</b> Place one or two Characters in Active slots and up to three on the Bench. Ordinary copies can fight side by side. A gold crown marks a Legendary. You may have only one of each Legendary name across your Active slots and Bench.</p>
<p><b>Promotion.</b> ${legacy?'This older duel uses its original rules. If both Active slots are empty, promote one reserve before drawing. You may promote in either Prep or play a Character straight into an empty Active slot.':'Before you draw, fill open Active slots from your Bench. Choose who moves up and where. If you run out of reserves, leave any remaining slot open.'}</p>
<p><b>Prep 1.</b> ${legacy?'Play Characters in either row. Match suited Utilities to an Active Character.':'Play new Characters onto your Bench. A matching friendly Character in either row lets you play a suited Utility.'} Match suited Equipment to its wearer. One item per Character. The opening turn ends here and skips Utilities. The second player draws two cards on their first turn, or three if they have at most one Ace in hand before drawing. All later turns draw one.</p>
<p><b>Act.</b> Tap an Active Character. Each Active slot gets one attack, ability or swap. Hand plays pause while you act. A swap action spends the slot. The incoming Character’s passive and triggered abilities still work. A swap from a Utility in Prep 1 leaves that slot free to act. Benching clears conditions.</p>
<p><b>Prep 2.</b> After both slots act, or when you tap Prep 2 to skip the rest, play cards again. You can attach one Ace and play one Utility across the whole turn. Rotate can swap a Character here. Actions stay closed.</p>
${previousFinish?'':'<p><b>Finish.</b> Resolve end-of-turn effects. If you hold more than seven cards, discard down to seven before Midturn.</p>'}
<p>Each copy’s passive works independently. Identical conditions refresh. Once-per-duel limits still apply across copies.</p>
<p><b>Pay for moves.</b> Each ${suitText('♠, ♥, ♦ or ♣')} needs one Ace of that suit. ${suitText('☆')} accepts any Ace. Aces stay attached unless a move tells you to discard one.</p>
<p><b>Target.</b> Choose the highlighted recipient before committing. An ordinary attack targets one opposing Active and must respect Taunt. Utilities and abilities ignore Taunt. “Each” affects the whole group. “Random” lets the game pick. The Bench is safe unless named.</p>
<p><b>Midturn.</b> Poison and regeneration happen together between turns, before the next player promotes.</p>
<p><b>Recovery.</b> Choose from the eligible cards when an effect returns a card from your discard pile. If there’s only one possible result, it happens automatically.</p>
<h3>Try these combos</h3>
<p><b>Call Your Shot.</b> In Prep 1, tap The High Roller. Target an opposing Active and discard one card to mark them. Knock out that Character this turn to draw two.</p>
<p><b>The Golden One.</b> ${previousFinish?'Hold all five pieces at once to win immediately.':'End your turn with Mari and all four different limbs in hand to reveal them. Keep all five until your next turn starts to win, before Promotion or Draw.'} Recruit finds pieces in your deck. Prize Exchange can recover one from your Prizes.</p>
<p><b>Backspin.</b> Use Pool Shark’s Break shot beside Golden Mari, Powerlifter. Catch the discarded Ace with Spotter and spend an attached Ace on Personal Best.</p>
<p><b>House Edge.</b> Attach an Ace from hand to The Dealer’s partner to draw a card. Attack with the partner first to power up Double Down.</p>
<p><b>Discarded Research.</b> In Prep 1, tap Peer Review to discard one of the top three cards and order the rest. Superfan can take that discard or wait for her partner to discard more. Either way, Priceless Memorabilia hits for 50 this turn.</p>
<p><b>Official Fan Club.</b> When the President’s partner attacks, reveal a spare copy of the attacker and put it on the bottom of your deck for ${clubDamage} extra damage. Follow with Standing Ovation.</p>
<p><b>Professor’s Privilege.</b> With Classic Mari Active, tap her partner, tap Borrow, then pick a teacher and tap their move. The partner uses its own Aces, action and cooldown. The Benched teacher stays safe.</p>
<p><b>Spark and Surge.</b> On an Active Character, Spark deals 10 when an effect draws exactly one card. Refill draws two at once, so Surge gives its wearer Empowered instead. Your normal turn draw triggers neither.</p>
<p>Tap a Character to read the print. Tap a lit move to use it. Tap a condition badge or an Equipment stripe on the table to inspect it. Tap outside a card to close it.</p>`

class CardsTable extends HTMLElement {
  constructor(campaign=null){
    super()
    this.attachShadow({mode:'open'})
    this.shadowRoot.innerHTML=`<style>${css}\n${printCSS}\n${framingCSS}\n${feltCSS}\n${motionCSS}\n${cityCSS}\n${playersCSS}\n${openingCSS}\n${journalCSS}\n${editorCSS}\n${scenesCSS}\n${socialCSS}\n${studioCSS}</style>${printPaints}<div class="table"><main></main><aside role="status" hidden></aside><dialog></dialog></div>`
    this.root=this.shadowRoot.querySelector('.table')
    this.main=this.root.querySelector('main')
    this.dialog=this.root.querySelector('dialog')
    this.replay=new TurnReplay()
    this.dialog.addEventListener('cancel',e=>{e.preventDefault();if(!this.city.back())this.close()})
    this.root.addEventListener('error',e=>{
      if(e.target.matches?.('.localSprite img'))e.target.remove()
    },true)
    this.root.addEventListener('click',e=>{
      const b=e.target.closest('button')
      if(this.motion&&!this.dialog.open){
        if(b?.dataset.do==='full')return this.click('full')
        return this.motion.inspect(e.target)
      }
      if(e.target===this.dialog||(!b&&e.target.closest('.handView')))return this.close()
      if(!b&&this.pick&&e.target.closest('.feltTable'))return this.clear()
      if(!this.pick&&b?.dataset.slot){
        const [s,i]=b.dataset.slot.split('-')
        const u=this.g.players[s].b[i]
        if(u?.gear&&e.target.closest('.tucked'))return this.showPrint(u.gear)
        if(u?.status.length&&e.target.closest('.boost'))return this.modal(u.status.map(status=>
          '<h3>'+status+'</h3><p>'+statusText[status]+'</p>').join(''))
      }
      if(b&&!b.disabled)this.click(b.dataset.do)
    })
    this.root.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&this.opening?.layer&&!this.dialog.open){
        e.stopPropagation();e.preventDefault()
        return this.opening.back()
      }
      if(this.motion&&e.key==='Escape'){
        e.stopPropagation();e.preventDefault()
        return this.dialog.open?this.close():this.motion.stop()
      }
      if(e.key==='Escape'&&(this.pick||this.dialog.open)){
        e.stopPropagation();e.preventDefault();if(!this.city.back())this.clear()
      }else if(e.key==='Escape'&&(this.editing?.drawer||this.editing?.costSuit)){
        e.stopPropagation();e.preventDefault();this.click('hideCards')
      }else if(e.key==='Escape'&&this.city.active&&!this.editing){
        e.stopPropagation();e.preventDefault()
        this.click(this.city.selected||this.g?.result?'dismiss':'visit city')
      }
    })
    this.addEventListener('marinara-capability-props',()=>this.hostProps())
    bindTableInput(this)
    this.toys=new TableToys(this)
    this.opening=new Opening(this,button)
    this.copy=messages()
    this.studio=artStudio(this,button)
    if(typeof __SET_PILOT__!=='undefined'&&__SET_PILOT__)this.library=expansionUI(this,__SET_PILOT__)
    this.campaign=campaign
    this.progress=openProgress(campaign?()=>campaign.storage:undefined,this.replay)
    if(campaign){
      this.progress.stats.fast=campaign.device.fast===true
      this.toys.muted=campaign.device.muted===true
    }
    this.bindProfile()
  }
  bindProfile(){
    this.intro='welcome'
    this.collection=this.progress.collection
    this.stats=this.progress.stats
    this.g=this.progress.game
    this.book=this.progress.book
    this.editions={}
    this.leagueWorker=leagueWorker(this.progress,()=>{this.save();this.city.refresh()})
    this.rivalCache=rivalCache(id=>this.binder.onDraft(id))
    this.binder=collectionUI(this,{button,face,suits,info:(k,full)=>this.cardInfo(k,full),print:(k,full)=>this.print(k,full)})
    this.city=cityUI(this,{button,face,ib})
  }
  startFresh(){
    const t=this.copy
    if(this.motion||!this.dialog.open||!this.dialog.querySelector('[data-do="eraseSave"]'))return
    if(!this.progress.reset()){
      this.storageNotice()
      return this.modal('<h2>'+t.resetTitle+'</h2><p>'+(this.progress.problem==='stale'?t.stale:t.resetFailed)+'</p>'+button('close',t.close,'gold'),true)
    }
    this.rivalCache.stop()
    this.leagueWorker.stop()
    this.binder.disconnect()
    this.opening.stop()
    this.toys.stop()
    this.toys.muted=false
    this.replay.reset(null)
    this.studio.clear()
    this.editing=null
    this.flash=''
    this.resultDust=0
    this.bindProfile()
    this.root.querySelector('[role=status]').hidden=true
    this.clear()
    this.main.querySelector('.firstDeal .encounter')?.focus({preventScroll:true})
  }
  firstDeal(){
    const t=this.copy
    let body
    if(this.intro==='welcome')body=dialogue('M1',t.welcomeLine,'welcome')
    else {
      const invitation=this.intro==='invite'
      const choices=invitation?button('learn play',t.teachMe,'gold')+button('learn city',t.knowGame,'link'):
        '<div class="starterChoice">'+Object.entries(starters).map(([id,d])=>'<div>'+
          button('readStarter '+id,this.print(d.leader,false),'sheetCard','aria-label="'+escape(cards[d.leader].name)+'"')+
          button('pickStarter '+id,d.title,'gold')+'</div>').join('')+'</div>'
      body='<section class="firstTable">'+sprite('M1')+'<div class="dealBody"><header><h1 tabindex="-1">Professor Mari</h1><p>'+
        (invitation?t.inviteLine:this.intro==='play'?t.pickLine:t.skipLine)+'</p></header>'+choices+'</div></section>'
    }
    return '<div class="town firstDeal"><nav>'+(this.campaign?button('campaigns',t.campaigns,'link'):'')+this.fullMarkup+'</nav>'+body+'</div>'
  }
  starterAction(action,id,next){
    const t=this.copy
    if(action==='welcome'||action==='learn'&&['play','city'].includes(id)){
      this.intro=action==='welcome'?'invite':id
      this.draw()
      return this.main.querySelector('.firstDeal h1')?.focus({preventScroll:true})
    }
    if(!Object.hasOwn(starters,id)||!['play','city'].includes(this.intro))return
    const {leader,title}=starters[id]
    if(action==='readStarter')return this.showPrint(leader,command('pickStarter '+id,title))
    if(action==='pickStarter')return this.modal('<h2>'+t.keepDeck.replace('{deck}',title)+'</h2><p>'+t.starterHint+'</p>'+
      button('keepStarter '+id+' '+this.intro,this.intro==='play'?t.playStarter:t.skipStarter,'gold')+button('close',t.cancel,'link'))
    if(action!=='keepStarter'||next!==this.intro||!this.progress.chooseStarter(id))return
    this.binder.disconnect()
    this.rivalCache.stop()
    this.bindProfile()
    if(next==='play'){
      this.progress.city.room='club'
      return this.startLesson(id)
    }
    this.save()
    this.clear()
  }
  startLesson(id){
    if(this.g&&!this.g.result||!Object.hasOwn(starters,id))return
    this.city.start(true)
    const g=createGame('instructor',null,1,'teach-'+id)
    perform(g,{type:'deal',first:0})
    this.g=g
    this.flash=''
    this.save()
    this.clear()
  }
  teach(step){
    if(!step||step.side||this.pick||this.g.choice)return
    const a=step.action
    const source=a.key?'.hand [data-key="'+a.key+'"]':a.from!=null?'[data-slot="0-'+a.from+'"]':'.dealer .go'
    this.main.querySelector(source)?.classList.add('guided')
  }
  lessonBar(){
    const step=lessonStep(this.g)
    if(!step)return ''
    const line=step.side?this.flash:step.line||step.cue
    return '<div class="lessonBar" role="status"><b>Professor Mari</b><span>'+escape(line||'My turn.')+'</span></div>'
  }
  fullPrint(k){
    if(this.collection.free)return this.editions[k]??prints[k]?.full
    return !!this.collection.fullArt[k]&&(this.editions[k]??true)
  }
  print(k,full=this.fullPrint(k)){
    return cardPrint(duelCard(this.g,k),full)
  }
  // A preview can show either edition. Collection play uses an owned Full
  // Art only. Both editions still share one gameplay ID and deck limit.
  reader(k,full=this.fullPrint(k)){
    if(!prints[k]||prints[k].standardOnly||!this.collection.free&&!discovered(this.collection,k,true))return `<div class="printReader">${this.print(k)}</div>`
    const tabs=[this.copy.standard,this.copy.fullArt].map((label,i)=>
      button('edition '+k+' '+i,label,'',`aria-pressed="${full===!!i}"`)).join('')
    return `<div class="printReader"><div class="printTabs">${tabs}</div>${this.print(k,full)}</div>`
  }
  cardInfo(k,full){
    return `<h2 class="printHeading">${escape(cards[k].name)}</h2>${this.reader(k,full)}`
  }
  connectedCallback(){
    this.leagueWorker.resume()
    this.hostProps()
    this.draw()
    this.schedule()
  }
  disconnectedCallback(){this.library?.stop();this.studio.clear();this.city.cancel();this.leagueWorker.stop();this.rivalCache.stop();clearTimeout(this.timer);this.motion?.stop();this.dialog.close();this.opening.stop();this.toys.stop()}
  get volatile(){return !!this.progress.problem}
  hostProps(){
    const {packageId,packageVersion,browserFullscreen,localization}=this.capabilityProps||{}
    const version=packageId==='cards'&&typeof packageVersion==='string'?packageVersion:null
    // Home sends this event on ordinary renders too. Leave focus, the active
    // choice, and the in-progress deck editor alone on fullscreen changes.
    if(version!==this.artVersion){
      this.artVersion=version
      for(const asset of assets){
        if(this.library?.external.has(asset))continue
        const name='--'+asset.split('.')[0]
        if(!version){this.root.style.removeProperty(name);continue}
        const src='/api/capability-packages/cards/assets/'+asset+'?v='+encodeURIComponent(version)+(paintingRevision[asset]?'&art='+paintingRevision[asset]:'')
        this.root.style.setProperty(name,'url("'+src+'")')
        if(asset==='hosts.webp'&&!this.g){
          // Start the entrance when the atlas can paint, even on a cold Home tab.
          const cast=new Image()
          this.root.classList.add('loadingCast')
          cast.src=src
          const ready=()=>{if(this.artVersion===version)this.root.classList.remove('loadingCast')}
          cast.decode().then(ready,ready)
        }
      }
    }
    const before=this.copy
    this.copy=messages(localization?.locale??this.lang)
    this.root.lang=this.copy===messages()?'en':'es'
    this.library?.start(version)
    const previousButton=this.fullMarkup
    this.full=!!browserFullscreen?.active
    this.fullMarkup=this.fullButton()
    const slot=this.main.querySelector('nav,.builder header')||this.dialog.querySelector('.deckMenu')
    if(slot&&previousButton!==this.fullMarkup){
      const old=slot.querySelector('[data-do=full]')
      const markup=this.fullMarkup
      if(!markup)old?.remove()
      else if(!old)slot.insertAdjacentHTML('beforeend',markup)
      else {
        const focused=this.shadowRoot.activeElement===old
        old.outerHTML=markup
        if(focused)slot.querySelector('[data-do=full]').focus({preventScroll:true})
      }
    }
    if(before!==this.copy&&this.main.firstChild&&!this.motion){
      const input=this.main.querySelector('input[type=search]')
      const selection=input&&this.shadowRoot.activeElement===input?[input.selectionStart,input.selectionEnd]:null
      this.draw()
      if(selection){
        const field=this.main.querySelector('input[type=search]')
        field.focus({preventScroll:true})
        field.setSelectionRange(...selection)
      }
    }
    this.storageNotice()
  }
  fullButton(){
    const control=this.capabilityProps?.browserFullscreen
    if(typeof control?.setActive!=='function')return ''
    const label=(this.full?control.exitLabel:control.enterLabel)||(this.full?this.copy.exitFullscreen:this.copy.fullscreen)
    return button('full',svg(this.full?'shrink':'full'),'icon',`aria-pressed="${this.full}" aria-label="${escape(label)}" title="${escape(label)}"`)
  }
  storageNotice(){
    const status=this.root.querySelector('[role=status]')
    if(this.volatile){
      status.textContent=this.copy[this.progress.problem]
      status.hidden=false
    }else if(this.progress.archived){
      status.textContent=this.copy.archived
      status.hidden=!!this.g
      if(this.g)this.progress.archived=false
    }
  }
  save(){
    this.progress.write(this)
    this.storageNotice()
  }
  get reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
  schedule(){
    clearTimeout(this.timer)
    if(this.library?.waiting||this.campaign?.error)return
    if(this.g?.side===1&&!this.g.result&&!this.dialog.open&&this.isConnected&&!this.motion){
      const delay=opponentDelay(this.stats.fast,this.reduced)
      this.timer=setTimeout(()=>this.apply(lessonFor(this.g)?legal(this.g)[0]:this.g.rival?rivalMove(this.g,this.progress.league):think(this.g)),delay)
    }
  }
  animate(actions,replaying,done){
    clearTimeout(this.timer)
    this.dialog.close()
    this.moves=[]
    this.pick=null
    const motion=this.motion=new TableMotion(this,replaying)
    return motion.play(actions).catch(error=>console.error('Aces High playback',error)).finally(()=>{
      if(this.motion!==motion)return
      motion.stop()
      this.motion=null
      if(this.isConnected)done()
    })
  }
  get canReplay(){return this.replay.game===this.g&&this.replay.actions.length>0}
  apply(a){
    if(this.motion||this.g?.result)return
    const g=this.g,last=g.log.length
    const action=recordAction(g,a,recordPlay)
    observeTable(this.collection,g,action)
    this.toys.queue(action)
    this.replay.append(g,action)
    this.pick=null
    this.flash=''
    this.resultDust=0
    if(g.result)settle(this.progress,g)
    if(g.result&&!g.practice&&g.terms?.kind!=='trial'&&g.result.winner>=-1){
      const stat=['draws','wins','losses'][g.result.winner+1]
      this.stats[stat]++
      this.resultDust=recordResult(this.collection,g)
      const report=scheduleRound(this.progress.league,this.progress.city,g,this.collection.free,this.progress.history)
      if(report)playerMemory(this.progress,g,report)
      this.city.finish(g)
    }
    if(g.turn){
      const recent=g.log.slice(last)
      this.flash=recent.find(l=>l.text.includes('took ')&&l.text.includes('Prize'))?.text||recent.find(l=>l.text.includes('borrowed'))?.text||
        recent.find(l=>l.text.includes(' hit '))?.text||recent.at(-1)?.text||''
    }
    this.save()
    if(g.result)this.leagueWorker.resume()
    this.dialog.close()
    const finish=()=>{
      this.draw()
      if(this.reduced&&action)showStill(this.main,action.events,action.before.side===1&&!this.stats.fast)
      this.schedule()
    }
    if(action&&!this.reduced)return this.animate([action],false,finish)
    else finish()
  }
  close(){
    this.studio.cancel()
    this.city.cancel()
    if(this.motion){this.dialog.close();this.motion.resume();return}
    if(this.g?.choice&&!this.g.side)return this.decision()
    this.dialog.close()
    this.schedule()
  }
  cardName(key){return cards[key].name}
  clear(){this.pick=null;this.close();this.draw()}
  modal(content,required=false,label=''){
    this.studio.cancel()
    this.motion?.pause()
    clearTimeout(this.timer)
    this.dialog.innerHTML=`<article>${required?'':ib('close',this.copy.close)}${content}</article>`
    this.dialog.setAttribute('aria-label',label||this.dialog.querySelector('h2')?.textContent||this.copy.dialog)
    if(!this.dialog.open)this.dialog.showModal()
    else this.dialog.querySelector('button:not(:disabled),input')?.focus({preventScroll:true})
    this.dialog.scrollTop=0
  }
  menu(){
    const t=this.copy
    if(this.motion)return this.modal(button('history',t.history,'row')+
      (this.motion.replay?'':button('speed',t.pace+' · '+(this.stats.fast?t.fast:t.normal),'row')))
    this.modal(`<h2>${t.table}</h2><p>${this.stats.wins} ${t.wins} · ${this.stats.losses} ${t.losses} · ${this.stats.draws} ${t.draws}</p>
      ${this.city.active?button('modes',t.playMode+' · '+(this.collection.free?t.free:t.collection),'row')+button('quick',t.quick,'row'):this.city.quick&&(!this.g||this.g.result)?button('visit city',t.city,'row'):''}
      ${button('guide',t.guide,'row')+button('deck',t.yourDeck,'row')+button('history',t.history,'row',this.g?.log?.length?'':'disabled')}
      ${button('speed',t.pace+' · '+(this.stats.fast?t.fast:t.normal),'row')}
      ${button('sounds',t.tableSounds+' · '+(this.toys.muted?t.off:t.on),'row')}
      ${this.library?button('setUpdate',t.setUpdate,'row'):''}
      ${this.city.active&&!this.collection.free?button('changeVoice',t.chatModel,'row'):''}
      ${this.g&&!this.g.result?button('abandon',lessonFor(this.g)?t.leaveLesson:t.leave,'row danger'):''}
      ${this.campaign?button('campaigns',t.campaigns+' · '+this.campaign.slot,'row')+
        '<p class="hint" role="status" data-sync>'+(this.campaign.dirty?t.saving:t.synced)+'</p>':
        '<p class="hint">'+(this.volatile?t[this.progress.problem]:t.storage)+'</p>'+button('startFresh',t.startFresh,'row danger')}`)
  }
  coin(){
    const g=this.g
    return `<div class="lobby"><div class="toss"><div class="coin">${symbol(g.wonFlip?'♠':'♥')}</div>
      <h2>${g.wonFlip?this.copy.tossWin:this.copy.tossLoss}</h2>
      <p>The first player builds their field. The second can play a Utility and attack right away. Going second, draw two on your first turn, or three if you have one Ace or none in hand.</p>
      <div class="secondary">${legal(g).map((a,i)=>button('go '+i,g.wonFlip?(a.first?this.copy.goSecond:this.copy.goFirst):this.copy.deal,'gold')).join('')}</div>
      </div></div>`
  }
  zone(s,indices,g=this.g){
    const p=g.players[s],reserves=indices===bench,hidden=s===1&&!g.turn
    return `<div class="${reserves?'bench reserves':'active actives'}">
      ${indices.map(i=>{
        const u=p.b[i],candidate=this.pick?.targets.find(t=>t.side===s&&t.slot===i)
        const source=(this.pick?.from===i&&s===0)||!!(u&&g.choice?.source!=null&&g.choice.source===u.id)
        const spent=!reserves&&u&&(g.spent[i]||g.phase==='prep2')&&(g.turnSide??g.side)===s
        const info=hidden?'':u?(cards[u.key].legendary?'Legendary ':'')+cards[u.key].name+' '+u.hp+' HP':reserves?'Empty Bench':'Empty Active slot'
        const stacks=!hidden&&u?aceStacks(u.energy):[]
        const attached=hidden||!u?'':[...stacks.map(([k,n])=>cards[k].name+' ×'+n),cards[u.gear]?.name,...u.status].filter(Boolean).join(', ')
        const preview=candidate?.value
        const promote=!s&&!g.side&&reserves&&this.moves.some(a=>a.type==='promote'&&a.from===i)
        return button('slot '+s+' '+i,
          (hidden?back:!u?'':activePrint(
            this.print(u.key),
            u.gear?this.print(u.gear):'',u,stacks)+conditions(u))+
          (source&&!this.pick?'<span class="marker">✓</span>':'')+
          (u&&g.bet&&g.bet.target===u.id?'<span class="stake" aria-label="Marked">2</span>':'')+
          (!hidden&&u?.cheers?'<span class="files" aria-label="'+u.cheers+' Cheers">★ '+u.cheers+'</span>':'')+
          (u?.files?'<span class="files">F '+u.files+'</span>':'')+
          (promote&&!candidate?'<span class="promotable" aria-hidden="true">↑</span>':'')+
          (spent?'<span class="spent">✓</span>':'')+
          (preview?`<span class="forecast${preview.left?'':' lethal'}">${preview.chance?'<em>50%</em>':''}−${preview.hit} <b>${preview.left?'→ '+preview.left:'KO'}</b></span>`:''),
          `slot ${candidate?'target':''} ${source?'source':''} ${hidden?'hidden':''} ${!hidden&&!u?'space':''}`,
          `data-slot="${s}-${i}" aria-label="${who(s,g)} · ${info}${attached?' · '+escape(attached):''} ${promote?'Promote for free ':''}${candidate?'select':''}${preview?' · '+(preview.chance?'on heads, ':'')+preview.hit+' damage, '+(preview.left?preview.left+' HP left':'knockout'):''}" ${hidden?'disabled':''}`)
      }).join('')}</div>`
  }
  tableCard(k){
    return this.print(k)
  }
  showPrint(k,actions='',back='close'){
    const dismiss=button(back,'','dismissPrint',`aria-label="${escape(this.copy.close)}"`)
    const controls=actions?'<div class="printCommands">'+actions+'</div>':''
    this.modal(`<div class="duelPrint">${this.tableCard(k)}${dismiss}</div>${controls}`,true,this.cardName(k))
  }
  half(s,g=this.g){
    const p=g.players[s],limit=rulesFor(g,s).prizes,n=g.turn?p.prizes.length:limit
    const rival=opponents[g.list],id=rival?.mari==='M7'?rival.form:rival?.mari||rival?.form||'M1'
    const owner=s?who(1,g)+'’s':'Your',top=p.discard.at(-1)
    const chips='<i class="prizeChip"><i></i></i>'.repeat(n)
    const warning=p.revealed?'Mari wins next turn':g.players[0].revealed?'You win next turn':''
    const guest=this.progress.life.locals[g.list]
    const avatar=guest&&!warning?'<i class="guestPortrait">'+guestSprite(guest)+'</i>':'<i style="--pic:var(--'+printMaster(warning?'M4':id)+')"></i>'
    const label=warning||guest?.name||cards[id]?.name||who(1,g)
    const discard=button('discard '+s,(top?this.tableCard(top):'')+'<b>'+p.discard.length+'</b>',
      'grave'+(top?'':' space'),`aria-label="${owner} discard pile · ${p.discard.length}"`)
    const deck=button('stock '+s,(p.deck.length?back:'')+'<b>'+(g.turn?p.deck.length:'–')+'</b>',
      'drawPile'+(p.deck.length?'':' space'),`aria-label="${owner} deck · ${g.turn?p.deck.length:'–'}"`)
    return `<div class="half ${s?'away':'home'}">
      ${s?`<div class="northwest ${warning?'lastTurn':''}">${avatar}<b role="status">${escape(label)}</b></div>`:''}
      ${limit?button('prizes',chips,'stakes',`aria-label="${owner} Prizes · ${n}"`):''}
      <div class="piles">${discard+deck}</div>
      ${this.zone(s,bench,g)+this.zone(s,front,g)}
    </div>`
  }
  prompt(){
    const g=this.g
    if(g.choice)return g.side?who(1,g)+' · '+g.choice.title:g.choice.title
    if(this.pick)return this.pick.text
    if(!g.side&&g.phase==='prep'&&['house','roller'].includes(g.practice)){
      const house=g.practice==='house',team=g.players[0].b
      if(g.turn===1&&!g.attached)return house?'Attach ♦ to Trickster. Watch your hand.':'Attach ♠ to Heavy Hitter.'
      if(g.turn===1)return 'End your turn. I’ll take mine!'
      if(g.turn===3&&house&&team[0]?.key==='DL'&&team[1]?.key==='D4')
        return g.attached?'Try Cut before Trickster attacks.':'Attach ♦ to The Dealer.'
      if(g.turn===3&&!house&&team[0]?.key==='S4')
        return g.attached?'Try Heavy Hitter’s first Strike.':'Attach another ♠ to Heavy Hitter.'
      if(g.turn===5&&house&&team[0]?.key==='DL')
        return g.attached?'Attack with your partner before Double Down.':'Attach ♣ to The Dealer.'
      if(g.turn===5&&!house&&team[1]?.key==='L1'&&!g.bet)return 'Mark a foe you can knock out this turn.'
    }
    if(g.practice==='relay'&&!g.side&&g.phase==='prep'&&g.players[0].b[0]?.key==='S4'&&g.players[0].b[1]?.key==='L1'){
      if(g.turn===1)return g.attached?'End turn and let Mari act':'Attach ♠ to Heavy Hitter'
      if(g.turn===3)return g.attached?'Hit Runner for 40, then end turn':'Attach a second ♠ to Heavy Hitter'
      if(g.turn===5)return g.bet?'Hit Runner for 70 to draw two':g.attached?'Tap The High Roller · Call Your Shot':'Attach a third ♠ to Heavy Hitter'
    }
    if(g.practice===true&&!g.side&&g.phase==='prep'&&g.players[0].b[1]?.key==='S4'&&g.players[0].b[0]?.key==='M1'&&g.players[0].b[2]?.key==='S1'){
      if(g.turn===1&&!g.attached)return 'Attach ♠ to Heavy Hitter'
      const p=g.players[0]
      if(g.turn===1&&p.hand.includes('G4'))return 'Equip Surge to Heavy Hitter'
      if(g.turn===1)return 'End turn and let Mari act'
      if(g.turn===3&&!g.attached)return 'Attach an Ace to Heavy Hitter'
      if(g.turn===3&&!g.event&&p.hand.includes('E1')){
        if(p.b[1].gear==='G4')return 'Play Refill to Empower Heavy Hitter'
      }
      if(g.turn===3&&pays(g.players[0].b[1].energy,'♠☆'))return 'Tap Heavy Hitter to borrow Sweep'
    }
    if(!g.turn)return 'Choose your opening team'
    if(g.side)return g.choice?.title||''
    if(g.phase==='promote')return 'Promote a Character'
    if(this.moves.some(a=>a.type==='promote'))return 'Tap a Benched Character to promote for free'
    if(g.phase==='prep2')return this.moves.some(a=>a.type==='play')?'Play cards or end your turn':'Actions complete · End your turn'
    if(this.flash&&this.flash.length<=42&&/fizzled|Tails|healed|hit |took |saved |knocked out/i.test(this.flash))return this.flash
    if(g.phase==='action')return 'Act again or go to Prep 2'
    if(g.turn===1)return 'Prepare only · No attack yet'
    if(!g.attached&&this.moves.some(a=>cards[a.key]?.type==='Ace'))return 'Attach an Ace or choose a move'
    return 'Tap a Character or play a card'
  }
  fan(s,g=this.g){
    const keys=g.players[s].hand
    if(s){
      // A reveal makes five identities public. Never expose their positions or other cards.
      const n=g.turn?keys.length:0
      const known=g.players[s].revealed?golden:[]
      return `<div class="fan oppo" aria-label="${n} cards" style="--size:${Math.max(1,n-1)}">
        ${fan(n,(i,style)=>'<div class="leaf" '+style+'>'+(known[i]?this.tableCard(known[i]):back)+'</div>')}</div>`
    }
    const chosen=keys[this.handIndex]===this.pick?.key?this.handIndex:keys.indexOf(this.pick?.key)
    return `<div class="fan hand mine ${keys.length>8?'long':''}" aria-label="${this.copy.hand}" style="--size:${Math.max(1,keys.length-1)}">
      ${fan(keys.length,(i,style)=>button('hand '+i,'<span class="paperLeaf">'+this.tableCard(keys[i])+'</span>',
        'leaf'+(chosen===i?' lifted':''),`${style} data-index="${i}" data-key="${keys[i]}" aria-label="${escape(this.cardName(keys[i]))}"`))}</div>`
  }
  openHand(i){
    const keys=this.g.players[0].hand
    if(!keys[i])return
    if(this.pick)this.clear()
    this.modal(`<div class="handView">
      <div class="fanFocus"></div>
      <div class="wideFan" style="--size:${Math.max(1,keys.length-1)}">
        ${fan(keys.length,(j,style)=>button('focus '+j,this.tableCard(keys[j]),'browseLeaf',
          `${style} data-index="${j}" data-key="${keys[j]}" aria-label="${escape(this.cardName(keys[j]))}"`))}
      </div></div>`,true,this.copy.hand)
    this.selectHand(i)
    this.dialog.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
  }
  selectHand(i){
    const view=this.dialog.querySelector('.handView'),k=this.g.players[0].hand[i]
    if(!view||!k)return
    this.handIndex=i
    for(const b of view.querySelectorAll('.browseLeaf'))b.setAttribute('aria-pressed',Number(b.dataset.index)===i)
    const a=!this.g.side&&this.moves.find(a=>a.key===k)
    const play=a&&a.to==null&&!a.pick?'go '+this.moves.indexOf(a):'play '+k
    const discard=this.moves.findIndex(m=>m.type==='trim'&&m.index===i)
    const action=discard>=0?command('go '+discard,'Discard · '+this.g.players[0].hand.length+' → '+rulesFor(this.g,0).handLimit,'hand'):a?command(play,'Play'):''
    const commands=action?'<div class="printCommands">'+action+'</div>':''
    view.querySelector('.fanFocus').innerHTML=button(a?.to!=null?play:'close',this.tableCard(k),'inHand',
      `data-index="${i}" data-key="${k}" aria-label="${escape(this.cardName(k))}"`)+commands
  }
  layout(g){
    return this.half(1,g)+this.half(0,g)+this.fan(1,g)+this.fan(0,g)
  }
  draw(){
    if(this.motion)return
    if(this.opening.layer?.isConnected&&this.opening.game===this.g&&(!this.editing||this.opening.purchase))return
    this.opening.stop()
    if(!this.g||this.toys.game!==this.g||this.editing){
      this.toys.reset()
      this.toys.game=this.g
    }
    if(this.g!==this.replay.game)this.replay.reset(this.g)
    if(this.editing)return this.binder.render()
    const g=this.g,scroll=this.main.querySelector('.hand')?.scrollLeft||0
    this.moves=g?legal(g):[]
    if(this.collection.starter==='pending'){
      this.main.innerHTML=this.firstDeal()
      return
    }
    if(this.city.active){
      this.main.innerHTML=this.city.render()
      return
    }
    const tools=`<nav>${ib('menu',this.copy.menu)+this.fullMarkup}</nav>`
    if(!g||g.phase==='coin'){
      this.main.innerHTML=tools+(g?.phase==='coin'?this.coin():this.binder.welcome())
      return
    }
    if(g.phase==='bonus'){
      this.main.innerHTML=tools+`<div class="lobby"><div class="toss"><h2>Extra draw</h2><p>${who(1,g)} needed ${g.bonus} more redraws than you.</p>${this.moves.map((a,i)=>button('go '+i,'Draw '+a.count,'gold')).join('')}</div></div>`
      return
    }
    const lesson=lessonFor(g),step=lessonStep(g)
    if(lesson&&g.result){
      this.main.innerHTML='<div class="town firstDeal">'+dialogue('M1',this.copy.lessonWin,'finishLesson')+'</div>'
      return
    }
    const setup=g.phase==='setup',promote=g.phase==='promote',bot=g.side===1
    const cmd=g.choice?'waiting':this.pick?'cancel':bot?'waiting':setup?'ready':promote?'waiting':g.phase==='action'?'prep2':'end'
    const label=cmd==='waiting'?(g.side?who(1,g):this.copy.choose):cmd==='prep2'?'Prep 2':this.copy[cmd]
    const sub=g.choice?'Resolving':setup?(g.first?who(1,g)+' goes first':'You go first'):promote?'Promote':(bot?who(1,g)+' · ':'')+({prep:'Prep 1',action:'Act',prep2:'Prep 2'}[g.phase]||'')
    const valid=this.moves.some(m=>m.type===cmd)||cmd==='cancel'
    const cue=step?(this.pick||!step.line?'':step.cue):bot&&!g.practice?'':this.pick||g.practice||g.choice||promote?this.prompt():setup?sub:''
    const extra=this.pick?.all?button('cancel',this.copy.cancel,'alternate'):this.pick||lesson?'':setup?button('auto',this.copy.auto,'alternate'):cmd==='prep2'?button('end',this.copy.end,'alternate'):''
    const main=this.pick?.all?button('go '+this.pick.confirm,'Attack','go'):button(cmd,cmd==='waiting'?'···':label,'go',`title="${escape(sub)}" ${valid?'':'disabled'}`)
    this.main.innerHTML=this.lessonBar()+tools+`<div class="feltTable ${setup?'setting':''} ${this.pick?'aiming':''}">
      <div class="wood"></div><div class="welt"></div><div class="felt"><div class="marking"></div></div><div class="inlay"></div>
      ${this.layout(g)}
      <div class="dealer">${main+extra}</div>
      ${button(this.canReplay?'replay':'history',svg('history'),'timepiece',`aria-label="${this.canReplay?this.copy.replay:this.copy.history}"`)}
      <div aria-live="polite" class="callout ${this.pick&&!g.practice&&!this.pick.selectFrom&&!this.pick.borrow?'quiet':''}">${cue?suitText(cue):''}<span>${escape(sub+' · '+this.flash)}</span></div>
      </div>`
    const row=this.main.querySelector('.hand')
    if(row)row.scrollLeft=scroll
    this.teach(step)
    this.toys.sync()
    if(g.result)return this.opening.start()
    if(this.pick){
      this.main.querySelector('.target')?.focus({preventScroll:true})
      paintAim(this)
    }
    if(g.choice&&!g.side&&this.isConnected)this.decision()
  }
  decision(){
    const g=this.g,c=g.choice,moves=this.moves
    if(!c||g.side)return
    const type=moves[0].type
    if(type==='trim')return this.openHand(Math.min(this.handIndex??0,g.players[0].hand.length-1))
    const label={activate:'Activate',decline:'Decline'}
    const prize=type==='claim',aim=type==='aim',recover=type==='recover'
    const options=moves.map((a,i)=>{
      const u=aim?g.players[1].b[a.to]:null
      const title=prize?'Prize '+(i+1):aim?this.cardName(u.key)+' · '+u.hp+' HP':c.labels?.[c.actions.indexOf(a)]||label[a.type]
      if(a.type==='bringIn'||a.type==='findAce'||a.type==='keep'||['arrange','study','cycle','member','souvenir'].includes(a.type)){
        const incoming=a.type==='bringIn'?g.players[g.side].b[a.to]:null
        const detail=incoming?'<small>'+incoming.energy.length+' attached '+(incoming.energy.length===1?'Ace':'Aces')+(incoming.gear?' · '+this.cardName(incoming.gear):'')+'</small>':''
        return button('go '+i,'<span class="mini">'+this.print(incoming?.key||a.pick)+'</span><span>'+title+detail+'</span>','row aimPick recoverPick')
      }
      if(recover&&a.pick){
        const cardInfo=duelCard(g,a.pick)
        const count=c.slot==null?1:g.players[g.side].discard.filter(k=>k===a.pick).length
        const info=cardInfo.type==='Ace'?'':cardInfo.text||[cardInfo.passive,...cardInfo.moves.map(m=>m.kind+' '+(m.cost||'Free'))].filter(Boolean).join(' · ')
        return button('go '+i,'<span class="mini">'+this.print(a.pick)+'</span><span>'+title+(count>1?'<small>'+count+' available</small>':'')+(info?'<small>'+suitText(info)+'</small>':'')+'</span>','row aimPick recoverPick')
      }
      return button('go '+i,prize?'<i class="back blue"></i><small>'+title+'</small>':aim?'<span class="mini">'+this.print(u.key)+'</span><span>'+title+'</span><b>'+(u.hp<=10?'KO':'−10')+'</b>':title,prize?'prizePick':aim?'row aimPick':a.type==='activate'?'gold':'row')
    }).join('')
    const text=lessonStep(g)?.line||(prize?'Take one face-down card into your hand.':c.text||'Choose the first ability to resolve. All targets lock in before damage.')
    const recent=g.log.at(-1)?.text
    this.modal(`<div class="eyebrow">${g.practice?'Practice':'Turn '+g.turn} / ${prize?'Knockout':'Ability'}</div><h2>${c.title}</h2><p>${text}</p><div class="${prize?'prizeRow':''}">${options}</div>${recent?'<p class="hint">'+suitText(recent)+'</p>':''}`,true)
  }
  aim(options,text,extra={}){
    this.close()
    const side=extra.attack?1:0
    this.pick={...extra,text,targets:options.map(a=>{
      const slot=extra.selectFrom?a.from:a.to
      const t={side,slot,a:extra.all||a}
      const move=extra.attack&&a.type==='move'&&moveFor(this.g,a).move
      if(move?.amount){
        const u=this.g.players[side].b[slot],hit=damage(this.g,a.from,a.n,slot,a.borrow)
        const saved=move.effect!=='strip'&&cards[u.gear]?.survive
        const left=u.hp>hit?u.hp-hit:saved||0
        t.value={hit,left,chance:this.g.players[0].b[a.from].status.includes('Confused')}
      }
      return t
    })}
    this.draw()
  }
  target(k){
    const options=this.moves.filter(m=>m.key===k)
    if(this.g.side||!options.length)return this.showPrint(k)
    if(this.pick?.key===k)return this.clear()
    const c=duelCard(this.g,k)
    if(c.play?.target==='benchShield'){
      this.aim(options,'Target an injured Benched ally to heal',{selectFrom:true,key:k})
    }else if(k==='E4'){
      this.showPrint(k,unique(options.map(a=>a.tag)).map(tag=>command('mode '+tag,tag)).join(''))
    }else if(options[0].pick){
      this.modal(`<h2>${c.name}</h2><p>${c.text}</p><div class="grid">${options.map(a=>button('go '+this.moves.indexOf(a),this.print(a.pick),'held')).join('')}</div>`)
    }else if(options[0].to==null){
      this.showPrint(k,command('go '+this.moves.indexOf(options[0]),'Play'))
    }else if(['ED3','ED4','ES5'].includes(k)||c.play?.target==='foe'){
      this.aim(options,c.name+(k==='ED3'?' · Target opposing Equipment':' · Target one opposing Active'),{key:k,attack:true})
    }else if(k==='E3'){
      this.aim(options,'Target an unlocked friendly Active',{selectFrom:true,key:k,swap:true})
    }else{
      this.aim(options,c.hp?'Place '+c.name:c.type==='Ace'?'Attach '+this.cardName(k):c.name+(c.type==='Equipment'?' · Choose a wearer':k==='EC1'?' · Target a Benched ally':k==='EH1'?' · Target an injured ally':' · Target one friendly Active'),{key:k})
    }
  }
  unitInfo(s,i,borrower=null){
    const g=this.g,u=g.players[s].b[i]
    const actor=borrower??i
    const moves=s||g.side?[]:this.moves.filter(a=>a.from===actor&&(borrower==null||a.borrow===i))
    if(!moves.length)return this.showPrint(u.key)
    const trigger=moves.find(a=>['bet','archive','checkout','review'].includes(a.type))
    const replacement=cards[u.gear]?.replace
    const canMove=n=>moves.some(a=>a.type==='move'&&a.n===n&&(borrower!=null||a.borrow==null))
    const move=n=>'move '+actor+' '+n+(borrower==null?'':' '+i)
    let actions=''
    if(replacement&&canMove(0))actions+=command(move(0),replacement.kind)
    if(borrower==null&&moves.some(a=>a.borrow!=null))actions+=command('borrow '+i,'Borrow','borrow')
    if(moves.some(a=>a.type==='swap'))actions+=command('swap '+i,'Swap','swap')
    if(moves.some(a=>a.type==='undo'))actions+=command('undo '+i,'Return','hand')
    const promotions=moves.filter(a=>a.type==='promote')
    for(const a of promotions)actions+=command('go '+this.moves.indexOf(a),
      promotions.length>1?'Promote '+(a.to+1):'Promote','promote')
    this.showPrint(u.key,actions)
    const print=this.dialog.querySelector('.duelPrint')
    const rows=printedRows(print.querySelector('.printFace'))
    const card=duelCard(g,u.key)
    const controls=rows.map(({name,n,bottom,height,marker})=>{
      let action
      if(n==null){
        if(!trigger)return ''
        action=trigger.type==='bet'?'bet '+i:trigger.type==='checkout'?'checkout '+i:'go '+this.moves.indexOf(trigger)
      }else{
        if(n===0&&replacement||!canMove(n))return ''
        action=move(n)
      }
      const label=n==null?name:[name,card.moves[n].cost||'Free',card.moves[n].amount].filter(Boolean).join(' · ')
      return button(action,'','printedMove',`aria-label="${escape(label)}" style="bottom:${bottom}%;height:${height}%;--marker:${marker}cqw"`)
    }).join('')
    print.insertAdjacentHTML('beforeend',controls)
  }
  borrow(from){
    const slots=unique(this.moves.filter(a=>a.from===from&&a.borrow!=null).map(a=>a.borrow))
    if(slots.length===1)return this.unitInfo(0,slots[0],from)
    this.close()
    this.pick={from,borrow:true,text:'Choose a teacher',targets:slots.map(slot=>({side:0,slot}))}
    this.draw()
  }
  slot(s,i){
    const g=this.g,u=g.players[s].b[i]
    if(this.pick){
      const matches=this.pick.targets.filter(t=>t.side===s&&t.slot===i)
      if(!matches.length){
        if(!s&&i>1&&u&&this.moves.some(a=>a.type==='promote'&&a.from===i)){
          // A placement selected from hand must not lock out promotion.
          this.clear()
          return this.unitInfo(s,i)
        }
        if(!s&&i===this.pick.from)this.clear()
        return
      }
      if(this.pick.borrow){
        const {from}=this.pick
        this.clear()
        return this.unitInfo(0,i,from)
      }
      if(this.pick.selectFrom){
        const {key,swap}=this.pick
        return this.aim(matches.map(m=>m.a),swap?'Target a Benched ally':'Target a friendly Active to protect',{key,from:i,swap})
      }
      if(matches.length===1)return this.apply(matches[0].a)
      const first=matches[0].a
      const title=first.pay?'Discard one Ace':first.tag?'Copy a condition':first.reserve!=null?'Target an opposing Benched Character':'Clear a condition'
      return this.modal('<h2>'+title+'</h2>'+matches.map(({a})=>{
        const u=g.players[1].b[a.reserve]
        const label=a.pay?this.cardName(a.pay):u?'Bench '+(a.reserve-1)+' · '+this.cardName(u.key)+' · '+u.hp+' HP':a.tag||a.clear
        return button('go '+this.moves.findIndex(x=>JSON.stringify(x)===JSON.stringify(a)),label,'row')
      }).join(''))
    }
    if(!s&&!g.side&&g.phase==='promote'&&u&&i>1){
      const options=this.moves.filter(a=>a.type==='promote'&&a.from===i)
      if(options.length===1)return this.apply(options[0])
      if(!options.length)return this.unitInfo(s,i)
      return this.aim(options,'Choose an Active slot',{from:i})
    }
    if(u)return this.unitInfo(s,i)
    if(!s&&!g.side){
      const chars=this.moves.filter(a=>a.key&&cards[a.key].hp&&a.to===i)
      const promote=this.moves.filter(a=>a.type==='promote'&&a.to===i)
      this.modal(`<h2>${i<2?'Active':'Bench'}</h2>${promote.map(a=>button('go '+this.moves.indexOf(a),'Promote '+this.cardName(g.players[0].b[a.from].key)+' · Bench '+(a.from-1),'row')).join('')}${chars.length?`<div class="grid">${chars.map(a=>button('go '+this.moves.indexOf(a),this.print(a.key),'held')).join('')}</div>`:promote.length?'':'<p>No character can enter here right now.</p>'}`)
    }
  }
  startDuel(generated,level=this.binder.level(),confirmed=false,offer=this.city.offer(),terms=this.city.terms){
    if(this.g&&!this.g.result||this.book.rival==='L1'||generated&&!this.collection.free)return
    if(!openRival(this.collection,this.book.rival)||!canUse(this.collection,this.binder.deck().list))return
    if(terms?.kind!=='trial'&&!confirmed&&this.city.warnBeforeDuel(()=>this.startDuel(generated,level,true,offer,terms)))return
    if(terms&&(!offer||!beginTerms(this.progress,offer.id,terms)))return this.modal('<p>'+this.copy.exchangePending+'</p>')
    const appointment=this.city.start(false)
    this.g=createGame(this.book.rival,{...this.binder.deck().list})
    if(this.collection.free)this.g.difficulty=level
    else if(offer){
      if(appointment)this.g.appointment=true
      this.g.rival=offer
      if(terms)this.g.terms=terms
      this.g.difficulty=offer.difficulty
    }
    if(generated)this.g.generated={...generated}
    this.resultDust=0
    this.flash='';this.save();return this.clear()
  }
  click(value){
    if(!value)return
    if(value==='campaigns')return this.campaign?.leave()
    if(value.startsWith('loot '))return this.opening.act(value.slice(5))
    const [action,arg,arg2,arg3]=value.split(' '),g=this.g,s=this.stats,i=Number(arg)
    const p=g?.players[0]
    if(this.collection.starter==='pending'&&!['full','close'].includes(action))return this.starterAction(action,arg,arg2)
    if(action==='illustrate')return this.studio.open(arg)
    if(this.city.click(action,arg,arg2)!==false||this.binder.click(action,arg,arg2)!==false)return
    switch(action){
      case 'menu':return this.menu()
      case 'setUpdate':return this.library?.check()
      case 'startFresh':{
        const t=this.copy
        return this.modal('<h2>'+t.resetTitle+'</h2><p>'+t.resetScope+'</p><p><strong>'+t.resetWarning+'</strong></p>'+
          button('eraseSave',t.eraseSave,'row danger')+button('close',t.cancel,'gold'))
      }
      case 'eraseSave':return this.startFresh()
      case 'full':if(this.dialog.querySelector('.deckMenu'))this.dialog.close();return this.capabilityProps?.browserFullscreen?.setActive?.(!this.full)
      case 'guide':return this.modal(guide(this.g?.previousFieldRules,this.g?.previousFinish))
      case 'edition':{
        if(!prints[arg]||prints[arg].standardOnly||!this.collection.free&&!discovered(this.collection,arg,true))return
        const reader=this.dialog.querySelector('.printReader')
        this.editions[arg]=arg2==='1'
        reader.querySelector('.printFace').outerHTML=this.print(arg,this.editions[arg])
        reader.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do===value)))
        const sheet=this.main.querySelector('.sheetCard .printFace[data-card="'+arg+'"]')
        if(sheet&&!sheet.closest('.fullArtAlbum'))sheet.outerHTML=this.print(arg)
        for(const face of this.main.querySelectorAll(`:is(.feltTable,.deckFace) .printFace[data-card="${arg}"]`))face.outerHTML=this.print(arg)
        this.binder.refreshEdition(arg)
        return
      }
      case 'close':if(!this.city.back())this.close();return
      case 'cancel':return this.clear()
      case 'teach':{
        const choices=Object.entries(starters).map(([id,d])=>'<div>'+button('guided '+id,this.print(d.leader,false),'sheetCard','aria-label="'+d.title+'"')+button('guided '+id,d.title,'gold')+'</div>').join('')
        return this.modal('<h2>'+this.copy.tutorial+'</h2><p>'+this.copy.tutorialChoice+'</p><div class="starterChoice">'+choices+'</div>')
      }
      case 'guided':return this.startLesson(arg)
      case 'finishLesson':
        if(lessonFor(g)&&g.result)return this.click('visit city')
        return
      case 'practice':{
        const lesson=(keys,heading,text,action)=>'<h3>'+heading+'</h3><div class="lessonTeam">'+keys.map(k=>'<div class="mini">'+this.print(k)+'</div>').join('')+'</div><p>'+suitText(text)+'</p>'+button(action,'Try '+heading,'gold')
        const choose=(key,title,mode)=>'<div>'+button(mode,this.print(key),'sheetCard','aria-label="'+title+'"')+button(mode,title,'gold')+'</div>'
        this.modal('<h2>Professor Mari</h2><p>“Pick one. I’ll play the other!”</p><div class="starterChoice">'+
          choose('L1','Call Your Shot','roller')+choose('DL','House Edge','house')+
          '</div><h2>Practice a combo</h2><p>Fixed openings. Practice leaves wins and unlocks alone.</p>'+
          lesson(['L1','S4'],'Call Your Shot','Attach ♠ to Heavy Hitter each turn. On turn 3, hit Runner for 40. On turn 5, mark Runner with The High Roller and discard a card. Finish Runner for 70 to draw two.','relay')+
          lesson(['M1','S4','S1'],'Professor’s Privilege','Attach ♠ and equip Surge to Heavy Hitter. End turn. On turn 3, attach ♥ to Heavy Hitter and play Refill. Borrow Runner’s Sweep to deal 40 to both opponents.','lesson'))
        return
      }
      case 'house':
      case 'roller':
      case 'relay':
      case 'lesson':{
        if(g&&!g.result)return
        this.city.start(true)
        const openings={house:[83,'DL','D4'],roller:[387,'S4','L1']}
        if(openings[action]){
          const [seed,...team]=openings[action]
          const game=createGame('instructor',null,seed,action)
          perform(game,{type:'deal',first:0})
          team.forEach((key,to)=>perform(game,{type:'play',key,to}))
          perform(game,{type:'ready'})
          this.g=game;this.flash='';this.save();return this.clear()
        }
        const relay=action==='relay'
        const game=createGame('instructor',null,relay?4733:207081,relay?'relay':true)
        perform(game,{type:'deal',first:0})
        const team=relay?['S4','L1']:['M1','S4','S1']
        team.forEach((key,to)=>perform(game,{type:'play',key,to}))
        perform(game,{type:'ready'})
        this.g=game;this.flash='';this.save();return this.clear()
      }
      case 'mode':return this.aim(this.moves.filter(a=>a.key==='E4'&&a.tag===arg),'Target an opposing Active for '+arg,{key:'E4',attack:true})
      case 'recall':return this.aim(this.moves.filter(a=>a.pick===arg&&a.type==='move'&&a.from===Number(arg2)&&a.borrow===(arg3?Number(arg3):undefined)),'Choose an empty Bench slot',{from:Number(arg2)})
      case 'playGenerated':case 'new':{
        if(g&&!g.result)return
        const generated=action==='playGenerated'
        const entry=generated&&this.collection.free&&this.rivalCache.read(this.book.rival,this.binder.level())
        if(generated&&!entry)return
        return this.startDuel(entry?.list,entry?.difficulty)
      }
      case 'abandon':
        if(lessonFor(g))return this.modal('<h2>'+this.copy.leaveLesson+'?</h2><p>'+this.copy.returnLesson+'</p>'+button('leave',this.copy.leaveLesson,'row')+button('close',this.copy.keep,'gold'))
        return this.modal(`<h2>${this.copy.leave}?</h2><p>${this.copy.leaveHelp}</p>${button('leave',this.copy.confirmLeave,'row danger')+button('close',this.copy.keep,'gold')}`)
      case 'leave':settle(this.progress,this.g,true);this.city.leave();this.g=null;this.save();return this.clear()
      case 'speed':s.fast=!s.fast;this.campaign?this.campaign.preferences(this):this.save();return this.menu()
      case 'sounds':this.toys.muted=!this.toys.muted;this.campaign?.preferences(this);return this.menu()
      case 'prizes':return this.modal('<h2>Prizes</h2><p>Each knockout lets you take one of your Prizes into your hand. Claim all of them to win.</p>'+specialRules(rulesFor(g,1)))
      case 'stock':{
        if(!i)return this.click('deck')
        const player=g.players[i]
        return this.modal('<h2>'+escape(who(1,g))+'</h2><p>'+escape(this.city.deckName(g.rival)||opponents[g.list]?.title||this.copy.practice)+'</p>'+specialRules(rulesFor(g,1))+(g.turn?'<p>'+player.deck.length+' in deck · '+player.hand.length+' in hand</p>':''))
      }
      case 'discard':{
        const pile=g.players[i].discard
        this.readingPile=i
        return pile.length?this.modal('<div class="spreading">'+[...pile].reverse().map(k=>button('read '+k,this.tableCard(k),
          'discarded',`aria-label="${escape(this.cardName(k))}"`)).join('')+'</div>'):this.modal('<h2>Empty discard pile</h2>')
      }
      case 'read':return this.showPrint(arg,'','discard '+this.readingPile)
      case 'focus':return this.selectHand(i)
      case 'replay':
        if(!this.canReplay||this.motion)return
        return this.animate(this.replay.actions,true,()=>{this.draw();this.schedule()})
      case 'history':return this.modal(`<h2>${this.copy.history}</h2>${this.canReplay&&!this.motion?button('replay',this.copy.replay,'row'):''}<p>${who(1,g)} plays ${g.generated?this.copy.generatedTitle:escape(this.city.deckName(g.rival)||opponents[g.list]?.title||'Practice')}.</p>`+[...g.log].reverse().map(l=>`<div class="entry"><b>${l.turn||'–'} · ${who(l.side,g)}</b><span>${suitText(l.text)}</span></div>`).join(''))
      case 'go':return this.apply(this.moves[i])
      case 'auto':{
        if(lessonFor(g))return
        const energy=p.hand.filter(k=>cards[k].type==='Ace')
        const score=k=>Math.max(0,...cards[k].moves.map(m=>pays(energy,m.cost)?m.amount||15:0))+cards[k].hp/20
        for(const a of this.moves.filter(a=>a.type==='undo'))perform(g,a)
        openingTeam(p,k=>score(k)+(cards[k].legendary?50:0)).forEach((key,to)=>perform(g,{type:'play',key,to}))
        this.save();return this.clear()
      }
      case 'play':return this.target(arg)
      case 'hand':return this.openHand(i)
      case 'slot':return this.slot(i,Number(arg2))
      case 'borrow':return this.borrow(i)
      case 'checkout':return this.aim(this.moves.filter(a=>a.type==='checkout'&&a.from===i),'Target Equipment on your Bench',{from:i})
      case 'move':{
        const options=this.moves.filter(a=>a.type==='move'&&a.from===i&&a.n===Number(arg2)&&a.borrow===(arg3?Number(arg3):undefined))
        if(!options.length)return
        const a=options[0],m=moveFor(g,a).move
        if(m.each){
          const hits=front.filter(to=>g.players[1].b[to]).map(to=>({...a,to}))
          return this.aim(hits,m.kind,{attack:true,from:i,all:a,confirm:this.moves.indexOf(a)})
        }
        if(a.pick)return this.modal('<h2>Recall</h2><div class="grid">'+unique(options.map(o=>o.pick)).map(k=>button('recall '+k+' '+i+(arg3?' '+arg3:''),this.print(k),'held')).join('')+'</div>')
        const attack=!!m.amount||!!m.enemy
        return this.aim(options,attack?'Target one opposing Active':({Protect:'Choose your partner',Triage:'Choose your injured partner',Charge:'Choose this Character'})[m.kind]||'Target one friendly Active',{attack,from:i})
      }
      case 'bet':return this.aim(this.moves.filter(a=>a.type==='bet'&&a.from===i),'Target one opposing Active to mark',{attack:true,from:i})
      case 'swap':return this.aim(this.moves.filter(a=>a.type==='swap'&&a.from===i),'Choose a replacement',{from:i,swap:true})
      case 'undo':return this.apply({type:'undo',from:i})
      case 'end':{
        const playable=this.moves.some(a=>a.type==='move')
        const energy=this.moves.some(a=>cards[a.key]?.type==='Ace')
        if(playable||energy)return this.modal(`<h2>End turn?</h2><p>${playable?'You still have a move available.':'You can still attach an Ace.'}</p>${button('finish','End turn','gold')+button('close','Keep playing','row')}`)
        return this.apply({type:'end'})
      }
      case 'finish':return this.apply({type:'end'})
      case 'prep2':
      case 'draw':
      case 'ready':return this.apply({type:action})
    }
  }
}
if(!customElements.get('marinara-capability-cards')){
  if(typeof __HOST_CAMPAIGNS__!=='undefined'&&__HOST_CAMPAIGNS__){
    customElements.define('aces-high-table',CardsTable)
    customElements.define('marinara-capability-cards',campaignHost(CardsTable))
  }else customElements.define('marinara-capability-cards',CardsTable)
}
