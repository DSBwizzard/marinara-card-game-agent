// Offline texture production. Normal builds only verify and use the committed WebPs.
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {artwork,prints} from '../src/art.js'
import {cards,casino,setOf} from '../src/cards.js'
import reference from './reference.json' with {type:'json'}
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch()
try{
  const page=await browser.newPage(),table={}
  const ids=Object.keys(artwork).sort().filter(id=>{
    if(!cards[id]||cards[id].legendary||setOf(id)===casino||reference.prints[id])return false
    return !prints[id]?.fullWindow&&!prints[id]?.square&&artwork[id].startsWith('art-')
  })
  const count=5
  for(let i=0;i+count<=ids.length;i+=count){
    const slug='folio-'+String(i/count+1).padStart(2,'0')
    const tiles=ids.slice(i,i+count).map((id,n)=>{
      const bytes=read('assets/'+artwork[id]+'.webp')
      table[id]=[slug,n,createHash('sha256').update(bytes).digest('hex')]
      return 'data:image/webp;base64,'+bytes.toString('base64')
    })
    const base=await page.evaluate(async urls=>{
      const c=document.createElement('canvas'),ctx=c.getContext('2d')
      c.width=700*urls.length
      c.height=980
      ctx.imageSmoothingQuality='high'
      for(const [n,url] of urls.entries()){
        const img=new Image()
        img.src=url
        await img.decode()
        if(img.width*7!==img.height*5)throw Error('Portrait ratio changed')
        ctx.drawImage(img,n*700,0,700,980)
      }
      return c.toDataURL('image/webp',.85).split(',')[1]
    },tiles)
    write('assets/'+slug+'.webp',Buffer.from(base,'base64'))
  }
  write('src/atlas.json',JSON.stringify(table,null,2)+'\n')
  console.log('Packed',Object.keys(table).length,'portraits')
}finally{await browser.close()}
