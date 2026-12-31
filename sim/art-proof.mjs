// Local proof book only. Never build or load the Agent or a player profile.
import {readFileSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
import {production,stages} from './art-production.mjs'
import reviews from '../production/reviews.json' with {type:'json'}

const rows=production()
const verified=rows.filter(r=>r.status==='Verified').length
console.log(rows.length+' cards • '+rows.filter(r=>r.registered).length+' registered • '+
  rows.filter(r=>r.full).length+' Full Art • '+verified+' verified this pass • '+
  rows.filter(r=>r.status==='Recheck').length+' changed since review')
if(process.argv.includes('--complete')&&verified!==rows.length){
  console.error('Review incomplete. '+(rows.length-verified)+' presentations still need verification. See ART_REVIEW.html.')
  process.exitCode=1
}
if(!process.argv.includes('--check')){
  const read=path=>readFileSync(path,'utf8')
  const result=await build({
    entryPoints:['sim/art-room.js'],bundle:true,write:false,minify:true,loader:{'.css':'text'}
  })
  const data=JSON.stringify({rows,reviews,stages}).replaceAll('<','\\u003c')
  const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
  const html=read('sim/art-room.html').replace('/*DATA*/',()=>data).replace('/*SCRIPT*/',()=>script)
  writeFileSync('ART_REVIEW.html',html)
  console.log('Open ART_REVIEW.html in this checkout. Keep assets/ beside it.')
}
