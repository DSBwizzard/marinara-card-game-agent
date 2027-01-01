import {build} from 'esbuild'
import {assets, artwork} from './src/art.js'
import en from './src/locales/en.json' with {type:'json'}
import es from './src/locales/es.json' with {type:'json'}
import AdmZip from 'adm-zip'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'

const out=process.env.CARDS_ARTIFACTS||'artifacts'
const {version}=JSON.parse(await readFile('package.json'))
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const json=value=>Buffer.from(JSON.stringify(value,null,2)+'\n')
const {outputFiles:[worker]}=await build({
  entryPoints:['src/rival-worker.js'],bundle:true,platform:'browser',format:'iife',
  target:['safari17.4','chrome124'],charset:'utf8',minify:true,write:false
})
const {outputFiles:[client]}=await build({
  define:{__RIVAL_WORKER__:JSON.stringify(worker.text),__RIVAL_REVISION__:JSON.stringify(digest(worker.contents))},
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
for(const asset of assets)files[asset]=await readFile('assets/'+asset)
const manifest={
  schemaVersion:2,capabilityApi:{major:1,minor:837},
  builtAgainst:{engineVersion:'2.5.4',engineCommit:'e32cae975be3434abd780ccdb7746ea4b658db1c'},
  id,name,description,version,engine:{min:'2.5.3',maxExclusive:'4.0.0'},
  kind:['agent'],entrypoints:{agents:'agents.json',client:'client.js'},
  contributions:{slots:['home-browser-tab'],homeBrowserTab,assets:{paths:assets}},
  localizations:{es:display(es)},
  permissions:['ui'],restartRequired:false,
  files:Object.entries(files).map(([path,data])=>({path,sha256:digest(data),bytes:data.length}))
}
// Client only. A phoneServer entrypoint is for packages with server code.
assert.equal(new Set(assets).size, assets.length)
assert.ok(assets.length<=256,'Engine asset limit')
assert.equal(new Set(Object.values(artwork).map(f=>digest(files[f+'.webp']))).size,Object.keys(artwork).length)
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
const check=new AdmZip(archive)
for(const entry of check.getEntries())assert.equal(entry.header.made,0x0a14,entry.entryName)
for(const item of manifest.files)assert.equal(digest(check.readFile(item.path)),item.sha256)
await mkdir(out,{recursive:true})
await writeFile(out+'/aces-high-'+version+'.zip',archive)
console.log(id,version,archive.length,digest(archive))

