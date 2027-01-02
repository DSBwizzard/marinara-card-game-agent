import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,countList,setOf,casino,foundation,expansion} from '../src/cards.js'
import {firstMessage,professorMari,rematchSupport} from '../src/sets.js'
import {artwork} from '../src/art.js'
import {sketches} from '../src/sketches.js'
import {unit,createGame,perform,legal,moveFor,damage} from '../src/duel.js'
import {housePrints} from '../src/foundations.js'
import {opponents,priorFoundations,previousRoster,previousLists,preReviewLists,reviewSwaps,deckFor} from '../src/decks.js'
import {think} from '../src/mari.js'
import {foil} from '../sim/foil.mjs'

const additions=Object.values({...firstMessage,...professorMari})
test('Three full sets, four shared Aces and a face for every new game card',()=>{
  const counts=set=>countList(Object.fromEntries(Object.keys(cards).filter(k=>setOf(k)===set).map(k=>[k,1])))
  assert.deepEqual(counts(casino),{Character:60,Equipment:27,Utility:34,Ace:4,total:125})
  assert.deepEqual(counts(foundation),{Character:64,Equipment:23,Utility:38,Ace:0,total:125})
  assert.deepEqual(counts(expansion),{Character:69,Equipment:26,Utility:30,Ace:0,total:125})
  assert.equal(additions.length,125)
  const missing=[...additions,...Object.values(rematchSupport)].filter(c=>!c.role&&!artwork[c.key])
  assert.deepEqual(Object.keys(sketches).sort(),missing.map(c=>c.key).sort())
  assert.equal(new Set(Object.values(sketches)).size,missing.length)
  for(const c of additions){
    assert.deepEqual(cards[c.key],housePrints[c.key]?{...c,name:housePrints[c.key]}:c)
    if(artwork[c.key])assert.ok(!c.role)
    else if(c.role)assert.ok(artwork[c.role]&&!sketches[c.key])
    else assert.doesNotMatch(sketches[c.key],/undefined|NaN/)
  }
})
function table(key){
  const g=createGame('M1A',undefined,237)
  perform(g,{type:'deal',first:0})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
  perform(g,legal(g).find(a=>a.type==='play'&&a.to===0))
  perform(g,{type:'ready'})
  g.turn=5
  for(const [side,p] of g.players.entries()){
    p.hand=[]
    p.discard=['H1','G2','♠']
    p.deck=['♣','♠','♥','♦','S2','S4','E1']
    p.b=[unit(side?'S1':key),unit('H1'),unit('S2'),null,null]
    p.b[0].energy=['♠','♠','♣','♣','♦','♦','♥','♥']
    if(!side){
      for(const u of p.b.filter(Boolean))u.hp-=30
    }
  }
  return g
}
const lead=suit=>({'♣':'C1','♦':'D3','♥':'H4','♠':'S1'}[suit]||'S1')
function resolve(g,a){
  perform(g,a)
  while(g.choice&&!g.result)perform(g,think(g))
  assert.ok(!g.fault)
}
test('Every added Character can pay for and use each printed move',()=>{
  for(const c of additions.filter(c=>c.hp)){
    for(const [n,m] of c.moves.entries()){
      const g=table(c.key)
      const action=legal(g).find(a=>a.type==='move'&&a.from===0&&a.n===n)
      assert.ok(action,c.name+' '+m.kind)
      assert.equal(moveFor(g,action).move,m)
      resolve(g,action)
      assert.ok(g.spent[0],c.name)
    }
  }
})
test('Each new Utility uses the printed side, targets, recovery, mill and draw in both bots’ legal plays',()=>{
  for(const {key,suit,play:e} of additions.filter(c=>c.play)){
    const g=table(lead(suit)),[p,q]=g.players
    p.hand=[key]
    const actions=legal(g).filter(a=>a.key===key)
    const single=['ally','foe','benchShield'].includes(e.target)
    assert.deepEqual(actions.map(a=>a.to),single?[0,1]:[undefined],key)
    for(const policy of [think,foil])assert.ok(legal(g).some(a=>JSON.stringify(a)===JSON.stringify(policy(g))),key)
    const friendly=['ally','team','benchShield'].includes(e.target)
    const team=friendly?p:q
    const before=team.b.map(u=>u?.hp)
    resolve(g,actions[0])
    assert.equal(g.event,true)
    assert.ok(p.discard.includes(key))
    const expectedDraw=['P3BU','P5AU','P6CU'].includes(key)?0:e.draw||0
    assert.equal(p.deck.length,7-(e.dig||0)-expectedDraw,key)
    assert.equal(q.deck.length,7-(e.mill||0),key)
    if(e.recover)assert.ok(p.hand.some(k=>cards[k].type===e.recover),key)
    assert.equal(p.hand.length,expectedDraw+Number(!!e.recover),key)
    if(e.status)assert.ok(team.b[0].status.includes(e.status),key)
    for(const i of [0,1,2]){
      const affected=e.target==='benchShield'?i===2:i===0||i===1&&!single
      assert.equal(team.b[i].hp,before[i]+(affected?(e.heal||0)-(e.damage||0):0),key)
    }
  }
})
test('Thunder sheet needs two real hits. Loose end takes any Ace. Enforce mills and Best angle empowers',()=>{
  for(const blocked of [false,true]){
    const g=table('F05'),[p,q]=g.players
    p.b[0].energy=['♠','♥']
    if(blocked)q.b[1].status=['Protected']
    const hp=q.b.slice(0,2).map(u=>u.hp)
    resolve(g,legal(g).find(a=>a.type==='move'&&a.from===0&&a.n===1))
    assert.deepEqual(q.b.slice(0,2).map((u,i)=>hp[i]-u.hp),[10,blocked?0:10])
    assert.equal(p.hand.length,blocked?0:1)
  }
  for(const [key,n,amount] of [['F12',0,10],['P2A2',1,30],['P3A1',1,30]]){
    const g=table(key),[p,q]=g.players,foe=q.b[0],hp=foe.hp
    if(key==='F12')p.b[0].energy=['♣']
    if(key==='P2A2')foe.status=['Locked']
    const a=legal(g).find(a=>a.type==='move'&&a.from===0&&a.n===n&&a.to===0)
    assert.ok(a,key)
    resolve(g,a)
    assert.equal(hp-foe.hp,amount)
    if(key==='F12')assert.ok(foe.status.includes('Vulnerable'))
    if(key==='P2A2')assert.equal(q.deck.length,5)
    if(key==='P3A1')assert.ok(p.b[1].status.includes('Empowered'))
  }
})
test('Each revised opponent changes only two cards and preserves its Ace split',()=>{
  for(const [id,from,to] of [['F19','FU5','FU6'],['M1A','S6','S9'],['M2A','P2AU','E1']]){
    const expected=deckFor(previousLists[id])
    expected.splice(expected.lastIndexOf(from)-1,2,to,to)
    assert.deepEqual(deckFor(preReviewLists[id]??previousRoster[id]?.list??priorFoundations[id]),expected)
  }
})
test('The seven approvals keep every other card and the original Ace counts',()=>{
  assert.deepEqual(reviewSwaps,{F26:['FG3','GC3',1],M2A:['E1','P1CU',2],M2B:['ED3','P2BU',1],
    M2C:['ED3','P1CU',2],M3B:['ES5','B5',1],M4A:['H2','P4A1',1],M6C:['ED4','P6CU',1]})
  for(const [id,[from,to,n]] of Object.entries(reviewSwaps)){
    const list={...preReviewLists[id]}
    if(!(list[from]-=n))delete list[from]
    list[to]=(list[to]||0)+n
    if(id==='F26'){list.F15=list.F27;delete list.F27}
    assert.deepEqual(previousRoster[id]?.list??priorFoundations[id],list)
  }
})
test('Both pilots prefer to equip Office Mari with Desk Calendar when legal, even on the Bench',()=>{
  for(const pilot of [think,foil])for(const pos of [0,1,2]){
    const g=table('H5'),p=g.players[0]
    p.b[pos]=unit('M2')
    p.hand=['G3','P2AG']
    const equip=pilot(g)
    assert.equal(equip.key,'P2AG')
    assert.equal(equip.to,pos)
    resolve(g,equip)
    assert.equal(p.b[pos].gear,'P2AG')
    p.hand=['P2AG']
    assert.notEqual(pilot(g).to,pos)
  }
})
test('Paid Holiday needs a wounded reserve and protects a separately chosen Active',()=>{
  const g=table('H3'),p=g.players[0]
  p.hand=['P2AU']
  p.b[2].hp=cards.S2.hp
  const choices=()=>legal(g).filter(a=>a.key==='P2AU')
  assert.equal(choices().length,0)
  p.b[2].hp-=10
  p.b[3]=unit('H4');p.b[3].hp-=40
  assert.equal(choices().length,4)
  resolve(g,choices().find(a=>a.from===3&&a.to===1))
  assert.equal(p.b[3].hp,cards.H4.hp-10)
  assert.equal(p.b[2].hp,cards.S2.hp-10)
  assert.deepEqual(p.b[1].status,['Protected'])
  assert.deepEqual(p.b[3].status,[])
})
test('Meet and Greet draws two only on a knockout that survives the Second Chance check',()=>{
  for(const saved of [true,false]){
    const g=table('S1'),[p,q]=g.players
    q.b[0].hp=10
    if(saved)q.b[0].gear='G5'
    p.hand=['P3BU'];p.b[0].gear='G4'
    resolve(g,legal(g).find(a=>a.key==='P3BU'&&a.to===0))
    assert.equal(p.deck.length,saved?7:5)
    assert.equal(p.b[0].status.includes('Empowered'),!saved)
    assert.equal(!!q.b[0],saved)
  }
})
test('Exhibit Guide recovers first and privately orders the top two without drawing or losing cards',()=>{
  for(const top of [[],['S2'],['S2','S2'],['S2','H7','E1']]){
    const g=table('C4'),p=g.players[0]
    p.hand=['P4AX'];p.deck=[...top];p.discard=['♥','♣']
    perform(g,legal(g).find(a=>a.key==='P4AX'))
    assert.equal(g.choice.actions[0].type,'recover')
    perform(g,legal(g).find(a=>a.pick==='♥'))
    if(top.length){
      assert.deepEqual(legal(g).map(a=>a.pick),[...new Set(top.slice(0,2))])
      assert.ok(legal(g).every(a=>a.type==='arrange'))
      perform(g,legal(g).at(-1))
    }
    assert.deepEqual(p.deck,[...top.slice(0,2).reverse(),...top.slice(2)])
    assert.deepEqual(p.hand,['♥'])
    assert.equal(g.choice,null)
    assert.ok(!g.log.slice(-2).some(l=>l.text.includes(cards.H7.name)))
  }
})
test('Bonus draws count the targeted ally’s Aces, distinct Bench names or equipped allies',()=>{
  for(const key of ['P4CU','P5AU','P6CU'])for(const earned of [false,true]){
    const g=table(key==='P4CU'?'S1':'C4'),p=g.players[0]
    p.hand=[key]
    p.b[3]=unit('H1');p.b[4]=unit(earned?'H7':'S2')
    p.b[0].energy=earned?['♣','♠','♣']:['♣','♠']
    p.b[0].gear='G1';p.b[1].gear='G2'
    if(earned)p.b[3].gear='GH1'
    resolve(g,legal(g).find(a=>a.key===key))
    assert.equal(p.deck.length,7-(earned?(key==='P4CU'?1:2):0))
    if(key==='P4CU')assert.ok(p.b[0].status.includes('Empowered'))
    else assert.ok(p.hand.includes(key==='P5AU'?'H1':'G2'))
  }
})
test('New gear replaces the first move or grants the printed conditional bonus',()=>{
  for(const {key,suit,replace,boost} of additions.filter(c=>c.type==='Equipment')){
    const g=table(lead(suit)),[p,q]=g.players,u=p.b[0]
    p.hand=[key]
    resolve(g,{type:'play',key,to:0})
    assert.equal(u.gear,key)
    assert.equal(moveFor(g,{from:0,n:1}).move,cards[u.key].moves[1])
    if(key==='P3BX'){
      p.hand=['E1']
      resolve(g,{type:'play',key:'E1'})
      assert.ok(p.b[1].status.includes('Empowered'))
      continue
    }
    if(replace){
      const a=legal(g).find(a=>a.type==='move'&&a.from===0&&a.n===0)
      assert.equal(moveFor(g,a).move,replace,key)
      resolve(g,a)
      assert.ok(g.spent[0])
      continue
    }
    const foe=q.b[0]
    switch(boost.condition){
      case 'finish':foe.hp=40;break
      case 'full':u.hp=cards[u.key].hp;break
      case 'healed':p.healed=g.turn;break
      case 'bench':p.b[3]=unit('C2');p.b[4]=unit('H1');break
      case 'shield':u.status=['Protected'];break
      case 'discard':q.discard.push('H1','G3','♠');break
      case 'draw':p.drawn=2;break
      case 'ailment':u.status=['Poisoned'];break
      case 'trained':p.b[1].energy=['♠','♠','♣'];break
      case 'swap':p.swapped=g.turn;break
      case 'outfits':p.b[1].gear='G3';p.b[2].gear='G4';break
      case 'bare':foe.gear=null;break
      default:assert.fail(key)
    }
    const withGear=damage(g,0,0,0)
    u.gear=null
    assert.equal(withGear-damage(g,0,0,0),boost.bonus,key)
  }
})
