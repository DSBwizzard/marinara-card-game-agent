// An offline, self-contained print gallery. Shares every image with the Agent.
import {artwork} from '../src/art.js'
import {cards} from '../src/cards.js'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const dir='output/battles/current'
mkdirSync(dir,{recursive:true})
const source=JSON.parse(readFileSync('assets/first-message-063.json'))
// This gallery is the original 0.6.3 collection, even when newer masters are installed.
const originals=Object.fromEntries(Object.keys(source).map(id=>[id,artwork[id]]))
assert.ok(Object.values(originals).every(Boolean))
const hashes=new Set()
const entries=Object.entries({...originals,M4:'mari-golden'}).map(([key,file])=>{
  const c=cards[key],img=readFileSync('assets/'+file+'.webp')
  hashes.add(createHash('sha256').update(img).digest('hex'))
  const group=c.golden?'Golden One':c.legendary?'Legendary':c.type
  return {key,group,c,url:'data:image/webp;base64,'+img.toString('base64')}
})
assert.equal(hashes.size,entries.length)
const groups=['Legendary','Golden One','Character','Utility','Equipment']
const pieces=['RA','M4','LA','RL','LL']
entries.sort((a,b)=>groups.indexOf(a.group)-groups.indexOf(b.group)||
  (a.c.golden?pieces.indexOf(a.key)-pieces.indexOf(b.key):a.group==='Legendary'?a.key.localeCompare(b.key):a.c.name.localeCompare(b.c.name)))
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>First Message • Illustration gallery</title>
<style>
*{box-sizing:border-box}
html{color-scheme:dark;background:#072823;color:#fff5da;font:16px/1.5 system-ui}
body{margin:0 auto;max-width:1350px;padding:clamp(14px,4vw,52px)}
h1,h2{font:normal clamp(42px,6vw,76px)/1.06 Georgia,serif;letter-spacing:-.035em;margin:.1em 0 .18em}
h2{font-size:32px}header p{margin:0;color:#c4d8cc}
small{display:block;font-size:11px;letter-spacing:.14em;color:#ecbf77;text-transform:uppercase;font-weight:700}
nav{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:22px 0}
button,input{cursor:pointer;background:#123e34;border:1px solid #4b6e5a;color:inherit;border-radius:6px;padding:9px 12px;font:inherit}
input{cursor:text;flex:auto;min-width:8em;width:150px}
button:hover,button[aria-pressed=true]{background:#f9daa0;color:#162920}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(44%,193px),1fr));gap:clamp(8px,1.6vw,20px)}
figure{margin:0}main button{padding:0;border:0;text-align:left;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 5px 10px #00191672}
main span{padding:10px;font:20px/1.16 Georgia,serif}main small{display:block;padding:0 10px 12px;color:inherit;font-size:10px;letter-spacing:.08em;margin-top:auto}
img{width:100%;height:auto;display:block;aspect-ratio:1}
dialog{margin:auto;max-height:92dvh;width:min(94vw,1030px);background:#0c3029;border:1px solid #bc9b60;border-radius:14px;padding:0;color:inherit;overscroll-behavior:contain}
dialog::backdrop{background:#00150fd9}article{display:grid;grid-template-columns:3fr 2fr;align-items:center}
section{padding:22px}footer{display:flex;justify-content:space-between;gap:8px}
#close{position:fixed;top:12px;right:12px;color:white;background:#052922ef;padding:8px 16px;border-radius:24px}
@media(max-width:740px){article{display:block}button,input{font-size:14px}main span{font-size:17px}section{padding:16px}#close{position:sticky;float:right;height:38px;margin-bottom:-38px}}
</style>
<header><small>Marinara Cards &nbsp; ◆ &nbsp; Gallery</small><h1>First Message</h1>
<p>90 new illustrations and the original Golden Mari. Select a print to read the card.</p></header>
<nav><input type="search" placeholder="Find a card" aria-label="Find a card"></nav>
<main></main><dialog><button id="close">Close</button><article></article></dialog>
<script>
const data=${JSON.stringify(entries)}
const el=t=>document.querySelector(t),modal=el('dialog'),nav=el('nav'),search=el('input')
const title=c=>[c.suit||'Neutral',c.legendary?'Legendary':c.type,c.hp?c.hp+' HP':''].filter(Boolean).join(' · ')
let group='All',shown,index=0
for(const name of ['All',...${JSON.stringify(groups)}]){
  const b=document.createElement('button')
  b.textContent=name
  b.onclick=()=>{group=name;render()}
  nav.insertBefore(b,search)
}
function render(){
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.textContent===group))
  shown=data.filter(d=>(group==='All'||d.group===group)&&d.c.name.toLowerCase().includes(search.value.toLowerCase().trim()))
  el('main').innerHTML=shown.map((d,i)=>'<button data-i="'+i+'"><img loading="lazy" alt="" src="'+d.url+'"><span>'+d.c.name+'</span><small>'+title(d.c)+'</small></button>').join('')||'<p>No matching cards.</p>'
}
function show(n){
  index=(n+shown.length)%shown.length
  const {url,c}=shown[index]
  const moves=(c.moves||[]).map(m=>'<p><b>'+(m.cost||'Free')+' · '+m.kind+(m.amount?' · '+m.amount+(m.hits?' ×'+m.hits:m.each?' each':''):'')+'</b><br>'+m.text+'</p>').join('')
  el('article').innerHTML='<img src="'+url+'" alt="'+c.name+'"><section><small>'+title(c)+'</small><h2>'+c.name+'</h2><p>'+(c.text||c.passive||'')+'</p>'+moves+'<footer><button id="prev">← Previous</button><button id="next">Next →</button></footer></section>'
  el('#prev').onclick=()=>show(index-1)
  el('#next').onclick=()=>show(index+1)
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
el('main').onclick=e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)}
modal.onkeydown=e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1)}
el('#close').onclick=()=>modal.close()
search.oninput=render
render()
</script></html>`
writeFileSync(dir+'/ART.html',html)
