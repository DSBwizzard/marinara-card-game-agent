// Compare identical deals across the eight rulings, then replay changed outcomes.
// Usage and input locations are in sim/README.md.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {battle} from './duel.mjs'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'
import {cards} from '../src/cards.js'

const dir='output/battles/rulings'
const read=path=>JSON.parse(gunzipSync(readFileSync(path+'/games.json.gz')))
const baseline=read('output/battles/ten-cards')
const {field,ids}=baseline
const games=[],seeds=new Set()
const label=id=>field[id].form?cards[field[id].form].name:field[id].title
function compare(previous,current,run){
  assert.ok(!current.previousRulings)
  for(const key of ['field','ids','rounds','extra','offset'])assert.deepEqual(previous[key],current[key])
  assert.deepEqual(current.field,field)
  assert.equal(previous.rows.length,current.rows.length)
  for(const [i,row] of previous.rows.entries()){
    const {games:old,...prev}=row,{games:now,...next}=current.rows[i]
    assert.deepEqual(prev,next)
    assert.ok(!seeds.has(row.seed))
    seeds.add(row.seed)
    for(const first of [0,1]){
      const x=old[first],y=now[first]
      assert.equal(x.first,first)
      assert.equal(y.first,first)
      games.push({...prev,run,first,x,y,flip:x.winner!==y.winner})
    }
  }
}
compare(baseline,read('.playtest/rulings'),1)
const control=read('.playtest/rulings-control')
assert.equal(control.previousRulings,true)
compare(control,read('.playtest/rulings-confirm'),2)
const flips=games.filter(g=>g.flip)
const trace=['run,seat_1,seat_2,seed,first,pilot,old_winner,new_winner,turn,previous_event,old_log,new_log']
const csv=x=>'"'+String(x).replaceAll('"','""')+'"'
for(const {a,b,seed,first,other,x,y,run} of flips){
  const decks=[field[a].list,field[b].list]
  const pilot=g=>{g.previousList=true;return (other?foil:think)(g)}
  const [old,now]=[true,false].map(previous=>battle(decks,seed,first,pilot,true,previous))
  for(const [expected,replayed] of [[x,old],[y,now]])
    for(const k of ['end','turns','winner','firstKO'])assert.equal(replayed[k],expected[k],String(seed))
  const i=old.log.findIndex((l,j)=>l.text!==now.log[j]?.text)
  assert.ok(i>=0)
  const excerpt=game=>game.log.slice(i,i+3).map(l=>l.text).join(' / ')
  const deck=side=>[a,b][side]||'Draw'
  trace.push([run,a,b,seed,deck(first),other?'Foil':'Mari',deck(x.winner),deck(y.winner),old.log[i].turn,
    old.log[i-1]?.text,excerpt(old),excerpt(now)].map(csv).join(','))
}
const lines=['# Target and the eight rulings','',
  'Both runs compare the same deck lists, pilots, seeds, seats and starting orders under the old and new rules. The first uses the [previous recorded results](../ten-cards/FINDINGS.md). The second uses a separate set of seeds. Each of the 703 matchups has 16 duels per run with the Mari bot and four with the alternate bot. The two starting orders share one deal.','',
  '[Replay analysis](REPLAYS.md) · [First run by matchup](matchups.csv) · [First run details](FINDINGS.md) · [Replays with different winners](changed-winners.csv)','',
  '## Matched results','',
  '| Sample | Duels per ruleset | Winner changed | First wins, old → new | Second wins, old → new | Draws, old → new | Mean turns, old → new |',
  '|---|---:|---:|---:|---:|---:|---:|']
const sum=(xs,fn)=>xs.reduce((n,g)=>n+Number(fn(g)),0)
const pct=n=>(n*100).toFixed(2)+'%'
const points=n=>(n>0?'+':'')+(n*100).toFixed(2)
const row=values=>lines.push('| '+values.join(' | ')+' |')
for(const [title,group] of [['Original seeds',games.filter(g=>g.run===1)],['New seeds',games.filter(g=>g.run===2)],
  ['Mari bot',games.filter(g=>!g.other)],['Alternate bot',games.filter(g=>g.other)],['Both runs',games]]){
  const pair=(fn,format=pct)=>['x','y'].map(k=>format(sum(group,g=>fn(g[k]))/group.length)).join(' → ')
  row([title,group.length,sum(group,g=>g.flip),pair(t=>t.winner===t.first),pair(t=>t.winner===1-t.first),pair(t=>t.winner<0),pair(t=>t.turns,n=>n.toFixed(3))])
}
lines.push('',flips.length+' of '+games.length.toLocaleString('en-US')+' matched duels changed winner ('+(100*flips.length/games.length).toFixed(3)+'%). The matchups are the same in both runs. The seeds are distinct.','',
  '## Deck results','',
  'The field contains the starter, six First Message opponents, all 18 Mari strategies and 13 comparison decks. Each deck plays 1,480 games per ruleset. Rates are outright wins divided by all games, including draws. Change is in percentage points. Gains and losses count individual results that became or stopped being wins. The two final columns split the revised results by turn order.','',
  '| ID | Deck or leader | Old | New | Change | Gains | Losses | First | Second |','|---|---|---:|---:|---:|---:|---:|---:|---:|')
for(const id of ids){
  const group=games.filter(g=>g.a===id||g.b===id)
  const win=(g,k)=>g[k].winner===(g.a===id?0:1)
  const rate=(k,pool=group)=>sum(pool,g=>win(g,k))/pool.length
  const gains=sum(group,g=>win(g,'y')&&!win(g,'x')),losses=sum(group,g=>win(g,'x')&&!win(g,'y'))
  const start=first=>pct(rate('y',group.filter(g=>(g.first===(g.a===id?0:1))===first)))
  row([id,label(id),pct(rate('x')),pct(rate('y')),points((gains-losses)/group.length),gains,losses,start(true),start(false)])
}
lines.push('','## Reading the results','',
  'The replay CSV shows the first differing log entry for every changed winner. A bot can choose a different attack before any new trigger resolves, because it evaluates the updated damage and swap outcomes. The stored summaries omit individual moves, so unchanged winners can still play out differently. The figures describe these decks and pilots. Uncommon combinations such as Warden borrowing Charge have separate [interaction tests](../../../tests/wording.test.mjs).','',
  'Raw results include the [first revised run](games.json.gz), [second control](control.json.gz) and [second revised run](confirmation.json.gz). See [reproduction commands](../../../sim/README.md).','')
mkdirSync(dir,{recursive:true})
for(const file of ['FINDINGS.md','matchups.csv','games.json.gz'])copyFileSync('.playtest/rulings/'+file,dir+'/'+file)
copyFileSync('.playtest/rulings-control/games.json.gz',dir+'/control.json.gz')
copyFileSync('.playtest/rulings-confirm/games.json.gz',dir+'/confirmation.json.gz')
writeFileSync(dir+'/COMPARISON.md',lines.join('\n'))
writeFileSync(dir+'/changed-winners.csv',trace.join('\n')+'\n')
console.log(games.length,'matched duels,',flips.length,'winner changes verified by replay')
