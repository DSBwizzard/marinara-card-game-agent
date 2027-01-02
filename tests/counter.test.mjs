import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,casino,foundation,expansion} from '../src/cards.js'
import {starter,starterCards,opponents} from '../src/decks.js'
import {collection,canUse,craft,owned,recordResult,dustOne,canCraft} from '../src/collection.js'
import {discovered,progress,notice,observeTable,pageKeys} from '../src/discovery.js'
import {visit,buy,buyPack,reserve,order} from '../src/counter.js'
import {price,hasFullArt} from '../src/rarity.js'
import {pools} from '../src/booster.js'
import {quote,stock,packCost} from '../src/offers.js'
import {completeDeck,cuts,exchange} from '../src/workshop.js'

const reload=c=>collection(structuredClone(c))
const rich=()=>collection({free:false,wins:{},dust:5000})
const day=20261229
const fail=()=>assert.fail('Unexpected reroll')
const low=()=>0
test('A fresh journal hides off-list prints and Free play never scouts for Collection',()=>{
  const c=collection()
  assert.equal(c.free,false)
  assert.equal(progress(c,casino),20)
  assert.equal(progress(c,foundation),0)
  assert.equal(progress(c,expansion),0)
  const absent=stock.filter(k=>!starterCards[k]&&!Object.entries(opponents).some(([id,d])=>id!=='L1'&&d.list[k]))
  assert.deepEqual(absent.filter(k=>pools[expansion].includes(k)),["RQ2"])
  assert.ok([casino,foundation].every(s=>absent.some(k=>pools[s].includes(k))))
  c.dust=5000
  assert.ok(!canCraft(c,absent[0]))
  const foe={hand:['M6'],prizes:['M4'],deck:['M5'],b:[{key:'M1',gear:'LA'}],discard:['M2']}
  const g={players:[{},foe],turn:0}
  observeTable(c,g)
  g.turn=1;c.free=true
  observeTable(c,g);visit(c,day,fail)
  assert.ok(!buyPack(c,foundation,fail))
  assert.ok(!order(c,foundation,fail))
  c.free=false;observeTable(c,{...g,practice:true})
  assert.equal(progress(c,expansion),0)
  observeTable(c,g,{events:[{frame:g,side:1,kind:'draw',reveal:'M3'}]})
  for(const k of ['M1','LA','M2','M3'])assert.ok(discovered(c,k))
  for(const k of ['M4','M5','M6'])assert.ok(!discovered(c,k))
  assert.equal(discovered(c,'M1',true),false)
  craft(c,'M1',true)
  dustOne(c,'M1',true)
  const old=reload(c)
  assert.equal(owned(old,'M1'),0)
  assert.ok(discovered(old,'M1',true)&&canCraft(old,'M1'))
})
test('Offers survive a restart and a date rollback. Only three qualifying results or a new day refresh stock',()=>{
  const c=rich()
  visit(c,day,low)
  assert.equal(new Set(c.shop.stock.map(o=>o.k)).size,5)
  assert.ok(c.shop.stock.every(({k,full})=>discovered(c,k,full)))
  const [first,second]=c.shop.stock
  assert.ok(reserve(c,first))
  assert.ok(!buy(c,first)&&!reserve(c,second))
  const cash=c.dust
  assert.ok(buy(c,second))
  assert.equal(c.dust,cash-quote(second))
  assert.ok(!buy(c,second))
  const saved=reload(c)
  visit(saved,day,fail);visit(saved,day-1,fail)
  assert.deepEqual(saved,c)
  const g={list:'M1A',playerDeck:starter,result:{winner:1}}
  recordResult(c,{...g,practice:true})
  recordResult(c,{...g,result:{winner:-2}})
  recordResult(c,g);recordResult(c,g)
  visit(c,day,fail)
  recordResult(c,g)
  visit(c,day,low)
  assert.equal(c.shop.played,0)
  assert.ok(c.shop.stock.every(o=>o.k!==first.k&&!o.sold))
  visit(c,day+1,()=>.999)
  assert.ok(c.shop.stock.at(-1).full)
  assert.ok(discovered(c,c.shop.stock.at(-1).k,true))
  const held=c.shop.held
  assert.ok(buy(c,held))
  assert.ok(!buy(c,held))
  assert.deepEqual(c,reload(c))
})
test('Only one daily special order across sets. The last two cards remain craftable after picking one',()=>{
  const c=rich()
  visit(c,day,low)
  const keys=pageKeys(expansion).filter(k=>!discovered(c,k))
  while(progress(c,expansion)<99)notice(c,keys.pop())
  assert.ok(!order(c,expansion,low))
  notice(c,keys.pop())
  assert.ok(order(c,expansion,low))
  assert.equal(c.shop.desk.length,3)
  const [a,b]=c.shop.desk
  assert.ok(buy(c,a))
  assert.ok(!buy(c,b))
  assert.ok(canCraft(c,b.k))
  assert.ok(!order(c,expansion,fail))
  visit(c,day+1,low)
  const unknown=pageKeys(expansion).filter(k=>!discovered(c,k))
  unknown.slice(2).forEach(k=>notice(c,k))
  assert.equal(progress(c,expansion),123)
  assert.ok(order(c,expansion,low))
  assert.equal(c.shop.desk.length,2)
  assert.equal(progress(c,expansion),125)
  assert.deepEqual(c,reload(c))
})
test('A single paid booster settles once without replacing victory receipts or minting Dust through discounted singles',()=>{
  const c=rich()
  recordResult(c,{list:'M4A',playerDeck:starter,result:{winner:0}},low)
  const victory=structuredClone(c.last),cash=c.dust
  assert.ok(buyPack(c,foundation,low))
  const {pack,full}=c.shop.receipt
  assert.equal(pack.length,5)
  assert.ok(pack.every(k=>pools[foundation].includes(k)&&discovered(c,k)))
  assert.ok(discovered(c,full,true))
  assert.equal(c.dust,cash-packCost)
  assert.deepEqual(c.last,victory)
  assert.deepEqual(c,reload(c))
  c.dust=packCost-1
  assert.ok(!buyPack(c,expansion,fail))
  for(const k of stock)for(const full of hasFullArt(k)?[true,false]:[false]){
    const item={k,full}
    assert.ok(quote(item)>price(k,full).dust)
    assert.equal(quote(item),price(k,full).craft*.75)
  }
  for(const shop of [{day:-1},{held:{k:'bad'}},{stock:[{}]},{receipt:{set:expansion,pack,full}}]){
    assert.throws(()=>collection({...c,shop}))
  }
})
test('The builder can include every individual unlock alongside the starter, retain chosen cards and make legal swaps',()=>{
  for(const k of Object.keys(cards)){
    const c=collection({free:false,wins:{},copies:cards[k].type==='Ace'?{}:{[k]:1}})
    const list=completeDeck(c,{},k)
    assert.ok(list?.[k]&&canUse(c,list),k)
  }
  const c=rich(),list=completeDeck(c,{S1:2,'♦':8})
  assert.ok(list.S1>=2&&list['♦']>=8&&canUse(c,list))
  assert.equal(completeDeck(c,{M1:1}),null)
  const unlocked=collection({free:false,wins:{},copies:{M1:1}})
  const rows=cuts(starter,'M1')
  assert.ok(rows.length>=3)
  for(const {cut} of rows)assert.ok(canUse(unlocked,exchange(starter,'M1',cut)))
})
