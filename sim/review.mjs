// Build the offline reading copy. Notes use "key partner reason|optional proposal".
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {cards,setOf,foundation} from '../src/cards.js'
import {rarity} from '../src/rarity.js'
import {starter,opponents,strategies,deckFor} from '../src/decks.js'
import {cards as originals} from '../src/printings.js'
import {earlierPrints} from '../src/sets.js'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8').trim()
const audit=JSON.parse(read('foundations.json')),roles=JSON.parse(read('role-trials.json'))
const tests=JSON.parse(read('five-trials.json'))
const decks={Starter:{title:'Call Your Shot',list:starter},...opponents}
const notes=read('foundation-notes.txt').split(/\r?\n/).map(line=>{
  const [,key,other,body]=line.match(/^(\S+) (\S+) (.+)$/)
  const [reason,proposal]=body.split('|')
  assert.ok(cards[key]&&cards[other]&&setOf(key)!==setOf(other),line)
  const lists=Object.values(decks).filter(d=>d.list[key]).map(d=>d.title+' × '+d.list[key])
  const flag=earlierPrints[key]?'adopted':tests[key]?'trial':proposal?'idea':'keep'
  return {key,other,reason,proposal,lists,flag}
})
assert.deepEqual(notes.map(r=>r.key).sort(),Object.keys(cards).sort())
const count=notes.filter(r=>r.flag!=='keep').length
const unused=notes.filter(r=>!r.lists.length).length
const sum=v=>v[0]+v[1]
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function face(k,c=cards[k]){
  return '<div class="face"><b>'+html(c.name)+'</b> '+(c.suit||'')+(c.hp?' · '+c.hp+' HP':'')+
    [c.passive,c.text,...(c.moves||[]).map(m=>[m.kind,m.cost||'Free',m.amount?m.amount+(m.each?' each':m.hits?' ×2':''):'',m.text].filter(Boolean).join(' · '))]
      .filter(Boolean).map(x=>'<p>'+html(x)+'</p>').join('')+'</div>'
}
function cardRow({key,other,reason,proposal,lists,flag}){
  const c=cards[key],type=c.type,tier=rarity(key)||'Basic',set=setOf(key)===foundation?'base':'mari'
  const test=tests[key]?.live
  const outcome=test?'<p>Deck wins in '+test.games+' paired games each · '+sum(test.control.wins)+' → '+sum(test.trial.wins)+'. Games using this effect · '+test.control.used+' → '+test.trial.used+'.</p>':''
  return `<article data-set="${set}" data-type="${type}" data-rank="${tier}" data-flag="${flag}" data-decks="${lists.length}">
    <div class="meta">${setOf(key)} · ${key} · ${tier} ${type} ${c.suit||''}</div>
    <h3>${html(c.name)}</h3>
    ${flag==='adopted'?'<section><strong>In the local game</strong>'+face(key)+'</section><details><summary>Previous version</summary>'+face(key,earlierPrints[key])+'</details>':''}
    ${proposal?'<section><strong>'+(test?'Simulation only':'New proposal')+'</strong> '+html(proposal)+outcome+'</section>':''}
    <p><b>Compare with ${html(cards[other].name)}</b> · ${html(reason)}</p>
    <details><summary>Current cards &amp; deck use · ${lists.length} of 25</summary>
    <div class="pair">${face(key)}${face(other)}</div><p>Current lists for ${html(c.name)} · ${html(lists.join(', ')||'None')}</p></details></article>`
}
const trials=Object.entries(audit.trials).map(([id,row])=>`<tr><th>${decks[id].title}</th>
  <td>${row.n} × ${cards[row.out].name} → ${cards[row.add].name}</td>
  <td>${sum(row.wins[0])}</td><td>${sum(row.wins[1])}</td><td>${row.wins[1].join(' / ')}</td><td>${row.appeared}</td></tr>`).join('')
const extra=Object.entries(roles).map(([id,r])=>`<tr><th>${cards[id].name}</th>
  <td>${cards[r.remove].name} → ${cards[r.add].name}</td><td>${sum(r.wins[0])} → ${sum(r.wins[1])}</td>
  <td>${r.ability} · ${r.used.join(' → ')}</td></tr>`).join('')
const lists=Object.values(strategies).map(d=>d.list)
const slots=lists.flatMap(deckFor).filter(k=>cards[k].type!=='Ace')
const base=slots.filter(k=>setOf(k)===foundation)
const missing=Object.keys(cards).filter(k=>setOf(k)===foundation&&!originals[k]&&!base.includes(k))
const singles=Object.keys(cards).filter(k=>setOf(k)!==foundation&&lists.filter(d=>d[k]).length===1)
const coverage='First Message supplies '+base.length+' of '+slots.length+' non-Ace slots in the '+lists.length+
  ' Mari decks. Those slots use '+new Set(base).size+' different base cards. Of the later First Message additions, '+
  missing.length+' have no place in these lists. '+singles.length+' Professor Mari cards appear in just one Mari list each.'
const page=read('review-template.html').replace('<!--entries-->',notes.sort((a,b)=>Number(!!b.proposal)-Number(!!a.proposal)).map(cardRow).join(''))
  .replace('<!--pool-->',coverage).replace('<!--trials-->',trials).replace('<!--roles-->',extra).replaceAll('{changes}',count).replaceAll('{unused}',unused)
writeFileSync(new URL('../SET_REVIEW.html',import.meta.url),page+'\n')
console.log(notes.length+' reviewed, '+count+' highlighted, '+unused+' outside official lists')
