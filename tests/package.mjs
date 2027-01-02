import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import AdmZip from 'adm-zip'
import pkg from '../package.json' with {type:'json'}
import {packageAssets as assets} from '../src/art.js'
import {externalArt,slots,pilotId} from '../production/expansion.mjs'

const hash = data => createHash('sha256').update(data).digest('hex')
const pilot=process.argv.includes('--grand-opening')
const browserTest=process.argv.includes('--browser-test')
const campaigns=!pilot&&!browserTest
const out = process.env.CARDS_ARTIFACTS||(browserTest?'artifacts/browser':process.argv.includes('--campaigns')?'artifacts/campaigns':pilot?'artifacts/pilot':'artifacts')
const archive = readFileSync(out+'/aces-high-' + pkg.version + '.zip')
const zip = new AdmZip(archive)
const manifest = JSON.parse(zip.readAsText('manifest.json'))
assert.equal(manifest.id, 'cards')
assert.equal(manifest.version, pkg.version)
const entrypoints={agents:'agents.json', client:'client.js'}
const packaged=assets.filter(path=>!pilot||!externalArt.has(path))
if(pilot||campaigns){
  entrypoints.server='server.mjs'
  if(manifest.entrypoints.phoneServer)entrypoints.phoneServer='phone-server.js'
  assert.equal(manifest.capabilityApi.minor,entrypoints.phoneServer?877:869)
}
if(pilot){
  const read=path=>readFileSync(out+'/content/'+pilotId+'/'+path)
  const ref=JSON.parse(read('current.json'))
  const data=read(ref.sha256+'.json')
  assert.equal(hash(data),ref.sha256)
  assert.equal(data.length,ref.bytes)
  const set=JSON.parse(data)
  assert.equal(set.set,pilotId)
  assert.deepEqual(Object.keys(set.cards),Object.keys(slots))
  for(const [id,name] of Object.entries(slots)){
    const file=set.cards[id]
    if(!name){assert.equal(file,null);continue}
    const bytes=read(file.sha256+'.webp')
    assert.equal(hash(bytes),file.sha256)
    assert.equal(bytes.length,file.bytes)
    assert.deepEqual(bytes,readFileSync('assets/'+name+'.webp'))
  }
  console.log('Verified',externalArt.size,'external masters and',packaged.length,'Agent assets')
}
assert.equal(manifest.restartRequired,pilot||campaigns)
assert.deepEqual(manifest.permissions,pilot?['ui','storage','routes','network']:campaigns?['ui','storage','routes']:['ui'])
assert.deepEqual(manifest.entrypoints,entrypoints)
assert.deepEqual(manifest.contributions.assets.paths,packaged)
const icon='ace-of-spades.png'
assert.deepEqual(manifest.contributions.homeBrowserTab.iconPaths,[icon])
assert.deepEqual(zip.readFile(icon),readFileSync('assets/'+icon))
assert.equal(JSON.parse(zip.readAsText('agents.json'))[0].name,'Aces High')
for(const display of [manifest,...Object.values(manifest.localizations)]){
  assert.equal(display.name,'Aces High')
  const tab=display.contributions?.homeBrowserTab??display.homeBrowserTab
  assert.equal(tab.label,display.name)
  assert.ok(tab.ariaLabel.includes(display.name))
}
const files = [icon,...Object.values(entrypoints),...packaged].sort()
assert.deepEqual(manifest.files.map(f => f.path).sort(), files)
assert.deepEqual(zip.getEntries().map(e => e.entryName).sort(), [...files,'manifest.json'].sort())
const declared = new Map(manifest.files.map(f => [f.path, f]))
assert.equal(declared.size, files.length)
for (const [path, file] of declared) {
  assert.match(path, /^[a-zA-Z0-9_.-]+$/)
  const data = zip.readFile(path)
  assert.equal(data.length, file.bytes, path)
  assert.equal(hash(data), file.sha256, path)
  if (assets.includes(path)) assert.equal(hash(readFileSync('assets/' + path)), file.sha256, path)
}
console.log('Verified', files.length + 1, 'files. ZIP SHA-256', hash(archive))
if(process.argv.includes('--receipt')){
  assert.ok(!pilot&&!browserTest,'Pilot builds are local only')
  const revision=ref=>execFileSync('git',['rev-parse',ref],{encoding:'utf8'}).trim()
  const receipt={
    id:manifest.id,version:manifest.version,bytes:archive.length,sha256:hash(archive),
    sourceCommit:revision('HEAD'),sourceTree:revision('HEAD^{tree}'),platform:process.platform
  }
  writeFileSync(out+'/build-receipt.json',JSON.stringify(receipt,null,2)+'\n')
}
