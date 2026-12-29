// Offline conversion for packaging. Keep provider metadata in the private
// job directory. Only decoded illustration pixels enter a distributable.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {requests} from './art-requests.mjs'
import {inventory} from '../sim/art-inventory.mjs'
import {artwork} from '../src/art.js'
import registry from '../src/illustrations.json' with {type:'json'}
const root=process.argv[2]
const read=f=>JSON.parse(readFileSync(join(root,f),'utf8'))
const sha=b=>createHash('sha256').update(b).digest('hex')
const queue=read('queue.json')
const profiles=requests()
const completedOnly=process.argv.includes('--completed')
assert.equal(new Set(queue.map(c=>c.id)).size,queue.length,'Duplicate brief')
const original=new Map(inventory().map(c=>[c.id,c]))
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
const browser=await chromium.launch({headless:true})
try{
  const page=await browser.newPage()
  await page.route('**/*',r=>r.abort())
  const next={...registry}
  const staged=[]
  const existing=new Set(Object.values(artwork).map(s=>sha(readFileSync('assets/'+s+'.webp'))))
  for(const card of queue){
    const {id}=card
    assert.deepEqual(card,profiles.find(p=>p.id===id))
    if(completedOnly&&!existsSync(join(root,id+'.complete.json')))continue
    const record=read(id+'.complete.json')
    const attempt=read(id+'.attempt.json')
    assert.deepEqual(attempt.brief,card)
    assert.ok(record.card===id&&record.matched&&attempt.model===record.model)
    assert.ok(['webp','jpeg','png'].includes(record.ext))
    const bytes=readFileSync(join(root,id+'.'+record.ext))
    assert.equal(sha(bytes),record.sha256.toLowerCase())
    const path='assets/art-'+id.toLowerCase()+'.webp'
    if(registry[id]){
      assert.equal(sha(readFileSync(path)),registry[id].sha256)
      assert.equal(registry[id].source,sha(bytes))
      continue
    }
    assert.ok(!artwork[id]&&['Sketch','Sprite','Icon','Shared role'].includes(original.get(id).type))
    const encoded=await page.evaluate(async({data,width,height})=>{
      const img=new Image()
      img.src=data
      await img.decode()
      if(img.naturalWidth!==width||img.naturalHeight!==height)throw Error('Unexpected dimensions')
      const canvas=document.createElement('canvas')
      canvas.width=width;canvas.height=height
      const ctx=canvas.getContext('2d')
      ctx.drawImage(img,0,0)
      const rgba=ctx.getImageData(0,0,width,height).data
      const pixels=new Set()
      for(let i=0;i<rgba.length;i+=256)if(rgba[i+3])pixels.add(rgba[i]*65536+rgba[i+1]*256+rgba[i+2])
      if(pixels.size<16)throw Error('Empty illustration')
      return canvas.toDataURL('image/webp',.91).split(',')[1]
    },{data:'data:image/'+record.ext+';base64,'+bytes.toString('base64'),width:card.width,height:card.height})
    const file=Buffer.from(encoded,'base64')
    assert.equal(file.toString('ascii',8,12),'WEBP')
    const hash=sha(file)
    assert.ok(!existing.has(hash),'Duplicate output for '+id)
    existing.add(hash)
    if(existsSync(path))assert.equal(sha(readFileSync(path)),hash)
    else staged.push([path,file])
    next[id]={width:card.width,height:card.height,source:sha(bytes),sha256:hash}
  }
  for(const [path,file] of staged)writeFileSync(path,file,{flag:'wx'})
  if(staged.length||Object.keys(next).length!==Object.keys(registry).length){
    writeFileSync('src/illustrations.json',JSON.stringify(next,null,2)+'\n')
  }
  console.log('Added',staged.length,'illustrations')
}finally{await browser.close()}
