import test from 'node:test'
import assert from 'node:assert/strict'
import {aceStacks,cards,validDeck,pays,suits} from '../src/cards.js'
import {legal,perform,createGame,unit} from '../src/duel.js'
import {restore} from '../src/binder.js'
import {artwork,assets,prints,printMaster} from '../src/art.js'
import illustrations from '../src/illustrations.json' with {type:'json'}
import {think} from '../src/mari.js'
import {foil} from '../sim/foil.mjs'

test('Ace chips group identical cards in attachment order without changing payment',()=>{
  const aces=Object.freeze(['♠','♥','♥','♠','♥','♥','♥'])
  assert.deepEqual(aceStacks([]),[])
  assert.deepEqual(aceStacks(aces),[['♠',2],['♥',5]])
  assert.deepEqual(aceStacks(['♦','♣','special','♦']),[['♦',2],['♣',1],['special',1]])
  assert.ok(pays(aces,'♠♠♥♥♥♥♥'))
  assert.ok(!pays(aces,'♠♠♠'))
})

function step(g,type,params={}){
  const move=legal(g).find(x=>x.type===type&&Object.entries(params).every(([k,v])=>x[k]===v))
  assert.ok(move,JSON.stringify({type,params,phase:g.phase,actions:legal(g)}))
  perform(g,move)
}
function table(first=0){
  const g=createGame('M1A',undefined,237)
  step(g,'deal',{first})
  if(g.phase==='bonus')step(g,'bonus',{count:0})
  step(g,'play',{to:0})
  step(g,'ready')
  g.turn=5;g.serial=30
  for(const [side,p] of g.players.entries()){
    p.hand=[];p.discard=[];p.deck=['♣','♥','♠','♦','S3']
    p.b=['C3','D8','H7',null,null].map((k,i)=>k?{...unit(k,p),id:side*10+i+1,energy:['♣','♦','♥']}:null)
  }
  return g
}
test('Revised printings preserve memory and tracker characters and give abstract actions to Utilities',()=>{
  assert.equal(cards.EH4.name,'Long-Term Memory')
  assert.equal(cards.B4.name,'Pool Shark')
  for(const k of ['D8','H6','B4'])assert.ok(cards[k].hp)
  for(const k of ['C10','D6','B5']){
    assert.equal(cards[k].type,'Utility')
    assert.equal(validDeck({[k]:1,'♠':59}),false)
  }
  assert.equal(new Set(Object.values(artwork)).size,Object.keys(artwork).length)
  assert.ok(Object.keys(artwork).every(k=>cards[k]))
})
test('Pinstripe packages one master per card across both editions and thumbnails',()=>{
  for(const [key,print] of Object.entries(prints)){
    assert.ok(cards[key]&&printMaster(key))
    assert.ok(print.crop>=0&&print.crop<=100)
    assert.equal(typeof print.full,'boolean')
    assert.equal(assets.filter(file=>file===printMaster(key)+'.webp').length,1)
    if(print.standardOnly){
      assert.equal(print.full,false)
      assert.equal(printMaster(key),(illustrations[key]?'art-':'fm-')+key.toLowerCase())
      assert.ok(print.standardCrop>=0&&print.standardCrop<=100)
    }
    if(printMaster(key).startsWith('pinstripe-'))assert.ok(!assets.includes('fm-'+key.toLowerCase()+'.webp'))
    if(print.fullWindow){
      assert.equal(printMaster(key),(illustrations[key]?'art-':'fm-')+key.toLowerCase())
      assert.ok(print.fullWindow.y>=0&&print.fullWindow.y<=100)
    }
  }
})
test('Standard Characters cover every single and paired suit, non-damaging moves and costs from zero to three',()=>{
  const characters=Object.keys(prints).map(k=>cards[k]).filter(c=>c.type==='Character')
  const identities=characters.map(c=>suits.filter(s=>c.suit.includes(s)).join(''))
  for(const [i,a] of suits.entries()){
    assert.ok(identities.includes(a))
    for(const b of suits.slice(i+1))assert.ok(identities.includes(a+b))
  }
  assert.ok(characters.some(c=>c.moves.every(m=>!m.amount)))
  for(const n of [0,1,2,3])assert.ok(characters.some(c=>c.moves.some(m=>m.cost.length===n)))
})
test('Paying a four-suit attack reserves matching Aces before wild costs',()=>{
  assert.ok(pays(suits,'♠♥♦♣'))
  assert.ok(pays([...suits,'♠'],'☆♠♥♦♣'))
  assert.ok(!pays(suits,'☆♠♥♦♣'))
  assert.ok(!pays(['♠','♥','♦','♦','♥'],'☆♠♥♦♣'))
  assert.ok(pays([...suits,'♥','♣'],'♥☆♠♥♦♣'))
})
test('Legendary printings retain their complete names',()=>{
  assert.equal(cards.M1C.name,'Classic Mari, Class Captain')
  assert.equal(cards.M4.name,'Mari, the Golden One')
})
test('Legendary faces retain the complete passive and the original Golden Mari portrait',()=>{
  assert.equal(printMaster('M4'),'mari-golden')
  for(const key of ['M1','L1','M4','M1C','M2','M5']){
    assert.ok(prints[key]&&cards[key].legendary)
    assert.ok(!prints[key].standardOnly)
    const {rules,passive}=cards[key]
    assert.equal(rules.map(r=>r.kind+' · '+r.text).join(' '),passive)
  }
  assert.deepEqual(cards.M4.rules.map(r=>r.kind),['The Golden One'])
})
test('Deck limits stay out of every card’s rules and descriptive text',()=>{
  for(const card of Object.values(cards)){
    assert.doesNotMatch([card.text,card.passive,card.flavor,...(card.moves||[]).map(m=>m.text)].join(' '),
      /\brestricted\b|\b(?:one|1) (?:copy )?per deck\b/i,card.name)
  }
})
test('The binder and the duel reject extra Golden Ones',()=>{
  const list={M4:4,'♣':56}
  assert.throws(()=>restore({decks:[{title:'Illegal',list}],selected:-1,rival:'M4A'}))
  assert.throws(()=>createGame('M4A',list,9))
})
test('Storyboard commits before looking and keeps one of the top three without drawing',()=>{
  for(const pilot of [think,foil]){
    const g=table(),p=g.players[0]
    p.hand=['C10'];p.deck=['S4','♣','S4','D3']
    const prior=p.drawn
    assert.equal(legal(g).filter(a=>a.key==='C10').length,1)
    step(g,'play',{key:'C10'})
    assert.ok(g.event)
    assert.deepEqual(legal(g).map(a=>a.pick),['S4','♣'])
    assert.deepEqual(legal(structuredClone(g)),legal(g))
    assert.equal(pilot(g).type,'keep')
    step(g,'keep',{pick:'S4'})
    assert.deepEqual(p.hand,['S4'])
    assert.deepEqual(p.deck,['D3','♣','S4'])
    assert.equal(p.drawn,prior)
    assert.deepEqual(p.discard,['C10'])
  }
})
test('Choose Your Path offers two distinct endings and shares one Utility use across Prep phases',()=>{
  for(const route of ['heal','draw']){
    const g=table(),p=g.players[0]
    p.hand=['B5','B5']
    for(const u of p.b.filter(Boolean))u.hp-=30
    step(g,'play',{key:'B5'})
    step(g,'path',{route})
    assert.equal(p.hand.length,route==='heal'?1:3)
    assert.equal(p.b[0].hp,cards.C3.hp-(route==='heal'?10:30))
    assert.equal(p.b[2].hp,cards.H7.hp-30)
    g.phase='prep2'
    assert.ok(!legal(g).some(a=>a.key==='B5'))
  }
})
test('World State checks discard size after milling and leaves the Bench alone',()=>{
  for(const copies of [2,3]){
    const g=table(),[p,q]=g.players
    p.hand=['D6'];q.discard=Array(copies).fill('S7')
    step(g,'play',{key:'D6'})
    assert.equal(q.discard.length,3+copies)
    assert.equal(q.b[0].hp,cards.C3.hp-(copies===3?10:0))
    assert.equal(q.b[1].hp,cards.D8.hp-(copies===3?10:0))
    assert.equal(q.b[2].hp,cards.H7.hp)
  }
})
test('Haptic Feedback hits every opposing Active on recoil, even a lethal one',()=>{
  const g=table(),[p,q]=g.players
  p.b[0].gear='GS4'
  p.b[0].hp=10
  step(g,'move',{from:0,n:0,to:1})
  while(g.choice)perform(g,think(g))
  assert.equal(p.b[0],null)
  assert.equal(q.b[0].hp,cards.C3.hp-10)
  assert.equal(q.b[1].hp,cards.D8.hp-40)
  assert.equal(q.b[2].hp,cards.H7.hp)
})
test('Knowledge Retrieval picks before its draw and never auto-attaches',()=>{
  const g=table(),p=g.players[0]
  p.hand=['EC6'];p.discard=['♠','♦']
  step(g,'play',{key:'EC6'})
  assert.equal(p.hand.length,0)
  step(g,'recover',{pick:'♦'})
  assert.deepEqual(p.hand,['♦','♣'])
  assert.equal(g.attached,false)
})
test('Incoming triggers work. A normal swap spends the slot, Rotate leaves it ready, and promotion is not a swap',()=>{
  for(const mode of ['swap','rotate','promote']){
    const g=table(),p=g.players[0]
    p.b[2]={...unit('C4',p),gear:'GC4',id:23,energy:['♣']}
    if(mode==='promote'){
      p.b[0]=null
      g.phase='promote'
      step(g,'promote',{from:2,to:0})
    }else if(mode==='rotate'){
      p.hand=['E3']
      step(g,'play',{key:'E3',from:0,to:2})
    }else step(g,'swap',{from:0,to:2})
    assert.equal(p.b[0].status.includes('Protected'),mode!=='promote')
    assert.equal(legal(g).some(m=>m.type==='move'&&m.from===0),mode!=='swap')
  }
})
test('Both Preps place Characters on the Bench only, even with a vacant Active slot',()=>{
  for(const first of [0,1])for(const phase of ['prep','prep2']){
    const g=table(first),p=g.players[first]
    g.phase=phase
    p.b[1]=null;p.hand=['S1']
    assert.deepEqual(legal(g).filter(m=>m.key==='S1').map(m=>m.to),[3,4])
    assert.ok(!legal(g).some(m=>m.type==='promote'))
    step(g,'play',{key:'S1',to:3})
    assert.equal(p.b[1],null)
    assert.equal(p.b[3].key,'S1')
    assert.ok(!legal(g).some(m=>m.type==='promote'))
    assert.equal(g.phase,phase)
  }
})
