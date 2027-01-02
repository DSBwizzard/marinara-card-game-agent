import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,casino,foundation,expansion,setOf} from '../src/cards.js'
import {rarity,price,hasFullArt} from '../src/rarity.js'
import {booster,pools} from '../src/booster.js'
import {collection,owned,earned,available,craft,dustOne,surplus,dustExtras,recordResult} from '../src/collection.js'
import editions from '../src/full-art.json' with {type:'json'}
import {starter} from '../src/decks.js'

test('All sets use four collecting tiers. All and only the crowned cards are Legendary',()=>{
  for(const [set,counts] of [[casino,[55,35,24,7]],[foundation,[59,35,24,7]],[expansion,[51,34,24,16]]]){
    assert.deepEqual(['Common','Uncommon','Rare','Legendary'].map(tier=>
      pools[set].filter(k=>rarity(k)===tier).length),counts)
  }
  assert.equal(Object.keys(cards).filter(hasFullArt).length,371)
  for(const k of Object.keys(cards)){
    assert.equal(rarity(k)==='Legendary',!!cards[k].legendary)
    if(cards[k].legendary)assert.ok(hasFullArt(k),k)
    assert.equal(!!price(k),cards[k].type!=='Ace')
    assert.equal(!!price(k,true),hasFullArt(k))
  }
})

test('Directly exercise every rarity and Full Art interval, including the exact boundaries',()=>{
  for(const set of [casino,foundation,expansion]){
    let legend=0,rare=0,art=0,both=0
    for(let i=0;i<100;i++)for(let j=0;j<100;j++){
      const rolls=[i/100,j/100]
      const {pack,full}=booster(set,()=>rolls.shift()??.5)
      assert.equal(new Set(pack).size,5)
      assert.ok(pack.every(k=>setOf(k)===set))
      const expected=i<80?'Uncommon':i<95?'Rare':'Legendary'
      assert.deepEqual(pack.map(rarity),['Common','Common','Common','Uncommon',expected])
      if(expected==='Legendary')legend++
      if(expected==='Rare')rare++
      assert.equal(!!full,j<5)
      if(full){
        assert.ok(pack.includes(full)&&hasFullArt(full))
        art++
        if(cards[full].legendary)both++
      }
    }
    assert.deepEqual({legend,rare,art,both},{legend:500,rare:1500,art:500,both:25})
  }
})

test('Both packs can give the same Full Art Legendary. A first-win form stays Standard',()=>{
  const state=collection({free:false,wins:{}})
  const win={list:'M1A',playerDeck:starter,result:{winner:0}}
  const rng=()=>{const rolls=[.95,0,0,0,0,0,0];let i=0;return ()=>rolls[i++%rolls.length]}
  recordResult(state,win,rng())
  assert.deepEqual(state.last.fullArt,['M1','M1'])
  assert.equal(earned(state,'M1'),1)
  assert.equal(earned(state,'M1',true),2)
  recordResult(state,win,rng())
  assert.equal(owned(state,'M1'),5)
  assert.equal(available(state,'M1'),4)
  assert.deepEqual(collection(JSON.parse(JSON.stringify(state))),state)
})

test('Crafting and dusting use the approved prices on both editions',()=>{
  for(const [k,standard,full] of [
    ['ES4',[40,10],[120,40]],['B4',[100,25],[300,100]],
    ['GH3',[400,100],[800,400]],['M4',[1600,400],[3200,1600]]
  ]){
    for(const [art,[cost,value]] of [[false,standard],[true,full]]){
      const state=collection({free:false,wins:{},dust:cost-1})
      if(!state.seen.includes(k))state.seen.push(k)
      assert.throws(()=>craft(state,k,art))
      state.dust++
      craft(state,k,art)
      assert.equal(state.dust,0)
      assert.equal(owned(state,k),1)
      assert.throws(()=>dustOne(state,k,!art))
      dustOne(state,k,art)
      assert.equal(state.dust,value)
      assert.equal(owned(state,k),0)
    }
  }
})

test('An edition is collectible at a full deck limit. Bulk dusting protects Full Arts and the starter',()=>{
  const state=collection({free:false,wins:{},copies:{M4:1,L1:6,S1:2},fullArt:{L1:5},dust:3200})
  assert.throws(()=>craft(state,'♠',true))
  craft(state,'M4',true)
  assert.equal(available(state,'M4'),1)
  assert.equal(owned(state,'M4'),2)
  assert.equal(surplus(state),810)
  dustExtras(state)
  assert.equal(state.dust,810)
  assert.equal(owned(state,'L1'),starter.L1+5)
  assert.equal(earned(state,'L1'),0)
  assert.equal(earned(state,'M4',true),1)
  assert.throws(()=>dustOne(state,'L1'))
  assert.equal(surplus(state),0)
})

test('Old receipts, copies and balances load intact. Inconsistent editions are rejected',()=>{
  const old={free:false,wins:{M1A:1},copies:{M1:2},dust:7,
    last:{id:'M1A',packs:[['M1','M2','M3','M4','M5'],['M1','M2','M3','M4','M5']]}}
  const {recent,seen,pinned,foils,shop,...ledger}=collection(old)
  assert.ok(seen.includes('M1'))
  assert.deepEqual(ledger,{...old,fullArt:{},legacySpark:false,starter:'both'})
  for(const fullArt of [{M1:3},{M1:-1},{M3:0},{bad:1},[]])assert.throws(()=>collection({...old,fullArt}))
  for(const fullArt of [['M1'],['M1','L1'],['P1AG',null]])assert.throws(()=>collection({...old,last:{...old.last,fullArt}}))
})

test('All 371 illustrated cards and 30 Legends, with the correct tier, set and craft price',()=>{
  for(const [set,counts] of [[casino,[7,24,35,55]],[foundation,[7,24,35,59]],[expansion,[16,24,34,51]]]){
    const eligible=Object.values(editions[set]).flat()
    assert.equal(new Set(eligible).size,pools[set].length)
    assert.deepEqual(eligible.slice().sort(),pools[set].filter(hasFullArt).sort())
    for(const [i,tier] of ['Legendary','Rare','Uncommon','Common'].entries()){
      assert.equal(editions[set][tier].length,counts[i])
      for(const key of editions[set][tier]){
        assert.equal(rarity(key),tier)
        const cost=price(key,true)
        const state=collection({free:false,wins:{},dust:cost.craft})
        const before=owned(state,key)
        if(!state.seen.includes(key))state.seen.push(key)
        craft(state,key,true)
        assert.equal(state.dust,0)
        assert.equal(earned(state,key,true),1)
        assert.equal(owned(state,key),before+1)
        const loaded=collection(JSON.parse(JSON.stringify(state)))
        dustOne(loaded,key,true)
        assert.equal(loaded.dust,cost.dust)
        assert.equal(owned(loaded,key),before)
      }
    }
  }
})

test('Every collectible Full Art can come from a winning pack, survive reload and be won twice',()=>{
  for(const [set,list] of [[casino,'DL'],[foundation,'F19'],[expansion,'M1A']]){
    const all=pools[set].filter(hasFullArt)
    const reached=new Set()
    for(const [roll,tiers] of [[0,['Common','Uncommon']],[.8,['Common','Uncommon','Rare']],[.95,['Legendary']]]){
      const group=all.filter(k=>tiers.includes(rarity(k)))
      for(const [n,key] of group.entries()){
        const draws=[roll,0,(n+.5)/group.length,0,0,0,0]
        let index=0
        const state=collection({free:false,wins:{}})
        recordResult(state,{list,playerDeck:starter,result:{winner:0}},()=>draws[index++%draws.length])
        const saved=collection(JSON.parse(JSON.stringify(state)))
        assert.deepEqual(saved.last.fullArt,[key,key])
        assert.ok(saved.last.packs.every(pack=>pack.includes(key)&&new Set(pack).size===5))
        assert.equal(earned(saved,key,true),2)
        assert.equal(saved.dust,150)
        reached.add(key)
      }
    }
    assert.deepEqual(reached,new Set(all))
  }
})
