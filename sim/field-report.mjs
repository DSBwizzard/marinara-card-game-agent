// Rebuild from the on-disk match records, without rerunning the generator.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cards,foundation,expansion,setOf,suits} from '../src/cards.js'
import {mechanics} from '../src/mechanics.js'
import {opponents} from '../src/decks.js'
const out=process.argv[2]
const read=f=>JSON.parse(readFileSync(out+'/'+f+'.json','utf8'))
const write=(f,s)=>writeFileSync(out+'/'+f,s)
const tasks=read('jobs')
const rounds=[...new Set(tasks.map(t=>t.round))]
const done=rounds.filter(n=>existsSync(out+'/league-'+n+'.json'))
const jobs=tasks.filter(t=>done.includes(t.round)).map(t=>read('job-'+t.index))
const league=done.flatMap(n=>read('league-'+n))
assert.equal(done.length,rounds.length,'Finish the generated league before reporting')
const screenSeeds=new Set()
for(const t of jobs){
  const n=Object.keys(opponents).length-Number(!t.guest)
  for(const a of t.attempts){
    assert.equal(a.check.games,10*n)
    assert.equal(a.played,n*(4*a.candidates+4*Math.min(2,a.candidates)+10))
    for(let i=0;i<n;i++)for(let j=0;j<9;j++)
      screenSeeds.add((Math.imul(a.seed+i*16+j,2654435761)*2+1)>>>0)
  }
}
for(const t of jobs){
  for(const test of [t.raw,t.official,t.selected].filter(Boolean)){
    for(const [i,other] of Object.keys(opponents).entries())if(t.id!==other){
      const games=test.data.filter(g=>g.other===other)
      assert.equal(games.length,16)
      for(let j=0;j<8;j++){
        assert.ok(!screenSeeds.has(2*(500000000+t.index*1000+i*16+j)+1))
        assert.deepEqual(games.slice(j*2,j*2+2).map(g=>g.order),[0,1])
      }
    }
  }
}
for(const n of done){
  const active=jobs.filter(t=>t.round===n&&t.selected).length
  const results=read('league-'+n)
  assert.equal(results.length,active*(active-1)*8)
  assert.ok(results.every(g=>!screenSeeds.has(g.seed)))
}
const catalog={...cards,...Object.fromEntries(tasks.filter(t=>t.guest).map(t=>[t.id,t.guest]))}
const name=k=>catalog[k].name
const sum=(xs,f=x=>x)=>xs.reduce((v,x)=>v+f(x),0)
const round=x=>Number.isFinite(x)?+x.toFixed(1):null
const mean=xs=>round(sum(xs)/xs.length)
const pct=(a,b)=>round(100*a/b)
const wins=xs=>pct(sum(xs,x=>x.win),xs.length)
const fmt=n=>n==null?'—':n.toFixed(1)+'%'
const num=n=>n.toLocaleString('en-US')
const freq=(xs,k)=>xs.reduce((a,x)=>(a[x[k]]=(a[x[k]]||0)+1,a),{})
const all=js=>js.flatMap(r=>r.selected?.data||[])
const key=d=>JSON.stringify(Object.entries(d).sort())
const available=(d,lead,type)=>Object.entries(d).filter(([k])=>k!==lead&&!suits.includes(k)&&!catalog[k].golden&&(!type||catalog[k].type===type))
// A second lens on diversity. The same effect can be printed on several
// names. Treat each possible effect once and omit universal board actions.
function effectDiversity(trials){
  const basic=new Set(['attack','damage','quick','benchPlay','benchMove','partner','gear','benchGear'])
  const sets=trials.map(t=>new Set(available(t.selected.list,t.lead)
    .flatMap(([k])=>mechanics[k].offers).filter(k=>!basic.has(k))))
  const differences=[]
  for(const [i,a] of sets.entries())for(const b of sets.slice(i+1)){
    if(a.size+b.size)differences.push(100*(1-2*[...a].filter(k=>b.has(k)).length/(a.size+b.size)))
  }
  return mean(differences)
}
function diversity(js,mode,type){
  const entries=js.map(t=>available(t[mode].list,t.lead,type))
  const diffs=[],copies=[],distinct=[]
  for(const [i,a] of entries.entries())for(const b of entries.slice(i+1)){
    const combined=(sum(a,x=>x[1])+sum(b,x=>x[1]))/2
    const alt=Object.fromEntries(b)
    const shared=sum(a,([k,n])=>Math.min(n,alt[k]||0))
    if(combined){
      copies.push(combined-shared)
      diffs.push(100*(1-shared/combined))
      distinct.push((a.length+b.length)/2-a.filter(([k])=>alt[k]).length)
    }
  }
  return {turnover:mean(diffs),slots:mean(copies),newNames:mean(distinct),totalNames:new Set(entries.flatMap(es=>es.map(x=>x[0]))).size}
}
const compare=(xs,k)=>wins(xs.filter(k))
const view=(xs,regular)=>xs.filter(x=>!!x.regular===regular)
const total=(xs,k)=>sum(xs,x=>x[k])
function cardsPlayed(xs){
  const used=xs.flatMap(x=>x.used),seen=xs.flatMap(x=>x.seen)
  return [...new Set(seen)].map(k=>{
    const n=seen.filter(s=>s===k).length
    return {k,n,plays:used.filter(s=>s===k).length}
  }).sort((a,b)=>(b.n-b.plays)-(a.n-a.plays))
}
function row(id){
  const trials=jobs.filter(t=>t.id===id)
  const {guest,lead}=trials[0]
  const group=guest?'Guest':opponents[id].variant?expansion:foundation
  const accepted=trials.filter(t=>t.selected)
  const games=all(accepted),original=accepted.flatMap(t=>t.raw.data)
  const mirrors=league.filter(g=>g.id===id)
  const settings=trials.map(t=>{
    const recheck=existsSync(out+'/recheck-'+t.index+'.json')?read('recheck-'+t.index):[]
    const a=t.attempts.at(-1)
    const d=t.selected?.data||[]
    if(d.length){
      const fraction=sum(d,g=>g.win)/d.length
      assert.equal(recheck.length,fraction<.41||fraction>.59?2*d.length:0,'Missing or unexpected outlier check for job '+t.index)
      assert.ok(recheck.every(g=>!screenSeeds.has(g.seed)))
    }
    assert.equal(d.length,t.selected?(guest?320:304):0)
    if(d.length)assert.equal(key(t.selected.list),key(a.list))
    return {seed:t.seed,round:t.round+1,style:t.selected?a.style:'miss',checks:t.attempts.map(r=>pct(r.check.wins,r.check.games)),
      raw:wins(t.raw.data),win:wins(d),recheck:wins(recheck),extra:recheck.length,first:compare(d,x=>!x.order),second:compare(d,x=>x.order),list:t.selected?.list,initial:t.raw.list}
  })
  const a=diversity(accepted,'selected'),b=diversity(accepted,'selected','Character')
  const rates=settings.map(s=>s.win).filter(w=>w!=null)
  const regular=view(mirrors,true)
  return {id,lead,group,name:name(lead),effects:effectDiversity(accepted),requests:trials.length,pass:accepted.length,
    firstPass:accepted.filter(r=>r.attempts.length===1).length,unique:new Set(accepted.map(t=>key(t.selected.list))).size,
    raw:wins(original),rawAll:wins(trials.flatMap(t=>t.raw.data)),win:wins(games),official:wins(accepted.flatMap(t=>t.official?.data||[])),
    first:compare(games,x=>!x.order),second:compare(games,x=>x.order),regular:compare(games,x=>x.pilot==='regular'),
    greedy:compare(games,x=>x.pilot==='greedy'),league:wins(mirrors),leagueN:mirrors.length,games:games.length,
    min:rates.length?Math.min(...rates):null,max:rates.length?Math.max(...rates):null,turnover:a.turnover,
    rawTurnover:diversity(accepted,'raw').turnover,changed:a.slots,newNames:a.newNames,pool:a.totalNames,charTurnover:b.turnover,
    utilityTurnover:diversity(accepted,'selected','Utility').turnover,gearTurnover:diversity(accepted,'selected','Equipment').turnover,
    active:pct(total(games,'front'),games.length),dry:pct(total(games,'dry'),total(games,'early')),
    turns:mean(games.map(x=>x.turns)),golden:pct(games.filter(x=>x.win&&x.end==='golden').length,games.length),
    double:pct(total(mirrors,'double'),total(mirrors,'turns')),styles:freq(settings,'style'),settings,
    marks:total(regular,'marks'),bets:total(regular,'ready'),paid:total(regular,'cashed'),files:total(regular,'files'),played:total(regular,'filePlays'),
    support:cardsPlayed(mirrors),matchups:Object.keys(opponents).filter(k=>k!==id).map(k=>[k,compare(games,x=>x.other===k)]).sort((a,b)=>a[1]-b[1])}
}
const rows=[...new Set(jobs.map(t=>t.id))].map(row)
const selected=jobs.filter(t=>t.selected)
const ids=selected.map(t=>t.selected.list)
const samples=selected.map(t=>({id:t.id,seed:t.seed,style:t.attempts.at(-1).style,win:wins(t.selected.data),raw:wins(t.raw.data)}))
const enrolled=rows.filter(r=>r.pass)
function summary(group){
  const rs=group?enrolled.filter(r=>r.group===group):enrolled
  const js=jobs.filter(t=>!group||rows.find(x=>x.id===t.id).group===group)
  const ok=js.filter(t=>t.selected)
  const measured=all(ok)
  const avg=k=>mean(rs.map(x=>x[k]).filter(x=>x!=null))
  const miss=k=>mean(rs.map(r=>Math.abs(r[k]-50)))
  return {group:group||'All',requests:js.length,pass:ok.length,unique:new Set(ok.map(t=>key(t.selected.list))).size,
    effects:avg('effects'),first:ok.filter(t=>t.attempts.length===1).length,leaders:rs.length,
    raw:wins(ok.flatMap(t=>t.raw.data)),win:wins(measured),firstWin:compare(measured,x=>!x.order),secondWin:compare(measured,x=>x.order),
    league:wins(league.filter(x=>rs.some(r=>r.id===x.id))),turnover:avg('turnover'),rawTurnover:avg('rawTurnover'),
    changed:avg('changed'),newNames:avg('newNames'),characters:avg('charTurnover'),utility:avg('utilityTurnover'),gear:avg('gearTurnover'),
    oldError:miss('raw'),error:miss('win'),middle:rs.filter(r=>r.win>=45&&r.win<=55).length,
    distinct:new Set(ok.flatMap(t=>Object.keys(t.selected.list).filter(k=>!suits.includes(k)&&cards[k]))).size}
}
const groups=[null,foundation,expansion,'Guest'].map(summary)
const screen=total(jobs.flatMap(t=>t.attempts),'played'),audit=all(selected).length
const raw=jobs.flatMap(t=>t.raw.data).length,official=jobs.flatMap(t=>t.official?.data||[]).length
const retests=rows.flatMap(t=>t.settings.filter(x=>x.extra).map(x=>({name:t.name,round:x.round,first:x.win,rate:x.recheck,games:x.extra})))
const extra=total(retests,'games')
const counts={screen,audit,raw,official,extra,league:league.length/2,total:screen+audit+raw+official+extra+league.length/2}
const staples=Object.keys(cards).filter(k=>!suits.includes(k)).map(k=>({k,name:name(k),set:setOf(k),type:cards[k].type,
  decks:ids.filter(d=>d[k]).length,leaders:new Set(selected.filter(t=>t.selected.list[k]).map(t=>t.id)).size})).sort((a,b)=>b.decks-a.decks)
const styles=Object.keys(freq(samples,'style')).map(style=>{
  const xs=samples.filter(s=>s.style===style)
  return {style,count:xs.length,raw:mean(xs.map(s=>s.raw)),selected:mean(xs.map(s=>s.win))}
})
const spread={
  inside:samples.filter(t=>t.win>=41&&t.win<=59).length,
  center:samples.filter(t=>t.win>=45&&t.win<=55).length,
  low:Math.min(...samples.map(s=>s.win)),high:Math.max(...samples.map(s=>s.win)),
  distance:mean(samples.map(s=>Math.abs(s.win-50))),rawDistance:mean(samples.map(s=>Math.abs(s.raw-50)))}
const data={counts,rounds:done.length,groups,rows,staples,styles,spread,retests,
  cards:Object.fromEntries(Object.entries(catalog).map(([k,c])=>[k,{name:c.name,type:c.type,suit:c.suit,set:c.key.startsWith('guest-')?'Guest':setOf(k)}]))}
write('summary.json',JSON.stringify(data,null,2))
const columns=Object.keys(rows[0]).filter(k=>typeof rows[0][k]!=='object'||rows[0][k]===null)
const cell=v=>'"'+String(v??'').replaceAll('"','""')+'"'
write('leaders.csv','\ufeff'+[columns,...rows.map(r=>columns.map(k=>r[k]))].map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n')
write('index.html',readFileSync(new URL('./field-report.html',import.meta.url),'utf8').replace('/*RESULTS*/',()=>JSON.stringify(data).replaceAll('<','\\u003c')))
const s=groups[0]
const md=['# Aces High · Background deck study','',
  '**'+s.pass+' of '+s.requests+' requests qualified.** '+s.first+' passed on the first batch. '+s.unique+' distinct accepted lists reached the independent audit. Across the '+s.leaders+' qualifying leaders, the mean distance from 50% changed from '+s.oldError+' points on the initial draft to '+s.error+' points after selection. '+s.middle+' averaged between 45% and 55% on fresh deals. This band is descriptive. The generator uses a wider screen.','',
  'Across individual lists, '+spread.inside+' of '+s.pass+' stayed within 41–59% on new deals, and '+spread.center+' were between 45% and 55%. The individual rates ranged from '+fmt(spread.low)+' to '+fmt(spread.high)+'. Mean absolute distance from 50% per list went from '+spread.rawDistance+' to '+spread.distance+' points.','',
  '## What changed between decks','',
  'Two successful builds for the same leader differed by '+s.changed+' slots on average, or '+fmt(s.turnover)+' of the flexible list. An average of '+s.newNames+' names changed. Character turnover was '+fmt(s.characters)+', Utility turnover '+fmt(s.utility)+' and Equipment turnover '+fmt(s.gear)+'. '+s.distinct+' of the '+staples.length+' official non-Ace designs appeared. The most frequent cards were '+staples.slice(0,4).map(x=>x.name+' ('+x.decks+'/'+s.pass+')').join(', ')+'.','',
  'The average change in the mix of possible effects was '+fmt(s.effects)+'. This counts each distinct effect once, excluding generic attacks, damage, cheap access, basic field placement, partners and Equipment attachment. A repeated effect with a different target, timing or cost can play differently. The most common supporting Characters were '+staples.filter(x=>x.type==='Character'&&!cards[x.k].legendary).slice(0,4).map(x=>x.name+' ('+x.decks+'/'+s.pass+')').join(', ')+'.','',
  '| Group | Successful | Draft | Selected | First | Second | League | Turnover |',
  '|---|---:|---:|---:|---:|---:|---:|---:|',
  ...groups.map(t=>'| '+[t.group,t.pass+'/'+t.requests,...[t.raw,t.win,t.firstWin,t.secondWin,t.league,t.turnover].map(fmt)].join(' | ')+' |'),'',
  '## Each leader on fresh deals','',
  '| Leader | Qualified | Official | Draft | Selected | First | Second | Planner | Greedy | League | Turnover |',
  '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
  ...rows.map(t=>'| '+[t.name,t.pass+'/'+t.requests,...[t.official,t.raw,t.win,t.first,t.second,t.regular,t.greedy,t.league,t.turnover].map(fmt)].join(' | ')+' |'),'',
  '## Additional checks on outliers','',
  'Each retest used 16 additional deals per official opponent in both starting orders. Of the '+retests.length+' lists outside 41–59% in the independent audit, '+retests.filter(t=>t.rate>=41&&t.rate<=59).length+' returned to that range on the retest. Selection of extreme results makes some movement back toward the middle likely. These games do not change the original measurements.','',
  '| Leader | Round | First audit | Retest | Games |','|---|---:|---:|---:|---:|',
  ...retests.map(t=>'| '+[t.name,t.round,fmt(t.first),fmt(t.rate),t.games].join(' | ')+' |'),'',
  '## What happened during play','',
  ...rows.filter(r=>r.bets).map(r=>r.name+' could mark a target on '+r.bets+' eligible turns, marked one on '+r.marks+' turns and collected the draw on '+r.paid+'.'),
  ...rows.filter(r=>r.files).map(r=>r.name+' had a legal File move on '+r.files+' turns and took it on '+r.played+'.'),
  'These observations use the regular pilot in the generated league, excluding turn one. A legal move can still be a poor choice.','',
  '## Method','',
  'The study used '+num(counts.total)+' simulated games. Draft screens and checks accounted for '+num(screen)+'. New deals accounted for '+num(audit)+' selected, '+num(raw)+' raw, '+num(official)+' official control, '+num(extra)+' outlier retests and '+num(counts.league)+' generated league games. Every deal was played both ways. Only screening games affected selection. Totals count game executions, including repeated controls when the selected list matched the first draft. The paired games and lists sharing opponents are correlated.','',
  'Each of '+done.length+' requests per leader allowed three batches. Each batch tested up to nine candidates across the complete official field except the matching leader, then checked the finalist on five different deals per opponent in each starting order. Qualification required 41–59% wins and an order gap of at most 20 points. An unsuccessful request counts as a miss, with no substitute.','',
  'The audit used eight new deals per opponent across both starting orders. Four used the regular planner on both sides and four the greedy pilot on both sides. The original draft is the first draft from the initial batch. Control and draft percentages in the table use only requests with a qualifying list, keeping the opponents and deals matched. League games used four new paired deals between every pair of successful lists in each round.','',
  'Turnover compares all pairs of successful lists per leader. It subtracts shared copies from the mean number of eligible slots, then divides by that mean. It excludes basic Aces, the leader and all fixed Golden pieces. A name swapped for three copies changes three slots. Summary diversity and distance from 50% weight leaders equally. Overall win rates pool games. Ties count as non-wins.','',
  'Each guest was interpreted by hand as a temporary card with existing effects. The original Character records are outside this study. These results measure the sampled builds against bots. They do not establish difficulty for a human player or cover the full space of user-authored abilities.','',
  '[Interactive report](index.html) · [Leader CSV](leaders.csv) · [Details](summary.json)']
write('REPORT.md',md.join('\n')+'\n')
console.log(counts,groups[0],styles)
