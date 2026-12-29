import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {cards} from '../src/cards.js'
import {opponents} from '../src/decks.js'
import {supportOptions,select} from './support-options.mjs'
const root='output/battles/drafts/'
const read=name=>JSON.parse(gunzipSync(readFileSync(root+name+'.json.gz')))
const {lists,rows}=read('diagnosis')
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length
const pct=x=>(x*100).toFixed(1)+'%'
const avg=(xs,f)=>pct(mean(xs.map(f)))
const md=[]
const add=(...lines)=>md.push(lines.join('\n\n'),'')
const table=(head,body)=>md.push([head,head.map((_,i)=>i?'---:':'---'),...body].map(a=>'| '+a.join(' | ')+' |').join('\n'),'')
const name=id=>cards[opponents[id].form].name
const focus=Object.keys(lists)
add('# What makes a generated deck too strong or too weak?',
  'The biggest difference in this sample was the support package. Keep the team intact, generate alternative Equipment and Utility mixes, and measure their results against a reference field. The selection experiment lives in the simulator. It has no effect on the existing sampler, official opponent lists or Collection.',
  '## What changed when the opponent stayed the same?',
  'The earlier 70.4% and 36.7% came from generated opponents. Here the same six generated lists per leader played the 23 other official decks. Each row per leader covers 1,656 games using matched seeds, seats and both orders. Two thirds used the game pilot, one third the alternate. Each replacement uses the corresponding official cards scaled to the number of slots in the generated list. This preserves the other card types and deck size. Support changes may affect which cards get drawn together.')
const variants={generated:'Generated',Character:'Replace Characters',Ace:'Replace Ace proportions',Utility:'Replace Utilities',Equipment:'Replace Equipment',support:'Replace Utilities and Equipment',official:'Official',noAbility:'Generated, lead passive disabled',noOfficialAbility:'Official, lead passive disabled',noQuillAbility:'Generated, Dr. Quill passive disabled'}
const games=(id,k)=>rows.filter(t=>t.id===id).flatMap(t=>t.results[k])
table(['Trial',...focus.map(name)],Object.entries(variants).map(([k,label])=>[label,...focus.map(id=>{
  if(!lists[id][0][k])return '—'
  const g=games(id,k)
  assert.equal(g.length,1656)
  return avg(g,t=>t.win)
})]))
const tally=(id,f)=>lists[id].reduce((sum,d)=>sum+Object.entries(d.generated).reduce((s,[k,n])=>s+(f(cards[k])?n:0),0),0)
const gear=id=>avg(games('M6C',id),t=>+!!t.gear)
add('### Dottore A',
  'Once on your turn while Dr. Quill is Active, giving an opposing Active a new negative condition can draw one card through Research Notes. An effect drawing exactly one can power Superfan’s cheer and an Active Spark. Signed Photograph can supply both Vulnerable and a draw. These are several payoffs from the same actions, subject to their individual limits.',
  'Five of the six drafts ran three Sparks. The six lists included '+tally('M3A',c=>['P3AU','P2CU','FU6'].includes(c.key))+' copies of Signed Photograph, Exit Interview and Small Print in total. All three apply a condition and draw one. The official deck has no Spark. Removing the lead passive hurts both builds. The stronger generated support explains the gap more convincingly than an unusually strong official pairing. The package comparison does not isolate Spark alone.',
  '### Feral C',
  'Finders Keepers rewards putting gear on the Bench. Hoard scales with the number of equipped Characters. A move granted by an item has to wait until the wearer can attack. A narrow suit or a conditional bonus may have no useful target when the item is drawn.',
  'The six drafts included '+tally('M6C',c=>!!c.replace)+' items that replace a first move among '+tally('M6C',c=>c.type==='Equipment')+' Equipment slots. The official list has two Padding, two Offline Cache, Tool Belt, Silver Spoon and Price Tag. None replaces a move. The share of games reaching three equipped allies went from '+gear('generated')+' to '+gear('Equipment')+' with official Equipment and '+gear('support')+' with both support types replaced. The passive alone had a much smaller impact on wins than the support change.')
add('## Can we get closer without exceptions for specific cards?',
  'Keep each generated team, all Aces, search and Prize Exchange. Try several legal mixes of Equipment alone and Equipment plus Utilities. The options vary ease of use, suit flexibility and whether they supply the effects the team needs. The selector sees measured win rates only. It keeps the original if the screening result is within five points of 50%. Otherwise it favors the closest result. This is a trial tolerance.',
  'Each draft used eight opponents for choosing, then fifteen different opponents and new deals for measuring. The first screen has 64 games per candidate. Each final list gets 180 games, half in each starting order. Unchanged lists reuse their result. The second study used entirely new drafts and deals, added options weighted toward flexible gear, and retested the original and two alternatives when a change was likely. The samples differ, so differences between studies cannot be attributed to a single refinement.')
for(const run of ['support','confirm']){
  const data=read(run),extended=run==='confirm'
  assert.equal(data.length,extended?42:64)
  for(const r of data){
    const {screen,test,drafts,scores,seed,id,chosen,reruns}=r
    assert.equal(new Set([...screen,...test]).size,23)
    assert.ok(![...screen,...test].includes(id))
    assert.deepEqual(supportOptions({list:drafts[0],seed,baseOnly:!opponents[id].variant,extended}),drafts)
    let selected=select(scores.map(s=>s.wins/s.games))
    if(extended&&selected){
      const rank=scores.map((s,i)=>[i,Math.abs(s.wins/s.games-.5)]).slice(1).sort((a,b)=>a[1]-b[1])
      const shortlist=[0,rank[0][0],rank[1][0]]
      selected=shortlist[select(shortlist.map((j,i)=>(scores[j].wins+reruns[i].wins)/(scores[j].games+reruns[i].games)))]
    }
    assert.equal(chosen,selected)
    assert.equal(r.before.games,180)
    assert.equal(r.after.games,180)
  }
  add(extended?'### Fresh drafts with a second check':'### First trial')
  const group=(title,xs)=>{
    const compare=f=>['before','after'].map(k=>avg(xs,t=>f(t[k]))).join(' → ')
    return [title,xs.length,xs.filter(t=>!t.chosen).length,compare(t=>t.wins/t.games),
      compare(t=>Math.abs(t.wins/t.games-.5)),compare(t=>t.signal/t.games),
      compare(t=>2*t.firstWins/t.games),compare(t=>2*(t.wins-t.firstWins)/t.games)]
  }
  table(['Group','Drafts','Kept','Wins','Mean gap from 50%','Signal','First','Second'],[
    ...focus.map(id=>group(name(id),data.filter(t=>t.id===id))),
    group('Other 22',data.filter(t=>!focus.includes(t.id))),group('All drafts',data)])
  if(extended){
    add('The individual rows show the variation hidden by the averages. The two main leaders are deliberately oversampled. Each other leader has only one fresh draft here.')
    table(['Leader','Draft','Before','After','Kept original'],data.map(t=>[name(t.id),t.index,pct(t.before.wins/t.before.games),pct(t.after.wins/t.after.games),t.chosen?'Yes':'No']))
  }
}
add('The signal is Superfan cheering with Dr. Quill Active or Magpie resolving Finders Keepers. Other decks use their own [signature checks](../../../sim/signature.mjs). A single activation cannot measure enjoyment or fully describe a strategy.',
  '## Recommendation',
  'Use the game engine to test candidate decks in the background and cache the verified lists. Let runtime choose among lists that fit the player’s collection, target difficulty and chosen leader. Recheck after changes to cards, rules, policy or available copies. Keep an original or curated fallback when evidence is thin. Avoid blocking a phone on hundreds of simulations.',
  'Before enabling generated rivals, require confirmation on more opponents, preserve the strategy’s key interaction, and flag outlying lists for another draft. The selector needs no leader IDs. The original sampler still has authored ability priorities and named partners. A custom expansion should declare its required partners as data. This trial covers existing cards and effects only.',
  '[Reproduction commands](../../../sim/README.md) · [City playtest design](../../../CITY_PLAYTEST.md)')
writeFileSync(root+'REPORT.md',md.join('\n'))
console.log('Verified candidate generation and selection in both samples.')
