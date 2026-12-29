// Rebuild tables from complete deal pairs. Keep the selective rematches out
// of the equal-weight field, and compare changes on identical deals only.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {opponents,starter,previousLists} from '../src/decks.js'
import {cards,suits,setOf,validDeck} from '../src/cards.js'
import {change} from '../src/deck-swap.js'
import {metrics} from './signature.mjs'

const root='output/battles/training/'
const read=n=>JSON.parse(gunzipSync(readFileSync(root+n+'.json.gz')))
const ids=Object.keys(opponents),base=id=>!opponents[id]?.variant
const label=id=>id+' · '+cards[opponents[id].form].name
const avg=xs=>xs.reduce((a,b)=>a+b,0)/xs.length
const value=(xs,f='win')=>xs.filter(typeof f==='function'?f:x=>x[f]).length/xs.length
const pct=n=>{assert.ok(Number.isFinite(n));return (n*100).toFixed(1)+'%'}
const rate=(a,f)=>pct(value(a,f))
const split=(a,k,f)=>[0,1].map(v=>rate(a.filter(g=>+g[k]===v),f)).join(' / ')
const count=n=>n.toLocaleString('en-US')
const md=[]
function add(...lines){
  for(const line of lines){
    if(line.startsWith('- ')&&md.at(-2)?.startsWith('- '))md.pop()
    md.push(line,'')
  }
}
function table(head,rows){
  const line=a=>'| '+a.join(' | ')+' |'
  md.push(line(head),line(head.map((_,i)=>i?'---:':'---')),...rows.map(line),'')
}
function study(file,n){
  const {lists,rows}=read(file)
  assert.equal(rows.length*2,n)
  assert.equal(new Set(rows.map(r=>r.seed)).size,rows.length)
  for(const {games} of rows)assert.deepEqual(games.map(g=>g.first),[0,1])
  const gs=rows.flatMap(({seed,other,decks,half,draft,games})=>games.map(g=>({
    ...g,seed,other,decks,half,draft,group:decks.filter(base).length
  })))
  const ss=gs.flatMap(g=>g.sides.map((s,i)=>({...s,id:g.decks[i],op:g.decks[1-i],
    win:g.winner===i,order:g.first^i,other:g.other,half:g.half,seed:g.seed,draft:g.draft})))
  const by=Object.groupBy(ss,s=>s.id)
  return {lists,rows,gs,ss,by,cross:ss.filter(g=>base(g.id)&&!base(g.op))}
}
const official=study('official',52992),starterTest=study('starter',9216),replay=study('rematch',17280)
const restricted=study('isolated',26496),open=study('open',26496)
const {by,gs,ss}=official
const gym=by.M4C
const allCards=new Set()
for(const id of ids){
  assert.equal(by[id].length,4416)
  assert.ok(by[id].some(s=>s.special))
  const list=opponents[id].list
  const expected=id==='M4C'?change(previousLists.M4C,'GS1','G5',2):list
  for(const study of [official,replay,starterTest])assert.deepEqual(Object.entries(study.lists[id][0]),Object.entries(expected))
  for(const study of [official,restricted,open])for(const deck of study.lists[id]){
    assert.ok(validDeck(deck))
    for(const k of Object.keys(deck)){
      allCards.add(k)
      if(study===restricted||base(id))assert.ok(suits.includes(k)||setOf(k)===setOf(opponents[id].form))
    }
  }
  if(base(id))assert.deepEqual(restricted.lists[id],open.lists[id])
}
assert.equal(allCards.size,250)
assert.deepEqual(starterTest.lists.Starter,[starter])
for(const [i,a] of restricted.rows.entries()){
  const b=open.rows[i]
  for(const k of ['seed','decks','other','draft'])assert.deepEqual(a[k],b[k])
  if(a.decks.every(base))assert.deepEqual(a.games,b.games)
}
const experiments={
  live:'Previous build',forceThird:'Bot only',protection:'Second Chance only',safeThird:'Second Chance + bot',
  step:'C only',stepThird:'C + bot',stepSafe:'C + Second Chance',stepSafeThird:'All three'
}
const controls=Object.fromEntries(Object.keys(experiments).map(k=>[k,read('controls/'+k).pairs]))
const officialGym=official.rows.filter(t=>t.decks.includes('M4C'))
for(const pairs of Object.values(controls)){
  assert.equal(pairs.length,officialGym.length)
  for(const [i,t] of pairs.entries()){
    const r=officialGym[i]
    assert.deepEqual([t.seed,t.other,t.op,t.seat,t.fresh],[r.seed,r.other,r.decks[1-t.seat],r.decks.indexOf('M4C'),!!r.half])
    assert.deepEqual(t.games.map(g=>g.order),[0,1])
    if(pairs===controls.stepSafeThird)for(const g of t.games){
      const game=r.games[g.order^t.seat]
      assert.deepEqual([g.win,g.turns,!!g.assist],[+(game.winner===t.seat),game.turns,!!game.sides[t.seat].special])
    }
  }
}
function difference(a,b,k='win'){
  const deltas=a.map((t,i)=>100*(value(t.games,k)-value(b[i].games,k)))
  const d=avg(deltas),margin=1.96*Math.sqrt(avg(deltas.map(x=>(x-d)**2))/(deltas.length-1))
  return (d>0?'+':'')+d.toFixed(1)+' ± '+margin.toFixed(1)
}
add('# Gym Leader and the two official sets',
  'The local game now uses all three Gym Leader changes. Older duels retain their original rules on replay.',
  'The official decks look ready for a human playtest. First Message holds up against mixed Mari decks and a new collection has a fair opening. The generator still produces outliers. The clearest test of enjoyment is whether players see their plans coming together and can respond to an opposing plan.')
add('## Golden C',
  'Option C gives the other Active +10 attack damage at exactly two Aces on Gym Leader and +20 at three or more. She must be Active. Heavy Set keeps its recoil. Lifting Straps and One More Rep still need three. Two of three Bracers become Second Chance. If the bot already wants to attach an Ace, Mari is Active with two and her partner can pay for a damaging printed attack, the bot gives Mari that Ace when legal.',
  'Each row uses the same 2,208 fresh deals against all 23 opponents in both orders. The change column gives percentage points versus the previous deck, with approximate 95% margins calculated on paired deals. The last two columns count games with at least one eligible attack selected, including attacks that may fail while Confused.')
table(['Configuration','Win','Change','First / second','Game / alternate bot','Bonus','Full +20'],Object.entries(controls).map(([k,pairs])=>{
  const a=pairs.flatMap(t=>t.games.map(g=>({...g,other:t.other})))
  return [experiments[k],rate(a),difference(pairs,controls.live),split(a,'order'),split(a,'other'),rate(a,'assist'),rate(a,'besideThree')]
}))
add('With C and Second Chance already in place, the bot changes wins by '+difference(controls.stepSafeThird,controls.stepSafe)+' points and full-power attack use by '+difference(controls.stepSafeThird,controls.stepSafe,'besideThree')+' points. I would keep the bot for the extra opportunities to earn the full bonus.',
  'In the combined trial, '+rate(gym,'training')+' of games had a partner hit for positive damage with Training Partner active. The +10 tier appeared in '+rate(gym,'ten')+', the +20 tier in '+rate(gym,'twenty')+' and only the +10 tier in '+rate(gym,s=>s.ten&&!s.twenty)+'. Both tiers can occur during a game. Second Chance saved a Character in '+rate(gym,'saved')+' and Gym Leader herself in '+rate(gym,'savedGym')+'.')
add('## The 24 official decks',
  'The six First Message lists are base-only. The 18 Mari lists use both sets. Every distinct pairing got 96 deals in both turn orders, for 52,992 games. Two thirds of deals used the game bot on both sides and one third used the alternate bot on both sides. Seat assignments were balanced. Each deck faced every other deck 192 times.',
  'First Message won '+rate(official.cross)+' of 20,736 cross-group games, '+split(official.cross,'order')+' going first / second, '+split(official.cross,'other')+' for game / alternate bot and '+split(official.cross,'half')+' in the two halves. Draws give neither side a win.')
const first=g=>g.winner===g.first
table(['Pool','Games','First wins','Draws','Median turns','Both hit','Both took a Prize','4–3','4–0'],
  [['All',gs],...['Mari vs Mari','First Message vs Mari','First Message vs First Message'].map((t,i)=>[t,gs.filter(g=>g.group===i)])].map(([name,a])=>{
    const races=a.filter(g=>g.end==='prizes'&&g.winner>=0)
    const turns=a.map(g=>g.turns).sort((x,y)=>x-y)
    return [name,count(a.length),rate(a,first),rate(a,g=>g.winner<0),avg(turns.slice(a.length/2-1,a.length/2+1)),
      rate(a,g=>g.sides.every(s=>s.hit)),rate(a,g=>g.sides.every(s=>s.left<4)),
      ...[1,4].map(left=>rate(races,g=>g.sides[1-g.winner].left===left))]
  }))
add('The last two columns use decisive Prize wins only. Field clears, deck exhaustion, ties and five-piece wins are separate outcomes. Turns count individual player turns. Both hit means each side dealt positive attack damage at least once. These indicators capture participation and close scores. They cannot tell us how much control a player felt.',
  'The untouched starter played 384 games per opponent. Its win rates were '+rate(starterTest.by.Starter.filter(s=>base(s.op)))+' against First Message, '+rate(starterTest.by.Starter.filter(s=>/^M.A$/.test(s.op)))+' against the six Mari A lists and '+rate(starterTest.by.Starter)+' across all 24. The same pilots drove both sides, so new players may experience a steeper learning curve.')
add('### How the two sets work together')
const mari=ss.filter(s=>!base(s.id))
add('A Mari deck landed a hit with Characters from different sets in the Active slots in '+rate(mari,'mixed')+' of its games. A Character wearing Equipment from the other set landed a hit in '+rate(mari,'gear')+'. Those are opportunities for interaction. Three narrower checks give direct examples.',
  '- Classic A helped a teammate land a borrowed attack involving a First Message Character in '+rate(by.M1A,'borrow')+' of games.',
  '- Classic C had a Protected First Message partner land a hit under Team Spirit in '+rate(by.M1C,'crossCaptain')+'.',
  '- Golden C trained a First Message partner who landed a hit in '+rate(gym,'crossTraining')+'.')
add('### Win rates and signature plays',
  'Within and across refer to the two opponent groups. Each signal counts a game once. Attacks count selections and triggers use the battle log or activation choice. Several checks measure a particular combination, so their frequencies have different meanings.')
table(['Leader','All','Within','Across','First / second','Game / alternate','Signal','Seen'],ids.map(id=>{
  const a=by[id]
  return [label(id),rate(a),...[true,false].map(v=>rate(a.filter(s=>(base(s.op)===base(id))===v))),
    split(a,'order'),split(a,'other'),id==='M4C'?'Choose an attack beside Gym Leader with 2+ Aces':metrics[id][0],rate(a,'special')]
}))
add('### When a signature looks rare',
  '- Narrative Director had a partner with a spread move on the board in '+rate(by.F19,'wideMate')+' of games. The partner chose one beside her in '+rate(by.F19,'wide')+'. Close-Up resolved in '+rate(by.F19,'special')+'. Check Ace allocation and attack choices first. A printed option may still need Aces.',
  '- Relationship Tracker was Active with both Actives injured during a friendly turn in '+rate(by.F24,'bothHurt')+'. Shared Moment triggered in '+rate(by.F24,'special')+'. Watch how often players can set up the second heal.',
  '- Powerlifter used Spotter in '+rate(by.M4B,'spot')+' and chose Personal Best in '+rate(by.M4B,'best')+'. Both in sequence that turn happened in '+rate(by.M4B,'special')+'.',
  '- Safari A triggered Field notes in '+rate(by.M5A,'notes')+', selected The Whole Expedition in '+rate(by.M5A,'expedition')+' and used it with three distinct Bench names in '+rate(by.M5A,'special')+'.')
add('## Retesting uneven pairings',
  'A second run gave 384 fresh games to every First Message pairing and each other pairing with a side winning at least 60% of the first sample. The cutoff selects what to retest. These 17,280 games are excluded from the main averages. The table shows each side that held at least 60% in both runs.')
const internal=[...gs,...replay.gs].filter(g=>g.group===2)
const baseRates=ids.filter(base).map(id=>value([...by[id],...replay.by[id]].filter(s=>base(s.op))))
add('Pooling the two equally sampled First Message runs gives '+count(internal.length)+' internal games. The six decks range from '+pct(Math.min(...baseRates))+' to '+pct(Math.max(...baseRates))+' wins. The starting player won '+rate(internal,first)+'.')
const matchup=(data,a,b)=>data.by[a].filter(s=>s.op===b)
const repeats=[]
for(const id of ids)for(const op of ids){
  const a=matchup(official,id,op),b=matchup(replay,id,op)
  if(value(a)>=.6&&value(b)>=.6)repeats.push([label(id),label(op),rate(a),rate(b),split(b,'order'),split(b,'other')])
}
table(['Favored','Opponent','Initial','Retest','Retest first / second','Retest game / alternate'],repeats)
add('Golden A won '+rate(matchup(replay,'M4A','M2A'),'special')+' of all Office A rematches by assembling the five pieces. Protection buys time against damage while Golden A can win from hand. Watch whether Office can threaten a win before the fifth piece arrives. Two apparent 66.7% results fell to '+rate(matchup(replay,'F26','F22'))+' for Quartermaster against Switchboard Siren and '+rate(matchup(replay,'M4B','M3C'))+' for Powerlifter against Hype Squad.',
  'First Message players going first won '+rate(replay.gs.filter(g=>g.group===2),first)+' in the internal retest. Narrative Director won '+split(replay.by.F19.filter(s=>base(s.op)),'order')+' going first / second within that group.')
add('## Playing each set on its own',
  'The game generator made six decks per leader using only the matching set plus basic Aces. The second run kept the First Message decks fixed and let the Mari leaders draft from both sets. Each run used the same draft seeds and 13,248 deal seeds, both starting orders and 26,496 games. All 250 cards appeared in at least one official or generated list. That measures inclusion only.',
  'First Message won '+rate(restricted.cross)+' of 10,368 cross-group games with separate pools and '+rate(open.cross)+' with access to both sets for Mari. Golden A completed the five-piece win in '+rate(restricted.by.M4A,'special')+' of all her games with a restricted pool and '+rate(open.by.M4A,'special')+' with both. Access to Recruit and Refill is one concrete difference. Opening the pool changes whole lists, so this comparison cannot isolate the value of a single card.')
table(['Leader','Own set vs own set','Own set vs other','Own set overall','Mari can mix, overall'],ids.map(id=>{
  const a=restricted.by[id]
  return [label(id),...[true,false].map(v=>rate(a.filter(s=>(base(s.op)===base(id))===v))),rate(a),rate(open.by[id])]
}))
add('Generated results include only six lists per leader. Replaying a list many times gives more evidence about that list than about the whole card pool. I would test the generator on Superfan and Magpie first. Their official decks finish much closer together. Before offering random opponents, check both the strongest and weakest generated lists against a common field.',
  'For a human playtest, try Gym Leader against Magpie for the two-Ace decision, Narrative Director against Relationship Tracker for the spread and heal interaction, and Office A against Golden A for counterplay. Swap decks and opening order. Ask when each player felt they had a meaningful choice, what they could do against the other plan and whether they would want a rematch.',
  '[How to repeat the study](../../../sim/README.md) · [Previous Gym Leader study](../seven/GOLDEN_C.md)')
writeFileSync(root+'REPORT.md',md.join('\n'))
console.log('Checked the paired deals, official lists, generated pools and all eight Golden C configurations.')
