// Integration boundary only. No Engine checkout or Node modules ship with Aces High.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import AdmZip from 'adm-zip'
import pkg from '../package.json' with {type:'json'}

const root=resolve(process.env.MARINARA_ENGINE_ROOT||'../marinara-engine-upstream')
const engine=path=>import(pathToFileURL(join(root,path)).href)
const {capabilityPackageManifestSchema}=await engine('packages/shared/dist/schemas/capability-package.schema.js')
const {buildWebCore,SHIPPED_FOLDER,writeShippedFiles}=await engine('scripts/build-web-core.mjs')
const {loadPhoneBundle}=await engine('scripts/regressions/fixtures/phone-bundle.ts')
const {MemoryBackend}=await engine('scripts/regressions/fixtures/device-files-backend.ts')
const out=process.env.CARDS_ARTIFACTS||'artifacts'
const bytes=readFileSync(out+'/aces-high-'+pkg.version+'.zip')
const manifest=JSON.parse(new AdmZip(bytes).readAsText('manifest.json'))
capabilityPackageManifestSchema.parse(manifest)
const hosted=!!manifest.entrypoints.server
const pilot=manifest.permissions.includes('network')
const campaigns=hosted&&!pilot
let saved
if(hosted){
  assert.deepEqual(manifest.permissions,pilot?['ui','storage','routes','network']:['ui','storage','routes'])
  assert.equal(manifest.entrypoints.phoneServer,'phone-server.js')
}else{
  assert.deepEqual(manifest.permissions,['ui'])
  assert.deepEqual(manifest.entrypoints,{agents:'agents.json',client:'client.js'})
}
assert.equal(manifest.restartRequired,hosted)
const hash=data=>createHash('sha256').update(data).digest('hex')
const artifact={url:'https://packages.example/aces-high.zip',bytes:bytes.length,sha256:hash(bytes)}
const responses=new Map()
function offer(zip,manifest,artifact){
  const catalog={schemaVersion:1,generatedAt:'2026-12-26T00:00:00.000Z',packages:[{manifest,category:'misc',artifact}]}
  responses.set('/catalog.json',Buffer.from(JSON.stringify(catalog)))
  responses.set(new URL(artifact.url).pathname,zip)
}
const previous=process.env.CARDS_PREVIOUS_ZIP&&readFileSync(process.env.CARDS_PREVIOUS_ZIP)
const prior=previous&&JSON.parse(new AdmZip(previous).readAsText('manifest.json'))
const {text}=await buildWebCore({root,minify:false})
const files=new MemoryBackend()
const scratch=mkdtempSync(join(tmpdir(),'cards-phone-'))
try{
  const shipped={
    manifest:await writeShippedFiles({root,out:scratch}),
    read:async path=>new Uint8Array(readFileSync(join(scratch,SHIPPED_FOLDER,...path.split('/'))))
  }
  // A fresh module for each start. The final start has no catalog or network.
  const received=new Set()
  for(const phase of (pilot?['install','partial','resume','offline']:campaigns?['install','online','offline']:['install','offline'])){
    const offline=phase==='offline'
    const app=await loadPhoneBundle(text)
    app.provideHostSettings({LOG_LEVEL:'silent',MARINARA_AGENT_CATALOG_URL:'https://packages.example/catalog.json'})
    app.provideHostHttp({
      async resolve(host){
        if(offline||!(host==='packages.example'||pilot&&host==='sets.example'))throw Error('No network')
        return [{address:'185.199.108.133',family:4}]
      },
      async request(request){
        const url=new URL(request.url)
        if(pilot&&url.hostname==='sets.example'){
          assert.ok(!offline)
          assert.match(url.pathname,/^\/grand-opening\/(?:current\.json|[a-f0-9]{64}\.(?:json|webp))$/)
          if(url.pathname.endsWith('.webp')){
            assert.ok(!received.has(url.pathname),'Duplicate download after restart')
            received.add(url.pathname)
          }
          const data=readFileSync(out+'/content'+url.pathname)
          return {status:200,headers:[['content-type','application/octet-stream']],reachedAddress:request.connectTo,body:new Response(data).body}
        }
        assert.ok(!offline&&url.hostname==='packages.example')
        const data=responses.get(url.pathname)
        return {status:data?200:404,headers:[['content-type',url.pathname.endsWith('json')?'application/json':'application/octet-stream']],
          reachedAddress:request.connectTo,body:new Response(data&&new Uint8Array(data)).body}
      }
    })
    app.provideShippedFiles(shipped)
    await app.openDeviceFiles(files,'/packages/server/data')
    const core=await app.startCore()
    try{
      const ask=(path,body)=>core.handle(new Request('http://localhost/api/capability-packages/'+path,
        body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{}))
      if(phase==='install'){
        if(previous){
          assert.equal(prior.id,'cards')
          const old={url:'https://packages.example/previous.zip',bytes:previous.length,sha256:hash(previous)}
          offer(previous,prior,old)
          const first=await ask('cards/install',{expectedVersion:prior.version,expectedArtifactSha256:old.sha256})
          assert.ok(first.ok,(await first.text()).slice(0,350))
        }
        offer(bytes,manifest,artifact)
        const result=await (await ask('catalog')).json()
        assert.ok(result.packages?.some(p=>p.manifest.id==='cards'),JSON.stringify(result).slice(0,350))
        if(previous){
          const updates=await (await ask('updates/pending')).json()
          const update=updates.find(p=>p.id==='cards')
          assert.equal(update?.installedVersion,prior.version)
          assert.equal(update.version,pkg.version)
          assert.equal(update.artifactSha256,artifact.sha256)
          assert.equal(update.restartRequired,hosted)
        }
        const installed=await ask('cards/install',{expectedVersion:pkg.version,expectedArtifactSha256:artifact.sha256})
        assert.ok(installed.ok,(await installed.text()).slice(0,350))
        if(previous)assert.deepEqual(await (await ask('updates/pending')).json(),[])
      }
      const list=await (await ask('installed')).json()
      const cards=list.find(p=>p.id==='cards')
      assert.equal(cards?.version,pkg.version)
      if(previous)assert.equal(cards.previousVersion,prior.version)
      if(hosted&&phase==='install')continue
      assert.equal(cards.readiness,'ready')
      if(campaigns){
        const {handoff}=await import('./campaign-browser.mjs')
        saved=await handoff(core,new AdmZip(bytes),manifest,saved)
      }
      if(pilot){
        const library=(suffix='',body)=>core.handle(new Request('http://localhost/api/cards/sets/grand-opening'+suffix,
          body?{method:'POST',headers:{'content-type':'application/json','x-marinara-csrf':'1'},body:JSON.stringify(body)}:{}))
        const reply=await library()
        assert.equal(reply.status,200,await reply.clone().text())
        let status=await reply.json()
        assert.equal(status.revision,offline?1:0)
        if(!offline)do{
          const result=await library('/install',{from:0})
          assert.equal(result.status,200,await result.clone().text())
          status=await result.json()
          if(phase==='partial')break
        }while(status.pending)
        if(phase==='partial'){
          assert.ok(status.pending)
          console.log('PASS interrupted after',received.size,'masters')
          continue
        }
        assert.equal(status.revision,1)
        assert.equal(Object.keys(status.art).length,received.size)
        for(const [name,sha] of Object.entries(status.art)){
          const image=await library('/art/'+sha)
          assert.equal(image.status,200)
          assert.equal(hash(new Uint8Array(await image.arrayBuffer())),hash(readFileSync('assets/'+name+'.webp')))
        }
        console.log('PASS',phase,received.size,'expansion masters from Engine storage')
      }
      for(const file of manifest.files.filter(f=>f.path==='client.js'||manifest.contributions.assets.paths.includes(f.path)||f.path==='ace-of-spades.png')){
        const route=file.path==='client.js'?'client':'assets/'+file.path
        const served=await ask('cards/'+route+'?v='+pkg.version)
        assert.equal(served.status,200,route)
        assert.equal(hash(new Uint8Array(await served.arrayBuffer())),file.sha256,route)
      }
      assert.equal((await ask('cards/assets/manifest.json')).ok,false)
      console.log('PASS phone core',offline?'offline restart':previous?'update from '+prior.version:'install',pkg.version,manifest.contributions.assets.paths.length,'assets')
    }finally{await core.close()}
  }
}finally{rmSync(scratch,{recursive:true,force:true})}
