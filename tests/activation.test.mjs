import test from 'node:test'
import assert from 'node:assert/strict'
import {starter,opponents} from '../src/decks.js'
import {cards,validDeck} from '../src/cards.js'
import {mechanics,describe} from '../src/mechanics.js'
import {auditDeck,preservesSupport} from '../src/activation.js'
import {generate} from '../src/random-deck.js'
import {supportOptions} from '../src/support-options.js'
import {combatVariation} from '../src/combat.js'
import {review,change} from '../src/generator.js'
import {withGuest} from '../src/rival-generator.js'
import {battle} from '../src/sparring.js'

const missing=(d,k)=>auditDeck(d).missing.some(t=>t.key===k)
test('The starter uses its two actual draw sources. Searches and the turn draw cannot enable Spark',()=>{
  assert.equal(starter.G4,2)
  assert.ok(!starter.G3)
  const a=auditDeck(starter)
  assert.deepEqual(a.missing,[])
  const surge=a.checks.find(t=>t.key==='G4')
  assert.deepEqual(surge.providers,['L1','E1'])
  assert.equal(surge.count,6)
  const old=change(starter,'G4','G3',2)
  assert.ok(missing(old,'G3'))
  assert.ok(!missing({...old,FU1:1},'G3'))
  assert.ok(missing({S1:3,'♠':20,G4:2,FU1:4},'G4'))
})
test('Effect chains require a paid attack, the correct actor and a real starting effect',()=>{
  const d={S6:3,G3:1,'♠':12,'♥':10}
  for(const other of [{ES2:3},{M7:2},{G4:1}]){
    const list={...d,...other}
    assert.ok(missing(list,'S6'))
    assert.ok(missing(list,'G3'))
  }
  assert.ok(!missing({...d,S1:1},'G3'))
  assert.ok(!missing({...d,P1AG:1,S5:1},'S6'))
  assert.ok(!missing({...d,P1AG:1},'S6'))
  assert.ok(missing({...d,S6:1,P1AG:1},'S6'))
  assert.ok(missing({...d,S1:2,'♠':0},'G3'))
  assert.ok(missing({M4B:3,'♠':10,'♣':10},'M4B'))
  assert.ok(!missing({M4B:3,B4:1,'♠':10,'♣':10},'M4B'))
  assert.ok(missing({S1:4,C3:3,GS4:1,'♠':10,'♣':10},'GS4'))
  assert.ok(!missing({S5:2,GS4:1,'♠':10},'GS4'))
  assert.ok(missing({S1:3,P1BG:2,GS4:1,'♠':10},'GS4'))
})
test('Two suits for the archive, two gear names for salvage, and a second wearer for transfers',()=>{
  assert.ok(missing({F20:3,'♠':10},'F20'))
  assert.ok(!missing({F20:3,'♠':10,'♣':10},'F20'))
  const team={M6:3,C1:1,'♦':10,'♣':12,G2:4}
  assert.ok(missing(team,'M6'))
  assert.ok(!missing({...team,G1:1},'M6'))
  assert.ok(missing({C1:1,'♣':10,G1:1},'C1'))
  assert.ok(!missing({C1:2,'♣':10,G1:1},'C1'))
  assert.ok(!missing({PT:3,'♣':10,G2:3},'PT'))
  assert.ok(!missing({H1:2,'♥':10},'H1'))
})
test('Drafts, suggested swaps and background variants preserve support across the whole roster',()=>{
  for(const d of Object.values(opponents)){
    const baseOnly=!d.variant
    const authored=auditDeck(d.list)
    for(const t of review(d).slice(0,10)){
      assert.ok(preservesSupport(authored,auditDeck(change(d.list,t.from,t.to,t.count))))
    }
    for(const seed of [1,7,19,33]){
      const draft=generate({lead:d.form,seed,baseOnly})
      assert.deepEqual(draft.warnings,[])
      const variants=supportOptions({...draft,baseOnly,extended:true})
      const combat=combatVariation({...draft,baseOnly})
      if(combat)variants.push(combat)
      for(const list of variants){
        const a=auditDeck(list)
        assert.ok(validDeck(list))
        assert.deepEqual(a.missing,[])
        assert.deepEqual(a.thin,[])
      }
    }
  }
})
test('Custom leaders get support from their mechanical lines, or report the shortage in a limited pool',()=>{
  for(const [i,trigger] of ['crowd','lift','shared'].entries()){
    const c={key:'guest-test',name:'Guest '+i,legendary:true,type:'Character',hp:100,suit:'♠♥',
      trigger,moves:[{kind:'Hit',amount:20,cost:'♠'}]}
    withGuest(c,()=>{
      const {list,warnings}=generate({lead:c.key,seed:i+2})
      assert.deepEqual(warnings,[])
      assert.ok(validDeck(list))
      const a=auditDeck(list)
      assert.equal(a.checks.find(t=>t.key===c.key).status,'supported')
      for(const order of [0,1])assert.ok(battle([list,starter],751,order).turns)
    })
  }
  const custom=describe({...cards.S6,key:'guest',name:'Someone Else'})
  const draft=generate({book:{...mechanics,guest:custom},lead:'guest',available:{guest:1,E2:3,S2:4}})
  assert.equal(draft.list.guest,1)
  assert.ok(draft.warnings.some(w=>w.includes('wideAttack')))
})
