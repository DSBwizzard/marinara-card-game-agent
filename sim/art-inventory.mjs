import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cards,setOf} from '../src/cards.js'
import {opponents,starter} from '../src/decks.js'
import {assets,artwork,portraits,sprites,prints} from '../src/art.js'
import {sketches} from '../src/sketches.js'
for(const file of assets)assert.ok(readFileSync('assets/'+file).length,file)
const glyphs=new Set([...readFileSync('src/client.js','utf8').matchAll(/(?:[{,])([A-Z][0-9]+):'M[0-9]/g)].map(m=>m[1]))
function face(id){
  const k=cards[id].role||id
  const portrait=portraits[cards[k].portrait||k]
  if(artwork[k]||portrait){
    const path=artwork[k]||portrait
    assert.ok(assets.includes(path+'.webp'))
    return path+'.webp'
  }
  if(sketches[k])return 'sketch'
  if(glyphs.has(k))return 'icon'
  if(k in sprites)return (cards[k].hp?'people.png':'objects.png')+' #'+sprites[k]
  assert.equal(cards[k].type,'Ace',id)
  return 'basic suit'
}
function row(id,generated){
  const c=cards[id],source=face(id)
  const type=prints[id]?'Pinstripe':c.role?'Shared role':source==='sketch'?'Sketch':
    source==='icon'?'Icon':source==='basic suit'?'Basic Ace':source.includes('.png')?'Sprite':
    portraits[c.portrait]?'Golden portrait':'Illustration'
  const users=Object.keys(opponents).filter(k=>opponents[k].list[id])
  const samples=generated.filter(t=>t.final.list?.[id]).length
  const group=c.type==='Ace'?'Suit check':prints[id]?'Print proof':c.legendary?'1. Legendary':
    starter[id]?'2. Starter':users.length>1?'3. Shared support':users.length?'4. Other official':'5. Remaining pool'
  return {id,name:c.name,set:setOf(id),type,source,users,samples,group}
}
export const inventory=(generated=[])=>Object.keys(cards).map(id=>row(id,generated)).sort((a,b)=>a.group.localeCompare(b.group)||b.users.length-a.users.length||a.name.localeCompare(b.name))
