import {mechanics,describe} from '../src/mechanics.js'
import {borrowedMoves} from '../src/generator.js'
import {guest,guestPool} from './guest.mjs'
import {generate} from '../src/random-deck.js'
import {cards,foundation,golden,validDeck} from '../src/cards.js'
import {starter,reviewSwaps} from '../src/decks.js'
import {beforeReview as opponents} from './before-review.mjs'

const {rows,summary}=LAB_DATA
const $=id=>document.getElementById(id)
const pct=x=>x.toFixed(1)+'%'
const delta=x=>(x>0?'+':'')+x.toFixed(1)
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pretty=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,a=>a.toUpperCase())
const words=xs=>xs.map(pretty).join(' · ')
const two=xs=>xs.map(pct).join(' / ')
const marked=(a,b)=>pct(a)+' → '+pct(b)
const colour=s=>[...s].map(k=>'<span class="suit" style="color:'+({'♣':'#1c58a6','♦':'#b65300','♥':'#ae2348'}[k]||'#142a39')+'">'+k+'</span>').join('')
const option=(k,label)=>'<option value="'+html(k)+'">'+html(label)+'</option>'
const sum=list=>Object.values(list).reduce((n,v)=>n+v,0)
const entries=Object.values(mechanics)
const book={...mechanics,TestGuest:describe(guest)}
const levels=['Character','Utility','Equipment','Ace']
const inventory=()=>Object.fromEntries(entries.map(c=>[c.key,c.limit]))
let testPool=inventory()
function deckList(list,reasons={}){
  return levels.map(type=>{
    const group=Object.entries(list).filter(([k])=>book[k].type===type)
    if(!group.length)return ''
    return '<div><h3>'+type+' · '+sum(Object.fromEntries(group))+'</h3>'+group.map(([key,n])=>{
      const c=book[key]
      return '<div class="deckline"><b>'+n+' ×</b> '+colour(c.suit)+' '+html(c.name)+
        (reasons[key]?'<span class="muted">'+html(words(reasons[key]))+'</span>':'')+'</div>'
    }).join('')+'</div>'
  }).join('')
}
function measures(t,selected,base=false){
  const uncertainty=d=>delta(d.delta)+' ± '+d.margin.toFixed(1)
  return '<tr class="'+(selected?'chosen':'')+'"><td>'+(base?'Current':html(t.label))+'</td><td>'+pct(t.win)+'</td><td>'+pct(t.plan)+'</td><td>'+
    (base?'—':uncertainty(t.planChange))+'</td><td>'+two(t.byOrder)+'</td><td>'+two(t.byPilot)+'</td><td>'+
    (base?'—':uncertainty(t.winChange))+'</td></tr>'
}
function opponent(r){
  const t=r.trials[r.highlight],keep=r.choice<0
  const line=keep?'Keep for now':(reviewSwaps[r.id]?'Adopted · ':'For review · ')+html(t.label)
  const metric=keep?'Current play rate '+pct(r.base.plan):'Play rate '+marked(r.base.plan,t.plan)
  const headline=keep?'Current '+pct(r.base.win):marked(r.base.win,t.win)
  return '<details class="item '+(keep?'':'propose')+'"><summary><span>'+html(r.leader)+'<span class="sub">'+r.id+' · '+html(r.title)+'</span></span>'+
    '<span><b class="'+(keep?'tag':'')+'">'+line+'</b><span class="sub">'+metric+'</span></span><span>'+headline+'<span class="sub">Win rate</span></span></summary>'+
    '<div class="in"><p>'+html(r.description)+'</p><p><b>Featured play</b> · '+html(r.metric)+'</p>'+
    (keep?'<p>Largest play gain tested — '+html(t.label)+'. '+html(t.verdict)+'</p>':'<p class="tip tag">'+(reviewSwaps[r.id]?'Adopted after this trial':'Shortlisted for playtesting')+'</p>')+
    '<div class="scroll"><table><thead><tr><th>Version</th><th>Win</th><th>Play</th><th>Play Δ</th><th>First / second</th><th>Game / alternate</th><th>Win Δ</th></tr></thead><tbody>'+
    measures(r.base,false,true)+r.trials.map((candidate,i)=>measures(candidate,i===r.choice)).join('')+
    '</tbody></table></div><p class="muted">Scroll for starting orders and pilots. Changes and approximate margins are in percentage points.</p><div class="twos">'+
    r.trials.filter(v=>v.count===1).map(v=>'<div><b>'+html(book[v.to].name)+'</b><p>'+html(v.reason)+'</p>'+
      r.trials.filter(x=>x.to===v.to).map(x=>'<p class="muted">'+x.count+'× · '+html(x.verdict)+' Play change by sample '+x.planChange.runs.map(delta).join(' / ')+'.</p>').join('')+'</div>').join('')+
    '</div><details><summary>Original 60 cards</summary><div class="in twos">'+deckList(opponents[r.id].list)+'</div></details></div></details>'
}
$('totals').textContent=summary.shortlist+' shortlisted · '+Object.keys(reviewSwaps).length+' adopted'
$('scope').textContent=summary.variants+' alternative lists, '+summary.games.toLocaleString('en-US')+' matched games. Each list faced the other 23 unmodified opponents. These results show the original lists and individual swaps before the seven changes. Open a row for trade-offs and both starting orders.'
$('method').innerHTML='<p>'+html(summary.rule)+'</p><p>Each version played 1,104 games on two sets of seeds. The game bot played two thirds of them. The rest used a second policy. Physical seats and starting orders were balanced. These results concern bots.</p><p>Play rate is the share of games with the named trigger, action or win. Attacks count when chosen, including attempts stopped by Confused. Logged triggers count on resolution. Margins group both orders of the same deal. These are exploratory comparisons across many trials. The estimates cannot isolate the cause of a win.</p>'
function display(){
  const query=$('lookup').value.toLowerCase().trim(),show=$('show').value
  const visible=rows.filter(r=>(show==='all'||show==='yes'&&r.choice>=0||show==='no'&&r.choice<0||
    show==='base'&&book[r.form].set===foundation||show==='mari'&&book[r.form].set!==foundation)&&
    [r.id,r.title,r.leader,r.metric,...r.trials.map(t=>t.label)].join(' ').toLowerCase().includes(query))
  $('opponents').innerHTML=visible.map(opponent).join('')||'<p>No matches. Try another name or filter.</p>'
  $('expand').textContent='Expand all'
}
$('lookup').oninput=$('show').onchange=display
$('expand').onclick=()=>{
  const open=$('expand').textContent==='Expand all'
  document.querySelectorAll('details.item').forEach(item=>item.open=open)
  $('expand').textContent=open?'Collapse all':'Expand all'
}
function renderCards(){
  const q=$('search').value.trim().toLowerCase(),set=$('set').value,type=$('type').value
  const filtered=entries.filter(c=>(!type||c.type===type)&&(!set||c.set===set)&&
    (!q||[c.name,c.key,words(c.needs),words(c.offers),JSON.stringify(c)].join(' ').toLowerCase().includes(q)))
  $('count').textContent=filtered.length+' of 250 cards'
  $('catalogue').innerHTML=filtered.map(c=>{
    const lines=c.lines.filter(l=>!['field','equip'].includes(l.kind))
    const rule=m=>m.phase==='action'?'<b>'+html(m.label)+' · '+(m.cost||'Free')+(m.amount?' · '+m.amount+(m.hits?' × '+m.hits:''):'')+'</b> '+html(m.text||''):
      html(m.text||'')
    const copies=c.type==='Ace'?'Unlimited':('<label>Test copies <select data-key="'+c.key+'">'+Array.from({length:c.limit+1},(_,n)=>
      '<option'+(testPool[c.key]===n?' selected':'')+'>'+n+'</option>').join('')+'</select></label>')
    return '<article class="record"><div class="rail"><span class="tag">'+c.key+' · '+c.set+'</span><small>'+copies+'</small></div>'+
      '<h3>'+colour(c.suit)+' '+html(c.name)+'</h3><small>'+c.type+(c.legendary?' · Legendary':'')+(c.hp?' · '+c.hp+' HP':'')+'</small>'+
      lines.map(m=>'<p>'+rule(m)+'</p>').join('')+'<p><b>Offers</b> · '+html(words(c.offers))+'</p>'+
      (c.needs.length?'<p><b>Works with</b> · '+html(words(c.needs))+'</p>':'')+
      '<details><summary>Mechanical record</summary><pre>'+html(JSON.stringify(c,null,2))+'</pre></details></article>'
  }).join('')
}
$('catalogue').onchange=e=>{if(e.target.dataset.key)testPool[e.target.dataset.key]=+e.target.value}
$('reset').onclick=()=>{testPool=Object.fromEntries(entries.map(c=>[c.key,starter[c.key]||0]));renderCards()}
$('all').onclick=()=>{testPool=inventory();renderCards()}
$('search').oninput=$('set').onchange=$('type').onchange=renderCards
function allowed(){
  if($('pool').value==='guest')return guestPool
  return $('pool').value==='starter'?starter:$('pool').value==='custom'?testPool:undefined
}
function choices(){
  if($('pool').value==='guest'){
    $('lead').innerHTML=option(guest.key,'Test guest')
    return
  }
  const old=$('lead').value,available=allowed()
  const list=entries.filter(c=>c.type==='Character'&&(!available||available[c.key])&&
    ($('pool').value!=='base'||c.set===foundation)&&(!c.offers.includes('win')||c.key==='M4'&&(!available||golden.every(k=>available[k]))))
    .sort((a,b)=>Number(b.legendary)-Number(a.legendary)||a.name.localeCompare(b.name))
  $('lead').innerHTML=option('','Random leader')+list.map(c=>option(c.key,(c.legendary?'★ ':'')+c.name)).join('')
  if(list.some(c=>c.key===old))$('lead').value=old
}
function deal(){
  const seed=$('seed').valueAsNumber
  try{
    if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Enter a whole seed between 0 and 4294967295.')
    const demo=$('pool').value==='guest'
    const {list,lead,reasons,warnings}=generate({book:demo?book:mechanics,available:allowed(),baseOnly:$('pool').value==='base',seed,lead:$('lead').value})
    if(demo)cards[guest.key]=guest
    try{
      if(!validDeck(list))throw Error('This pool could not produce a legal list.')
    }finally{if(demo)delete cards[guest.key]}
    const c=book[lead],d=Object.values(opponents).find(d=>d.form===lead)
    const teachers=Object.keys(list).filter(k=>k!==lead).flatMap(k=>borrowedMoves({lender:c,teacher:book[k]})
      .filter(m=>m.draw===1).map(m=>html(book[k].name)+' · '+html(m.label)+' ('+m.cost+')'+(m.drawIf?' if both foes take damage':'')))
    const lesson=teachers.length?'<p><b>Borrow for a draw</b> · Your Active partner pays for a Benched ally’s move. '+teachers.join(' / ')+'.</p>':''
    const guestIntro='One new ♠♥ Character with no theme tags. The guest hits both foes for 20 with ♠☆ and lets a partner borrow a reserve’s move. This example uses a starter plus three support cards and the guest.'
    $('result').innerHTML='<div class="panel"><span class="tag tip">60 cards · Seed '+seed+'</span><h2 style="margin-top:12px">'+colour(c.suit)+' '+html(c.name)+'</h2>'+
      '<p>'+html(demo?guestIntro:c.lines.find(a=>a.kind==='ability')?.text||d?.description||'Build around the available attacks and effects.')+'</p>'+lesson+
      warnings.map(w=>'<p><b>'+html(w)+'</b></p>').join('')+'<div class="twos">'+deckList(list,reasons)+'</div></div>'
  }catch(e){$('result').textContent=e.message}
}
$('pool').onchange=()=>{choices();deal()}
$('lead').onchange=$('deal').onclick=deal
$('shuffle').onclick=()=>{$('seed').value=crypto.getRandomValues(new Uint32Array(1))[0];deal()}
const tabs=document.querySelectorAll('nav button')
for(const tab of tabs)tab.onclick=()=>{
  for(const t of tabs){
    t.setAttribute('aria-pressed',String(t===tab))
    $(t.dataset.tab).hidden=t!==tab
  }
  if(tab.dataset.tab==='build'){choices();deal()}
  if(tab.dataset.tab==='cards')renderCards()
}
display()
