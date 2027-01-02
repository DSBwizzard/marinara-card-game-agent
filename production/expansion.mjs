import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {cards,casino,setOf} from '../src/cards.js'
import {printMaster} from '../src/art.js'

const hash=data=>createHash('sha256').update(data).digest('hex')
export const pilotId='grand-opening'
// Only the game supplies identifiers, rules and print slots. The remote
// library supplies bytes, never markup, executable code or file paths.
export const slots=Object.fromEntries(Object.keys(cards).filter(id=>setOf(id)===casino)
  .map(id=>[id,printMaster(id)??null]))
export const externalArt=new Set(Object.values(slots).filter(Boolean).map(name=>name+'.webp'))

// Write the pointer last. An in-progress install can still finish against
// the immutable manifest and objects from a previous edition.
export async function exportSet(dir,revision=1){
  if(!Number.isSafeInteger(revision)||revision<1)throw Error('Invalid expansion revision')
  const target=join(dir,pilotId)
  await mkdir(target,{recursive:true})
  const entries={}
  let size=0
  for(const [id,slot] of Object.entries(slots)){
    if(slot===null){entries[id]=null;continue}
    const data=await readFile('assets/'+slot+'.webp')
    const sha256=hash(data)
    entries[id]={sha256,bytes:data.length}
    size+=data.length
    await writeFile(join(target,sha256+'.webp'),data)
  }
  const manifest=Buffer.from(JSON.stringify({format:1,set:pilotId,revision,cards:entries}))
  const current={sha256:hash(manifest),bytes:manifest.length}
  await writeFile(join(target,current.sha256+'.json'),manifest)
  await writeFile(join(target,'current.json'),JSON.stringify(current))
  console.log(casino,revision,Object.keys(entries).length,'cards',externalArt.size,'masters',size,'bytes')
}
