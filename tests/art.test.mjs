import test from 'node:test'
import assert from 'node:assert/strict'
import {cards} from '../src/cards.js'
import {prints} from '../src/art.js'
import {duelCard} from '../src/duel.js'
import {production,reviewState,verifyReferences,checkBatches} from '../sim/art-production.mjs'
import reference from '../production/reference.json' with {type:'json'}
import batches from '../production/batches.json' with {type:'json'}

test('each printed passive has its own heading and keeps the complete description',()=>{
  for(const c of [...Object.values(cards),duelCard({previousTraining:true},'M4C')]){
    if(!c.passive)continue
    assert.ok(c.rules?.length,c.key)
    for(const r of c.rules){
      assert.ok(r.kind&&r.kind!=='Passive'&&r.text,c.key)
      assert.ok(!r.text.includes(' · '),c.key+' name repeated in body')
    }
    assert.equal(c.rules.map(r=>r.kind+' · '+r.text).join(' '),c.passive,c.key)
  }
  assert.equal(cards.M3.rules[0].kind,'Can I Keep That?!')
  assert.equal(cards.RQ.name,'Il Dottore, Meticulous')
  assert.equal(cards.RQ.rules[0].kind,'Peer Review')
  assert.match(duelCard({previousTraining:true},'M4C').rules[0].text,/at least three Aces/)
})

test('one production slot per gameplay ID and all three sets covered',()=>{
  const rows=production()
  assert.equal(rows.length,375)
  assert.equal(rows.filter(r=>r.type==='Basic Ace').length,4)
  assert.equal(rows.filter(r=>r.reference).length,20)
  assert.equal(rows.filter(r=>r.full).length,371)
  assert.deepEqual(rows.filter(r=>r.full&&!r.collectible).map(r=>r.id),[])
  assert.equal(rows.filter(r=>r.tier==='Legendary').length,30)
  const duplicate=structuredClone(batches)
  const ids=Object.values(duplicate)[0]
  ids[1]=ids[0]
  assert.throws(()=>checkBatches(duplicate),/repeated/)
})
test('reference lock covers palettes, rendering, editions, master bytes and crop settings',()=>{
  verifyReferences()
  for(const change of [r=>r.frame='',r=>r.style='',r=>r.palette='',r=>r.prints.M1.crop++,
    r=>r.prints.L1.sha256='',r=>r.prints.M4.square=false,r=>r.prints.C2.standardOnly=true]){
    const copy=structuredClone(reference)
    change(copy)
    assert.throws(()=>verifyReferences(copy),/changed/)
  }
  const extra=Object.keys(cards).find(id=>!prints[id]&&cards[id].type==='Ace')
  prints[extra]={crop:50,full:false}
  try{assert.throws(()=>verifyReferences(),/eligibility/)}finally{delete prints[extra]}
})
test('sign-off is explicit and bound to the reviewed revision',()=>{
  const row=production().find(r=>r.id==='M1')
  const entry={stage:'Verified',notes:'Owner review and phone proof',revision:row.revision}
  assert.equal(reviewState(row),'Pending')
  assert.equal(reviewState(row,entry),'Verified')
  assert.equal(reviewState({...row,revision:'different'},entry),'Recheck')
  assert.throws(()=>reviewState({...row,registered:false},entry),/Unregistered/)
  assert.throws(()=>reviewState(row,{...entry,notes:''}),/evidence/)
  assert.throws(()=>reviewState(row,{...entry,stage:'automatic'}),/Invalid/)
})
