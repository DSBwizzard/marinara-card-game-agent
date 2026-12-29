// Compare the same deals before and after all seven swaps. Preserve earlier studies.
import assert from 'node:assert/strict'
import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {cards} from '../src/cards.js'
import {seven as opponents} from './before-review.mjs'
import {reviewSwaps,preReviewLists} from '../src/decks.js'
import {change} from '../src/deck-swap.js'

const dir='output/battles/seven/'
mkdirSync(dir,{recursive:true})
const read=path=>JSON.parse(gunzipSync(readFileSync(path+'.json.gz')))
const ids=Object.keys(opponents),updates=Object.keys(reviewSwaps)
const sameOrder=(a,b)=>assert.deepEqual(Object.entries(a),Object.entries(b))
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length
const pct=v=>{assert.ok(Number.isFinite(v));return (v*100).toFixed(1)+'%'}
const pair=(a,b)=>pct(a)+' → '+pct(b)
const rate=(rs,k)=>mean(rs.map(t=>t[k]))
const name=id=>cards[opponents[id].form].name
const archive=(path,n)=>copyFileSync(path+'.json.gz',dir+n+'.json.gz')
const table=(cols)=>['| '+cols.join(' | ')+' |','|'+cols.map((_,i)=>i?'---:':'---').join('|')+'|']
const row=(...cells)=>'| '+cells.join(' | ')+' |'
const both=rows=>rows.flatMap(r=>r.games.map(g=>({other:r.other,assist:0,...g})))
const margin=(test,base,k)=>{
  const d=test.map((r,i)=>100*(rate(r.games,k)-rate(base[i].games,k)))
  const m=mean(d),e=1.96*Math.sqrt(mean(d.map(v=>(v-m)**2))/(d.length-1))
  return (m>0?'+':'')+m.toFixed(1)+' ± '+e.toFixed(1)
}
const official=[],field=[],metrics={}
let identical=0
for(const [n,tag] of [['games','seven'],['confirmation','seven-confirm']]){
  const path='.playtest/seven-official/'+n,old=read('output/battles/generator/'+n),now=read(path)
  assert.equal(old.rows.length,now.rows.length)
  for(const id of ids){
    const v6=old.options[id].decks[0],v7=now.options[id].decks[0]
    sameOrder(v6,preReviewLists[id]??opponents[id].list)
    sameOrder(v7,opponents[id].list)
    sameOrder(v7,reviewSwaps[id]?change(v6,...reviewSwaps[id]):v6)
    metrics[id]=now.options[id].metric
  }
  for(const [i,r] of now.rows.entries()){
    const prior=old.rows[i]
    for(const k of ['seed','other','id','op','seat'])assert.equal(r[k],prior[k])
    if(!updates.includes(r.id)&&!updates.includes(r.op))for(const order of [0,1]){
      const {used,...a}=r.results[0][order],{used:ignored,...b}=prior.results[0][order]
      assert.deepEqual(a,b)
    }
    official.push({...r,games:r.results[0],was:prior.results[0]})
  }
  archive(path,'official-'+n)
  const fullPath='.playtest/'+tag+'/games',prev=read('output/battles/three-live/'+n),next=read(fullPath)
  assert.deepEqual(next.ids,prev.ids)
  assert.equal(prev.rows.length,next.rows.length)
  for(const id of next.ids){
    sameOrder(next.field[id].list,opponents[id]?.list??prev.field[id].list)
    sameOrder(prev.field[id].list,preReviewLists[id]??next.field[id].list)
  }
  for(const [i,r] of next.rows.entries()){
    const prior=prev.rows[i]
    for(const k of ['seed','other','a','b'])assert.equal(r[k],prior[k])
    if(!updates.includes(r.a)&&!updates.includes(r.b)){
      assert.deepEqual(r,prior)
      identical+=2
    }
    field.push({...r,was:prior.games})
  }
  archive(fullPath,n)
}
const review=['# Seven approved deck changes','',
  'All seven lists played together in a field of 24 official decks. We also checked the 38-deck field with the starter and 13 additional comparison lists. The two studies use different opponents, deal samples and pilot weights. Both pair identical seeds, physical seats, pilots and starting orders with the previous lists. Every current list was checked against its approved card order.','',
  '## Official opponents · '+(official.length*2).toLocaleString('en-US')+' games','',
  'Each tracked deck played 1,104 games against the other 23 opponents in two seed ranges. Two thirds used the game bot. Signature rate counts at least one named play per game. Attacks count on selection, even when Confused stops them. Golden A counts victories by assembly. Margins are approximate 95% intervals in percentage points for paired changes, grouping both starts of each deal.','',
  ...table(['Deck','Copies exchanged','Wins before → after','Now first / second','Signature rate','Signature Δ ± margin','Play measured'])]
for(const id of updates){
  const [out,into,n]=reviewSwaps[id],rs=official.filter(r=>r.id===id)
  const prev=rs.map(r=>({games:r.was}))
  const a=both(prev),b=both(rs)
  assert.equal(b.length,1104)
  review.push(row(id+' · '+name(id),n+' × '+cards[out].name+' → '+cards[into].name,pair(rate(a,'win'),rate(b,'win')),
    [0,1].map(i=>pct(rate(rs.map(r=>r.games[i]),'win'))).join(' / '),pair(rate(a,'special'),rate(b,'special')),margin(rs,prev,'special'),metrics[id]))
}
review.push('','## All 24 · two comparison fields','',
  'The wider field played '+(field.length*2).toLocaleString('en-US')+' games, with 1,480 appearances per deck. The game bot played four fifths. All '+identical.toLocaleString('en-US')+' games in the wider field between two unchanged decks reproduced every recorded outcome. The official study also reproduced previous wins, draws, turns and signature plays in unaffected pairings.','',
  ...table(['Opponent','Official wins before → after','Now first / second','Wider wins before → after','Now first / second','Game bot / alternate, official']))
const split=(rs,key)=>[false,true].map(v=>pct(rate(rs.filter(g=>!!g[key]===v),'win'))).join(' / ')
for(const id of ids){
  const rs=official.filter(r=>r.id===id),a=rs.flatMap(r=>r.was),b=rs.flatMap(r=>r.games.map((g,order)=>({...g,order,other:r.other})))
  const sample=field.filter(r=>r.a===id||r.b===id)
  const side=k=>sample.flatMap(r=>r[k].map(g=>({order:+(g.first!==Number(r.b===id)),win:+(g.winner===Number(r.b===id))})))
  const x=side('was'),y=side('games')
  review.push(row(id+' · '+name(id),pair(rate(a,'win'),rate(b,'win')),split(b,'order'),pair(rate(x,'win'),rate(y,'win')),split(y,'order'),split(b,'other')))
}
review.push('','[Golden C diagnosis](GOLDEN_C.md) · [Original individual trials](../generator/REPORT.md) · [Reproduction instructions](../../../sim/README.md)','')
writeFileSync(dir+'REPORT.md',review.join('\n'))

const kinds={
  'Bot decisions':['noBias','rush','forceThird','aimGear'],
  'Isolated Character tests':['noTraining','noLeader','bulk','noRecoil','two','step','stepThird'],
  'Deck changes only':['rack','reserve','dj','drawOne','draw','protection','padding','feedback','surge','cache','find','trainers','gearDraw'],
  'Deck plus ready-partner decision':['safeThird','trainersThird','djThird']
}
const gym=label=>read(dir+'gym/'+label)
const base=gym('live').pairs,control=both(base)
assert.equal(base.length,1104)
const report=['# Golden Mari, Gym Leader','',
  'Each variant uses the same 2,208 games against the other 23 updated official opponents. Half replay the official comparison. The other half are fresh deals. Both turn orders and both pilots are represented. Trials are isolated in separate workers. Only the seven approved opponent changes and four log corrections are in the game.','',
  '## Where the setup breaks down','',
  'Max Out already works at two Aces. Training Partner needs a third Ace on Mari and a partner ready to attack. Rack Attendant’s Charge can only attach to itself. Restore Backup can only attach to a reserve. The third attachment therefore competes with developing another attacker.','',
  'For the next playtest, keep the printed three-Ace reward. Try two Second Chance in place of two Bracer and redirect a third Ace to Mari when her partner can already attack. This keeps one Bracer, retains Heavy Set’s recoil and gives her a chance to survive a knockout. The tests below are proposals only.','',
  'Percentage of games in which the event happened at least once. A partner attack counts on selection. A game can reach more than one milestone.','',
  ...table(['Milestone','Both pilots','Game bot','Alternate'])]
const pilots=(g,k)=>[g,g.filter(x=>!x.other),g.filter(x=>x.other)].map(a=>pct(rate(a.map(t=>({v:t[k]||0})),'v')))
for(const [k,text] of Object.entries({field:'Mari in play',active:'Mari Active',first:'Active with ≥1 Ace',second:'Active with ≥2 Aces',
  besideTwo:'Partner attacks with ≥2 Aces on Mari',third:'Active with ≥3 Aces',partner:'Active with ≥3 Aces and a partner',
  assist:'Partner attacks with Training Partner active',heavy:'Uses Heavy Set',max:'Uses Max Out',maxGear:'Uses Max Out equipped',
  spare:'Two Aces on Mari and another available in Prep 1 after turn one',thirdReady:'Same setup, partner has a paid attack',divert:'Attaches elsewhere with two on Active Mari',win:'Wins'})){
  report.push(row(text,...pilots(control,k)))
}
report.push('','The ready-partner pilot redirects an attachment to Active Mari only when she has two Aces and the other Active can already pay for an attack. It never grants an extra attachment. The rush test increases the game bot’s preference for all of her first three Aces. The alternate bot has no such preference to change. The stepped ability grants +10 at two Aces and +20 at three. Lifting Straps and One More Rep still need three in all tests.','',
  'The Δ margin is a paired approximate 95% interval in points. Many alternatives are compared, so treat small differences as exploratory. The pilot columns show wins, and the bonus column tracks games with a partner attack while eligible, even if Confused stops the hit.','')
const result=(p)=>[pct(rate(both(p),'win')),margin(p,base,'win'),pct(rate(both(p),'assist')),
  [0,1].map(order=>pct(rate(both(p).filter(g=>g.order===order),'win'))).join(' / '),
  pilots(both(p),'win').slice(1).join(' / '),
  [false,true].map(f=>pct(rate(both(p.filter(r=>r.fresh===f)),'win'))).join(' / ')]
for(const [title,labels] of Object.entries(kinds)){
  report.push('## '+title,'',...table(['Test','Win','Δ ± margin','Bonus attack','First / second','Game / alternate','Original / fresh']),row('Current list',...result(base)))
  for(const label of labels){
    const d=gym(label)
    assert.equal(d.pairs.length,base.length)
    for(const [i,r] of d.pairs.entries())for(const k of ['op','seed','seat','other','fresh'])assert.equal(r[k],base[i][k])
    report.push(row(d.description,...result(d.pairs)))
  }
  report.push('')
}
writeFileSync(dir+'GOLDEN_C.md',report.join('\n'))
console.log(official.length*2,field.length*2,identical,control.length*(Object.values(kinds).flat().length+1))
