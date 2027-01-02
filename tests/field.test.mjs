import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,suits,pays,validDeck,foundation,setOf} from '../src/cards.js'
import {opponents} from '../src/decks.js'
import {generate} from '../src/random-deck.js'
import {combatVariation} from '../src/combat.js'
import {mechanics,describe} from '../src/mechanics.js'
import {withGuest} from '../src/rival-generator.js'
import {accepted} from '../src/generated-list.js'
import {utilityRole,benefitsFromStatus} from '../src/pilot-effects.js'
import {rate,priorities} from '../src/generator.js'
import {battle} from '../src/sparring.js'

test('Combat challengers preserve the opening list, partners, legal wearers, set, suits and Ace payment',()=>{
  let count=0
  for(const {form:lead,variant} of Object.values(opponents)){
    const baseOnly=!variant
    const draft=generate({lead,seed:37,baseOnly})
    const before=structuredClone(draft.list)
    assert.equal(combatVariation({...draft,available:before,baseOnly}),undefined)
    const d=combatVariation({...draft,baseOnly})
    assert.deepEqual(draft.list,before)
    if(mechanics[lead].offers.includes('win')){assert.equal(d,undefined);continue}
    if(!d)continue
    count++
    assert.ok(validDeck(d))
    assert.equal(d[lead],before[lead])
    for(const [k,roles] of Object.entries(draft.reasons))
      if(roles.includes('partner')||!cards[k].hp)assert.equal(d[k],before[k])
    const pool=suits.flatMap(s=>Array(d[s]||0).fill(s))
    const allies=Object.keys(d).map(k=>cards[k]).filter(c=>c.hp)
    for(const k of Object.keys(d)){
      assert.ok(!baseOnly||suits.includes(k)||setOf(k)===setOf(lead))
      const c=cards[k]
      if(c.hp)assert.ok([...c.suit].every(s=>before[s]))
      if(c.type==='Equipment'||c.type==='Utility')assert.ok(allies.some(a=>a.suit.includes(c.suit)))
      for(const a of mechanics[k].lines)if(a.phase==='action')assert.ok(pays(pool,a.cost))
    }
  }
  assert.ok(count>0)
})
test('Conditional chains distinguish hitting, finishing a mark and a switch that needs an unspent partner',()=>{
  const leader=mechanics.L1
  assert.ok(leader.paths.some(p=>p.result==='markedDraw'&&p.steps.includes('sameTargetKOThisTurn')))
  assert.ok(!leader.offers.includes('knockout'))
  assert.ok(mechanics.M2.paths.some(p=>p.result==='file'&&p.steps.includes('preventDamage')))
  assert.ok(mechanics.M2.paths.some(p=>p.result==='partnerAttack'&&p.steps.includes('unspentPartner')))
  assert.ok(mechanics.E1.paths.some(p=>p.result==='handCard'))
  assert.ok(!mechanics.E2.paths.some(p=>p.result==='handCard'))
  for(const [key,target,role] of [['E1','L1','spareCard'],['P2AG','M2','attackAndProtect'],['S1','L1','finishTarget']]){
    const l=mechanics[target]
    assert.ok(rate(mechanics[key],priorities(l),{},mechanics,l).jobs.includes(role),role)
  }
})
test('Effect-based pilot choices include all legacy Utilities and a renamed status payoff',()=>{
  for(const c of Object.values(cards))if(c.type==='Utility'&&!c.play)assert.ok(utilityRole(c.key),c.key)
  const c={...cards.P3C1,key:'guest-copy',name:'Alternate'}
  withGuest(c,()=>assert.ok(benefitsFromStatus({key:c.key})))
  withGuest({...c,trigger:'research',moves:[{kind:'Hit',amount:20,cost:'♠'}]},()=>{
    assert.equal(benefitsFromStatus({key:c.key}),false)
  })
})
test('Unknown triggers, nested temporary cards and a failed match leave no registry entries',()=>{
  const c={...cards.L1,name:'One',key:'guest-one'}
  const b={...c,key:'guest-two',name:'Two'}
  assert.throws(()=>withGuest({...c,trigger:'unknown'},()=>{}))
  assert.throws(()=>withGuest(c,()=>withGuest(b,()=>{
    assert.ok(mechanics[c.key]&&cards[b.key])
    throw Error('test fault')
  })),/test fault/)
  for(const k of [c.key,b.key])assert.ok(!cards[k]&&!mechanics[k])
})
test('A renamed profile produces the same draft, combat lineup and game results',()=>{
  const original=cards.M2
  const c={...original,key:'guest-copy',name:'Unfamiliar'}
  const run=lead=>{
    const draft=generate({lead,seed:79})
    const list=combatVariation(draft)??draft.list
    const result=[0,1].map(i=>battle([list,opponents.M1B.list],701,i))
    const names=Object.fromEntries(Object.entries(list).map(([k,n])=>[k===lead?'lead':k,n]))
    return [names,result.map(r=>[r.winner,r.end,r.turns])]
  }
  const a=run(original.key)
  withGuest(c,()=>{
    assert.deepEqual(priorities(describe(c)),priorities(mechanics.M2))
    assert.deepEqual(run(c.key),a)
  })
})
test('Stale checks are rejected and a guest has one more opponent to face',()=>{
  const check=n=>({games:n,wins:n/2,first:Math.floor(n/4),second:Math.ceil(n/4)})
  assert.equal(accepted(check(180)),false)
  assert.equal(accepted(check(190)),false)
  assert.equal(accepted(check(200)),true)
  assert.equal(accepted(check(210),.5,21),true)
  assert.equal(accepted({...check(200),first:65,second:35}),false)
})
