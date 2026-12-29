import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {inventory} from './art-inventory.mjs'
import {assets,prints,printMaster} from '../src/art.js'
import {cards,foundation,expansion} from '../src/cards.js'
import {starter} from '../src/decks.js'
import {hasFullArt,rarity} from '../src/rarity.js'
import {sketches} from '../src/sketches.js'
import editions from '../src/full-art.json' with {type:'json'}
import batches from '../production/batches.json' with {type:'json'}
import reference from '../production/reference.json' with {type:'json'}
import studies from '../production/studies.json' with {type:'json'}
import reviews from '../production/reviews.json' with {type:'json'}

const hash=data=>createHash('sha256').update(data).digest('hex')
const read=file=>readFileSync('src/'+file,'utf8').replace(/\r\n/g,'\n')
const table=read('table.css')
const client=read('client.js')
const sources=Object.fromEntries(assets.map(file=>[file,hash(readFileSync('assets/'+file))]))
const locked={
  frame:hash(read('pinstripe.js')),
  style:hash(read('pinstripe.css')),
  palette:hash(table.split('\n').filter(l=>l.includes('[data-pip')).join('\n'))
}
export function verifyReferences(baseline=reference){
  for(const k of Object.keys(locked))assert.equal(locked[k],baseline[k],'Approved Pinstripe '+k+' changed')
  assert.equal(Object.keys(baseline.prints).length,20)
  for(const [id,expected] of Object.entries(baseline.prints)){
    const file=printMaster(id)+'.webp'
    // The original Superfan and Dr. Quill proofs predate pack eligibility.
    // Keep every visual field and the master locked independently of ownership.
    const {previewOnly,...visual}=expected
    assert.deepEqual({...prints[id],file,sha256:sources[file]},visual,'Reference changed for '+id)
  }
  // Standard registrations must not silently expand the collectible Full Art pool.
  assert.deepEqual(Object.keys(cards).filter(hasFullArt).sort(),
    Object.values(editions).flatMap(tiers=>Object.values(tiers).flat()).sort(),
    'Full Art eligibility changed. Review the economy separately.')
}
export function checkBatches(groups=batches){
  const ids=Object.values(groups).flat()
  assert.equal(ids.length,250,'Expected 250 presentations')
  assert.deepEqual(ids.sort(),Object.keys(cards).sort(),'Missing or repeated IDs in the production queue')
}
export const stages=['Brief','Crop','Revise','Ready','Verified']
export function reviewState(row,entry){
  if(!entry)return 'Pending'
  assert.ok(stages.includes(entry.stage)&&typeof entry.notes==='string'&&typeof entry.revision==='string',
    'Invalid production record for '+row.id)
  if(entry.revision!==row.revision)return 'Recheck'
  if(entry.stage==='Verified'){
    assert.ok(row.registered||row.type==='Basic Ace','Unregistered presentation '+row.id)
    assert.ok(entry.notes.trim(),'Missing sign-off evidence for '+row.id)
  }
  return entry.stage
}
export function production(){
  verifyReferences()
  checkBatches()
  const list=inventory()
  for(const set of [foundation,expansion])assert.equal(list.filter(r=>r.set===set).length,125)
  for(const id of Object.keys(reviews))assert.ok(Object.hasOwn(cards,id),'Unknown review '+id)
  for(const [id,study] of Object.entries(studies)){
    assert.ok(cards[id]?.legendary&&!prints[id]&&study.source.endsWith('.webp'),'Remove or update Royal study '+id)
    for(const v of [study.standardCrop,study.fullWindow.y])assert.ok(Number.isFinite(v)&&v>=0&&v<=100,'Invalid crop '+id)
  }
  for(const id of Object.keys(prints))assert.ok(Object.hasOwn(cards,id),'Unknown print '+id)
  const rows=new Map(list.map(r=>[r.id,r]))
  const compact=hash(client.slice(client.indexOf('const glyph='),client.indexOf('const moveText='))+table+read('felt.js')+read('felt.css')+read('illustration-frames.css'))
  return Object.entries(batches).flatMap(([batch,ids])=>ids.map(id=>{
    const {name,type,source,set,users}=rows.get(id)
    const file=source.split(' #')[0]
    const registered=!!prints[id]
    if(registered){
      assert.ok(sources[file]&&file===printMaster(id)+'.webp','Check master against hand art for '+id)
      for(const k of ['crop','standardCrop'])if(k in prints[id]){
        const v=prints[id][k]
        assert.ok(Number.isFinite(v)&&v>=0&&v<=100,'Invalid '+k+' for '+id)
      }
    }
    if(['M4','M4B','M4C'].includes(id))assert.equal(source,'mari-golden.webp')
    const study=studies[id]
    if(study)assert.equal(study.source,source,'Study needs a new source for '+id)
    const revision=hash(JSON.stringify([locked,compact,cards[id],set,source,sources[file],sketches[id],prints[id],study]))
    const row={id,name,set,study,batch,type,source,registered,full:registered&&!prints[id].standardOnly,
      collectible:hasFullArt(id),tier:rarity(id),users,
      starter:starter[id]||0,revision,reference:Object.hasOwn(reference.prints,id)}
    row.status=reviewState(row,reviews[id])
    return row
  }))
}
