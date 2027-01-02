import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,limit,suits,setOf,foundation,validDeck,golden,pays} from '../src/cards.js'
import {opponents,starter} from '../src/decks.js'
import {collection,available,canUse} from '../src/collection.js'
import {mechanics as book,describe} from '../src/mechanics.js'
import {links,review,change} from '../src/generator.js'
import {generate} from '../src/random-deck.js'
import {supportOptions,select} from '../sim/support-options.mjs'
import {battle} from '../sim/duel.mjs'

test('375 mechanical profiles cover every action, replacement, ability, Ace, Equipment and Utility',()=>{
  assert.equal(Object.keys(book).length,375)
  assert.deepEqual(Object.keys(cards),Object.keys(book))
  for(const [key,c] of Object.entries(cards)){
    const m=book[key]
    assert.deepEqual(m,{...describe(c),set:setOf(key),limit:limit(key)})
    assert.ok(m.lines.length&&m.offers.length,key)
    assert.equal(m.lines.filter(a=>a.kind==='ability').length,Number(!!c.passive),key)
    for(const x of m.lines)assert.ok([...x.needs,...x.offers].every(Boolean),key)
    const actions=m.lines.filter(a=>a.phase==='action')
    const printed=c.moves??(c.replace?[c.replace]:[])
    assert.equal(actions.length,printed.length,key)
    for(const [i,t] of printed.entries()){
      const a=actions[i]
      assert.equal(a.kind,c.replace?'replacement':'move')
      assert.equal(a.label,t.kind)
      for(const k of ['amount','cost','effect','hits','each','cooldown','once','drawOnBoth','drawOnKO'])assert.equal(a[k],t[k],key)
    }
    if(c.play)for(const [k,v] of Object.entries(c.play))assert.equal(m.lines[0][k],v,key)
    if(c.type==='Utility')assert.equal(m.lines[0].battlefieldSuit,c.suit,key)
    if(c.type==='Ace')assert.deepEqual(m.lines[0].pays,[key,'☆'])
    if(c.type==='Equipment')assert.equal(m.lines[0].wearerSuit,c.suit)
    if(c.type==='Utility')assert.equal(m.lines[0].resource,'utility')
  }
})
test('Draw size, search, recovery, attack damage, partner, timing and shield checks remain distinct',()=>{
  const fits=(a,b,token)=>links(book[a],book[b]).includes(token)
  assert.ok(fits('S9','G3','singleDraw'))
  for(const k of ['E1','E2','C10','EH4','PX','E6'])assert.ok(!fits(k,'G3','singleDraw'),k)
  assert.ok(fits('E1','P3BX','multiDraw'))
  assert.ok(fits('P1AG','F19','wideAttack'))
  assert.ok(!fits('ES2','F19','wideAttack'))
  assert.ok(!fits('S4','S6','wideAttack'))
  assert.ok(!fits('S6','M3','singleDraw'))
  assert.ok(fits('H7','F24','healBoth'))
  assert.ok(!fits('H2','F24','healBoth'))
  assert.ok(fits('P1CU','M2','protect'))
  assert.ok(!fits('G2','M2','protect'))
  assert.ok(!fits('P2A1','M1C','protect'))
  assert.ok(fits('B4','M4B','spendAce'))
  assert.equal(book.P2AU.lines[0].requires,'injuredReserveAndActive')
  assert.equal(book.F05.lines[2].drawIf,'damagedBoth')
  assert.equal(book.M1.lines[1].payer,'partner')
  assert.equal(book.M1.lines[1].source,'reserve')
  assert.deepEqual(book.M4.lines[1].allDifferent,golden)
  assert.throws(()=>describe({...cards.S1,moves:[{kind:'Mystery',amount:10,effect:'unknown'}]}),/Missing mechanical/)
})
test('Review of every official list is deterministic and preserves forms, legality and set boundaries',()=>{
  const before=structuredClone(opponents)
  for(const d of Object.values(opponents)){
    const proposed=review(d)
    assert.ok(proposed.length)
    for(const {from,to,count} of proposed.slice(0,10)){
      const deck=change(d.list,from,to,count)
      assert.ok(validDeck(deck))
      assert.equal(deck[d.form],d.list[d.form])
      for(const s of suits)assert.equal(deck[s],d.list[s])
      if(!d.variant)assert.equal(setOf(to),setOf(d.form))
    }
    assert.deepEqual(review(d),proposed)
  }
  assert.deepEqual(before,opponents)
})
test('Starter, owned, singleton, base-only, rare shortages and impossible pools',()=>{
  const state=collection({free:false,wins:{}})
  Object.assign(state.copies,{F05:1,M3:1,S9:2,M4:1,RQ:1})
  const inventory=Object.fromEntries(Object.keys(cards).map(k=>[k,available(state,k)]))
  for(let seed=0;seed<20;seed++){
    const {list}=generate({available:inventory,seed})
    assert.ok(canUse(state,list))
    assert.ok(!list.M4)
    assert.ok(canUse(collection({free:false,wins:{}}),generate({available:starter,seed}).list))
    assert.ok(Object.keys(generate({baseOnly:true,seed}).list).every(k=>suits.includes(k)||setOf(k)===foundation))
  }
  const scarce=generate({available:{S1:1}})
  assert.ok(validDeck(scarce.list)&&scarce.list.S1===1&&scarce.warnings.length)
  assert.throws(()=>generate({available:{}}))
  for(const lead of ['M3','DL','F19']){
    const {list}=generate({lead,baseOnly:true})
    assert.ok(validDeck(list)&&list[lead])
    assert.ok(Object.keys(list).every(k=>suits.includes(k)||setOf(k)===setOf(lead)))
  }
  assert.throws(()=>generate({lead:'M4',available:{M4:1,S1:1}}))
})
test('A one-card guest can draw from both sets using existing effects with no theme or name match',()=>{
  const guest=describe({key:'guest',type:'Character',name:'Guest',hp:100,suit:'♠♥',lend:true,
    moves:[{kind:'Guest move',amount:20,cost:'♠'}]})
  const pool={...book,guest}
  const available={guest:1,F05:3,S9:3,P1A1:3,S1:4,H5:4,E1:4,E2:4,E6:4,G3:4,G5:4,EH2:3}
  const {list}=generate({book:pool,lead:'guest',available})
  assert.equal(list.guest,1)
  for(const key of ['F05','P1A1','S9'])assert.ok(list[key],key)
  assert.equal(Object.values(list).reduce((a,b)=>a+b),60)
  assert.ok(!cards.guest)
})
test('Every strategy produces varied, repeatable lists with the right Aces and protected partners',()=>{
  for(const d of Object.values(opponents)){
    const lead=d.form
    const opts={lead,baseOnly:!d.variant}
    const distinct=new Set()
    for(let seed=1;seed<=8;seed++){
      const {list}=generate({...opts,seed})
      distinct.add(JSON.stringify(Object.entries(list).sort()))
      assert.ok(validDeck(list)&&list[lead])
      if(seed===1)assert.deepEqual(list,generate({...opts,seed}).list)
      if(lead==='M4')assert.ok(golden.every(k=>list[k]===1)&&list.PX&&list.E2)
      if(lead==='M3')assert.equal(list.RQ,3)
      if(lead==='M4B')assert.equal(list.B4,3)
      const energy=suits.flatMap(s=>Array(list[s]||0).fill(s))
      const allies=Object.keys(list).filter(k=>cards[k].hp&&!cards[k].golden)
      for(const key of Object.keys(list)){
        for(const a of book[key].lines)if(a.phase==='action')assert.ok(pays(energy,a.cost),key)
        if(['Utility','Equipment'].includes(cards[key].type))assert.ok(allies.some(k=>cards[k].suit.includes(cards[key].suit)),key)
      }
    }
    assert.ok(distinct.size>=7,lead)
  }
})
test('The support experiment preserves limited collections, set, lead and every Character and Ace',()=>{
  for(const d of Object.values(opponents)){
    const baseOnly=!d.variant
    const {list}=generate({lead:d.form,seed:19,baseOnly})
    const available=Object.fromEntries(Object.keys(cards).map(k=>[k,list[k]||1]))
    const opts={list,seed:42,available,baseOnly,extended:true}
    const variants=supportOptions(opts)
    assert.deepEqual(variants,supportOptions(opts))
    for(const deck of variants){
      assert.ok(validDeck(deck))
      for(const k of Object.keys(cards)){
        if(cards[k].hp||cards[k].type==='Ace')assert.equal(deck[k],list[k])
        if(deck[k]){
          assert.ok(deck[k]<=available[k])
          if(baseOnly&&!suits.includes(k))assert.equal(setOf(k),setOf(d.form))
        }
      }
    }
  }
  assert.equal(select([.48,.50]),0)
  assert.equal(select([.25,.49,.8]),1)
  assert.equal(select([.75,.38,.54]),2)
})
test('Generated 60-card decks finish games in both starting orders across all 20 leads',()=>{
  for(const [i,d] of Object.values(opponents).entries()){
    const {list}=generate({lead:d.form,baseOnly:!d.variant,seed:i+1})
    for(const first of [0,1])assert.ok(battle([list,starter],91001+i*2,first).turns>0)
  }
})
