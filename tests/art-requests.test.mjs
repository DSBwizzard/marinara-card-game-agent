import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {hasFullArt} from '../src/rarity.js'
import {requests} from '../production/art-requests.mjs'
import {inventory} from '../sim/art-inventory.mjs'
import framing from '../src/illustration-crops.json' with {type:'json'}
import {fallbackRole,artwork,prints} from '../src/art.js'
import stock from '../production/stock-illustrations.json' with {type:'json'}
import registry from '../src/illustrations.json' with {type:'json'}
test('Illustration briefs cover the placeholders and temporary portraits without replacing approved prints',()=>{
  const jobs=requests()
  const target=inventory().filter(r=>Object.hasOwn(registry,r.id)||['Sketch','Sprite','Icon','Shared role'].includes(r.type))
  assert.deepEqual(jobs.map(j=>j.id).sort(),target.map(r=>r.id).sort())
  assert.equal(new Set(jobs.map(j=>j.prompt)).size,159)
  assert.ok(new Set(jobs.map(j=>j.style)).size>=16)
  const squares=jobs.filter(j=>j.width===1024&&j.height===1024)
  assert.deepEqual(squares.map(j=>j.id).sort(),['E2','M7','P5A2'])
  assert.equal(jobs.filter(j=>j.width===832&&j.height===1216).length,156)
  assert.ok(jobs.every(j=>j.negativePrompt.includes('text')))
})
test('An individual master wins over a shared role and only imported art uses the new asset path',()=>{
  assert.equal(fallbackRole('M1','M2'),undefined)
  assert.equal(fallbackRole('missing','M2'),'M2')
  const briefs=new Map(stock.map(j=>[j.id,j]))
  assert.equal(briefs.size,159)
  assert.equal(new Set(stock.map(j=>j.prompt)).size,159)
  assert.equal(new Set(Object.values(registry).map(j=>j.source)).size,159)
  assert.deepEqual(Object.keys(registry).sort(),[...briefs.keys()].sort())
  assert.deepEqual(Object.keys(framing).sort(),Object.keys(registry).sort())
  for(const [id,entry] of Object.entries(registry)){
    assert.equal(!prints[id].standardOnly,hasFullArt(id))
    assert.equal(prints[id].standardCrop,framing[id])
    assert.equal(prints[id].crop,framing[id])
    assert.deepEqual([entry.width,entry.height],[1060,1484],id)
    assert.equal(artwork[id],'art-'+id.toLowerCase())
    const bytes=readFileSync('assets/'+artwork[id]+'.webp')
    assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256)
  }
})
