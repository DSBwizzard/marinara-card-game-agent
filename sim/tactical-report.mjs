// node sim/tactical-report.mjs
import fs from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {arms,ids,load,times,path,exists} from './tactical-study.mjs'
import {cards} from '../src/cards.js'
const out='output/battles/tactical-learning'
fs.mkdirSync(out,{recursive:true})
const save=(name,data)=>fs.writeFileSync(join(out,name),data)
const cities=Array.from({length:8},(_,i)=>i)
const sum=a=>a.reduce((v,n)=>v+n,0)
const mean=(a,f=v=>v)=>a.length?sum(a.map(f))/a.length:0
const pct=(a,f)=>100*mean(a,f)
const round=v=>typeof v!=='number'?v:+v.toFixed(3)
const tidy=obj=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,round(v)]))
const who=id=>id==='M4'?'Golden Mari':cards[id].name.split(',')[0]
function csv(file,rows){
 const line=a=>a.map(v=>typeof v==='string'?'"'+v.replaceAll('"','""')+'"':round(v)).join(',')
 save(file+'.csv',[line(Object.keys(rows[0])),...rows.map(x=>line(Object.values(x)))].join('\n')+'\n')
}
function compare(ss,j=3,k=0){
 const a=ss.map(r=>r[j]-r[k])
 const mid=mean(a),range=2.365*Math.sqrt(sum(a.map(v=>(v-mid)**2))/7/8)
 return {diff:mid,low:mid-range,high:mid+range,better:a.filter(n=>n>0).length}
}
function summarize(rows,what){
 const [A,B,C,D]=arms.map((_,i)=>pct(rows,r=>r.s[i]))
 const groups=cities.map(c=>rows.filter(r=>r.city===c))
 const sv=groups.map(a=>[0,1,2,3].map(i=>pct(a,r=>r.s[i])))
 const first=compare(sv,1),second=compare(sv,2),third=compare(sv,3),vsC=compare(sv,3,2)
 return tidy({...what,n:rows.length,A,B,C,D,...third,Bdiff:first.diff,Blow:first.low,Bhigh:first.high,Cdiff:second.diff,Clow:second.low,Chigh:second.high,DvsC:vsC.diff,DvsC_low:vsC.low,DvsC_high:vsC.high})
}
const rows=[],personal=[],difficulty=[],orders=[],career=[],style=[],memory=[],bycity=[],all=[]
const loadCareer=(i,t)=>load(path(i,t))
const vec=x=>[x.wide/x.attack,x.exposed/x.attack,x.charged/x.attack,x.injured/x.attack,x.stack/x.aces,x.reserve/x.aces]
const distance=(x,y)=>100*mean(x,(v,j)=>Math.abs(v-y[j]))
for(const t of times){
 const pool=cities.flatMap(city=>load('eval-'+city+'-'+t).map(([j,type,first,draw,lead,mode,...s])=>({city,j,type,first,draw,lead,mode,s})))
 assert.equal(pool.length,1920)
 assert.ok(pool.every(r=>r.s.length===4&&r.s.every(x=>[0,.5,1].includes(x))))
 if(!t)assert.ok(pool.every(r=>r.s.every(v=>v===r.s[0])))
 all.push(pool)
 for(const [target,f] of [['Starters',r=>r.type<2],['Rivals',r=>r.type===2],['Roller',r=>r.type===0],['Dealer',r=>r.type===1]]){
   const select=pool.filter(f)
   rows.push(summarize(select,{target,duels:t}))
   for(const order of [0,1]){
     const half=select.filter(r=>r.first===order)
     assert.equal(half.length,select.length/2)
     orders.push(summarize(half,{target,duels:t,order:order?'second':'first'}))
   }
   for(const city of cities)bycity.push(summarize(select.filter(r=>r.city===city),{target,duels:t,city:city+1}))
 }
 for(const [j,id] of ids.entries()){
   personal.push(summarize(pool.filter(r=>r.j===j&&r.type<2),{rival:who(id),duels:t}))
 }
 for(const mode of ['Standard','Hard','Expert']){
   const group=pool.filter(r=>r.mode===mode&&r.type<2)
   if(group.length)difficulty.push(summarize(group,{mode,duels:t}))
 }
 const years=cities.map(i=>loadCareer(i,t))
 for(const y of years){
   assert.equal(sum(Object.values(y.players).map(p=>p.n)),t*7)
   assert.equal(sum(Object.values(y.games)),t*3)
   for(const k of arms){
     const v=y.records[k]
     assert.equal(sum(Object.values(v.byRival).map(x=>x.games)),7*t)
     for(const id of ids){
       const b=v.brains[id]
       assert.equal(b.games,k==='A'?0:y.players[id].n)
       assert.ok(Object.keys(b.profiles).length<=(k==='D'?16:0))
       if(t===500&&k==='D')assert.equal(Object.keys(b.profiles).length,12)
     }
   }
 }
 for(const arm of arms){
   const a=years.map(y=>y.records[arm])
   const bytes=a.map(z=>arm==='A'?0:Buffer.byteLength(JSON.stringify(z.brains)))
   memory.push(tidy({duels:t,arm,avgCity:mean(bytes),maxCity:Math.max(...bytes),
     avgRival:mean(bytes)/12,totalOwn:sum(a.map(z=>z.received)),totalNPC:sum(a.map(z=>z.viewed-z.public)),totalPlayer:sum(a.map(z=>z.public))}))
   if(!t)continue
   career.push(tidy({duels:t,arm,n:8*t,score:pct(a,z=>z.points/t)}))
   if(t!==500)continue
   const v=years.flatMap(y=>ids.map(id=>{
     const x=vec(y.records[arm].byRival[id]),orig=y.records.A.byRival
     return {x,d:distance(x,vec(orig[id])),others:mean(ids.filter(k=>k!==id),k=>distance(x,vec(orig[k])))}
   }))
   style.push(tidy({arm,self:mean(v,q=>q.d),others:mean(v,q=>q.others),
    ...Object.fromEntries(['wide','exposed','charged','injured','stack','reserve'].map((k,i)=>[k,pct(v,y=>y.x[i])]))}))
 }
}
const late=all.at(-1),earlier=all.at(-2)
for(const [j,r] of late.entries()){
 const x=earlier[j]
 for(const key of ['city','j','type','first','draw','lead','mode'])assert.equal(r[key],x[key])
 assert.equal(r.s[0],x.s[0])
}
const guests=cities.flatMap(city=>load('guest-'+city).map(x=>({...x,city,s:x.scores})))
assert.equal(guests.length,960)
const guestScores=['face','pilot'].flatMap(type=>['all',...new Set(guests.map(x=>x.key))].map(key=>summarize(
 guests.filter(r=>r.type===type&&(key==='all'||r.key===key)),{type,key})))
const tests=cities.flatMap(city=>load('switch-'+city).map(x=>({...x,city})))
assert.equal(tests.length,96)
const switches=[0,10,11,13,18].map((u,index)=>{
 const events=tests.map(x=>({...x.events[index],city:x.city,direction:x.initial?1:-1}))
 assert.ok(events.every(x=>x.u===u))
 const r=events.flatMap(x=>x.scores.map(s=>({city:x.city,s})))
 const delta=compare(cities.map(c=>[0,1,2,3,4].map(i=>pct(r.filter(g=>g.city===c),g=>g.s[i]))),3,4)
 return tidy({...summarize(r,{meetings:u}),without:pct(r,g=>g.s[4]),onlyMemory:delta.diff,lo:delta.low,hi:delta.high,
   changed:r.filter(y=>y.s[3]!==y.s[4]).length,
   oldStack:mean(events,x=>x.memory[1]*x.direction),oldFocus:mean(events,x=>x.memory[0]*x.direction),
   reverseStack:pct(events,x=>+(x.memory[1]*x.direction<0)),reverseFocus:pct(events,x=>+(x.memory[0]*x.direction<0))})
})
const shots=cities.flatMap(city=>load('bait-'+city).map(x=>({...x,city})))
assert.equal(shots.length,384)
const resultsByCity=cities.map(c=>[0,1,2].map(j=>pct(shots.filter(g=>g.city===c),x=>x.scores[j])))
const gap=compare(resultsByCity,1,0)
const bait=tidy({n:shots.length,honest:mean(resultsByCity,x=>x[0]),misled:mean(resultsByCity,x=>x[1]),unaware:mean(resultsByCity,x=>x[2]),
  changed:shots.filter(r=>r.scores[0]!==r.scores[1]).length,...gap})
csv('misdirection',[bait])
const perf=load('browser')
if(exists('browser-busy'))perf.busy=load('browser-busy').results[1]
const testsTotal={careers:8*500*4*4,checkpoints:7*1920*4,guests:960*4+8*3*24*4,switches:96*(18*4+5*2*5),misdirection:96*(2*10+4*3)}
const data={rows,personal,difficulty,orders,career,style,memory,guestScores,switches,bait,perf,testsTotal}
for(const [name,records] of Object.entries({rows,personal,difficulty,orders,career,style,memory,guestScores,switches})){
 assert.ok(Object.values(records).every(x=>Object.values(x).every(v=>typeof v!=='number'||Number.isFinite(v))))
 csv(name,records)
}
csv('cities',bycity.map(({target,duels,city,n,A,B,C,D})=>({target,duels,city,n,A,B,C,D})))
save('data.json',JSON.stringify(data,null,2)+'\n')
const template=fs.readFileSync(new URL('tactical-report.html',import.meta.url),'utf8')
save('REPORT.html',template.replace('/*DATA*/null',()=>JSON.stringify(data).replaceAll('<','\\u003c')))
console.table(rows.filter(r=>['Starters','Rivals'].includes(r.target)).map(({duels,target,A,B,C,D,diff,low,high})=>({duels,target,A,B,C,D,diff,low,high})))
console.log(testsTotal,sum(Object.values(testsTotal)))
