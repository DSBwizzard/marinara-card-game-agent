import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import AdmZip from 'adm-zip'
import pkg from '../package.json' with {type:'json'}
import {assets} from '../src/art.js'

const hash = data => createHash('sha256').update(data).digest('hex')
const out = process.env.CARDS_ARTIFACTS||'artifacts'
const archive = readFileSync(out+'/cards-' + pkg.version + '.zip')
const zip = new AdmZip(archive)
const manifest = JSON.parse(zip.readAsText('manifest.json'))
assert.equal(manifest.id, 'cards')
assert.equal(manifest.version, pkg.version)
assert.deepEqual(manifest.permissions, ['ui'])
assert.deepEqual(manifest.entrypoints, {agents:'agents.json', client:'client.js'})
assert.deepEqual(manifest.contributions.assets.paths, assets)
const files = ['agents.json','client.js',...assets].sort()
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
  const revision=ref=>execFileSync('git',['rev-parse',ref],{encoding:'utf8'}).trim()
  const receipt={
    id:manifest.id,version:manifest.version,bytes:archive.length,sha256:hash(archive),
    sourceCommit:revision('HEAD'),sourceTree:revision('HEAD^{tree}'),platform:process.platform
  }
  writeFileSync(out+'/build-receipt.json',JSON.stringify(receipt,null,2)+'\n')
}
