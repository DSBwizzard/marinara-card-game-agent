// Rebuild the review from the recorded deals, without rerunning a battle.
import {writeFileSync} from 'node:fs'
import {ids,field,rounds,extra,offset,dir,rows,order,avg,sum,pct,samples,wins} from './summary.mjs'
import {cards} from '../src/cards.js'

const lines=[],out=(...s)=>lines.push(...s,'')
const stats=r=>{
  const first=avg(r,g=>+(g.winner===g.first)),second=avg(r,g=>+(g.winner>=0&&g.winner!==g.first))
  return [first,second,1-first-second].map(x=>pct(Math.max(0,x))+'%')
}
const count=n=>n.toLocaleString('en-US')
const win=(id,r)=>pct(wins(r,id))+'%'
const diff=d=>(d>0?'+':'')+pct(d)
const main=samples(),games=main.flatMap(r=>r.games),ends=sum(games,g=>g.ends)
const rates=ids.map(id=>{
  const group=samples(id),foil=samples(id,true),o=order(group,id)
  const poi=field[id],name=poi.form?cards[poi.form].name:poi.title
  return {id,group,foil,o,name,rate:wins(group,id)}
})
out('# First Message and Professor Mari · balance playtest')
out('**'+count(rows.length*2)+' finished duels** across '+ids.length+' decks and '+count(ids.length*(ids.length-1)/2)+' matchups. The starter, six First Message opponents and all 18 Mari decks faced every other deck. Thirteen additional lists cover the four single suits, all six pairs and a three-suit deck. [Matchup data](matchups.csv) · [All game results and lists](games.json.gz) · [Card art](../../../assets/ART.md)')
out('## Is going first an advantage?')
out('| Pilot on both sides | Games | First wins | Second wins | Draws | First minus second, points |',
    '|---|---:|---:|---:|---:|---:|')
lines.pop()
for(const other of [false,true]){
  const rs=samples(null,other),gs=rs.flatMap(r=>r.games),o=order(rs)
  lines.push('| '+[other?'Second policy':'Mari',count(gs.length),...stats(gs),diff(o.delta)+' ± '+pct(o.error)].join(' | ')+' |')
}
lines.push('')
out('The starting player gets a setup turn. The second player may attack and play a Utility immediately and draws two on their first turn, or three if they hold at most one Ace before drawing. This counts as one turn draw, so it never triggers Spark or Surge.')
const prefab=rates.filter(({id})=>/^M\d[ABC]$/.test(id))
const extremes=xs=>[...xs].sort((a,b)=>a.rate-b.rate)
const ranked=extremes(prefab)
const favored=[...rates].sort((a,b)=>b.o.delta-a.o.delta)
out('Mari decks ranged from **'+pct(ranked[0].rate)+'%** ('+ranked[0].name+') to **'+pct(ranked.at(-1).rate)+'%** ('+ranked.at(-1).name+') against the field with the live AI. Order still matters to particular strategies. The largest estimates for going first and second were '+favored[0].name+' ('+diff(favored[0].o.delta)+' points going first) and '+favored.at(-1).name+' ('+diff(favored.at(-1).o.delta)+' points going first).')
out('## Deck results')
out('Each deck played '+count((ids.length-1)*rounds*2)+' games with Mari’s AI and '+count((ids.length-1)*extra*2)+' with the second policy. The first two win columns use the live AI. The last column tests how much results move when both players use a different strategy.')
out('| ID | Deck or featured Character | First | Second | Both | First minus second, points | Second policy |',
    '|---|---|---:|---:|---:|---:|---:|')
lines.pop()
for(const {id,name,group,foil,o,rate} of rates){
  lines.push('| '+[id,name,pct(o.first)+'%',pct(o.second)+'%',pct(rate)+'%',diff(o.delta)+' ± '+pct(o.error),win(id,foil)].join(' | ')+' |')
}
lines.push('')
const over=field=>pct(sum(games,g=>g[field])/ends)+'%'
const handMax=games.reduce((n,g)=>Math.max(g.maxHand,n),0)
const golden=samples('M4A').flatMap(r=>r.games),duo=samples('M3A').flatMap(r=>r.games)
const lifting=samples('M4B').flatMap(r=>r.games),safari=samples('M5A').flatMap(r=>r.games)
const all=games.flatMap(g=>g.sides)
out('## What happened on the table')
out('- A duel ran '+avg(games,g=>g.turns).toFixed(1)+' turns on average, counting each player’s turn separately.',
    '- The Golden One assembled in '+count(sum(golden,g=>+(g.end==="golden")))+' of '+count(golden.length)+' Golden A games. The simulation checks for playing pieces, trading them into Prizes or spending them on a bet.',
    '- Superfan and Dr. Quill shared the two Active slots in '+pct(avg(duo,g=>+g.duo))+'% of Dynamic Duo games.'+
      ('cheered' in duo[0]?' Mari cheered while they were together in '+pct(avg(duo,g=>+g.cheered))+'% of all Dynamic Duo games.':''),
    ...('spotter' in lifting[0]?['- In '+count(lifting.length)+' Backspin games, Powerlifter accepted Spotter in '+count(sum(lifting,g=>+g.spotter))+' and used Personal Best after Spotter on the same turn in '+count(sum(lifting,g=>+g.backspin))+'.']:[]),
    ...('expeditions' in safari[0]?['- Safari A had repeated names on the Bench for '+count(sum(safari,g=>g.repeatedNames))+' of '+count(sum(safari,g=>g.expeditions))+' uses of The Whole Expedition.']:[]),
    '- Across '+count(ends)+' completed turns, the acting player ended with over seven cards '+over('large')+' of the time and over ten '+over('over10')+' of the time. The largest hand at that point was '+handMax+'. No forced discard was added. Hands were measured before end-of-turn effects.',
    '- During the first three completed turns per player, '+pct(sum(all,s=>s.dry)/sum(all,s=>s.early))+'% of those turns went by without an Ace available to attach. The simulator tracks availability in Prep and whether an Ace was played from hand.')
out('## Method and limits')
out('Each pair of decks played the same deal twice, switching who went first. The physical seats alternate across deals. Every game checks final card inventories, legal play and the chain guard. The two bots share the engine and setup. Strategy decisions can change after the order switch, so this estimates results under those policies. Human play can differ.')
out('Win percentages exclude draws from wins and include them in the denominator. Each order difference gives half a point for a draw and uses one observation per matched deal. The ± figure is an approximate 95% margin from the sample standard deviation of the paired differences. These are individual intervals across a fixed field. The largest and smallest of '+ids.length+' estimates are especially noisy.')
const tag=process.argv[2]||'final'
out('Reproduce with `node sim/audit.mjs '+rounds+' '+extra+' '+offset+' '+tag+'` then `node sim/audit-report.mjs '+tag+'`. The result file includes both pilot groups and the seed for each pair.')
writeFileSync(dir+'/FINDINGS.md',lines.join('\n'))
const csv=['deck,opponent,pilot,games,win_percent,first_win_percent,second_win_percent,order_delta_points,margin_points']
for(const {id,group,foil} of rates)for(const opponent of ids.filter(o=>o!==id)){
  for(const [pilot,pool] of [['mari',group],['foil',foil]]){
    const subset=pool.filter(r=>r.a===opponent||r.b===opponent)
    const {first,second,delta,error}=order(subset,id)
    csv.push([id,opponent,pilot,subset.length*2,...[wins(subset,id),first,second,delta,error].map(pct)].join(','))
  }
}
writeFileSync(dir+'/matchups.csv',csv.join('\n')+'\n')
