import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,collectorKeys,collectorLine,setNames,setOf,casino,foundation,expansion} from '../src/cards.js'
import {atlas,packageAssets,packagedMaster} from '../src/art.js'
import {hasFullArt} from '../src/rarity.js'
import {opponents} from '../src/decks.js'
import {receiptCard} from '../src/booster.js'

test('Published collector numbers identify one card across both editions',()=>{
  assert.equal(collectorKeys.length,375)
  assert.deepEqual(new Set(collectorKeys),new Set(Object.keys(cards)))
  for(const [i,set] of setNames.entries()){
    const ids=collectorKeys.filter(k=>setOf(k)===set)
    assert.equal(ids.length,125)
    for(const [n,k] of ids.entries()){
      assert.equal(collectorLine(k),['GRO','FMS','PRF'][i]+' · '+String(n+1).padStart(3,'0')+'/125')
      if(cards[k].type==='Ace')continue
      assert.ok(hasFullArt(k),k)
      assert.ok(packageAssets.includes(packagedMaster(k)+'.webp'),k)
    }
  }
  assert.equal(collectorLine('RQ2'),'PRF · 061/125')
  assert.ok(Object.values(opponents).every(d=>!d.list.RQ2))
})

test('Each packed portrait has a unique, valid column and a shipped sheet',()=>{
  const used=new Set()
  for(const [id,[sheet,column]] of Object.entries(atlas)){
    assert.equal(packagedMaster(id),sheet)
    assert.ok(packageAssets.includes(sheet+'.webp'))
    assert.ok(Number.isInteger(column)&&column>=0&&column<5)
    assert.ok(!used.has(sheet+':'+column))
    used.add(sheet+':'+column)
  }
  assert.equal(used.size,160)
  assert.ok(packageAssets.length<=256)
})

test('Old receipts recognize a moved card only in the original set',()=>{
  for(const k of ['L1','S4','H1','B4']){
    const old=k==='B4'?expansion:foundation
    assert.ok(receiptCard(k,old,true))
    assert.ok(!receiptCard(k,old,false))
    assert.ok(receiptCard(k,casino,false))
  }
  assert.ok(!receiptCard('RQ2',expansion,true))
  assert.ok(!receiptCard('V01',casino,true))
  assert.ok(!receiptCard('♣',casino,false))
})
