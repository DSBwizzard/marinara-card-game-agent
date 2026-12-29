// Integration boundary only. No Engine checkout or Node modules ship with Cards.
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
const bytes=readFileSync('artifacts/cards-'+pkg.version+'.zip')
const manifest=JSON.parse(new AdmZip(bytes).readAsText('manifest.json'))
capabilityPackageManifestSchema.parse(manifest)
assert.deepEqual(manifest.permissions,['ui'])
assert.deepEqual(manifest.entrypoints,{agents:'agents.json',client:'client.js'})
assert.equal(manifest.restartRequired,false)
const hash=data=>createHash('sha256').update(data).digest('hex')
const artifact={url:'https://packages.example/cards.zip',bytes:bytes.length,sha256:hash(bytes)}
const catalog={schemaVersion:1,generatedAt:'2026-12-26T00:00:00.000Z',packages:[{manifest,artifact}]}
const responses=new Map([['/catalog.json',Buffer.from(JSON.stringify(catalog))],['/cards.zip',bytes]])
const {text}=await buildWebCore({root,minify:false})
const files=new MemoryBackend()
const scratch=mkdtempSync(join(tmpdir(),'cards-phone-'))
try{
  const shipped={
    manifest:await writeShippedFiles({root,out:scratch}),
    read:async path=>new Uint8Array(readFileSync(join(scratch,SHIPPED_FOLDER,...path.split('/'))))
  }
  // A fresh module for each start. The second start has no catalog or network.
  for(const offline of [false,true]){
    const app=await loadPhoneBundle(text)
    app.provideHostSettings({LOG_LEVEL:'silent',MARINARA_AGENT_CATALOG_URL:'https://packages.example/catalog.json'})
    app.provideHostHttp({
      async resolve(host){
        if(offline||host!=='packages.example')throw Error('No network')
        return [{address:'185.199.108.133',family:4}]
      },
      async request(request){
        const url=new URL(request.url)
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
      if(!offline){
        const result=await (await ask('catalog')).json()
        assert.ok(result.packages?.some(p=>p.manifest.id==='cards'),JSON.stringify(result).slice(0,350))
        const installed=await ask('cards/install',{expectedVersion:pkg.version,expectedArtifactSha256:artifact.sha256})
        assert.ok(installed.ok,(await installed.text()).slice(0,350))
      }
      const list=await (await ask('installed')).json()
      const cards=list.find(p=>p.id==='cards')
      assert.equal(cards?.version,pkg.version)
      assert.equal(cards.readiness,'ready')
      for(const file of manifest.files.filter(f=>f.path!=='agents.json')){
        const route=file.path==='client.js'?'client':'assets/'+file.path
        const served=await ask('cards/'+route+'?v='+pkg.version)
        assert.equal(served.status,200,route)
        assert.equal(hash(new Uint8Array(await served.arrayBuffer())),file.sha256,route)
      }
      assert.equal((await ask('cards/assets/manifest.json')).ok,false)
      console.log('PASS phone core',offline?'offline restart':'install',pkg.version,manifest.contributions.assets.paths.length,'assets')
    }finally{await core.close()}
  }
}finally{rmSync(scratch,{recursive:true,force:true})}
