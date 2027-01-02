import assert from 'node:assert/strict'
import test from 'node:test'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {expansionStore} from '../src/expansion-store.js'
import {externalArt,slots} from '../production/expansion.mjs'
import {packageAssets as assets} from '../src/art.js'

const hash=data=>createHash('sha256').update(data).digest('hex')
const json=data=>Buffer.from(JSON.stringify(data))
const art=readFileSync('assets/art-s1.webp')
const other=readFileSync('assets/art-s2.webp')
const third=readFileSync('assets/art-h1.webp')
const id='sample'
const root='expansions/'+id+'/'
const config={origin:'https://sets.example',id,slots:{S1:'first',S2:'second','♠':null}}
function fixture(){
  const disk=new Map(),remote=new Map(),requests=[]
  const files={
    read:async name=>disk.get(name)??null,
    readText:async name=>disk.get(name)??null,
    write:async(name,bytes)=>disk.set(name,bytes),
    list:async dir=>[...disk.keys()].filter(x=>x.startsWith(dir)).map(path=>({path})),
    remove:async path=>disk.delete(path),
    serve:async path=>new Response(disk.get(path))
  }
  const get=async(url,options)=>{
    assert.equal(options.redirect,'error')
    assert.ok(url.startsWith(config.origin+'/sample/'))
    const name=url.split('/').pop()
    requests.push(name)
    return new Response(remote.get(name),{status:remote.has(name)?200:404})
  }
  function publish(revision,images,override={}){
    const cards={'♠':null}
    for(const [key,data] of Object.entries(images)){
      const sha256=hash(data)
      remote.set(sha256+'.webp',data)
      cards[key]={sha256,bytes:data.length}
    }
    const data=json({set:id,format:1,revision,cards,...override})
    const sha256=hash(data)
    remote.set(sha256+'.json',data)
    remote.set('current.json',json({sha256,bytes:data.length}))
    return sha256+'.json'
  }
  return {disk,files,remote,requests,publish,boot:()=>expansionStore(files,config,get)}
}
test('Grand Opening transfers one master per finished illustration, with the four Aces remaining native',()=>{
  assert.equal(Object.keys(slots).length,125)
  assert.ok(['♠','♦','♣','♥'].every(k=>slots[k]===null))
  assert.equal(Object.values(slots).filter(Boolean).length,externalArt.size)
  for(const path of externalArt)assert.ok(assets.includes(path))
  assert.ok(assets.filter(x=>!externalArt.has(x)).length<256)
})
test('concurrent installs, corrupt update, recovery, stale manifests and old tabs',async()=>{
  const {boot,publish,disk,requests,remote}=fixture()
  const a=boot()
  publish(1,{S1:art,S2:other})
  const [one,two]=await Promise.all([a.sync(0),a.sync(0)])
  assert.deepEqual(one,two)
  assert.equal(requests.length,4)
  const initial=disk.get(root+'installed.json')
  publish(2,{S1:art,S2:third})
  const name=hash(third)+'.webp'
  const broken=Buffer.from(third)
  broken[12]^=1
  remote.set(name,broken)
  await assert.rejects(a.sync(1),/Integrity/)
  assert.equal(disk.get(root+'installed.json'),initial)
  assert.equal((await a.serve(null,hash(third))).status,404)
  assert.equal((await a.serve(null,'../installed.json')).status,404)
  remote.set(name,third)
  requests.length=0
  assert.equal((await a.sync(1)).revision,2)
  assert.deepEqual(requests.filter(x=>x.endsWith('.webp')),[name])
  const b=boot()
  assert.equal((await b.status()).revision,2)
  assert.equal((await b.serve(null,hash(other))).status,200)
  publish(1,{S1:art,S2:other})
  await assert.rejects(b.sync(2),/conflict/)
  publish(2,{S1:third,S2:art})
  await assert.rejects(b.sync(2),/conflict/)
  disk.set('custom/personal.webp',other)
  publish(3,{S1:third,S2:art})
  await b.sync(2)
  assert.equal(disk.has(root+hash(other)+'.webp'),false)
  assert.equal(disk.has('custom/personal.webp'),true)
})
test('refuses oversized, truncated, redirected, unrecognized or incompatible content',async()=>{
  const {boot,publish,disk,remote}=fixture()
  const a=boot()
  remote.set('current.json',Buffer.alloc(1025))
  await assert.rejects(a.sync(0),/Oversized/)
  const manifest=publish(1,{S1:art,S2:other})
  remote.set(manifest,Buffer.from('{}'))
  await assert.rejects(a.sync(0),/Integrity/)
  for(const override of [{set:'different'},{format:2},{cards:{'♠':null,S1:null,S2:null}},{revision:0}]){
    publish(1,{S1:art,S2:other},override)
    await assert.rejects(a.sync(0))
  }
  publish(1,{S1:Buffer.from('<html>'),S2:other})
  await assert.rejects(a.sync(0),/Invalid image/)
  assert.equal(disk.size,0)
  assert.throws(()=>expansionStore({},{...config,origin:'http://example.com'}))
  await assert.rejects(expansionStore({readText:async()=>null},config,
    async()=>Response.redirect('https://example.com/')).sync(0),/unavailable/)
})
test('a failed disk commit keeps the last edition, and retries use verified local content',async()=>{
  const {boot,publish,files,disk,requests}=fixture()
  const a=boot()
  publish(1,{S1:art,S2:other})
  await a.sync(0)
  const write=files.write
  files.write=async(path,value)=>{
    if(path.endsWith('installed.json'))throw Error('disk full')
    return write(path,value)
  }
  publish(2,{S1:art,S2:third})
  await assert.rejects(a.sync(1),/disk full/)
  assert.equal((await a.status()).revision,1)
  files.write=write
  const b=boot()
  assert.equal((await b.status()).revision,1)
  requests.length=0
  assert.equal((await b.sync(1)).revision,2)
  assert.equal(requests.filter(x=>x.endsWith('.webp')).length,0)
  disk.set(root+hash(art)+'.webp',Buffer.from('damaged'))
  const c=boot()
  assert.equal((await c.status()).revision,0)
  assert.equal((await c.sync(0)).revision,2)
  assert.deepEqual(requests.filter(x=>x.endsWith('.webp')),[hash(art)+'.webp'])
})
