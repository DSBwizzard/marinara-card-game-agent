import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,collectorLine,collectorKeys,printCode} from '../src/cards.js'
import catalog from '../src/collector.json' with {type:'json'}
import {matchesText} from '../src/card-search.js'

test('Every printed name, ability, cost, effect, flavor line, HP, damage and collector code is searchable',()=>{
  assert.equal(Object.keys(cards).length,375)
  assert.deepEqual(Object.keys(catalog),['GRO','FMS','PRF'])
  assert.deepEqual([...collectorKeys].sort(),Object.keys(cards).sort())
  for(const [code,ids] of Object.entries(catalog)){
    assert.equal(ids.length,125)
    ids.forEach((k,i)=>{
      assert.equal(printCode(k),code)
      assert.equal(collectorLine(k),code+' · '+String(i+1).padStart(3,'0')+'/125')
      assert.ok(matchesText(k,collectorLine(k)))
    })
  }
  for(const card of Object.values(cards)){
    const {key,name,hp,rules=[],moves=[],flavor,type}=card
    const lines=[name,type]
    if(type==='Ace')lines.push('A'+key)
    else lines.push(card.text,flavor,hp&&hp+' HP',collectorLine(key))
    for(const rule of rules)lines.push(rule.kind,rule.text)
    for(const move of moves)lines.push(move.cost||'Free',move.kind,move.text,
      move.amount&&move.amount+(move.hits?' ×'+move.hits:move.each?' each':''))
    for(const line of lines.filter(Boolean)){
      assert.ok(matchesText(key,line),key+' missing '+line)
      assert.ok(matchesText(key,line.toUpperCase()),key+' case mismatch for '+line)
    }
  }
})

test('Search ignores typography and respects the order of a printed phrase',()=>{
  for(const query of ['130HP','one-two','one two','10 x 2','10×2','strike 70','hit the SAME target','GRO 010','GRO010','♠♠☆']){
    assert.ok(matchesText('S4',query),query)
  }
  assert.ok(matchesText('M1',"Professor's privilege"))
  assert.ok(matchesText('M1','partner pays and acts then may swap'))
  assert.ok(matchesText('D8','an hour ahead of her'))
  assert.ok(matchesText('EH5','friendly active character regenerating'))
  assert.ok(!matchesText('S4','same the target'))
  assert.ok(!matchesText('S4','...'))
  assert.ok(!matchesText('♠','attach this ace'))
})
