import test from 'node:test'
import {legacyPrints} from './prior-starters.mjs'
import assert from 'node:assert/strict'
import {cards,golden,validDeck,limit} from '../src/cards.js'
import {aceSplit,strategies} from '../src/decks.js'
import {createGame,perform,legal,unit,damage,openingTeam,canField} from '../src/duel.js'
import {think} from '../src/mari.js'
import {recordAction} from '../src/duel-events.js'

const play=(g,type,props={})=>{
  const a=legal(g).find(a=>a.type===type&&Object.keys(props).every(k=>props[k]===a[k]))
  assert.ok(a,JSON.stringify({type,props,moves:legal(g)}))
  perform(g,a)
}
const move=(g,from,n,to,more={})=>play(g,'move',{from,n,to,...more})
const object=(k,id)=>({...unit(k),id,energy:['♥','♦','♠','♣']})
function table(a,b,x='H9',y='C8'){
  const g=createGame('M1A',undefined,31)
  play(g,'deal',{first:0})
  if(g.phase==='bonus')play(g,'bonus',{count:0})
  play(g,'play',{to:0})
  play(g,'ready')
  g.turn=5
  g.serial=20
  for(const [s,p] of g.players.entries()){
    p.b=(s?[x,y]:[a,b]).map((k,i)=>object(k,s*5+i+1)).concat([null,null,null])
    p.discard=[];p.hand=[];p.deck=['♥','♠','♣','♣'];p.prizes=['D3','H3','C1','D3']
  }
  return g
}
test('Fourteen different centerpieces. Distinct forms coexist and identical Legendaries cannot re-enter',()=>{
  assert.equal(new Set(Object.values(strategies).map(d=>d.form)).size,14)
  for(const {form,list,mari} of Object.values(strategies)){
    const legend=cards[form]
    assert.equal(legend.portrait,mari)
    assert.ok(legend.legendary&&list[form])
    assert.deepEqual(Object.keys(list).filter(k=>cards[k].portrait),[form])
  }
  const p=table('M1','M1B').players[0]
  assert.equal(canField(p,'M1C'),true)
  assert.equal(canField(p,'M1B'),false)
})
test('Il Dottore forms use their entire printed name for the Legendary rule',()=>{
  const p=table('M3','RQ').players[0]
  assert.equal(canField(p,'RQ'),false)
  const key='testOtherResearcher'
  assert.equal(cards[key],undefined)
  try{
    cards[key]={...cards.RQ,key}
    assert.equal(canField(p,key),false)
    cards[key].name='Il Dottore, Another Form'
    assert.equal(canField(p,key),true)
  }finally{delete cards[key]}
})
// The official lists use only part of the First Message pool. These are
// legal combinations a player can build outside those lists.
test('Stunt Double powers Risk Taker and Cutting Room Editor sets up Archivist',()=>{
  const g=table('M1B','F02')
  move(g,1,0,0)
  assert.equal(g.players[0].b[1].hp,cards.F02.hp-10)
  assert.equal(damage(g,0,0,1),50)

  const h=table('M2B','F09')
  h.players[1].discard=['S1','H2','♠','♥']
  assert.equal(damage(h,0,1,1),30)
  move(h,1,0,0)
  assert.equal(h.players[1].discard.length,6)
  assert.equal(damage(h,0,1,1),50)
})
test('Second Take triggers Superfan. Arcade Keeper can supply Spotter without Pool Shark',()=>{
  const g=legacyPrints(table('M3','RQ'))
  g.players[0].hand=['FU1']
  play(g,'play',{key:'FU1',to:0})
  assert.equal(g.players[0].hand.length,1)
  assert.equal(g.players[1].b[0].hp,cards.H9.hp-10)
  play(g,'cheer',{to:1})
  assert.equal(damage(g,1,0,0),30)

  const h=table('M4B','F15'),p=h.players[0]
  p.b[0].energy=['♣','♣']
  p.b[1].energy=['♣','♣','♠']
  move(h,1,1,0,{pay:'♠'})
  play(h,'activate')
  assert.deepEqual(p.b[0].energy,['♣','♣','♠'])
  move(h,0,1,1,{pay:'♣'})
})
test('Trail Cook is a third name for Safari. Prop Builder recovers gear for Magpie',()=>{
  const g=table('M5','C8'),p=g.players[0]
  p.b[2]=unit('C5');p.b[3]=unit('H4');p.hand=['F14']
  assert.equal(damage(g,0,1,0),50)
  play(g,'play',{key:'F14',to:4})
  assert.equal(damage(g,0,1,0),60)
  assert.equal(p.hand.length,1)

  const h=table('M6C','F13'),q=h.players[0]
  q.discard=['G2'];q.b[2]=unit('C5')
  move(h,1,0,0)
  assert.deepEqual(q.hand,['G2'])
  play(h,'prep2')
  play(h,'play',{key:'G2',to:2})
  assert.equal(q.b[2].gear,'G2')
  assert.equal(q.hand.length,1)
})
test('Professor Mari support also works on First Message teams with no Mari',()=>{
  const g=table('L1','S2'),p=g.players[0]
  p.hand=['P1CU','P1CG']
  play(g,'play',{key:'P1CG',to:0})
  assert.equal(damage(g,0,0,0),20)
  play(g,'play',{key:'P1CU',to:0})
  assert.equal(damage(g,0,0,0),40)
  assert.equal(p.hand.length,1)
})
test('Dynamic Duo can lead in either order. The single draw can empower either ally and the researcher copies a chosen condition',()=>{
  const g=legacyPrints(table('M3','RQ')),[p,q]=g.players
  move(g,0,0,0)
  assert.equal(p.hand.length,1)
  assert.equal(g.choice.title,'He Noticed Me!!')
  play(g,'cheer',{to:1})
  assert.equal(damage(g,1,1,0),50)
  q.b[0].status.push('Vulnerable')
  assert.deepEqual(legal(g).filter(a=>a.n===1&&a.to===0).map(a=>a.tag),['Locked','Vulnerable'])
  move(g,1,1,0,{tag:'Locked'})
  assert.deepEqual(q.b[1].status,['Locked'])
  assert.equal(p.hand.length,1)
  const h=legacyPrints(table('M3','RQ'))
  move(h,1,0,0)
  play(h,'cheer',{to:0})
  assert.equal(damage(h,0,1,1),50)
  move(h,0,1,1)
  assert.equal(h.players[0].hand.length,2)
  assert.equal(h.choice,null)
})
test('Both halves have independent lines. Refreshing an existing condition and the turn draw grant nothing',()=>{
  const g=legacyPrints(table('M3','H3'))
  move(g,0,1,0)
  play(g,'decline')
  assert.equal(g.players[0].hand.length,1)
  const h=legacyPrints(table('RQ','D8'))
  h.players[1].b[0].status=['Locked']
  move(h,1,0,0)
  assert.deepEqual(h.players[0].hand,[])
  move(h,0,0,1)
  assert.equal(h.players[0].hand.length,1)
  const v=legacyPrints(table('H9','H1','M3','RQ'))
  play(v,'end')
  assert.equal(v.choice,null)
  assert.ok(!v.players[1].b[0].cheered)
})
test('Golden deck limits and 500 opening hands keep pieces out of AI setup and guarantee another Character',()=>{
  const pieces=Object.fromEntries(golden.map(k=>[k,1]))
  assert.ok(!validDeck({...pieces,'♥':55}))
  assert.ok(!validDeck({...pieces,LA:2,H3:1,'♥':53}))
  assert.ok(!validDeck({...pieces,M4:2,H3:1,'♥':53}))
  assert.ok(!validDeck({M4:4,'♥':56}))
  for(const key of golden){
    assert.equal(limit(key,{}),1)
    assert.equal(limit(key,{M4:2}),1)
    assert.ok(!validDeck({[key]:2,H3:1,'♥':57}))
    assert.ok(validDeck({[key]:1,H3:1,'♥':58}))
  }
  const deck={...pieces,H3:1,'♥':54}
  for(let n=1;n<1001;n+=2){
    const g=createGame('M4A',deck,n)
    play(g,'deal')
    assert.ok(g.players[0].hand.includes('H3'))
    assert.deepEqual(openingTeam(g.players[0],()=>1),['H3'])
    if(g.phase==='bonus')play(g,'bonus')
    play(g,'play',{key:'H3',to:0});play(g,'ready')
    assert.ok(g.players[1].b.every(u=>!u||!cards[u.key].golden))
  }
})
function almost(p){
  p.assembly=true
  p.hand=golden.slice(0,4)
}
test('Cleanup discards extra copies one at a time before Midturn, then reveals the five kept pieces',()=>{
  const g=table('H3','C5'),[p,q]=g.players
  almost(p)
  p.hand.push('RL','♥','♥','♥','E2')
  q.hand=Array(9).fill('♣')
  p.b[0].status=['Poisoned']
  const hp=p.b[0].hp
  play(g,'end')
  assert.equal(g.result,null)
  assert.equal(p.revealed,undefined)
  assert.equal(legal(g).length,9)
  assert.ok(legal(g).every(a=>a.type==='trim'))
  assert.throws(()=>perform(g,{type:'end'}))
  assert.equal(think(g).pick,'♥')
  play(g,'trim',{pick:'♥'})
  assert.equal(p.b[0].hp,hp)
  const action=recordAction(g,think(g),perform)
  assert.equal(action.events[0].kind,'discard')
  assert.equal(action.events[1].kind,'revealGolden')
  assert.deepEqual(p.discard,['♥','♥'])
  assert.equal(p.b[0].hp,hp-10)
  assert.equal(p.hand.length,7)
  assert.ok(p.revealed)
  assert.equal(q.hand.length,10)
  assert.equal(g.result,null)
  p.deck=[]
  p.b[2]=p.b[1];p.b[1]=null
  play(g,'end')
  while(g.choice)perform(g,think(g))
  assert.equal(g.result.golden,true)
  assert.equal(g.result.winner,0)
  assert.equal(p.b[1],null)
})
test('Finding the last piece on an opposing turn still gives the other player a full response turn',()=>{
  const g=table('H3','C5'),q=g.players[1]
  almost(q)
  q.b[0].hp=10;q.b[0].gear='G1';q.deck=['RL','♥','♣','♣']
  move(g,1,0,0);play(g,'claim',{index:0})
  assert.ok(q.hand.includes('RL'))
  assert.equal(q.revealed,undefined)
  play(g,'end')
  assert.equal(g.result,null)
  const action=recordAction(g,{type:'end'},perform)
  assert.ok(action.after.players[1].revealed)
  assert.deepEqual(action.after.players[1].hand,{length:q.hand.length})
  assert.equal(g.side,0)
  play(g,'end')
  assert.equal(g.result.winner,1)
})
test('A broken set needs a new reveal, a discarded piece never counts and a fourth Prize wins the race',()=>{
  for(const path of ['discard','disrupt','prize']){
    const g=table('H3','C5','D1','D3'),[p,q]=g.players
    almost(p);p.hand.push('RL')
    if(path==='discard')p.hand.push('♥','♥','♥')
    q.hand=['ED1']
    play(g,'end')
    if(path==='discard'){
      play(g,'trim',{pick:'RL'})
      assert.equal(p.revealed,undefined)
    }else if(path==='disrupt'){
      assert.ok(p.revealed)
      play(g,'play',{key:'ED1'})
      assert.equal(p.revealed,undefined)
      p.hand.push(p.discard.pop())
    }else{
      p.b[0].hp=10;q.prizes=['♥']
      move(g,0,0,0)
      assert.equal(g.result.winner,1)
      continue
    }
    play(g,'end')
    assert.equal(g.result,null)
  }
})
test('An older duel still wins immediately on Recruit, draw, Prize, recovery or the opponent’s turn',()=>{
  for(const key of ['E2','E1','EH4','claim','reserve']){
    const g=table('H3','C5'),[p,q]=g.players
    const owner=key==='reserve'?q:p
    g.previousFinish=true
    almost(owner)
    if(key==='claim'||key==='reserve'){
      q.b[0].hp=10
      if(key==='reserve'){q.b[0].gear='G1';q.deck=['RL','♥']}
      else p.prizes[0]='RL'
      move(g,1,0,0)
      play(g,'claim',{index:0})
    }else{
      p.hand.push(key)
      p.deck=['RL','♥']
      if(key==='EH4')p.discard=['RL']
      play(g,'play',{key})
    }
    assert.equal(g.result?.winner,key==='reserve'?1:0,key)
    assert.equal(g.result.golden,true)
    assert.match(g.result.reason,/Golden One/)
    assert.deepEqual(legal(g),[])
  }
})
test('Prize Exchange reveals only after commitment. The fifth piece arrives only after putting a card back',()=>{
  const g=table('C5','H2'),p=g.players[0]
  almost(p);p.hand.push('PX','♥')
  p.prizes[1]='RL'
  const h=structuredClone(g);h.players[0].prizes.reverse()
  assert.deepEqual(think(g),think(h))
  assert.deepEqual(legal(g).filter(a=>a.key==='PX'),[{type:'play',key:'PX'}])
  perform(g,think(g))
  assert.equal(g.choice.title,'Prize Exchange')
  perform(g,think(g))
  assert.equal(g.result,null)
  assert.equal(p.prizes.length,4)
  const exchange=structuredClone(g)
  play(exchange,'put',{pick:'LA'})
  assert.equal(exchange.result,null)
  assert.ok(exchange.players[0].prizes.includes('LA'))
  perform(g,think(g))
  assert.equal(g.result,null)
  assert.ok(p.prizes.includes('♥')&&p.prizes.length===4)
  assert.equal(g.event,true)
  play(g,'end')
  assert.ok(p.revealed)
  play(g,'end')
  assert.equal(g.result.winner,0)
})
test('Call Your Shot counts a knockout exactly once and expires without payoff on survival or replacement',()=>{
  for(const gear of [null,'G5']){
    const g=table('L1','S1'),[p,q]=g.players
    p.hand=['H6','♣']
    q.b[0].gear=gear;q.b[0].hp=30
    play(g,'bet',{to:0});play(g,'stake',{pick:'H6'})
    assert.equal(g.bet.target,q.b[0].id)
    assert.ok(p.discard.includes('H6')&&!legal(g).some(a=>a.type==='bet'))
    move(g,0,1,0)
    if(!gear)play(g,'claim')
    assert.equal(p.hand.length,gear?1:4)
    play(g,'end')
    assert.ok(!g.bet)
  }
})
test('Classic swap is optional, keeps the action spent and respects Locked',()=>{
  for(const locked of [true,false]){
    const g=table('M1','S1'),p=g.players[0]
    p.b[2]=unit('H9')
    if(locked)p.b[1].status=['Locked']
    move(g,1,0,0,{borrow:2})
    if(!locked)play(g,'follow')
    assert.equal(p.b[1].key,locked?'S1':'H9')
    assert.ok(!legal(g).some(a=>a.type==='move'&&a.from===1))
  }
})
test('Protected only creates Files when it reduces damage. Red Tape spends one and exposes the chosen Bench ally',()=>{
  const g=table('S1','H9','M2','H5'),[p,q]=g.players
  p.b[3]=unit('C6')
  q.b[1].status=['Protected']
  move(g,0,0,1)
  assert.equal(q.b[0].files,1)
  play(g,'end')
  move(g,0,1,1,{reserve:3})
  assert.equal(q.b[0].files,0)
  assert.ok(q.b[1].status.includes('Empowered'))
  assert.equal(p.b[1].key,'C6')
  assert.deepEqual(p.b[1].status,['Vulnerable'])
})
test('The Golden One has only the in-hand win and never catches a discarded Ace',()=>{
  assert.deepEqual(cards.M4.moves,[])
  assert.doesNotMatch(cards.M4.passive,/Spotter|Personal Best/)
  assert.deepEqual(aceSplit(strategies.M4A.list,19),aceSplit({...strategies.M4A.list,M4:0},19))
  assert.deepEqual(aceSplit({M4:1,H3:1},19),{'♥':19})
  const g=table('M4','B4'),p=g.players[0]
  assert.ok(!legal(g).some(a=>a.type==='move'&&a.from===0))
  move(g,1,1,1,{pay:'♠'})
  assert.equal(g.choice,null)
  assert.deepEqual(p.discard,['♠'])
})
test('Spotter catches the actual discarded Ace and pays for the powerlifter’s next attack',()=>{
  assert.match(cards.M4B.passive,/Spotter/)
  assert.equal(cards.M4B.moves[1].kind,'Personal Best')
  const g=table('M4B','B4'),p=g.players[0]
  p.b[0].energy=['♣','♥']
  move(g,1,1,1,{pay:'♠'})
  play(g,'activate')
  assert.deepEqual(p.b[0].energy,['♣','♥','♠'])
  assert.deepEqual(p.discard,[])
  move(g,0,1,0,{pay:'♥'})
})
test('Backspin bot discards the missing suit and uses Personal Best in the same turn',()=>{
  for(const needed of ['♠','♣']){
    const g=table('M4B','B4'),p=g.players[0]
    p.b[0].energy=['♠','♣'].filter(k=>k!==needed).concat('♥')
    p.b[1].energy=['♠','♣']
    const first=think(g)
    assert.equal(first.from,1)
    assert.equal(first.pay,needed)
    perform(g,first)
    assert.equal(g.choice.title,'Spotter')
    perform(g,think(g))
    assert.ok(p.b[0].energy.includes(needed))
    const second=think(g)
    assert.equal(second.from,0)
    assert.equal(second.n,1)
    perform(g,second)
    assert.equal(p.b[0].energy.length,2)
  }
})
test('Safari resets a returned scout and discards its attachments. Field Notes draws only on play from hand',()=>{
  const g=table('M5','C1'),p=g.players[0]
  p.b[2]={...unit('H6'),hp:10,energy:['♥'],gear:'G5',files:2}
  move(g,0,0,0);play(g,'return',{to:2});play(g,'prep2')
  assert.deepEqual(p.discard,['♥','G5'])
  play(g,'play',{key:'H6',to:2})
  assert.equal(p.b[2].hp,cards.H6.hp)
  assert.equal(p.b[2].files,undefined)
  assert.equal(p.hand.length,1)
})
test('YEET! discards real Equipment, hits the other slot and offers a different item, with optional decline',()=>{
  for(const take of [true,false]){
    const g=table('M6','C1'),[p,q]=g.players
    p.b[1].gear='GC3';p.discard=['GC3','G2']
    move(g,0,1,0);play(g,'throw',{to:1})
    assert.equal(q.b[1].hp,cards.C8.hp-20)
    assert.equal(p.b[1].gear,null)
    assert.deepEqual(legal(g),[{type:'recover',pick:'G2'},{type:'decline'}])
    play(g,take?'recover':'decline')
    assert.deepEqual(p.hand,take?['G2']:[])
  }
})
test('Risk, shields, big draws, archived records and Bench gear pay off for their own forms',()=>{
  const g=table('M1B','S1')
  move(g,0,0,0)
  assert.equal(damage(g,1,0,0),40)
  const h=table('M1C','S1')
  move(h,0,0,0)
  assert.equal(damage(h,1,0,0),40)
  const r=table('M3B','S1')
  r.players[0].hand=['E1'];play(r,'play',{key:'E1'})
  assert.equal(damage(r,1,0,0),40)
  const w=table('S1','S4','M2B','H3')
  w.players[1].b[1].status=['Protected']
  move(w,0,0,1)
  assert.equal(w.players[0].discard.length,2)
  const v=table('M6C','C1'),p=v.players[0]
  p.b[2]=unit('H3');p.hand=['G2']
  play(v,'play',{key:'G2',to:2})
  assert.deepEqual(p.hand,['♥'])
})

test('Volunteer Application commits the target and Utility before revealing Ace choices. The search is not a draw',()=>{
  const g=legacyPrints(table('D7','M3C')),p=g.players[0]
  p.hand=['ED5']
  p.deck=['H7','♣','♥','♣','♦','S1']
  p.b[0].gear='G3'
  assert.deepEqual(legal(g).filter(a=>a.key==='ED5'),[0,1].map(to=>({type:'play',key:'ED5',to})))
  play(g,'play',{key:'ED5',to:1})
  assert.ok(g.event&&p.b[1].status.includes('Poisoned'))
  assert.deepEqual(p.discard,['ED5'])
  assert.deepEqual(legal(g).map(a=>a.pick).sort(),['♣','♥','♦'].sort())
  assert.throws(()=>perform(g,{type:'findAce',pick:'♠'}),/Illegal/)
  assert.throws(()=>perform(g,{type:'decline'}),/Illegal/)
  const clone=JSON.parse(JSON.stringify(g))
  for(const state of [g,clone]){
    play(state,'findAce',{pick:'♥'})
    const owner=state.players[0]
    assert.equal(owner.hand[0],'♥')
    assert.equal(owner.hand.length,2) // Hype Squad drew exactly once from Poisoned.
    assert.ok(state.log.some(l=>l.text.includes('revealed Ace of Hearts')))
    assert.equal(state.choice.title,'Spark')
    play(state,'aim',{to:0})
    assert.equal(state.choice,null)
    assert.equal(owner.deck.length,4)
  }
  assert.deepEqual(g,clone)
})
test('Volunteer Application resolves zero or one distinct Ace automatically',()=>{
  for(const [deck,pick] of [[['H3','D2','S1'],null],[['H3','♠','♠'],'♠']]){
    const g=table('D7','H3'),p=g.players[0]
    p.deck=[...deck];p.hand=['ED5']
    const before=g.seed
    play(g,'play',{key:'ED5',to:0})
    assert.equal(g.choice,null)
    assert.notEqual(g.seed,before)
    assert.deepEqual(p.hand,pick?[pick]:[])
    assert.deepEqual([...p.deck,...p.hand].sort(),deck.sort())
    assert.ok(p.b[0].status.includes('Poisoned'))
  }
  const g=table('D7','S4'),p=g.players[0]
  p.b[0].energy=[];p.b[1].energy=['♠'];p.hand=['ED5'];p.deck=['♣','♠']
  play(g,'play',{key:'ED5',to:0})
  assert.equal(think(g).pick,'♠')
})
test('Retcon and Shift Change let the defender choose, preserve the attacking turn and apply incoming triggers',()=>{
  for(const key of ['D1','M2C']){
    const g=table(key,'S1'),[p,q]=g.players
    q.b[2]=unit('H3');q.b[4]=object('S4',14)
    q.b[4].energy=['♠','♠','♥']
    q.b[0].status=['Locked']
    const prior=q.b[0]
    move(g,0,1,0)
    assert.equal(g.turnSide,0)
    assert.equal(g.side,1)
    assert.equal(prior.hp,cards.H9.hp-(key==='D1'?30:40))
    assert.deepEqual(legal(g),[2,4].map(to=>({type:'bringIn',to})))
    assert.equal(think(g).to,4)
    assert.throws(()=>perform(g,{type:'bringIn',to:3}),/Illegal/)
    assert.throws(()=>perform(g,{type:'decline'}),/Illegal/)
    play(g,'bringIn',{to:4})
    assert.equal(g.side,0)
    assert.equal(q.b[4],prior)
    assert.deepEqual(prior.status,[])
    assert.equal(q.b[0].key,'S4')
    assert.deepEqual(q.b[0].status,key==='D1'?['Vulnerable']:[])
    assert.deepEqual(g.spent,[true,false])
    assert.ok(legal(g).some(a=>a.type==='move'&&a.from===1))
    assert.equal(p.swapped,undefined)
  }
})
test('The defender never gets a false choice, and a knockout awards a Prize instead of forcing a swap',()=>{
  for(const scenario of ['empty','single','lethal']){
    const g=table('D1','S1'),q=g.players[1]
    if(scenario!=='empty')q.b[3]=unit('H2')
    if(scenario==='lethal')q.b[4]=unit('S1')
    if(scenario==='lethal')q.b[0].hp=30
    move(g,0,1,0)
    if(scenario==='lethal'){
      assert.equal(q.b[0],null)
      assert.ok(legal(g).every(a=>a.type==='claim'))
    }else{
      assert.equal(g.choice,null)
      assert.equal(q.b[0].key,scenario==='empty'?'H9':'H2')
    }
  }
})
test('Memory Nag sees all simultaneous KOs in either order and excludes a Character saved by Second Chance',()=>{
  for(const slot of [0,1])for(const saved of [false,true]){
    const g=table('S1','H3',slot?'H9':'H6',slot?'H6':'H9'),q=g.players[1]
    q.b[2]=unit('H3')
    q.b[0].hp=q.b[1].hp=10
    if(saved)q.b[1-slot].gear='G5'
    move(g,0,2,undefined)
    while(g.choice)play(g,'claim')
    assert.deepEqual(q.hand,saved?[]:['H9'])
    assert.deepEqual(q.discard.filter(k=>cards[k].hp),['H6'])
    assert.equal(g.result,null)
  }
})
test('Memory Nag can choose its fellow casualty or an earlier copy of itself, but never the instance that just fell',()=>{
  const g=table('S1','H3','H6','S2'),q=g.players[1]
  q.b[2]=unit('H3')
  q.b[0].hp=q.b[1].hp=10
  q.discard=['H6','H9']
  move(g,0,2,undefined)
  play(g,'claim');play(g,'claim')
  assert.deepEqual(legal(g).map(a=>a.pick).sort(),['H6','H9','S2'])
  play(g,'recover',{pick:'S2'})
  assert.deepEqual(q.hand,['S2'])
  const h=table('S1','H3','H6','H6'),other=h.players[1]
  other.b[2]=unit('H3')
  other.b[0].hp=other.b[1].hp=10
  move(h,0,2,undefined)
  play(h,'claim');play(h,'claim');play(h,'order')
  assert.deepEqual(other.hand,['H6','H6'])
})
test('Declining He Noticed Me!! keeps it ready. Acceptance spends it',()=>{
  const g=legacyPrints(table('M3','S9')),p=g.players[0]
  p.b[2]=unit('C1')
  p.hand=['GC3']
  play(g,'play',{key:'GC3',to:2})
  play(g,'decline')
  move(g,0,1,0)
  assert.equal(g.choice.title,'He Noticed Me!!')
  play(g,'cheer',{to:1})
  assert.equal(damage(g,1,0,0),40)
  move(g,1,0,0)
  assert.equal(g.choice,null)
})
test('Trash Panda and Spotter spend their limits on accepting, not declining',()=>{
  const g=table('M6','S1'),p=g.players[0]
  p.b[1].hp=10;p.b[1].gear='G5';p.b[0].gear='GC3';p.discard=['G2'];p.hand=['ES3']
  play(g,'play',{key:'ES3',to:1})
  play(g,'decline')
  assert.equal(p.b[0].salvaged,undefined)
  move(g,0,1,0);play(g,'throw',{to:0})
  play(g,'recover',{pick:'G5'})
  assert.equal(p.b[0].salvaged,g.turn)
  for(const accept of [true,false]){
    const h=table('M4B','B4')
    move(h,1,1,1,{pay:'♠'})
    play(h,accept?'activate':'decline')
    assert.equal(h.players[0].b[0].lifted,accept?h.turn:undefined)
  }
})
test('Avenger remembers last turn’s attack damage even if healed, ignores earlier injuries and forgets after another turn',()=>{
  const g=table('S1','S1','H4','H9'),q=g.players[1]
  q.b[1].hp-=5
  move(g,0,0,1)
  play(g,'end')
  q.hand=['EH1']
  play(g,'play',{key:'EH1',to:1})
  assert.equal(q.b[1].hp,cards.H9.hp)
  assert.equal(damage(g,0,1,0),50)
  play(g,'end');play(g,'end')
  q.b[1].hp-=20
  assert.equal(damage(g,0,1,0),30)
})
test('Hot Streak draws one batch, and text describes cooldown, targeting, recoil, and recovery choices',()=>{
  for(const hurt of [true,false]){
    const g=legacyPrints(table('M3','S1')),p=g.players[0]
    p.hand=['ES4'];p.b[0].gear='G3';p.b[1].gear='G4'
    if(hurt)p.b[2]={...unit('S1'),hp:20}
    play(g,'play',{key:'ES4'})
    assert.equal(p.hand.length,hurt?3:2)
    assert.equal(g.choice,null)
    assert.deepEqual(p.b[1].status,['Empowered'])
  }
  assert.match(cards.ES4.text,/draw three instead/)
  assert.match(cards.H2.moves[1].text,/friendly Active Character/)
  assert.match(cards.H2.moves[2].text,/can’t use Triage/)
  assert.equal(cards.H3.moves[0].text,'Give your partner Protected.')
  assert.match(cards.H4.moves[1].text,/opponent’s last turn/)
  assert.match(cards.M5C.moves[0].text,/Choose an Equipment/)
  for(const c of Object.values(cards))for(const m of c.moves||[])if(m.effect==='recoil')assert.match(m.text,/recoil damage/)
})

test('First Message has one Legendary per suit pair and three distinct equipment roles',()=>{
  const leaders=['L1','F19','F20','F22','F24','F26'].map(k=>cards[k])
  assert.ok(leaders.every(c=>c.legendary))
  assert.equal(new Set(leaders.map(c=>c.suit)).size,6)
  for(const [key,name] of Object.entries({C1:'Equipment Manager',C4:'Inventory Tracker',F26:'Quartermaster, Fully Equipped'})){
    assert.equal(cards[key].name,name)
    assert.equal(Object.values(cards).filter(c=>c.name.includes(name.split(',')[0])).length,1)
  }
})
test('Close-Up marks only a survivor after two real hits. End Scene draws after the Prize',()=>{
  const g=table('S1','F19'),[p,q]=g.players
  q.b[0].hp=20;q.b[1].hp=80
  move(g,0,2,undefined)
  play(g,'claim')
  assert.deepEqual(legal(g),[{type:'closeUp',to:1},{type:'decline'}])
  play(g,'closeUp',{to:1})
  assert.deepEqual(q.b[1].status,['Vulnerable'])
  move(g,1,1,1)
  play(g,'claim')
  assert.equal(p.hand.length,3)
  assert.equal(p.deck.length,3)
  const h=table('S1','F19')
  h.players[1].b[0].status=['Protected']
  move(h,0,2,undefined)
  assert.equal(h.choice,null)
  const saved=table('F19','S1'),target=saved.players[1].b[0]
  target.gear='G5';target.hp=40
  move(saved,0,1,0)
  assert.ok(target.hp>0)
  assert.equal(saved.players[0].hand.length,0)
  assert.equal(target.finisher,undefined)
})
test('Cross-Reference spends two different suits and returns the chosen Character once in Prep 1',()=>{
  const g=table('F20','S4'),p=g.players[0]
  p.discard=['♣','♣','S4','C2']
  const allowed=()=>legal(g).some(a=>a.type==='archive')
  assert.ok(!allowed())
  p.discard.push('♥','♠')
  play(g,'archive')
  assert.equal(legal(g).length,4)
  play(g,'decline')
  assert.ok(allowed())
  play(g,'archive')
  play(g,'fileAces',{first:'♠',second:'♣'})
  play(g,'recover',{pick:'S4'})
  assert.deepEqual(p.deck.slice(-2),['♠','♣'])
  assert.deepEqual(p.discard,['♣','C2','♥'])
  assert.deepEqual(p.hand,['S4'])
  assert.ok(!allowed())
  g.turn+=2;g.phase='prep2'
  assert.ok(!allowed())
  g.phase='prep'
  play(g,'archive')
  assert.deepEqual(p.hand,['S4','C2'])
  assert.ok(!allowed())
})
test('Call Forwarding lets the opponent pick, respects turns and works with Plot hole and Rotate',()=>{
  const g=table('H1','D1'),[p,q]=g.players
  p.b[2]=object('F22',10)
  q.b[2]=object('F22',11);q.b[3]=object('S1',12)
  p.hand=['E3']
  play(g,'play',{key:'E3',from:0,to:2})
  assert.equal(g.side,0)
  play(g,'forward',{to:1})
  assert.equal(g.side,1)
  play(g,'bringIn',{to:2})
  assert.equal(g.side,0)
  assert.equal(g.choice,null)
  assert.equal(q.b[1].key,'F22')
  assert.deepEqual(q.b[1].status,['Vulnerable'])
  assert.equal(damage(g,0,1,1),80)
  assert.equal(p.b[0].forwarded,g.turn)
  const h=table('H1','D1')
  h.players[0].b[2]=object('F22',10)
  play(h,'swap',{from:0,to:2})
  assert.equal(h.choice,null)
  assert.ok(h.spent[0])
  const j=table('H1','D1')
  j.phase='promote'
  j.players[0].b[0]=null;j.players[0].b[2]=object('F22',10)
  j.players[1].b[2]=object('S1',11)
  play(j,'promote',{from:2,to:0})
  assert.equal(j.choice,null)
})
test('Shared Moment needs two real heals from one effect, including Professor Mari Utilities',()=>{
  for(const key of ['EH3','B5','P1AX']){
    const g=table('F24','H7'),p=g.players[0]
    p.hand=[key];p.b[0].hp-=40;p.b[1].hp-=40;p.b[1].gear='G4'
    play(g,'play',{key})
    if(key==='B5')play(g,'path',{route:'heal'})
    assert.equal(p.hand.length,key==='P1AX'?3:2)
    assert.ok(p.b[1].status.includes('Empowered'))
    move(g,0,1,0)
    assert.equal(p.hand.length,key==='P1AX'?3:2)
  }
  const h=table('F24','H7'),p=h.players[0]
  p.b[1].hp-=20
  move(h,0,1,0)
  assert.equal(p.hand.length,0)
  p.b[0].hp-=10
  move(h,1,1,0)
  assert.equal(p.hand.length,2)
})
test('Check Out returns Bench gear once, skips Trash Panda and allows a Magpie Cache replay',()=>{
  for(const partner of ['M6','M6C']){
    const g=table('F26',partner),p=g.players[0]
    p.b[2]=object('C4',10);p.b[2].gear='GC3';p.discard=['G1']
    play(g,'checkout',{from:0,to:2})
    assert.equal(g.choice,null)
    assert.deepEqual(p.discard,['G1'])
    assert.deepEqual(p.hand,['GC3'])
    assert.equal(p.b[2].gear,null)
    play(g,'play',{key:'GC3',to:2})
    while(g.choice)play(g,'order')
    assert.equal(p.hand.length,partner==='M6C'?2:1)
    assert.ok(!legal(g).some(a=>a.type==='checkout'))
    assert.equal(damage(g,0,1,0),40)
    g.turn+=2
    play(g,'checkout')
    play(g,'play',{key:'GC3',to:0})
    assert.equal(damage(g,0,1,0),60)
  }
})
test('A final Prize ends play before End Scene, and two hits against one foe cannot start Close-Up',()=>{
  const g=table('F19','S1'),[p,q]=g.players
  p.prizes=['D3'];q.b[0].hp=40
  move(g,0,1,0)
  assert.equal(g.result.winner,0)
  assert.deepEqual(p.hand,['D3'])
  assert.equal(p.deck.length,4)
  const h=table('F02','F19')
  h.players[0].b[0].energy.push('♠')
  move(h,0,1,0)
  assert.equal(h.choice,null)
  assert.equal(h.players[0].b[1].framed,undefined)
})
test('A Legendary Tracker and a Trail Cook healing each other in separate attacks do not draw',()=>{
  const g=table('F24','F14'),p=g.players[0]
  for(const u of p.b.slice(0,2))u.hp-=10
  move(g,0,0,0);move(g,1,0,1)
  assert.ok(p.b.slice(0,2).every(u=>u.hp===cards[u.key].hp))
  assert.equal(p.hand.length,0)
})
test('Check Out requires an Active Quartermaster and legal re-equipment in Prep 1',()=>{
  const g=table('C4','S1'),p=g.players[0]
  p.b[2]=object('F26',10);p.b[3]=object('H1',11);p.b[3].gear='GH1'
  const ready=()=>legal(g).some(a=>a.type==='checkout')
  assert.ok(!ready())
  p.b[0]=p.b[2];p.b[2]=null
  g.phase='prep2'
  assert.ok(!ready())
  g.phase='prep'
  play(g,'checkout')
  assert.deepEqual(legal(g).filter(a=>a.key==='GH1').map(a=>a.to),[3])
})
