// Offline summary of a complete city-progression study. Node 24.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {cards,validDeck} from '../src/cards.js'
import {haunts} from '../src/visitors.js'
import {opponents} from '../src/decks.js'
import {compare} from './city-compare.mjs'

const [n='8',dir='.playtest/city-study',out='output/battles/city-progression',base]=process.argv.slice(2)
const load=file=>JSON.parse(fs.readFileSync(join(dir,file+'.json')))
// The cache is local to each probe batch. Check the work count from
// the actual draw index, card list, mode, starter and starting order.
// A previous runner included the first batch in the second counter.
function uniqueTests(life,group,prior=0){
  const keys=new Set()
  for(const [t,people] of Object.entries(group.results)){
    for(const [i,p] of people.entries()){
      const current=life[t][i].decks,initial=life[0][i].decks
      for(const [j,g] of p.data.entries()){
        const d=current.find(d=>d.lead===g.lead)
        const orig=initial.find(d=>d.lead===group.results[0][i].data[j].lead)
        const add=(deck,mode)=>keys.add([i,j,JSON.stringify(deck.list),mode].join(':'))
        add(d,d.mode)
        add(d,d.initial)
        add(orig,current.find(c=>c.key===orig.key).mode)
        add(orig,orig.mode)
      }
    }
  }
  assert.ok(group.probes===keys.size||group.probes===keys.size+prior)
  return keys.size
}
const cities=Array.from({length:Number(n)},(_,i)=>{
  const c={...load('life-'+i),...load('probe-'+i)}
  // Early experimental snapshots shared their retirement log across dates.
  // A retirement belongs to the checkpoint at or after that personal match.
  for(const players of Object.values(c.life))for(const p of players){
    if(p.archive)p.archive=p.archive.filter(d=>d.retired<=p.games)
  }
  const second=load('repeat-'+i)
  c.probes=uniqueTests(c.life,c)
  second.probes=uniqueTests(c.life,second,c.probes)
  for(const [t,profiles] of Object.entries(c.results))for(const [j,p] of profiles.entries()){
    const b=second.results[t][j]
    assert.equal(b.id,p.id)
    p.data.push(...b.data)
  }
  c.probes+=second.probes
  return c
})
const times=[0,10,25,50,100,200],ids=Object.keys(haunts)
const sum=a=>a.reduce((s,x)=>s+x,0)
const count=a=>new Set(a).size
const avg=(arr,f=x=>x)=>arr.length?sum(arr.map(f))/arr.length:null
const round=x=>x==null?null:+(x.toFixed(2))
const pct=(arr,f)=>arr.length?100*avg(arr,f):null
const total=k=>sum(cities.map(c=>c[k]))
const name=k=>cards[k].name
const who=id=>id==='M4'?'Golden Mari':name(id).split(',')[0]
const entries=d=>Object.entries(d.list).filter(([k])=>cards[k].type!=='Ace')
const size=d=>sum(entries(d).map(([,v])=>v))
const common=(a,b)=>sum(entries(a).map(([k,v])=>Math.min(b.list[k]||0,v)))
const overlap=(a,b)=>200*common(a,b)/(size(a)+size(b))
const level=p=>p.decks.find(d=>d.key!=='M4A').mode
const original=p=>p.decks.filter(d=>d.key)
const keep=p=>p.decks.filter(d=>!d.key).map(d=>original(p).some(old=>!!d.list[old.lead]))
for(const c of cities){
  assert.equal(c.career,800)
  assert.equal(sum(Object.values(c.pairings)),600)
  for(const t of times){
    assert.deepEqual(c.life[t].map(p=>p.id),ids)
    assert.deepEqual(c.results[t].map(p=>p.id),ids)
    assert.equal(sum(c.life[t].map(p=>p.games)),7*t)
    for(const p of c.life[t]){
      assert.ok(p.own<=250&&p.decks.length<=4)
      assert.equal(count(p.decks.map(d=>d.lead)),p.decks.length)
      const history=[...p.decks,...p.archive||[]]
      assert.equal(sum(history.map(d=>d.games)),p.games)
      assert.equal(sum(history.map(d=>d.won)),p.wins)
      assert.equal(sum(history.map(d=>d.edits)),p.edits)
      if(p.archive){
        assert.ok(p.archive.every(d=>!d.key&&d.games>=6&&validDeck(d.list)))
        assert.deepEqual(p.decks.filter(d=>d.key).map(d=>d.key),c.life[0].find(b=>b.id===p.id).decks.map(d=>d.key))
        assert.equal(p.trials-p.rejected,history.filter(d=>!d.key).length)
      }
      assert.ok(p.decks.every(d=>validDeck(d.list)&&d.list[d.lead]>0))
    }
    for(const p of c.results[t]){
      for(const s of [0,1])for(const first of [0,1]){
        const a=p.data.filter(r=>r.s===s&&r.first===first)
        assert.equal(a.length,10)
        for(const r of a){
          assert.ok(c.life[t].find(x=>x.id===p.id).decks.some(d=>d.lead===r.lead&&d.mode===r.mode))
          if(!t)assert.ok(r.actual===r.untouched&&r.actual===r.noSkill&&r.actual===r.old)
        }
      }
    }
  }
}
function summarize(t,id,scope=cities){
  const keepID=p=>!id||p.id===id
  const ps=scope.flatMap(c=>c.life[t].filter(keepID))
  const games=scope.flatMap(c=>c.results[t].filter(keepID).flatMap(p=>p.data))
  const recent=ps.flatMap(p=>p.recent)
  const a=ps.flatMap(keep)
  const row={playerDuels:t,rival:id?who(id):'All'}
  for(const k of ['games','own','copies','legends','art','dust','edits','attempts','bought','paidPacks','crafted','aiSeen','seenEdits'])row[k]=avg(ps,p=>p[k])
  for(const k of ['Standard','Hard','Expert'])row[k]=pct(ps,p=>+(level(p)===k))
  Object.assign(row,{
    decks:avg(ps,p=>p.decks.length),fourDecks:pct(ps,p=>+(p.decks.length===4)),
    recentLeaders:t?avg(ps,p=>count(p.recent.map(d=>d[0]))):null,
    recentOther:pct(recent,g=>+!g[1]),noSignature:pct(a,x=>+!x),
    tested:games.length,draws:games.filter(g=>g.actual===.5).length,
    roller:pct(games.filter(g=>!g.s),g=>g.actual),dealer:pct(games.filter(g=>g.s),g=>g.actual),
    first:pct(games.filter(g=>!g.first),g=>g.actual),second:pct(games.filter(g=>g.first),g=>g.actual),
    newSamples:games.filter(g=>g.added).length,
    oldForNew:pct(games.filter(g=>g.added),g=>g.old),
    newDeck:pct(games.filter(g=>g.added),g=>g.actual),signature:pct(games.filter(g=>!g.added),g=>g.actual)
  })
  for(const k of ['actual','noSkill','old','untouched'])row[k]=pct(games,g=>g[k])
  return Object.fromEntries(Object.entries(row).map(([k,x])=>[k,typeof x==='string'?x:round(x)]))
}
function variety(c,t){
  const ps=c.life[t],all=ps.flatMap(p=>p.decks)
  const same=[],diff=[],within=[],off=[]
  for(const [i,p] of ps.entries())for(const [j,d] of p.decks.entries()){
    for(const e of p.decks.slice(j+1))within.push(overlap(d,e))
    for(const q of ps.slice(i+1))for(const e of q.decks){
      const v=overlap(d,e)
      diff.push(v)
      if(d.lead===e.lead)same.push(v)
      if(!d.key&&!e.key)off.push(v)
    }
  }
  const coverage=count(all.flatMap(d=>entries(d).map(([k])=>k)))
  const leaders=count(all.map(d=>d.lead))
  const maxLeader=Math.max(...all.map(d=>all.filter(e=>e.lead===d.lead).length))
  return {coverage,leaders,maxLeader,cross:avg(diff),same:avg(same),within:avg(within),off:avg(off),
    identical:diff.filter(x=>x===100).length,close:pct(diff,x=>Number(x>=75))}
}
const byCity=cities.map((c,i)=>times.map(t=>({city:i+1,...summarize(t,null,[c]),...variety(c,t)})))
const rows=times.map((t,j)=>{
  const row=summarize(t),values=byCity.map(c=>c[j])
  for(const k of Object.keys(variety(cities[0],0))){
    const a=values.map(v=>v[k]).filter(x=>x!=null)
    row[k]=round(avg(a))
  }
  row.low=Math.min(...values.map(v=>v.actual))
  row.high=Math.max(...values.map(v=>v.actual))
  return row
})
const per=ids.map(id=>times.map(t=>summarize(t,id)))
const totals={cities:+n,career:total('career'),checks:total('checks'),probes:total('probes'),pairings:avg(cities,c=>Object.keys(c.pairings).length)}
const csv=(file,a)=>{
  const fmt=x=>typeof x==='string'?'"'+x.replaceAll('"','""')+'"':x??''
  const text=[Object.keys(a[0]).join(','),...a.map(r=>Object.values(r).map(fmt).join(','))].join('\n')+'\n'
  fs.writeFileSync(join(out,file+'.csv'),text)
}
fs.mkdirSync(out,{recursive:true})
csv('checkpoints',rows)
csv('rivals',per.flat())
csv('cities',byCity.flat())
console.log(totals)
console.table(rows.map(({playerDuels,own,decks,legends,recentLeaders,recentOther,cross,within,same,coverage,old,noSkill,actual,roller,dealer})=>({playerDuels,own,decks,legends,recentLeaders,recentOther,cross,within,same,coverage,old,noSkill,actual,roller,dealer})))
console.table(per.map(a=>({name:a[0].rival,base:a[0].actual,after25:a[2].actual,after50:a[3].actual,after100:a[4].actual,end:a[5].actual,new:a[5].newDeck,orig:a[5].signature})))
const comparison=base?compare({cities,base,dir,times,ids,summarize,csv}):undefined
if(comparison)console.table(comparison.paired.flat())
const mixdata=cities.map(c=>times.map(t=>c.life[t].map(p=>({
  id:p.id,games:p.games,own:p.own,legends:p.legends,edits:p.edits,seen:p.aiSeen,
  ...p.archive?{retired:p.archive.map(d=>({name:name(d.lead),next:name(d.successor),after:d.retired,games:d.games})),pairs:p.pairCount,matched:p.pairedEdits}: {},
  decks:p.decks.map(d=>({name:name(d.lead),orig:d.key?opponents[d.key].title:'',mode:d.mode,
    played:d.games,wins:d.won,edits:d.edits,lead:d.lead,list:d.list}))
}))))
const leaders=[...new Set(Object.keys(cards).filter(k=>cards[k].legendary))].map(k=>{
  const row={leader:name(k)}
  for(const t of times){
    const a=cities.flatMap(c=>c.life[t].flatMap(p=>p.decks.filter(d=>!d.key&&d.lead===k)))
    row['after'+t]=a.length
    if(t===200)row.games=sum(a.map(d=>d.games))+sum(cities.flatMap(c=>c.life[t].flatMap(p=>(p.archive||[]).filter(d=>d.lead===k).map(d=>d.games))))
  }
  return row
}).sort((a,b)=>b.after200-a.after200)
csv('leaders',leaders)
const data={rows,per,totals,leaders,mixdata,comparison,names:Object.fromEntries(Object.keys(cards).map(k=>[k,name(k)]))}
const template=fs.readFileSync(new URL('city-report.html',import.meta.url),'utf8')
fs.writeFileSync(join(out,'REPORT.html'),template.replace('/*STUDY*/null',()=>JSON.stringify(data).replaceAll('<','\\u003c')))
