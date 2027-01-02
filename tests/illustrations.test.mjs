import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,retired,suits} from '../src/cards.js'
import {printMaster} from '../src/art.js'
import {scenes} from '../src/art-scenes.js'
import {planArt,artBrief,cardIllustration,localIllustration,needsArt,requestIllustration} from '../src/illustrations.js'

const keys=Object.keys(cards)
const unpainted=keys.filter(needsArt).map(cardIllustration)
const illustrated=keys.filter(k=>cards[k].type!=='Ace').map(cardIllustration)
test('The live catalogue excludes Aces, retired cards and existing masters from the art queue',()=>{
  assert.equal(illustrated.length,371)
  for(const key of [...keys,...retired]){
    assert.equal(needsArt(key),!retired.has(key)&&!suits.includes(key)&&!printMaster(key),key)
  }
  assert.equal(needsArt('unknown'),false)
  const solo=planArt(unpainted)
  assert.equal(solo.length,unpainted.length)
  for(const {parts:[b],prompt} of solo){
    assert.ok(scenes[b.id],b.id)
    assert.ok(prompt.includes(scenes[b.id])&&prompt.includes(b.name),b.id)
  }
  assert.equal(new Set(unpainted.map(b=>scenes[b.id])).size,unpainted.length)
})
test('Opt-in sheets keep four distinct styles within one set and type. Every subject appears once',()=>{
  for(const list of [illustrated,unpainted,[...unpainted].reverse()]){
    const jobs=planArt(list,{group:true})
    assert.deepEqual(jobs.flatMap(j=>j.parts.map(p=>p.id)).sort(),list.map(p=>p.id).sort())
    for(const {parts,prompt,width,height} of jobs){
      assert.ok(height>width&&prompt.length<6000)
      assert.ok(parts.every(b=>prompt.includes(b.style)&&prompt.includes(b.name)))
      if(parts.length===1)continue
      assert.equal(parts.length,4)
      assert.doesNotMatch(prompt,/The Vesper, a glamorous|A world inside a living story/)
      assert.equal(new Set(parts.map(b=>b.style)).size,4)
      assert.ok(parts.every(b=>!b.alternate&&!b.legendary&&b.type!=='Character'&&b.type===parts[0].type&&b.set===parts[0].set))
    }
  }
})
test('Alternates require a separate scene. Legends and leftovers get individual requests',()=>{
  const items=['VG1','VG2','VG3','VG4'].map(cardIllustration)
  const jobs=first=>planArt([first,...items.slice(1)],{group:true})
  const alt={...items[0],alternate:true}
  assert.throws(()=>jobs(alt),/different scene/)
  assert.throws(()=>jobs({...alt,alternateScene:scenes.VG1}),/different scene/)
  assert.equal(jobs({...alt,alternateScene:'A pair of dice overhead in a bell jar.'}).length,4)
  assert.equal(jobs({...items[0],legendary:true}).length,4)
  assert.throws(()=>planArt([items[0],items[0]]),/Duplicate/)
  assert.throws(()=>artBrief(cardIllustration('V10'),-1),/Invalid/)
})
test('An import uses visual details and a stable choice of scene, independent of private fields and save ID',()=>{
  const person={name:'Ada',appearance:'Short black hair, green eyeglasses.',home:'hearts',
    description:'PRIVATE',voice:'PRIVATE',source:'PRIVATE',story:'PRIVATE',chats:['PRIVATE']}
  const make=id=>localIllustration(id,person)
  const first=artBrief(make('Uaaaa'))
  const again=artBrief(make('Ubbbb'))
  assert.equal(first.description,again.description)
  assert.match(first.description,/green eyeglasses/)
  assert.match(first.description,/café/i)
  assert.doesNotMatch(JSON.stringify(first),/PRIVATE/)
  assert.notEqual(first.style,artBrief(make('Uaaaa'),1).style)
  assert.equal(planArt(['Ua','Ub','Uc','Ud'].map(make),{group:true}).length,4)
})
const [job]=planArt([cardIllustration('V05')])
const preview={items:[{id:'cover:aces-high-v05',kind:'illustration',width:832,height:1216}]}
test('One reviewed override uses the selected Image connection and the actual game prompt',async()=>{
  const calls=[],signal=new AbortController().signal
  const image='data:image/webp;base64,YWJj'
  const edited=job.prompt+' A brighter dawn.'
  const engine=async(path,s,body)=>{
    assert.equal(s,signal)
    assert.equal(body.connectionId,'choice')
    assert.equal(body.purpose,'cover')
    assert.equal(body.appearance,edited)
    calls.push({path,body})
    return calls.length===1?preview:{image}
  }
  assert.equal(await requestIllustration({...job,prompt:edited},'choice',signal,engine),image)
  assert.deepEqual(calls.map(c=>c.path),['characters/avatar-generation/preview','characters/avatar-generation'])
  assert.deepEqual(calls[1].body.promptOverrides,[{id:preview.items[0].id,prompt:edited,negativePrompt:job.negativePrompt}])
})
test('Missing connections, cancelled requests and unsuitable previews never trigger a render',async()=>{
  for(const situation of ['missing','aborted','cancel','wrong id','wrong kind','two items','square']){
    const controller=new AbortController()
    if(situation==='aborted')controller.abort()
    let calls=0
    await assert.rejects(requestIllustration(job,situation==='missing'?'':'chosen',controller.signal,async()=>{
      calls++
      const response=structuredClone(preview)
      if(situation==='cancel')controller.abort()
      if(situation==='wrong id')response.items[0].id='other'
      if(situation==='wrong kind')response.items[0].kind='avatar'
      if(situation==='two items')response.items.push(response.items[0])
      if(situation==='square')response.items[0].height=response.items[0].width
      return response
    }))
    assert.equal(calls,['missing','aborted'].includes(situation)?0:1,situation)
  }
})
test('Bad output and abort after submission never start a second generation',async()=>{
  for(const image of [null,'https://example.invalid','data:image/svg+xml;base64,AAAA','data:image/png;base64,???','cancel']){
    const controller=new AbortController()
    let calls=0
    await assert.rejects(requestIllustration(job,'chosen',controller.signal,async()=>{
      if(++calls===1)return preview
      if(image==='cancel')controller.abort()
      return {image}
    }))
    assert.equal(calls,2)
  }
})
