// Rebuild both reading copies without replaying any duel.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
import {beforeReview as opponents} from './before-review.mjs'
import {cards} from '../src/cards.js'
import {mechanics} from '../src/mechanics.js'
import {change} from '../src/generator.js'

const dir='output/battles/generator/'
const read=n=>JSON.parse(gunzipSync(readFileSync(dir+n+'.json.gz')))
const samples=['games','confirmation'].map(read),singles=['single-games','single-confirmation'].map(read)
const options=samples[0].options
assert.deepEqual(samples[1].options,options)
const notes=Object.fromEntries(readFileSync('sim/generator-notes.txt','utf8').trim().split(/\r?\n/).map(l=>l.split(' | ')))
const all=new Set()
for(const [i,d] of samples.entries()){
  assert.equal(d.rows.length,24*23*12)
  assert.equal(singles[i].rows.length,d.rows.length)
  for(const [j,r] of d.rows.entries()){
    assert.ok(!all.has(r.seed))
    all.add(r.seed)
    const other=singles[i].rows[j]
    for(const key of ['id','seed','seat','other','op'])assert.equal(other[key],r[key])
    assert.deepEqual(other.results[0],r.results[0])
    for(const [n,c] of options[r.id].changes.entries())if(c.count===1)assert.deepEqual(other.results[n+1],r.results[n+1])
  }
}
const mean=xs=>xs.reduce((n,x)=>n+x,0)/xs.length
const rate=(rows,n,key)=>100*mean(rows.flatMap(r=>r.results[n].map(g=>g[key])))
const round=n=>+n.toFixed(1)
const pct=n=>n.toFixed(1)+'%'
function stats(groups,n){
  const rows=groups.flat()
  const plan=rate(rows,n,'special'),win=rate(rows,n,'win')
  function difference(key){
    const deltas=rows.map(r=>100*mean(r.results[n].map((g,i)=>g[key]-r.results[0][i][key])))
    const delta=mean(deltas)
    const margin=1.96*Math.sqrt(mean(deltas.map(x=>(x-delta)**2))/(rows.length-1))
    return {delta:round(delta),margin:round(margin),runs:groups.map(group=>round(rate(group,n,key)-rate(group,0,key)))}
  }
  return {win:round(win),plan:round(plan),draw:round(rate(rows,n,'draw')),
    byOrder:[0,1].map(i=>round(100*mean(rows.map(r=>r.results[n][i].win)))),
    byPilot:[false,true].map(other=>round(rate(rows.filter(r=>r.other===other),n,'win'))),
    winChange:difference('win'),planChange:difference('special')}
}
const rule='Shortlist a swap when the featured play rises in both samples, gains at least 2 percentage points overall, clears its estimated paired margin, and wins stay between 47% and 53% with a loss of at most 3 points. Prefer the smallest swap that passes. This is a review filter chosen for this study. It is not a game rule or a guarantee of balance.'
function passes(t){
  const p=t.planChange
  return p.runs.every(v=>v>0)&&p.delta>=2&&p.delta>p.margin&&t.win>=47&&t.win<=53&&t.winChange.delta>=-3
}
const explain=t=>{
  if(passes(t))return 'Both samples show more of the signature play with wins in range.'
  if(t.planChange.delta<=0)return 'The signature play did not become more frequent.'
  if(t.win<47||t.win>53)return 'The trial moved outside the review range for wins.'
  if(t.winChange.delta< -3)return 'The win rate fell more than three points.'
  if(t.planChange.runs.some(v=>v<=0))return 'The signature gain did not repeat across the two samples.'
  return 'The gain is too small or uncertain for this shortlist.'
}
const rows=Object.values(options).map(({id,metric,changes,decks})=>{
  const d=opponents[id],slice=source=>source.map(data=>data.rows.filter(r=>r.id===id))
  assert.deepEqual(Object.entries(d.list),Object.entries(decks[0]))
  const base=stats(slice(samples),0)
  const trials=changes.flatMap(({from,to,count,add,lose},i)=>{
    const reason=notes[from+' '+to]
    assert.ok(reason,from+' '+to)
    const both=count===2?[1,2]:[1]
    return both.map(n=>{
      const sets=n===count?samples:singles
      const deck=change(d.list,from,to,n)
      for(const set of sets)assert.deepEqual(Object.entries(deck),Object.entries(set.options[id].decks[i+1]))
      const groups=slice(sets)
      const data=stats(groups,i+1)
      const seen=round(100*mean(groups.flat().flatMap(r=>r.results[i+1].map(g=>g.used[i]))))
      return {...data,from,to,count:n,add,lose,reason,seen,verdict:explain(data),
        label:n+' × '+cards[from].name+' → '+cards[to].name}
    })
  })
  const choose=trials.filter(passes).sort((a,b)=>a.count-b.count||b.planChange.delta-a.planChange.delta)[0]
  const best=choose||trials.slice().sort((a,b)=>b.planChange.delta-a.planChange.delta||a.count-b.count)[0]
  return {id,form:d.form,leader:cards[d.form].name,title:d.title,description:d.description,metric,base,trials,
    choice:trials.indexOf(choose),highlight:trials.indexOf(best)}
})
const shortlist=rows.filter(r=>r.choice>=0).length
const variants=rows.reduce((n,r)=>n+r.trials.length,0)
const summary={rule,shortlist,variants,games:(variants+24)*1104,random:JSON.parse(readFileSync(dir+'random.json')).summary}
const report={summary,rows}
writeFileSync(dir+'review.json',JSON.stringify(report,null,2)+'\n')
writeFileSync(dir+'mechanics.json',JSON.stringify(mechanics,null,2)+'\n')
const points=x=>(x>0?'+':'')+x.toFixed(1)
const lines=['# Opponent deck review','',
  '**'+shortlist+' proposals from the original review. Seven were adopted subsequently. See [the combined tests](../seven/REPORT.md).** [Interactive review and random deck lab](../../../DECK_LAB.html) · [250 mechanical descriptions](mechanics.json) · [Detailed results](review.json)','',
  'Every version played 1,104 games against the other 23 unchanged opponents. Two disjoint samples, two pilots, both physical seats and both starting orders used matched seeds. The generator ranked same-type replacements for each deck and tested the strongest option and the best of another type. It also tested one copy of each two-copy suggestion. The '+variants+' alternatives and 24 controls total '+summary.games.toLocaleString('en-US')+' distinct trial games, counting each control once. Opponents were never changed together.','',
  rule,'','A play rate counts games with at least one occurrence of the named event. For attacks this measures choosing the move under the specified conditions, even if Confused stops it. For logged triggers it counts resolution. Golden A counts wins by assembly. A higher play rate does not establish that the play caused the win.','',
  'The margins are approximate 95% intervals on the change in percentage points, pairing the two starts from each seed. The screen is exploratory. It does not correct for testing many candidates. A one-copy swap into an existing stack can also change deal order.','',
  '| Opponent | Proposed change | Win rate | Signature play |','|---|---|---:|---:|']
for(const r of rows){
  const t=r.trials[r.choice]
  lines.push('| '+r.leader+' | '+(t?t.label:'Keep')+' | '+pct(r.base.win)+(t?' → '+pct(t.win):'')+' | '+pct(r.base.plan)+(t?' → '+pct(t.plan):'')+' |')
}
for(const r of rows){
  lines.push('','## '+r.id+' · '+r.leader,'',r.description,'',
    '**'+(r.choice>=0?r.trials[r.choice].label:'Keep the current list')+'**','',
    'Track “'+r.metric+'”. The original list wins '+pct(r.base.win)+' and makes this play in '+pct(r.base.plan)+' of games.','',
    '| Alternative | Win | First / second | Play | Play Δ ± margin | Decision |','|---|---:|---:|---:|---:|---|')
  for(const t of r.trials)lines.push('| '+[t.label,pct(t.win),t.byOrder.map(pct).join(' / '),pct(t.plan),points(t.planChange.delta)+' ± '+t.planChange.margin,t.verdict].join(' | ')+' |')
  for(const t of r.trials.filter(t=>t.count===1))lines.push('','**'+cards[t.to].name+'** — '+t.reason)
}
writeFileSync(dir+'REPORT.md',lines.join('\n')+'\n')
console.log(summary)
for(const r of rows){
  const t=r.trials[r.highlight]
  console.log(r.id,r.choice>=0?'Try':'Keep',t.label,pct(r.base.win),pct(t.win),pct(r.base.plan),pct(t.plan),t.planChange.margin)
}
if(existsSync('sim/lab.js')){
  const result=buildSync({entryPoints:['sim/lab.js'],bundle:true,platform:'browser',minify:true,write:false,
    define:{LAB_DATA:JSON.stringify(report)}})
  const html=readFileSync('sim/lab.html','utf8').replace('/* bundle */',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'))
  writeFileSync('DECK_LAB.html',html)
}
