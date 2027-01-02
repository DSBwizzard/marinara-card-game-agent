import {build} from 'esbuild'
import {packageAssets as assets, artwork, atlas} from './src/art.js'
import stock from './production/stock-illustrations.json' with {type:'json'}
import en from './src/locales/en.json' with {type:'json'}
import es from './src/locales/es.json' with {type:'json'}
import AdmZip from 'adm-zip'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {exportSet,externalArt,slots,pilotId} from './production/expansion.mjs'

// Extract the depicted moment, excluding the old production instructions.
const references=Object.fromEntries(stock.flatMap(({id,medium,prompt})=>{
  const moment=prompt.split('Subject: ')[1]?.split(/\. (?:Give |Make |Tell |Put |No |Keep |One |Compose )/)[0]
  return moment?[[id,{medium,scene:moment.slice(0,240)}]]:[]
}))

const pilot=process.argv.includes('--grand-opening')
const browserTest=process.argv.includes('--browser-test')
const campaigns=!pilot&&!browserTest
const out=process.env.CARDS_ARTIFACTS||(browserTest?'artifacts/browser':process.argv.includes('--campaigns')?'artifacts/campaigns':pilot?'artifacts/pilot':'artifacts')
const packaged=pilot?assets.filter(file=>!externalArt.has(file)):assets
const {version}=JSON.parse(await readFile('package.json'))
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const json=value=>Buffer.from(JSON.stringify(value,null,2)+'\n')
const {outputFiles:[worker]}=await build({
  entryPoints:['src/rival-worker.js'],bundle:true,platform:'browser',format:'iife',
  target:['safari17.4','chrome124'],charset:'utf8',minify:true,write:false
})
const {outputFiles:[client]}=await build({
  define:{__HOST_CAMPAIGNS__:String(campaigns),__SET_PILOT__:JSON.stringify(pilot?{id:pilotId,slots}:null),__PRINT_REFERENCES__:JSON.stringify(references),__RIVAL_WORKER__:JSON.stringify(worker.text),__RIVAL_REVISION__:JSON.stringify(digest(worker.contents))},
  entryPoints:['src/client.js'],bundle:true,platform:'browser',format:'esm',target:['safari17.4','chrome124'],charset:'utf8',
  write:false,loader:{'.css':'text','.webp':'dataurl'}
})
const display=({name,description,tab,open})=>({name,description,homeBrowserTab:{label:tab,ariaLabel:open}})
const {name,description,homeBrowserTab}=display(en)
// Keep the installed package identity and browser saves across the title change.
const id='cards'
const icon='ace-of-spades.png'
homeBrowserTab.iconPaths=[icon]
const agents=[{id,name,description,author:'DSBwizzard',phase:'pre_generation',enabledByDefault:false,
  category:'misc',defaultPromptTemplate:'',execution:'feature',libraryHidden:true,runtimeDisabled:true}]
const files={[icon]:await readFile('assets/'+icon),'agents.json':json(agents),'client.js':Buffer.from(client.contents)}
for(const asset of packaged)files[asset]=await readFile('assets/'+asset)
if(pilot||campaigns){
  const origin=process.env.CARDS_SET_ORIGIN||'http://127.0.0.1:48761'
  const entry=campaigns?'src/campaign-server.js':'src/expansion-server.js'
  const define={__EXPANSION__:JSON.stringify({id:pilotId,origin,slots})}
  const built=await build({entryPoints:[entry],define,bundle:true,write:false,platform:'node',format:'esm',target:'node22'})
  files['server.mjs']=built.outputFiles[0].contents
  // Keep offline builds reproducible. The Engine tool lowers promises for
  // phone workers. Tie the checked-in output to this single-file server.
  if(campaigns){
    const cached=JSON.parse(await readFile('production/campaign-phone.json'))
    assert.equal(digest((await readFile(entry,'utf8')).replaceAll('\r\n','\n')),cached.source,'Rebuild the phone handler')
    files['phone-server.js']=Buffer.from(cached.script)
  }
  if(process.env.MARINARA_ENGINE_ROOT){
    const tool=resolve(process.env.MARINARA_ENGINE_ROOT,'scripts/build-package-phone-server.mjs')
    const {buildPackagePhoneServer}=await import(pathToFileURL(tool).href)
    const phone=await buildPackagePhoneServer({entry,define})
    if(campaigns)assert.equal(phone.text,files['phone-server.js'].toString(),'Phone handler out of date')
    files['phone-server.js']=Buffer.from(phone.text)
  }
  if(pilot)await exportSet(out+'/content',Number(process.env.CARDS_SET_REVISION||1))
}
const manifest={
  schemaVersion:2,capabilityApi:{major:1,minor:837},
  builtAgainst:{engineVersion:'2.5.4',engineCommit:'d31c8efcff42f6632f0de96db2daa51c5a9b54ef'},
  id,name,description,version,engine:{min:'2.5.3',maxExclusive:'4.0.0'},
  kind:['agent'],entrypoints:{agents:'agents.json',client:'client.js'},
  contributions:{slots:['home-browser-tab'],homeBrowserTab,assets:{paths:packaged}},
  localizations:{es:display(es)},
  permissions:['ui'],restartRequired:false,
  files:Object.entries(files).map(([path,data])=>({path,sha256:digest(data),bytes:data.length}))
}
if(pilot||campaigns){
  manifest.entrypoints.server='server.mjs'
  if(files['phone-server.js'])manifest.entrypoints.phoneServer='phone-server.js'
  manifest.capabilityApi.minor=manifest.entrypoints.phoneServer?877:869
  manifest.permissions.push('storage','routes')
  if(pilot)manifest.permissions.push('network')
  manifest.restartRequired=true
}
assert.equal(new Set(assets).size, assets.length)
assert.ok(packaged.length<=256,'Engine asset limit')
const masters=new Set()
for(const [key,name] of Object.entries(artwork)){
  const file=name+'.webp'
  const sha=digest(files[file]??await readFile('assets/'+file))
  if(atlas[key])assert.equal(sha,atlas[key][2],'Repack '+key)
  masters.add(sha)
}
assert.equal(masters.size,Object.keys(artwork).length)
files['manifest.json']=json(manifest)
const zip=new AdmZip()
for(const [file,bytes] of Object.entries(files)){
  zip.addFile(file,bytes)
  const header=zip.getEntry(file).header
  header.time=new Date(2026,0,1)
  // Use the original playtest's ZIP 2.0 / NTFS metadata on every builder.
  header.made=0x0a14
}
const archive=zip.toBuffer()
assert.ok(archive.length<=100*1024*1024,'Engine archive limit')
const check=new AdmZip(archive)
for(const entry of check.getEntries())assert.equal(entry.header.made,0x0a14,entry.entryName)
for(const item of manifest.files)assert.equal(digest(check.readFile(item.path)),item.sha256)
await mkdir(out,{recursive:true})
await writeFile(out+'/aces-high-'+version+'.zip',archive)
console.log(id,version,archive.length,digest(archive))

