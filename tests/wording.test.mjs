// The eight rulings apply to new games. Saved games keep their previous rules.
// Play through legal() and perform() so prompts, payments and KO timing count.
import test from 'node:test'
import {legacyPrints} from './prior-starters.mjs'
import assert from 'node:assert/strict'
import {cards} from '../src/cards.js'
import {duelCard,createGame,legal,perform,unit,damage} from '../src/duel.js'

function table(key,partner='H1',reserve='S2'){
  const g=createGame('M1A',undefined,237)
  perform(g,{type:'deal',first:0})
  if(g.phase==='bonus')perform(g,{type:'bonus',count:0})
  perform(g,legal(g).find(a=>a.type==='play'&&a.to===0))
  perform(g,{type:'ready'})
  g.turn=5
  for(const [side,p] of g.players.entries()){
    p.hand=[]
    p.deck=['♣','♠','♥','♦','S2','E1']
    p.discard=[]
    p.b=side?[unit('S1'),unit('H3'),unit('S3'),null,null]:[unit(key),unit(partner),unit(reserve),null,null]
    p.b[0].energy=[...'♠♠♣♣♦♦♥♥']
  }
  return g
}
function use(g,type,fields={}){
  const a=legal(g).find(a=>a.type===type&&Object.keys(fields).every(k=>fields[k]===a[k]))
  assert.ok(a,JSON.stringify({type,fields,options:legal(g)}))
  perform(g,a)
}
const playOptions=(g,key)=>legal(g).filter(a=>a.type==='play'&&a.key===key)
test('All 250 cards • declared recipients, separate choices and automatic groups',()=>{
  const lead={'♠':'S1','♦':'D1','♣':'C2','♥':'H1'}
  const seen=new Set()
  const assertSlots=(options,expected,label)=>{
    assert.ok(options.length,label)
    const actual=[...new Set(options.map(a=>a.to))]
    assert.deepEqual(actual,expected,label)
  }
  function checkMove(g,m,n,label){
    const options=legal(g).filter(a=>a.type==='move'&&a.from===0&&a.n===n)
    if(m.amount){
      assertSlots(options,m.each?[undefined]:[1],label)
      if(m.each)assert.match(m.text,/each opposing Active/,label)
      if(m.effect==='spend')assert.ok(options.every(a=>a.pay),label)
    }else{
      const slots={Heal:[0,1],Cleanse:[0,1],Protect:[1],Triage:[1],Charge:[0],Recall:[3,4],'Red Tape':[0,1]}
      assertSlots(options,slots[m.kind],label)
      if(m.file)assert.ok(options.every(a=>a.reserve===2))
    }
  }
  for(const c of Object.values(cards)){
    const g=table(c.hp?c.key:lead[c.suit]||'S1'),[p,q]=g.players
    for(const u of p.b.filter(Boolean))u.hp-=10
    p.b[0].files=1
    p.hand=[c.key]
    p.discard=['♣','G5','D3']
    q.hand=['S2']
    q.b[0].hp=q.b[1].hp=40
    for(const u of q.b.filter(Boolean))u.gear='G1'
    if(c.hp){
      if(c.legendary)assert.equal(playOptions(g,c.key).length,0,c.name)
      else assertSlots(playOptions(g,c.key),[3,4],c.name)
      c.moves.forEach((m,n)=>checkMove(g,m,n,c.key+' '+m.kind))
    }else if(c.type==='Utility'){
      const targets={E3:[2],EH1:[0,1,2],EC1:[2],ED3:[0,1,2]}
      const one=['ES1','EH2','E4','ES3','ES5','EH5','ED4','ED5'].includes(c.key)||
        ['ally','foe','benchShield'].includes(c.play?.target)
      const options=playOptions(g,c.key)
      assertSlots(options,targets[c.key]||(one?[0,1]:[undefined]),c.name)
      assert.equal(/\btarget\b/i.test(c.text),options[0].to!=null,c.name)
      if(['P2AU','E3'].includes(c.key))assert.equal(c.text.match(/\btarget\b/g).length,2,c.name)
      if(c.key==='P2AU')assert.ok(options.every(a=>a.from===2))
    }else{
      const indices=p.b.flatMap((u,i)=>u&&(c.type==='Ace'||cards[u.key].suit.includes(c.suit))?[i]:[])
      assertSlots(playOptions(g,c.key),indices,c.name)
      if(c.replace){
        use(g,'play',{key:c.key,to:0})
        checkMove(g,c.replace,0,c.name)
      }
    }
    seen.add(c.key)
  }
  assert.equal(seen.size,250)
})
test('Taunt limits a chosen attack, never a Utility. Each and random need no chosen recipient',()=>{
  const g=table('S1'),[p,q]=g.players
  p.hand=['FU1','E5','ES2']
  const strikes=legal(g).filter(a=>a.type==='move'&&a.n===0)
  assert.deepEqual(strikes.map(a=>a.to),[1])
  assert.deepEqual(playOptions(g,'FU1').map(a=>a.to),[0,1])
  for(const key of ['E5','ES2'])assert.deepEqual(playOptions(g,key),[{type:'play',key}])
  const before=structuredClone(g)
  assert.throws(()=>perform(g,{type:'move',from:0,n:0,to:0}),/Illegal/)
  assert.deepEqual(g,before)
  use(g,'move',{from:0,n:2})
  assert.deepEqual(q.b.slice(0,3).map(u=>cards[u.key].hp-u.hp),[20,20,0])
})
test('Empty discard distinguishes recovery requirements from independent instructions',()=>{
  for(const [key,lead,draw] of [['EC6','C2',null],['E7','C2',null],['EH4','H1',null],['EC5','C2',null],
    ['P4AU','H1',1],['P4AX','C2',0],['P4BU','C2',0],['P5CU','C2',0],['P5AU','C2',2],['P6CU','C2',2]]){
    const g=table(lead),[p]=g.players
    p.hand=[key]
    if(key==='P5AU')p.b.splice(3,2,unit('D1'),unit('H3'))
    if(key==='P6CU')for(const u of p.b.filter(Boolean))u.gear='G1'
    if(draw===null){assert.equal(playOptions(g,key).length,0,key);continue}
    use(g,'play',{key})
    if(key==='P4AX')use(g,'arrange',{pick:'♠'})
    if(key==='P4BU')assert.ok(p.b[0].status.includes('Empowered'))
    assert.equal(p.hand.length,draw,key)
    assert.ok(g.event)
  }
})
test('Tea Break, Trail Snacks and Thank You Note draw without an injury or a shield',()=>{
  for(const [key,n] of [['FU3',1],['P5AX',2],['P3AX',1]]){
    const g=table('S1'),[p]=g.players
    p.hand=[key,'EH1']
    assert.equal(playOptions(g,'EH1').length,0)
    use(g,'play',{key,to:0})
    assert.equal(p.hand.length,1+n)
    if(key==='P3AX')assert.deepEqual(p.b[0].status,['Empowered'])
  }
})
test('All five surviving-target swaps count a rescue by Second Chance',()=>{
  for(const key of ['D1','F09','P2C2','M2C','P2CG'])for(const lethal of [true,false]){
    const g=table(key==='P2CG'?'D1':key),[p,q]=g.players
    if(key==='P2CG')p.b[0].gear=key
    const victim=q.b[1],reserve=q.b[2]
    victim.gear='G5'
    if(lethal)victim.hp=10
    const n=key==='P2CG'||key==='P2C2'?0:1
    use(g,'move',{from:0,to:1,n})
    assert.equal(q.b[1],reserve,key)
    assert.equal(q.b[2],victim,key)
    assert.equal(p.prizes.length,4,key)
    if(lethal){assert.equal(victim.hp,10);assert.equal(victim.gear,null)}
  }
})
test('The other slot can enable the bonus by swapping before the new partner acts',()=>{
  for(const key of ['S7','S9','F18','M1C','GS3']){
    const g=table(key==='GS3'?'S1':key),[p]=g.players
    if(key==='GS3')p.b[0].gear=key
    assert.match(cards[key].text||cards[key].moves[1].text,/other Active slot/)
    const before=damage(g,0,1,1)
    use(g,'swap',{from:1,to:2})
    assert.equal(p.b[1].key,'S2')
    assert.equal(damage(g,0,1,1)-before,key==='GS3'?10:20,key)
  }
})
test('Warden gains Regenerating with a second Heart from hand or a borrowed Charge',()=>{
  for(const byHand of [true,false]){
    const g=table('H5','M1','C2'),[p]=g.players
    p.b[0].energy=['♣','♥']
    if(byHand){p.hand=['♥'];use(g,'play',{key:'♥',to:0})}
    else{p.discard=['♥'];use(g,'move',{from:0,borrow:2,n:0})}
    assert.deepEqual(p.b[0].energy,['♣','♥','♥'])
    assert.ok(p.b[0].status.includes('Regenerating'))
  }
})
test('Check Out permits keeping the Equipment in hand',()=>{
  const g=table('F26'),[p]=g.players
  assert.match(cards.F26.passive,/may play it again normally/)
  p.b[2].gear='G1'
  use(g,'checkout',{to:2})
  assert.ok(playOptions(g,'G1').length)
  use(g,'end')
  assert.deepEqual(p.hand,['G1'])
})
test('Four shared triggers display the printed ability and wearer in the battle log',()=>{
  const log=(g,key,name)=>assert.ok(g.log.some(e=>e.text===name+' · '+duelCard(g,key).name),name)
  const archive=table('S1')
  archive.players[1].b[0]=unit('M2B')
  archive.players[1].b[1].status=['Protected']
  use(archive,'move',{from:0,n:0,to:1})
  log(archive,'M2B','Paper Shredder')
  const hype=legacyPrints(table('M3C'))
  hype.players[0].hand=['P3CU']
  use(hype,'play',{key:'P3CU',to:0})
  log(hype,'M3C','It’s Catching!')
  const medic=table('M5B')
  medic.players[0].b[1].hp-=10
  medic.players[0].hand=['EH1']
  use(medic,'play',{key:'EH1',to:1})
  assert.equal(medic.choice.title,'First Response')
  use(medic,'activate')
  log(medic,'M5B','First Response')
  const guide=table('S1','M5C','H5')
  use(guide,'swap',{from:0,to:2})
  use(guide,'transfer',{pay:'♥'})
  log(guide,'M5C','Trail Guide')
})
test('A Heart moved by Trail Guide is a transfer, even when Warden becomes Active',()=>{
  const g=table('S1','M5C','H5'),[p]=g.players
  p.b[0].energy=['♥']
  p.b[2].energy=['♥']
  use(g,'swap',{from:0,to:2})
  use(g,'transfer',{pay:'♥'})
  assert.deepEqual(p.b[0].energy,['♥','♥'])
  assert.deepEqual(p.b[0].status,[])
})
test('A rescue uses Second Chance before the defender picks a reserve, even with no reserve',()=>{
  for(const count of [0,2]){
    const g=table('D1'),[,q]=g.players
    const target=q.b[1]
    Object.assign(target,{gear:'G5',hp:10})
    if(count===0)q.b[2]=null
    else q.b[3]=unit('S2')
    use(g,'move',{from:0,n:1,to:1})
    assert.deepEqual(q.discard,['G5'])
    assert.equal(target.hp,10)
    if(count===0){
      assert.equal(g.choice,null)
      assert.equal(q.b[1],target)
    }else{
      assert.equal(g.side,1)
      assert.deepEqual(legal(g).map(a=>a.to),[2,3])
      use(g,'bringIn',{to:3})
      assert.equal(q.b[3],target)
      assert.equal(q.b[1].key,'S2')
    }
  }
})
test('Standard issue cannot pass a replacement to a Character without a first move',()=>{
  const eligible=Object.values(cards).filter(c=>c.replace&&cards.M4.suit.includes(c.suit))
  assert.equal(eligible.length,10)
  for(const {key,suit} of eligible){
    const g=table(suit==='♠'?'S1':'C2','C1','M4'),[p]=g.players
    p.hand=[key]
    assert.ok(!playOptions(g,key).some(a=>a.to===2))
    use(g,'play',{key,to:0})
    use(g,'swap',{from:0,to:2})
    assert.equal(p.b[0].gear,null)
    assert.equal(p.b[2].gear,key)
    assert.equal(cards[p.b[0].key].moves.length,0)
  }
})
test('Discard follows the used item in either trigger order and leaves other copies alone',()=>{
  for(const key of ['G8','GH2'])for(const passFirst of [true,false]){
    const g=table('H2','C1','H7'),[p]=g.players
    const wearer=p.b[0]
    p.b[3]=unit('H3')
    p.b[3].gear=key
    wearer.gear=key
    wearer.hp-=30
    use(g,'swap',{from:0,to:2})
    use(g,'order',{index:passFirst?1:0})
    assert.equal(p.b[0].gear,null)
    assert.equal(wearer.gear,null)
    assert.equal(p.b[3].gear,key)
    assert.deepEqual(p.discard,[key])
    if(key==='G8')assert.equal(p.hand.length,2)
    else assert.equal(wearer.hp,cards.H2.hp)
  }
})
test('Friendship Pin mitigates both hits in the preview and in combat',()=>{
  for(const key of ['S4','F02']){
    const g=table(key),[,q]=g.players
    q.b[0].gear='GH3'
    const n=key==='S4'?2:1
    assert.equal(damage(g,0,n,1),(cards[key].moves[n].amount-10)*2)
    use(g,'move',{from:0,n,to:1})
    assert.equal(cards.H3.hp-q.b[1].hp,(cards[key].moves[n].amount-10)*2)
  }
})
test('Weakened reduces both hits. Protected and Padding only affect the first',()=>{
  for(const [mode,expected] of [['Weakened',0],['Protected',20],['Padding',20],['legacy',20]]){
    const g=table('F02'),[p,q]=g.players
    if(mode==='Padding')q.b[1].gear='G2'
    else if(mode==='Protected')q.b[1].status=['Protected']
    else p.b[0].status=['Weakened']
    if(mode==='legacy')g.previousRulings=true
    assert.equal(damage(g,0,1,1),expected,mode)
    use(g,'move',{from:0,n:1,to:1})
    assert.equal(cards.H3.hp-q.b[1].hp,expected,mode)
    assert.equal(q.b[1].gear,null)
    assert.deepEqual(q.b[1].status,[])
  }
})
test('Trash Panda skips a poison knockout in neutral Midturn',()=>{
  const g=table('M6'),[p]=g.players
  p.discard=['G1']
  Object.assign(p.b[1],{gear:'G2',hp:10,status:['Poisoned']})
  use(g,'end')
  use(g,'claim')
  assert.equal(g.choice,null)
  assert.equal(g.turn,6)
  assert.ok(p.discard.includes('G1'))
  assert.deepEqual(p.hand,[])
})
test('Midturn Mute Button allows Hype Squad but skips Research Notes and He Noticed Me!!',()=>{
  const g=legacyPrints(table('RQ')),[p]=g.players
  Object.assign(p.b[1],{gear:'GD2',hp:10,status:['Poisoned']})
  use(g,'end')
  use(g,'claim')
  assert.deepEqual(p.hand,[])
  const h=legacyPrints(table('M3','M3C')),[allies,enemies]=h.players
  Object.assign(enemies.b[0],{gear:'GD2',hp:10,status:['Poisoned']})
  use(h,'end')
  use(h,'claim',{index:0})
  assert.equal(h.choice,null)
  assert.equal(allies.hand.length,2) // One Prize and Hype Squad’s draw.
  assert.equal(allies.hand.at(-1),'♣')
  assert.ok(allies.b[1].status.includes('Weakened'))
})
