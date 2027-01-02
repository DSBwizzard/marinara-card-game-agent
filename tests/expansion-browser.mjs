// Use Engine's package file store on a disposable disk directory and the
// actual server and client from the pilot ZIP. No installation or live data.
import {createRequire} from 'node:module'
import {cp,mkdtemp,readFile,writeFile,rm} from 'node:fs/promises'
import {once} from 'node:events'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import AdmZip from 'adm-zip'
import pkg from '../package.json' with {type:'json'}
import {distribution} from '../production/serve-expansion.mjs'
import {externalArt,slots} from '../production/expansion.mjs'
import {packageAssets as assets} from '../src/art.js'
import {expansionStore} from '../src/expansion-store.js'

const {chromium,webkit}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
const hash=b=>createHash('sha256').update(b).digest('hex')
const out=process.env.CARDS_ARTIFACTS||'artifacts/pilot'
const zip=new AdmZip(join(out,'aces-high-'+pkg.version+'.zip'))
const manifest=JSON.parse(zip.readAsText('manifest.json'))
assert.deepEqual(manifest.contributions.assets.paths,assets.filter(a=>!externalArt.has(a)))
for(const f of externalArt)assert.ok(!zip.getEntry(f))
for(const f of manifest.files)assert.equal(hash(zip.readFile(f.path)),f.sha256)
const temp=await mkdtemp(resolve(out,'fixture-'))
const seen=[],errors=[],tabs=[]
let fail=true,offline=false,corrupt='',overlap=false
const both=Promise.withResolvers()
const content=join(temp,'content')
const origin=distribution(content,(path,data)=>{
  if(offline){errors.push('Offline launch contacted '+path);return 503}
  if(path.endsWith('.webp')){
    if(fail&&seen.length===5)return 503
    if(corrupt===path)data[32]^=1
    seen.push(path)
  }
})
async function packageFiles(){
  const root=process.env.MARINARA_ENGINE_ROOT
  assert.ok(root,'Set MARINARA_ENGINE_ROOT to the local Engine source directory')
  const module=join(temp,'files.mjs')
  await build({entryPoints:[resolve(root,'packages/server/src/platform/package-file-store.ts')],
    outfile:module,bundle:true,format:'esm',platform:'node',target:'node24',
    banner:{js:"import {createRequire as fixtureRequire} from 'node:module';const require=fixtureRequire(import.meta.url)"}})
  const {openPackageFileStore}=await import(pathToFileURL(module).href)
  return openPackageFileStore(temp,'cards')
}
const routes=new Map()
async function registerRoutes(list,{prefix}){
  for(const route of list)routes.set(route.method+' '+prefix+route.path,route)
}
async function browserTab(browser,phone){
  const instance=await browser.launch({headless:true})
  tabs.push(instance)
  const page=await instance.newPage(phone?{viewport:{width:390,height:740},hasTouch:true,isMobile:true}:{viewport:{width:1366,height:768}})
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',async intercepted=>{
    const req=intercepted.request(),url=new URL(req.url()),path=url.pathname
    if(url.protocol==='blob:')return intercepted.continue()
    if(url.origin!=='https://cards.test')return intercepted.abort()
    if(path==='/')return intercepted.fulfill({contentType:'text/html',body:'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body{height:100%;margin:0}</style>'})
    if(path==='/client')return intercepted.fulfill({contentType:'text/javascript',body:zip.readFile('client.js')})
    if(path.startsWith('/api/capability-packages/cards/assets/')){
      const file=path.split('/').pop()
      if(!manifest.contributions.assets.paths.includes(file)){errors.push(path);return intercepted.abort()}
      return intercepted.fulfill({contentType:'image/webp',body:zip.readFile(file)})
    }
    const match=path.match(/\/art\/([a-f0-9]{64})$/)
    const route=routes.get(req.method()+' '+(match?path.replace(match[1],':hash'):path))
    if(!route){errors.push(path);return intercepted.abort()}
    if(!fail&&!overlap&&path.endsWith('/install')){
      if(phone)await both.promise
      else {overlap=true;both.resolve()}
    }
    const response=await route.handler(new Request(url,{method:req.method(),body:req.postData(),headers:req.headers()}),
      {params:{hash:match?.[1]}})
    if(!response.ok&&!((fail||corrupt)&&response.status===503))errors.push(path+' '+response.status)
    await intercepted.fulfill({status:response.status,headers:Object.fromEntries(response.headers),
      body:Buffer.from(await response.arrayBuffer())})
  })
  await page.goto('https://cards.test')
  await page.evaluate(async version=>{
    await import('/client')
    const el=window.table=document.createElement('marinara-capability-cards')
    el.capabilityProps={packageId:'cards',packageVersion:version}
    el.setAttribute('view','browser')
    document.body.append(el)
  },pkg.version)
  return page
}

async function verifyPage(page){
  await page.waitForFunction(()=>window.table.root.style.getPropertyValue('--art-dl').includes('/api/cards/sets/'))
  await page.locator('[data-do="welcome"]').first().click()
  await page.locator('[data-do="learn city"]').click()
  const names=await page.locator('.starterChoice .printFace').evaluateAll(els=>els.map(el=>el.dataset.card))
  assert.deepEqual(names.sort(),['DL','L1'])
  const result=await page.evaluate(async slots=>{
    const host=window.table
    const holder=document.createElement('div')
    holder.hidden=true
    host.root.append(holder)
    let count=0
    for(const [key,slot] of Object.entries(slots)){
      if(!slot)continue
      holder.innerHTML=host.print(key,false)+host.print(key,true)
      const [a,b]=Array.from(holder.querySelectorAll('.printArt'),el=>getComputedStyle(el).backgroundImage)
      if(!a.includes('/sets/grand-opening/art/')||b!==a)throw Error('Print mismatch '+key+' '+a+' '+b)
      const image=new Image()
      image.src=a.slice(5,-2)
      await image.decode()
      if(!image.naturalWidth)throw Error('Missing art '+key)
      count++
    }
    holder.remove()
    return count
  },slots)
  assert.equal(result,externalArt.size)
  await page.locator('[data-do="pickStarter roller"]').click()
  await page.locator('[data-do="keepStarter roller city"]').click()
  await page.locator('.town').waitFor()
  return result
}

// Real WebP bytes with a private RIFF chunk make 300 distinct test files.
// No test-only cards, illustrations or metadata enter the app or the set.
function variant(sample,i){
  const b=Buffer.concat([sample,Buffer.from('TEST'),Buffer.alloc(8)])
  b.writeUInt32LE(b.length-8,4)
  b.writeUInt32LE(4,b.length-8)
  b.writeUInt32LE(i,b.length-4)
  return b
}
async function stress(files){
  const sample=await readFile('assets/fm-gc3.webp')
  const hashes=new Map(),cards={},slots={}
  const fixture=i=>variant(sample,i)
  for(let i=0;i<300;i++){
    const b=fixture(i),sha256=hash(b)
    slots[i]='art-'+i
    hashes.set(sha256+'.webp',i)
    cards[i]={sha256,bytes:b.length}
  }
  const data=Buffer.from(JSON.stringify({format:1,set:'stress',revision:1,cards}))
  const pointer=JSON.stringify({sha256:hash(data),bytes:data.length})
  const store=expansionStore(files,{origin:'https://sets.example',slots,id:'stress'},async url=>{
    const name=url.split('/').pop()
    return new Response(name==='current.json'?pointer:name.endsWith('.json')?data:fixture(hashes.get(name)))
  })
  let status
  do{status=await store.sync(0)}while(status.pending)
  assert.equal((await files.list('expansions/stress/')).length,301)
  for(const sha of Object.values(status.art)){
    const res=await store.serve(new Request('https://cards.test'),sha)
    assert.equal(hash(new Uint8Array(await res.arrayBuffer())),sha)
  }
  console.log('PASS 300 unique masters written and served by the Engine package store')
}

async function update(phone,desktop){
  // Change just one object in the temporary distribution. Leave the approved
  // image untouched and check that a cached tab can finish using revision 1.
  const dir=join(content,'grand-opening')
  const pointer=JSON.parse(await readFile(join(dir,'current.json')))
  const next=JSON.parse(await readFile(join(dir,pointer.sha256+'.json')))
  const before=next.cards.L1.sha256
  const bytes=variant(await readFile(join(dir,before+'.webp')),345)
  const after=hash(bytes)
  next.cards.L1={sha256:after,bytes:bytes.length}
  next.revision++
  const data=Buffer.from(JSON.stringify(next))
  await writeFile(join(dir,after+'.webp'),bytes)
  await writeFile(join(dir,hash(data)+'.json'),data)
  await writeFile(join(dir,'current.json'),JSON.stringify({sha256:hash(data),bytes:data.length}))
  const url=page=>page.evaluate(()=>window.table.root.style.getPropertyValue('--pinstripe-l1'))
  const old=await url(phone)
  assert.ok(old.includes(before))
  corrupt='/'+after+'.webp'
  await phone.locator('.setInstall .row').click()
  await phone.locator('[data-do="setUpdate"]').click()
  await phone.locator('.setInstall .gold').waitFor()
  assert.equal(await url(phone),old)
  assert.equal(await url(desktop),old)
  corrupt=''
  await phone.locator('.setInstall .gold').click()
  await phone.getByText('Artwork updated.').waitFor()
  assert.ok((await url(phone)).includes(after))
  assert.equal(await url(desktop),old)
  assert.deepEqual(seen.slice(externalArt.size),Array(2).fill('/'+after+'.webp'))
  console.log('PASS invalid update kept v1, retry transferred just the changed master')
}

try{
  await cp(join(out,'content'),content,{recursive:true})
  const files=await packageFiles()
  await stress(files)
  const server=join(temp,'server.mjs')
  await writeFile(server,zip.readFile('server.mjs'))
  const {activate}=await import(pathToFileURL(server).href)
  const api={files,registerRoutes}
  await activate({api})
  origin.listen(48761,'127.0.0.1')
  await once(origin,'listening')
  const phone=await browserTab(webkit,true)
  await phone.locator('.setInstall .gold').waitFor()
  assert.equal(seen.length,5)
  assert.equal(await files.readText('expansions/grand-opening/installed.json'),null)
  fail=false
  await phone.locator('.setInstall .gold').click()
  const desktop=await browserTab(chromium,false)
  const [n,m]=await Promise.all([verifyPage(phone),verifyPage(desktop)])
  assert.equal(seen.length,externalArt.size)
  assert.equal(new Set(seen).size,externalArt.size)
  assert.ok(overlap)
  console.log('PASS WebKit phone and Chromium desktop decoded',n,m,'masters in both editions, one download per master')
  const image=routes.get('GET /api/cards/sets/grand-opening/art/:hash')
  assert.equal(image.media,true)
  const req=headers=>image.handler(new Request('https://cards.test/',{headers}),{params:{hash:seen[0].slice(1,-5)}})
  const first=await req({})
  const etag=first.headers.get('etag')
  await first.arrayBuffer()
  assert.ok(etag)
  assert.equal((await req({'if-none-match':etag})).status,304)
  const partial=await req({range:'bytes=0-15'})
  assert.equal(partial.status,206)
  assert.equal((await partial.arrayBuffer()).byteLength,16)
  await phone.locator('[data-do="menu"]').first().click()
  await phone.locator('[data-do="setUpdate"]').click()
  await phone.getByText('You have the latest artwork.').waitFor()
  assert.equal(seen.length,externalArt.size)
  await update(phone,desktop)
  offline=true
  await activate({api})
  const restart=await browserTab(chromium,false)
  await verifyPage(restart)
  assert.deepEqual(errors,[])
  console.log('PASS offline cold restart, manual update check, ETag and range delivery')
}finally{
  await Promise.all(tabs.map(b=>b.close()))
  if(origin.listening)origin.close()
  await rm(temp,{recursive:true,force:true})
}
