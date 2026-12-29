import {cards} from '../src/cards.js'
import {assets,prints} from '../src/art.js'
import {card,face} from '../src/client.js'
import {printFace,activePrint,printPaints} from '../src/pinstripe.js'
import {ace as aceFace} from '../src/felt.js'
import felt from '../src/felt.css'
import framing from '../src/illustration-frames.css'
import table from '../src/table.css'
import style from '../src/pinstripe.css'

const $=id=>document.getElementById(id)
const {rows,reviews,stages}=JSON.parse($('data').textContent)
const byId=new Map(rows.map(r=>[r.id,r]))
const state=r=>!reviews[r.id]?'Pending':reviews[r.id].revision===r.revision?reviews[r.id].stage:'Recheck'
const first=byId.get('M3')
let row=byId.get(location.hash.slice(1))||first, visible, trial, dirty=false
for(const batch of new Set(rows.map(r=>r.batch)))$('batch').add(new Option(batch,batch))
for(const set of new Set(rows.map(r=>r.set)))$('set').add(new Option(set,set))
for(const stage of ['Pending',...stages,'Recheck'])$('stage').add(new Option(stage,stage))

$('totals').textContent=[rows.length+' cards',rows.filter(r=>r.reference).length+' references',
  rows.filter(r=>r.full).length+' Full Arts',rows.filter(r=>state(r)==='Verified').length+' verified'].join('    ·    ')

// Each proof has an isolated copy of the game's styles and shared SVG paints.
// The shell has no Agent root, storage, networking or game instance.
function proof(container,title,html,kind=''){
  const fig=document.createElement('figure')
  const label=document.createElement('figcaption')
  label.textContent=title
  const host=document.createElement('div')
  host.className='proof '+kind
  fig.append(label,host)
  $(container).append(fig)
  const root=host.attachShadow({mode:'open'})
  root.innerHTML='<style>'+table+'\n'+style+'\n'+framing+'\n'+felt+
    '\n:host{height:auto}.table{container-type:inline-size;height:auto;overflow:visible;background:none;--cw:100%}</style>'+
    printPaints+'<div class="table">'+html+'</div>'
  const box=root.querySelector('.table')
  for(const file of assets)box.style.setProperty('--'+file.split('.')[0],'url("assets/'+file+'")')
  if(trial)box.style.setProperty('--candidate','url("'+trial.url+'")')
  return box
}

function presentation(){
  const {id,registered,reference,source,type,full}=row
  const c=cards[id],ace=c.type==='Ace'
  const old=prints[id],control=reference||ace
  const image=trial?'candidate':source.endsWith('.webp')?source.slice(0,-5):null
  const study=!control&&!!image
  const crop=Number($('crop').value)
  const square=study&&c.legendary&&(trial?trial.square:!old||old.square||old.fullWindow)
  const wide=square&&$('format').value==='wide'
  $('studyTools').hidden=!study
  $('record').disabled=state(row)==='Verified'
  $('format').hidden=!square
  $('alignment').hidden=!wide
  $('fullPos').textContent=$('y').value+'%'
  $('cropTools').hidden=control
  $('crop').disabled=!image
  $('percent').textContent=image?crop+'%':'needs master'
  $('printArea').replaceChildren()
  $('contexts').replaceChildren()
  const current=k=>printFace(cards[k],false,prints[k]?'':face(k))
  // Only the browser bundle sees this trial entry. Restore it before any other proof.
  function render(bleed){
    if(!study)return registered?printFace(c,bleed):current(id)
    try{
      prints[id]={crop:50,...old,standardCrop:crop,standardOnly:false,
        square:square&&!wide,fullWindow:wide?{...old?.fullWindow,y:Number($('y').value)}:undefined}
      const specimen=document.createElement('template')
      specimen.innerHTML=printFace(c,bleed)
      specimen.content.firstElementChild.style.setProperty('--painting','var(--'+image+')')
      return specimen.innerHTML
    }finally{
      if(old)prints[id]=old
      else delete prints[id]
    }
  }
  const standard=ace?'':render(false)
  const mini='<span class="slot">'+card(id)+'</span>'
  proof('printArea',ace?'Basic Ace':study?'Standard · study':registered?'Standard':'Standard · current fallback',
    ace?mini:standard)
  if(full||study)proof('printArea',full?'Full Art':'Full Art · study only',render(true))
  const gear=c.type==='Equipment'
  if(c.hp||gear||ace){
    const key=c.hp?id:'M1'
    const stacks=ace?[[id,3]]:[['♣',2],['♦',1]]
    const active=activePrint(c.hp?standard:current(key),gear?standard:current('GD1'),
      {key,hp:cards[key].hp-20},stacks)
    proof('contexts',gear?'Tucked':ace?'Stack ×3':'Active','<div class="active"><div class="slot">'+active+'</div></div>')
  }
  proof('contexts','Deck builder',mini,'compact')
  proof('contexts','Hand',ace?aceFace(id):standard,'compact')
  if(c.hp)proof('contexts','Bench',standard,'compact')
  $('contextNote').textContent=ace?'Check the single pip and the grouped count.':
    c.type==='Utility'?'Compare the deck icon with the print in your hand.':
    'Check HP, the Equipment stripe and both Ace colors at phone size.'
  $('reason').textContent=ace?'Unlimited basic Ace · keep the existing suit treatment.':
    full?(row.collectible?'Both editions use the same master.':'Full Art preview · unavailable in boosters or crafting.'):reference?'Approved Standard only.':
    study?'Crop study only. This preview does not unlock a collectible edition.':
    'Current table art. Try a text-free master to proof both crops.'
  $('cropInfo').textContent=trial?trial.name+' · '+trial.size+' · temporary image, cleared on navigation.':
    control?'Reference locked. Read-only proof.':image?'One master for both cuts. Use Record crop to keep these settings.':
    'Choose a local WebP, PNG or JPEG. Files stay on this device.'
}

function resetCrop(){
  if(trial)URL.revokeObjectURL(trial.url)
  trial=null
  $('file').value=''
  const p=prints[row.id]??row.study
  $('crop').value=p?.standardCrop??p?.crop??50
  $('format').value=p?.square?'square':'wide'
  $('y').value=p?.fullWindow?.y??20
}
$('reset').onclick=()=>{resetCrop();presentation()}
$('crop').oninput=$('y').oninput=$('format').oninput=presentation
$('record').onclick=()=>{
  const source=trial?trial.name+' ('+trial.size+')':row.source
  const full=$('format').hidden?'':$('alignment').hidden?' · square fit':' · fullWindow y '+$('y').value+'%'
  const note=source+' · standardCrop '+$('crop').value+'%'+full
  $('notes').value=[$('notes').value,note].filter(Boolean).join('\n')
  if(['Pending','Recheck','Brief'].includes($('progress').value))$('progress').value='Crop'
  record()
}
$('file').onchange=async()=>{
  const file=$('file').files[0]
  if(!file)return
  const image=new Image()
  // WebKit on Windows can give local WebP files an empty media type.
  const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer())
  const header=String.fromCharCode(...bytes)
  const type=header.startsWith('RIFF')&&header.slice(8)==='WEBP'?'image/webp':
    header.startsWith('\x89PNG\r\n\x1a\n')?'image/png':header.startsWith('\xff\xd8\xff')?'image/jpeg':''
  if(!type){
    $('cropInfo').textContent='Please choose a WebP, PNG or JPEG.'
    return
  }
  const url=URL.createObjectURL(file.slice(0,file.size,type))
  image.src=url
  try{

    await image.decode()
    if(file!==$('file').files[0])return URL.revokeObjectURL(url)
    resetCrop()
    $('crop').value=50
    $('y').value=20
    trial={url,name:file.name,size:image.width+' × '+image.height,square:image.width===image.height}
    presentation()
  }catch{
    URL.revokeObjectURL(url)
    $('cropInfo').textContent='Could not decode that file. Choose a WebP, PNG or JPEG.'
  }
}
function brief(){
  if(row.reference)return 'Compare with the approved print. Flag any difference before continuing.'
  if(row.type==='Basic Ace')return 'Compare all four suits on light and dark surfaces.'
  if(row.id==='M3'||row.id==='RQ')return 'Review the pair together. Keep Superfan sweet and Dr. Quill the original researcher.'
  if(row.type==='Golden portrait')return 'Keep the shared Golden portrait. Check recognition beside the other two forms.'
  if(row.type==='Shared role')return 'Compare the ordinary role. Decide whether the Legendary reads distinctly at hand size.'
  return row.source.endsWith('.webp')?'Check the existing illustration in both crops before requesting a new master.':
    'Brief a new master or record a specific decision to keep the current treatment.'
}
function inspect(){
  const {id,batch,name,set,source,type,users,starter,tier}=row
  const index=visible.indexOf(row)
  $('identity').textContent=set+'  /  '+id
  document.querySelector('h1').textContent=name
  $('byline').textContent=[batch,tier==='Legendary'?'Royal Pinstripe':tier?'Pinstripe':'Suit check',
    cards[id].type,users.length+' official '+(users.length===1?'list':'lists'),starter?starter+' in starter':''].filter(Boolean).join('  ·  ')
  $('prev').disabled=!index
  $('next').disabled=index===visible.length-1
  $('source').textContent=type+' · '+source
  $('direction').textContent=brief()
  const status=state(row)
  const select=$('progress')
  select.replaceChildren()
  for(const s of ['Pending','Recheck',...stages]){
    const option=new Option(s,s)
    option.disabled=['Recheck','Verified'].includes(s)
    select.add(option)
  }
  select.value=status
  $('notes').value=reviews[id]?.notes||''
  $('notes').disabled=select.disabled=status==='Verified'
  $('saved').textContent=status==='Recheck'?'Changed since review. Choose a new stage after checking the revision.':
    'Export before closing. Record crops to include them. Images stay local.'
  resetCrop()
  presentation()
}
function navigate(item){
  row=item
  for(const b of $('queue').children)b.setAttribute('aria-current',String(b.dataset.id===row.id))
  const current=$('queue').querySelector('[aria-current=true]')
  const list=$('queue')
  const a=current.getBoundingClientRect(),b=list.getBoundingClientRect()
  if(a.top<b.top||a.bottom>b.bottom)list.scrollTop+=a.top-b.top
  if(a.left<b.left||a.right>b.right)list.scrollLeft+=a.left-b.left
  inspect()
}
function filter(){
  const query=$('search').value.trim().toLowerCase()
  visible=rows.filter(r=>(!$('batch').value||r.batch===$('batch').value)&&
    (!$('set').value||r.set===$('set').value)&&(!$('stage').value||state(r)===$('stage').value)&&
    [r.id,r.name,...r.users].some(s=>s.toLowerCase().includes(query)))
  $('empty').hidden=!!visible.length
  $('desk').hidden=!visible.length
  $('count').textContent=visible.length+' of '+rows.length+' cards'
  $('queue').replaceChildren(...visible.map(r=>{
    const button=document.createElement('button')
    button.dataset.id=r.id
    const name=document.createElement('b'),meta=document.createElement('small')
    name.textContent=r.name
    meta.textContent=r.id+' · '+r.type+' · '+state(r)
    button.append(name,meta)
    button.onclick=()=>navigate(r)
    return button
  }))
  if(visible.length)navigate(visible.includes(row)?row:visible[0])
  else resetCrop()
}
$('prev').onclick=()=>navigate(visible[visible.indexOf(row)-1])
$('next').onclick=()=>navigate(visible[visible.indexOf(row)+1])
for(const id of ['batch','stage','set','search'])$(id).oninput=filter
$('clear').onclick=()=>{
  for(const id of ['batch','stage','set','search'])$(id).value=''
  filter()
}
function record(){
  const {id,revision}=row,notes=$('notes').value
  const stage=$('progress').value
  if(stage==='Recheck')reviews[id].notes=notes
  else if(stage==='Pending'&&!notes)delete reviews[id]
  else{
    if(stage==='Pending')$('progress').value='Brief'
    reviews[id]={revision,notes,stage:$('progress').value}
  }
  $('queue').querySelector('[aria-current=true] small').textContent=id+' · '+row.type+' · '+state(row)
  dirty=true
  $('saved').textContent='In memory. Export reviews before closing.'
}
$('progress').onchange=record
$('notes').oninput=record
$('export').onclick=()=>{
  const file=new Blob([JSON.stringify(reviews,null,2)+'\n'],{type:'application/json'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(file)
  link.download='reviews.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  dirty=false
  $('saved').textContent='Export requested. Keep the JSON file with this pass.'
}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
filter()
