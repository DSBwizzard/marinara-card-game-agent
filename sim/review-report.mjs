// Build a standalone report. Each row compares the same lineup, seat and
// deal. Uncertainty comes from eight independent city-level differences.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {load,path,ids,source} from './tactical-study.mjs'
import {get,exists} from './review-pool.mjs'
import {cards} from '../src/cards.js'
const out='output/battles/review-learning/'
const cities=[0,1,2,3,4,5,6,7]
const arms=['A','D','E','F','G','P','J']
const trained=arms.filter(k=>k!=='P')
const sum=a=>a.reduce((v,n)=>v+n,0)
const mean=(a,f=x=>x)=>sum(a.map(f))/a.length
const pct=(a,f)=>100*mean(a,f)
const tidy=x=>typeof x==='number'?+x.toFixed(3):x
const clean=x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,tidy(v)]))
const who=id=>id==='M4'?'Golden Mari':cards[id].name.split(',')[0]
const checkpoints=[0,50,200,500]
const rows=[],scores=[],effects=[],behavior=[],detail=[],orders=[],difficulty=[],cityScores=[],guests=[],career=[],performance=[],style=[],examples=[]
for(const t of checkpoints)for(const i of cities){
  const base=load(path(i,t)),fresh=get(path(i,t))
  assert.deepEqual(base.games,fresh.games)
  assert.deepEqual(base.players,fresh.players)
  assert.deepEqual(source(i).life[Math.min(t,200)].map(x=>x.id),ids)
  assert.equal(sum(Object.values(fresh.games)),3*t)
  const lean=get('lean-'+path(i,t))
  assert.deepEqual(lean.games,fresh.games)
  const rec={...base.records,...fresh.records,...lean.records}
  for(const k of trained){
    const v=rec[k],brains=Object.values(v.brains)
    for(const [id,b] of Object.entries(v.brains)){
      assert.equal(b.games,k==='A'?0:fresh.players[id].n)
      assert.ok(Object.keys(b.profiles).length<=16)
      if(b.variant){
        assert.ok(b.audited<=b.games&&b.alternatives<=2*b.audited&&b.paid<=b.spent)
        assert.ok(b.review.every(Number.isFinite))
      }
    }
    const collect=field=>sum(brains.map(x=>x[field]||0))
    career.push({city:i,duels:t,arm:k,points:v.points,bytes:k==='A'?0:Buffer.byteLength(JSON.stringify(v.brains)),
      audited:collect('audited'),missed:collect('missed'),alternatives:collect('alternatives'),
      changed:collect('changed'),choices:collect('flex'),ace:collect('spent'),used:collect('paid')})
    if(t===500){
      const vec=x=>[x.wide/x.attack,x.exposed/x.attack,x.charged/x.attack,x.injured/x.attack,x.stack/x.aces,x.reserve/x.aces]
      const distance=(a,b)=>100*mean(a,(v,j)=>Math.abs(v-b[j]))
      for(const id of ids){
        const x=vec(v.byRival[id])
        const dist=k=>distance(x,vec(rec.A.byRival[k]))
        style.push({city:i,id,arm:k,self:dist(id),others:mean(ids.filter(x=>x!==id),dist),reserve:100*x[5],stack:100*x[4]})
      }
    }
  }
  for(const rep of t===500?[0,1,2]:[0]){
    const data=get('eval-'+i+'-'+t+'-'+rep)
    assert.equal(data.length,240)
    const slim=t?get('lean-eval-'+i+'-'+t+'-'+rep):null
    for(const [index,[j,type,first,draw,lead,mode,...s]] of data.entries()){
      assert.equal(s.length,6)
      if(slim)assert.deepEqual(slim[index].slice(0,6),[j,type,first,draw,lead,mode])
      s.push(slim?slim[index][6]:s[0])
      assert.ok(s.every(x=>[0,.5,1].includes(x)))
      if(t===0)assert.ok(s.every(v=>v===s[0]))
      rows.push({city:i,t,rep,j,type,first,draw,lead,mode,...Object.fromEntries(arms.map((k,j)=>[k,s[j]]))})
    }
  }
}
const rate=(a,k)=>pct(a,r=>r[k])
function stats(list,what,keys=arms){
  return clean({...what,n:list.length,...Object.fromEntries(keys.map(k=>[k,rate(list,k)]))})
}
function compare(list,what,x,y){
  const byCity=cities.map(i=>list.filter(r=>r.city===i))
  assert.ok(byCity.every(b=>b.length===byCity[0].length&&b.length))
  const delta=byCity.map(b=>rate(b,x)-rate(b,y))
  const avg=mean(delta),half=2.365*Math.sqrt(sum(delta.map(v=>(v-avg)**2))/7/8)
  return clean({...what,arm:x,control:y,n:list.length,delta:avg,low:avg-half,high:avg+half,
    ahead:delta.filter(v=>v>0).length,better:list.filter(r=>r[x]>r[y]).length,worse:list.filter(r=>r[x]<r[y]).length})
}
for(const t of checkpoints)for(const sample of t===500?['all','original','extra']:['original']){
  const pop=rows.filter(r=>r.t===t&&(sample==='all'||(sample==='original')===(r.rep===0)))
  for(const [target,f] of [['Starters',r=>r.type<2],['High Roller',r=>r.type===0],['Dealer',r=>r.type===1],['Rivals',r=>r.type===2]]){
    const list=pop.filter(f),what={target,duels:t,sample}
    scores.push(stats(list,what))
    for(const [x,y] of [['E','D'],['F','E'],['G','F'],['G','D'],['G','A'],['P','D'],['G','P'],['J','A'],['J','D'],['J','E'],['J','P'],['G','J']])effects.push(compare(list,what,x,y))
    for(const first of [0,1]){
      const half=list.filter(r=>r.first===first)
      assert.equal(half.length,list.length/2)
      orders.push(stats(half,{...what,order:first?'second':'first'}))
    }
    for(const city of cities)cityScores.push(stats(list.filter(r=>r.city===city),{...what,city}))
    if(sample!=='all')continue
    for(const [j,id] of ids.entries())detail.push(stats(list.filter(r=>r.j===j),{target,name:who(id)}))
    for(const mode of ['Standard','Hard','Expert']){
      const set=list.filter(r=>r.mode===mode)
      if(set.length)difficulty.push(stats(set,{target,mode}))
    }
  }
}
const guestRows=cities.flatMap(i=>{
  const old=load('guest-'+i),fresh=get('guest-'+i),slim=get('lean-guest-'+i)
  return fresh.map(({scores,...fields},j)=>{
    const {scores:oldScores,...oldFields}=old[j]
    assert.deepEqual(fields,oldFields)
    const {scores:lean,...what}=slim[j]
    assert.deepEqual(fields,what)
    return {city:i,...fields,A:oldScores[0],D:oldScores[3],E:scores[0],F:scores[1],G:scores[2],J:lean[0]}
  })
})
for(const type of ['face','pilot']){
  const list=guestRows.filter(x=>x.type===type)
  for(const key of ['all',...new Set(list.map(r=>r.key))]){
    const g=key==='all'?list:list.filter(r=>r.key===key)
    guests.push(stats(g,{type,key},trained))
  }
}
const probes=cities.flatMap(i=>[...get('probe-'+i),...get('lean-probe-'+i)])
for(const arm of trained){
  const list=probes.filter(r=>r.arm===arm)
  assert.equal(list.length,384)
  const collect=k=>sum(list.map(r=>r[k]))
  const history=career.filter(x=>x.arm===arm&&x.duels===500),v=style.filter(x=>x.arm===arm)
  const total=k=>sum(history.map(y=>y[k]))
  const tally={}
  for(const row of list)for(const [key,n] of Object.entries(row.choices))tally[key]=(tally[key]||0)+n
  behavior.push(clean({arm,ace:collect('ace'),used:collect('effective'),pct:100*collect('effective')/collect('ace'),
    decisions:collect('decisions'),changed:collect('changes'),histChanges:total('changed'),histExamined:total('choices'),
    audited:total('audited'),missed:total('missed'),alternatives:total('alternatives'),bytes:total('bytes')/8,
    self:mean(v,x=>x.self),others:mean(v,x=>x.others),bench:mean(v,x=>x.reserve),stack:mean(v,x=>x.stack),
    transitions:Object.entries(tally).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n).join(' / ')}))
  for(const row of list.filter(x=>x.example))examples.push({arm,city:row.i,name:who(row.id),seed:row.seed,first:row.first,vs:row.s,turn:row.example.turn,
    old:JSON.stringify(row.example.old),now:JSON.stringify(row.example.now)})
}
const browser=get('browser')
for(const b of browser.results){
  for(const [j,k] of trained.entries()){
    const timing=b.decisions[j]
    performance.push(clean({throttle:b.multiplier,arm:k,n:timing.n,mean:timing.mean,p95:timing.p95,p99:timing.p99,over16:timing.over16,
      changed:b.decisive[j],differentFromPrior:j?b.changed[j][j-1]:0,gameMean:b.games[j].mean,gameP95:b.games[j].p95,updateMean:b.updates[j]?.mean||0,updateP95:b.updates[j]?.p95||0}))
  }
}
fs.mkdirSync(out,{recursive:true})
function csv(key,data){
  const line=a=>a.map(v=>typeof v==='string'?'"'+v.replaceAll('"','""')+'"':tidy(v)).join(',')
  fs.writeFileSync(out+key+'.csv',[line(Object.keys(data[0])),...data.map(row=>line(Object.values(row)))].join('\n')+'\n')
}
const report={scores,effects,detail,orders,difficulty,guests,performance,behavior}
for(const [key,data] of Object.entries({...report,cityScores,career,style,examples}))csv(key,data)
fs.writeFileSync(out+'data.json',JSON.stringify(report,null,2))
fs.writeFileSync(out+'REPORT.html',fs.readFileSync('sim/review-report.html','utf8').replace('/*DATA*/',()=>JSON.stringify(report)))
console.table(scores.filter(r=>r.sample==='all'))
console.table(effects.filter(r=>r.sample==='all'&&r.target==='Starters'))
console.table(guests.filter(x=>x.key==='all'))
console.table(behavior.map(({transitions,...x})=>x))
console.table(performance.filter(x=>x.throttle===4))
