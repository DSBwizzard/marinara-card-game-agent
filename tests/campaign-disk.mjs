// Exercise the Node entrypoint with the Engine's real package directory.
// Use a fresh data root and reload the server to verify disk persistence.
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import AdmZip from 'adm-zip'
import pkg from '../package.json' with {type:'json'}
import {handoff} from './campaign-browser.mjs'

const out=process.env.CARDS_ARTIFACTS||'artifacts/campaigns'
const zip=new AdmZip(join(out,'aces-high-'+pkg.version+'.zip'))
const manifest=JSON.parse(zip.readAsText('manifest.json'))
const dir=await mkdtemp(resolve(out,'isolated-test-'))
try{
  const path=join(dir,'store.mjs'),server=join(dir,'server.mjs')
  await build({entryPoints:[resolve(process.env.MARINARA_ENGINE_ROOT,'packages/server/src/platform/package-file-store.ts')],
    bundle:true,platform:'node',format:'esm',target:'node24',outfile:path,
    banner:{js:"import {createRequire as fixtureRequire} from 'node:module';const require=fixtureRequire(import.meta.url)"}})
  const {openPackageFileStore}=await import(pathToFileURL(path).href)
  await writeFile(server,zip.readFile('server.mjs'))
  let previous
  for(const start of [1,2]){
    const files=openPackageFileStore(dir,'cards')
    const {activate}=await import(pathToFileURL(server).href+'?start='+start)
    const handlers=new Map()
    const registerRoutes=async(routes,{prefix})=>{
      for(const route of routes){
        assert.ok(!route.media)
        handlers.set(route.method+' '+prefix+route.path,route.handler)
      }
    }
    await activate({api:{files,registerRoutes}})
    const core={handle(req){
      const {pathname}=new URL(req.url)
      const slot=pathname.match(/campaigns\/(\d)$/)?.[1]
      const handler=handlers.get(req.method+' '+(slot?pathname.slice(0,-1)+':slot':pathname))
      return handler(req,{params:{slot}})
    }}
    previous=await handoff(core,zip,manifest,previous)
    assert.equal((await files.list('campaigns/')).length,3)
  }
  console.log('PASS packaged Node server and persistent Engine disk storage')
}finally{await rm(dir,{recursive:true,force:true})}
