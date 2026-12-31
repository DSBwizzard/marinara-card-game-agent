import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,suits} from '../src/cards.js'
import {starter,aceSplit} from '../src/decks.js'
import {moveCosts,costSources,costChanges,spreadKeys,gridFit,costSymbols} from '../src/deck-costs.js'

test('The overview counts all printed move symbols separately from recommended Aces',()=>{
  assert.deepEqual(moveCosts(starter),{'♠':31,'♥':25,'♦':0,'♣':0,'☆':18})
  assert.deepEqual(aceSplit(starter,22),{'♠':11,'♥':11})
  assert.deepEqual(costSources(starter,'♠'),[
    {key:'S4',count:10},{key:'S1',count:9},{key:'S2',count:9},{key:'L1',count:3}
  ])
  assert.deepEqual(costSources(starter,'♣'),[])
  assert.deepEqual(moveCosts({'♠':30,'♣':12,E1:2,GS2:4}),moveCosts({}))
})

test('Every card contributes one count for every symbol on every copy, including wildcards',()=>{
  for(const card of Object.values(cards)){
    const costs=(card.moves||[]).map(m=>m.cost).join('')
    const count=card.restricted?1:3,list={[card.key]:count}
    const totals=moveCosts(list)
    for(const s of costSymbols){
      const expected=(costs.split(s).length-1)*count
      assert.equal(totals[s],expected,card.name+' '+s)
      assert.equal(costSources(list,s)[0]?.count||0,expected)
    }
  }
})

test('Copy and swap previews show only net changes and never change the draft',()=>{
  const list=Object.freeze({...starter,S4:1})
  assert.deepEqual(costChanges(list,'S4'),[{s:'♠',from:26,to:31},{s:'☆',from:17,to:18}])
  assert.deepEqual(costChanges(starter,'S1','S4'),[{s:'♠',from:31,to:29},{s:'☆',from:18,to:19}])
  assert.deepEqual(costChanges(starter,'♣','♠'),[])
})

test('All copies expands the 38 non-Aces and keeps one slot for each basic suit outside the grid',()=>{
  assert.equal(spreadKeys(starter,false).length,16)
  const expanded=spreadKeys(starter,true)
  assert.equal(expanded.length,38)
  for(const [k,n] of Object.entries(starter))
    assert.equal(expanded.filter(id=>id===k).length,suits.includes(k)?0:n)
  assert.deepEqual(spreadKeys({'♦':15,'♠':15,'♥':15,'♣':15},true),[])
})

test('Fit the three starter layouts and keep dense drafts scrollable without clipping',()=>{
  for(const [count,w,h,compact,expanded] of [[16,350,510,false,false],[38,350,510,false,true],[18,350,245,true,false]]){
    const fit=gridFit(count,w,h,compact,expanded)
    const rows=Math.ceil(count/fit.columns)
    assert.ok(fit.size*fit.columns+fit.gap*(fit.columns-1)<=w)
    assert.ok(fit.size*rows*1.4+fit.rowGap*(rows-1)<=h)
  }
  const fit=gridFit(60,270,128,false,true)
  assert.ok(fit.size>=40)
  assert.ok(fit.columns*fit.size+(fit.columns-1)*fit.gap<=270)
})
