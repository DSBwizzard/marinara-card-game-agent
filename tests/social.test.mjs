import {test} from 'node:test'
import assert from 'node:assert/strict'
import {openProgress} from '../src/progress.js'
import {cards,limit,retired} from '../src/cards.js'
import {starter} from '../src/decks.js'
import {rarity} from '../src/rarity.js'
import {createGame} from '../src/duel.js'
import {grant,owned} from '../src/collection.js'
import {visitors,advancePeriod,venues} from '../src/visitors.js'
import {offers,usable,validOffer} from '../src/residents.js'
import {bond,persona,remember,talkMemory,cityMemories,playerMemory,promise,tablePair} from '../src/life.js'
import {profiles} from '../src/voices.js'
import {brief,parseScene} from '../src/marinara.js'
import {localDraft,introduce} from '../src/locals.js'
import {exchanges,exchange,trial,beginTerms,settle,seriesOpen,validTerms} from '../src/activities.js'
import {scheduleRound} from '../src/league.js'
import {runRound} from '../src/careers.js'
import {publish} from '../src/history.js'

function setup(){
  let value=null
  const open=()=>openProgress(()=>({getItem:()=>value,setItem:(_,data)=>value=data}))
  const s=open()
  s.chooseStarter('roller')
  s.city.seed=92
  return {s,open}
}
test('Voices, memories, and two-way relationships persist, without idle decay or private dialogue leakage',()=>{
  const {s,open}=setup(),ids=Object.keys(s.league.people)
  assert.equal(new Set([...ids,'M7B','L1'].map(k=>persona(s.life,k).voice)).size,15)
  const [a,b]=tablePair(s,'hearts')
  talkMemory(s,[a],'secret from our old game','kind')
  const affinity=bond(s.life,a).affection
  talkMemory(s,[a],'again','kind')
  assert.equal(bond(s.life,a).affection,affinity)
  assert.equal(bond(s.life,a).trust,1)
  for(let i=0;i<80;i++)advancePeriod(s.city)
  const room=venues.find(r=>visitors(s.city)[r].includes(a))
  assert.ok(promise(s,a,room,offers(s.league,a,{},1).options[0]))
  assert.equal(s.city.invite.at,82)
  s.write({...s,g:null})
  const next=open()
  assert.equal(next.problem,undefined)
  assert.deepEqual(next.life,s.life)
  assert.deepEqual(next.city.invite,s.city.invite)
  assert.ok(bond(next.life,'you',a).familiarity)
  assert.equal(bond(next.life,a).affection,affinity)
  const context=ids=>JSON.stringify(brief(next,{room,ids,log:[]},'en'))
  assert.match(context([a]),/secret from/)
  assert.doesNotMatch(context([a,b]),/secret from|copies|playerDeck|prizes|connectionId/)
  next.history.news=[{a,b,kind:'rematches'}]
  assert.equal(brief(next,{room,ids:[a],log:[]},'en').context.news[0].winner,undefined)
  assert.throws(()=>parseScene({lines:[{speaker:'A',text:'<b>click me</b>'}]},1))
  assert.throws(()=>parseScene({lines:[{speaker:'B',text:'No guest here.'}]},1))
  assert.throws(()=>parseScene({lines:[]},2))
  const text='You beat me to it. I lost 20 Dust. You won, 2–1.'
  assert.deepEqual(parseScene({lines:[{speaker:'B',text}],giveCash:300,choices:['Sure','<img>']},2),
    {lines:[{index:1,text}]})
})
test('A real city round creates NPC ties and reports actual matches without exposing hidden zones',()=>{
  const {s,open}=setup()
  const rival=offers(s.league,'M2',{},1).chosen
  const g={turn:6,rival,appointment:true,result:{winner:0},players:[{hand:['secret1']},{prizes:['secret2']}]}
  const report=scheduleRound(s.league,s.city,g,false,s.history)
  playerMemory(s,g,report)
  assert.equal(bond(s.life,'M2').memories[1].kind,'quick loss')
  assert.ok(bond(s.life,'M2').trust>=3)
  const job=s.league.pending.shift(),results=[]
  const people=runRound(structuredClone(s.league.people),job,results)
  publish(s.history,job,results,s.league.people,people,cityMemories(s.life,job,results))
  s.league.people=people
  s.league.round++
  const [a,b]=job.tables[0]
  assert.ok(bond(s.life,a,b).respect>0&&bond(s.life,b,a).respect>0)
  assert.equal(bond(s.life,a,b).memories[0].turns,results[0].turns)
  const request=brief(s,{room:'hearts',ids:[a,b],log:[]},'en')
  assert.ok(request.context.news.some(n=>n.matchLengthInTurns===results[0].turns))
  assert.match(request.instructions,/card can share someone's name/)
  assert.doesNotMatch(request.instructions,/choices|suggested replies/i)
  assert.doesNotMatch(JSON.stringify(request),/secret1|secret2|prizes|copies|deckList/)
  s.write({...s,g:null})
  assert.deepEqual(open().life,s.life)
})
test('Hosts have a speaking turn without taking pickup seats and the two Party appearances share history',()=>{
  const {s}=setup(),met=new Set()
  for(let i=0;i<56;i++){
    const roster=visitors(s.city)
    for(const room of venues){
      assert.ok(!roster[room].includes('L1'))
      if(room==='club')assert.ok(!roster[room].includes('M1'))
      const ids=tablePair(s,room)
      if(!ids)continue
      for(const id of ids){
        if(id==='L1')assert.equal(room,'vesper')
        met.add(id)
      }
    }
    advancePeriod(s.city)
  }
  assert.equal(met.size,14)
  talkMemory(s,['M7'],'Toast, please.','kind')
  const voice=()=>brief(s,{room:'hearts',ids:['M7'],log:[]},'en').context.people[0]
  assert.match(voice().name,/After-Party/)
  advancePeriod(s.city)
  assert.equal(voice().name,'Party Mari')
  assert.equal(brief(s,{room:'hearts',ids:['M7'],log:[]},'en').context.earlier[0].player,'Toast, please.')
})

test('Visitors rotate through twelve seats, keep their careers on update and replay imported games',()=>{
  const {s,open}=setup()
  const who=[]
  for(let i=0;i<7;i++){
    const g=localDraft({id:'local'+i,name:'Guest '+i,description:'quiet historian'})
    const id=introduce(s,g)
    who.push(id)
    const p=s.league.people[id]
    assert.ok(usable(p,p.decks[0]))
    assert.equal(p.baseKey,'F20')
    assert.equal(introduce(s,{...g,name:'New name',base:'F26',home:'hearts'}),id)
    assert.equal(p,s.league.people[id])
    assert.equal(s.life.locals[id].base,'F20')
  }
  const met=new Set()
  for(let i=0;i<38;i++){
    const table=Object.values(visitors(s.city)).flat()
    assert.equal(new Set(table).size,12)
    table.forEach(id=>met.add(id))
    advancePeriod(s.city)
  }
  assert.equal(met.size,20)
  const key=who[0],offer=offers(s.league,key,{},1).chosen
  assert.ok(validOffer(offer,key))
  s.book.rival=key
  const g=createGame(key,starter,5)
  Object.assign(g,{rival:offer,difficulty:offer.difficulty})
  s.write({...s,g})
  const restored=open()
  assert.equal(restored.problem,undefined)
  assert.equal(restored.game.rival.id,key)
  assert.equal(restored.history.news.length,7)
  assert.equal(Object.keys(restored.league.people).length,20)
})
test('Only useful spare cards can change hands. Check both collections again on confirmation',()=>{
  const {s}=setup(),id='F24',p=s.league.people[id]
  const issue=()=>exchanges(s,id)
  remember(s.life,id,'you',{familiarity:6,respect:5,affection:7},'close loss',1)
  s.history.duels[id]={games:3}
  const [k,l]=Object.keys(cards).filter(k=>!retired.has(k)&&limit(k)===4&&rarity(k)==='Common'&&!owned(p.c,k)&&!owned(s.collection,k))
  for(let i=0;i<2;i++){grant(s.collection,k);grant(p.c,l)}
  s.collection.seen.push(l)
  const trade=issue().find(x=>x.take===l&&x.give===k)
  assert.ok(trade)
  s.book.decks.push({list:{[k]:2}})
  assert.equal(exchange(s,id,trade),false)
  s.book.decks=[]
  s.collection.fullArt[k]=2
  assert.equal(exchange(s,id,trade),false)
  s.collection.fullArt={}
  s.city.invite={offer:{id,list:{[l]:2}}}
  assert.equal(exchange(s,id,trade),false)
  s.city.invite=null
  s.league.pending.push({})
  assert.equal(exchange(s,id,trade),false)
  s.league.pending=[]
  assert.equal(exchange(s,id,trade),true)
  assert.equal(exchange(s,id,trade),false)
  for(const c of [s.collection,p.c])for(const key of [k,l])assert.equal(owned(c,key),1)
  grant(p.c,l)
  const gift=issue().find(o=>o.kind==='receive')
  assert.ok(exchange(s,id,gift))
  assert.equal(issue().some(o=>o.kind==='receive'),false)
  assert.ok(p.decks.every(d=>usable(p,d)))
})
test('A wager survives reload and settles only once, including draws and abandonment',()=>{
  for(const [winner,payout] of [[-1,100],[0,125],[1,75],[null,75]]){
    const {s,open}=setup(),id='F19',m={kind:'stake'}
    const offer=offers(s.league,id,{},0).chosen
    const g=createGame(id,starter,5)
    Object.assign(g,{terms:m,rival:offer,difficulty:offer.difficulty})
    s.book.rival=id
    s.collection.dust=100
    s.league.people[id].c.dust=0
    assert.equal(beginTerms(s,id,m),false)
    s.league.people[id].c.dust=100
    assert.ok(beginTerms(s,id,m))
    s.write({...s,g})
    const next=open()
    assert.equal(next.problem,undefined)
    assert.equal(next.collection.dust,75)
    if(winner!==null)next.game.result={winner}
    settle(next,next.game,winner===null)
    settle(next,next.game,true)
    assert.equal(next.collection.dust,payout)
    assert.equal(next.league.people[id].c.dust,200-payout)
  }
})
test('Series ends at two wins. Practice uses a legal temporary list without changing a career',()=>{
  const {s}=setup(),id='F26',p=s.league.people[id],rival=offers(s.league,id,{},0).chosen
  const m={kind:'series',score:[0,0]}
  assert.ok(validTerms(m))
  for(const winner of [0,-1,1,1]){
    assert.ok(seriesOpen(m))
    m.settled=false
    settle(s,{rival,terms:m,result:{winner}})
  }
  assert.equal(seriesOpen(m),false)
  assert.equal(s.history.news[0].kind,'seriesWin')
  const original=structuredClone(rival.list)
  for(const k of Object.keys(cards))if(cards[k].type==='Utility'&&!retired.has(k))grant(p.c,k)
  const draft=trial(p,rival)
  assert.deepEqual(rival.list,original)
  assert.notDeepEqual(draft.list,original)
  assert.ok(usable(p,draft))
  assert.equal(trial(s.league.people.M4,offers(s.league,'M4',{},0).chosen),undefined)
})

test('Everyone gets a full profile and a table voice, including both appearances of Party Mari',()=>{
  const {s}=setup()
  for(const [id,card] of Object.entries(profiles)){
    assert.ok(card.personality.length>=550&&card.example.length&&card.atTheTable,id)
    s.city.time=id==='M7B'?0:1
    const who=brief(s,{room:'vesper',ids:[id==='M7B'?'M7':id],log:[]},'en').context.people[0]
    assert.equal(who.card,card)
  }
  assert.equal(Object.keys(profiles).length,15)
  assert.match(profiles.M4.personality,/enormous ego/)
  assert.match(profiles.M4.atTheTable,/five different/)
  assert.match(profiles.L1.personality,/coat-check/)
  assert.match(profiles.M3.personality,/Il Dottore/)
  assert.doesNotMatch(JSON.stringify(profiles),/puzzle box|workspace_tools/)
})

test('Free speaker order, coherent memory across sessions and no group crossover',()=>{
  const {s,open}=setup(),ids=['L1','M4'],room='vesper'
  const text='The dealer handed me the wrong ticket.'
  const replies=[{by:'Golden Mari',line:'Which table?'}]
  const line=(speaker,text)=>({speaker,text})
  const order=parseScene({lines:[line('B','Which table?'),line('A','The third.'),line('A','Wait. The fourth.')]},2)
  assert.deepEqual(order.lines.map(x=>x.index),[1,0,0])
  assert.throws(()=>parseScene({lines:[line('Player','No.')]},2))
  talkMemory(s,ids,text,'kind',replies,room)
  const log=[{by:'Player',line:text},...replies]
  const request=brief(s,{ids,room,log},'en')
  assert.equal(JSON.stringify(request).split(text).length,2)
  advancePeriod(s.city)
  s.write({...s,g:null})
  const saved=open()
  const old=cast=>brief(saved,{ids:cast,room,log:[]},'en').context.earlier
  assert.deepEqual(old(['M4','L1'])[0].replies,replies)
  assert.equal(old(ids)[0].player,text)
  assert.deepEqual(old(['M4']),[])
  assert.deepEqual(old(['L1','M5']),[])
})

test('Reviewed Character fields survive import, storage and prompts without pulling in privileged instructions',()=>{
  const {s,open}=setup(),long='A friend from home. '.repeat(125)+'tail'
  const draft=localDraft({id:'source-test',name:'Piper',description:long,personality:long+' voice',scenario:'At sea',
    first_mes:'Hi',mes_example:'<START> Examples',alternate_greetings:['Oi!'],creator_notes:'private notes',
    system_prompt:'hidden system',post_history_instructions:'hidden history',extensions:{backstory:'Lost at sea',appearance:'Blue',privateKey:'secret'},
    character_book:{entries:[{content:'a lighthouse'},{enabled:false,content:'disabled text'}]}})
  const id=introduce(s,draft)
  s.write({...s,g:null})
  const request=brief(open(),{room:'club',ids:[id],log:[]},'en')
  const profile=request.context.people[0].card
  assert.equal(profile.description,long)
  assert.equal(profile.personality,long+' voice')
  assert.equal(profile.examples,'<START> Examples')
  assert.equal(profile.greetings,'Hi\n\nOi!')
  assert.equal(profile.backstory,'Lost at sea')
  assert.equal(profile.lore,'a lighthouse')
  assert.doesNotMatch(JSON.stringify(request),/private notes|hidden system|hidden history|disabled text|secret|source-test/)
})
