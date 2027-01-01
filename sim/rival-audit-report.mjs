import fs from 'node:fs'
import assert from 'node:assert/strict'
import {cities,read,modes as allLevels} from './rival-audit.mjs'
import {ids,load} from './tactical-study.mjs'
import {get} from './review-pool.mjs'
import {cards} from '../src/cards.js'
import {levels} from '../src/encounter.js'
const modes=allLevels.slice(0,3)
const sum=x=>x.reduce((a,v)=>a+v,0),mean=(x,f=a=>a)=>sum(x.map(f))/x.length
const pct=(x,f)=>100*mean(x,f)
const tidy=v=>typeof v==='number'?+v.toFixed(3):v
const clean=x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,tidy(v)]))
const who=id=>id==='M4'?'Golden Mari':cards[id].name.split(',')[0]
const out='output/battles/rival-audit/'
const q=(xs,p)=>xs.slice().sort((a,b)=>a-b)[Math.floor(xs.length*p)]
const interval=arr=>{
  const delta=mean(arr),range=2.365*Math.sqrt(sum(arr.map(v=>(v-delta)**2))/56)
  return {delta,low:delta-range,high:delta+range,ahead:arr.filter(v=>v>0).length}
}
const cityEffect=(a,b)=>interval(cities.map(i=>pct(a.filter(r=>r.i===i),x=>x.score)-pct(b.filter(r=>r.i===i),x=>x.score)))
const safari=[],parts=[],specific=[],aces=[],against=[],style=[],signature=[],choices=[],progress=[],ratings=[],tiers=[],byRole=[],bands=[],calibration=[],ladder=[],seats=[]
const sa=cities.flatMap(i=>read('safari-'+i))
const ab=cities.flatMap(i=>read('funding-'+i))
assert.equal(sa.length,12288)
assert.equal(ab.length,12800)
for(const key of ['Both','M5A','M5B']){
  const pick=r=>key==='Both'||key===r.key
  const block=sa.filter(pick)
  const base=block.filter(x=>x.policy==='regular')
  const full=block.filter(x=>x.policy==='full')
  for(const policy of new Set(block.map(r=>r.policy))){
    const a=block.filter(r=>r.policy===policy)
    assert.deepEqual(a.map(v=>[v.i,v.seed,v.first,v.s]),base.map(v=>[v.i,v.seed,v.first,v.s]))
    const field=k=>mean(a,r=>r[k])
    const rate=(n,d)=>100*field(n)/field(d)
    safari.push(clean({key,policy,n:a.length,score:pct(a,x=>x.score),...cityEffect(a,base),benchPct:rate('bench','ace'),
      earlyBench:field('earlyBench'),earlyTwo:field('earlyTwo'),earlyDamage:field('earlyDamage'),earlyKO:field('earlyKO'),
      earlySwaps:field('earlySwap'),fieldHits50:field('bonus'),leaderHits50:field('leadBig'),benchHits50:field('benchBig'),
      trackerHits50:field('trackerBig'),swapHits50:field('swapBig'),draw:field('activeDraw'),turns:field('turns')}))
    parts.push(clean({key,policy,score:pct(a,x=>x.score),...cityEffect(full,a)}))
    if(['regular','full','noAce'].includes(policy))for(const [group,f] of [['High Roller',x=>!x.s],['Dealer',x=>!!x.s],['First',x=>!x.first],['Second',x=>!!x.first]]){
      specific.push(clean({key,policy,group,score:pct(a.filter(f),x=>x.score)}))
    }
  }
  const tests=ab.filter(pick)
  for(const off of new Set(tests.map(x=>x.off))){
    const r=tests.filter(x=>x.off===off)
    if(r[0].rival){
      const same=tests.filter(x=>x.off==='neither')
      against.push(clean({key,off,n:r.length,score:pct(r,x=>x.score),...cityEffect(r,same)}))
    }else{
      assert.deepEqual(r.map(v=>[v.i,v.seed,v.first,v.s]),full.map(v=>[v.i,v.seed,v.first,v.s]))
      aces.push(clean({key,off,n:r.length,score:pct(r,x=>x.score),...cityEffect(full,r)}))
    }
  }
}
const dist=(x,y)=>100*mean(x,(v,k)=>Math.abs(v-y[k]))
const vec=x=>[x.wide/x.attack,x.exposed/x.attack,x.charged/x.attack,x.injured/x.attack,x.stack/x.aces,x.reserve/x.aces]
function gap(policy,prev,t){
  const city=cities.map(i=>{
    const row=k=>policy==='regular'?load('year-'+i+'-'+k).records.A.byRival:get('lean-year-'+i+'-'+k).records.J.byRival
    const a=row(prev),b=row(t)
    return ids.map(id=>vec(Object.fromEntries(Object.keys(a[id]).map(k=>[k,b[id][k]-a[id][k]]))))
  })
  const centroid=city=>ids.map((id,j)=>city[0][j].map((_,n)=>mean(city,c=>c[j][n])))
  const centers=centroid(city)
  const spread=mean(centers,(x,j)=>mean(centers.filter((_,k)=>j!==k),y=>dist(x,y)))
  const success=ids.map(()=>0)
  const accuracy=pct(city,(c,i)=>{
    const ref=centroid(city.filter((_,k)=>k!==i))
    return mean(c,(x,j)=>{
      const d=ref.map(y=>dist(x,y)),ok=+(d.indexOf(Math.min(...d))===j)
      success[j]+=ok
      return ok
    })
  })
  for(const [j,id] of ids.entries()){
    const [wide,exposed,funded,wounded,stack,reserve]=centers[j].map(x=>100*x)
    signature.push(clean({policy,start:prev,end:t,name:who(id),wide,exposed,funded,wounded,stack,reserve,identified:success[j]}))
  }
  style.push(clean({policy,start:prev,end:t,spread,accuracy,identified:sum(success),bench:pct(centers,x=>x[5]),stack:pct(centers,x=>x[4])}))
}
for(const policy of ['regular','lean'])for(const [p,t] of [[0,50],[50,200],[200,500]])gap(policy,p,t)
const boards=cities.flatMap(i=>read('style-'+i))
const diff=(a,b=a)=>mean(a,(x,j)=>mean(b.filter((_,k)=>k!==j),y=>+(y!==x)))
for(const category of ['all',...new Set(boards.map(x=>x.cat))]){
  const a=boards.filter(x=>category==='all'||x.cat===category)
  for(const [k,t] of [50,200,500].entries()){
    choices.push(clean({category,t,n:a.length,pair:pct(a,x=>diff(x.v[k])),unanimous:pct(a,x=>+(new Set(x.v[k]).size===1)),
      change:pct(a,x=>mean(x.v[k],v=>+(v!==0)))}))
  }
  progress.push(clean({category,n:a.length,general:pct(a,x=>diff(x.clean)),noProfile:pct(a,x=>mean(x.v[2],(v,j)=>+(v!==x.clean[j]))),
    acrossSame:pct(a,x=>mean(x.v[2],(v,j)=>+(v!==x.peer[j]))),acrossOther:pct(a,x=>diff(x.v[2],x.peer)),
    sameOverTime:pct(a,x=>mean(x.v[2],(v,j)=>+(v!==x.v[1][j]))),otherOverTime:pct(a,x=>diff(x.v[2],x.v[1]))}))
}
const lists=cities.flatMap(i=>read('levels-'+i))
const ordinary=lists.filter(d=>!d.special),special=lists.filter(d=>d.special)
assert.equal(lists.length,358)
assert.equal(special.length,8)
for(const d of lists){
  assert.equal(d.rows.length,32)
  assert.ok(d.rows.every(x=>x.scores.every((v,k)=>(d.special&&k<2)?v===null:[0,.5,1].includes(v))))
}
const score=(d,k,f=()=>true)=>pct(d.rows.filter(f),x=>x.scores[k])
const avg=(set,k)=>mean(set,d=>score(d,k))
const diffByCity=(set,k,prior)=>interval(cities.map(i=>{
  const r=set.filter(v=>v.i===i)
  return avg(r,k)-avg(r,prior)
}))
const asLevels=(a,f=()=>true)=>Object.fromEntries(modes.map((mode,k)=>[mode,mean(a,d=>score(d,k,f))]))
for(const [k,mode] of modes.entries()){
  const series=ordinary.map(d=>score(d,k))
  const prior=Math.max(k-1,0)
  const deals=ordinary.flatMap(d=>d.rows)
  const higher=deals.filter(x=>x.scores[k]>x.scores[prior]).length,lower=deals.filter(x=>x.scores[k]<x.scores[prior]).length
  const a=ordinary.filter(d=>d.mode===mode||mode==='Hard'&&d.mode==='Expert')
  tiers.push(clean({mode,target:100*levels[mode].target,n:deals.length,score:mean(series),p25:q(series,.25),p75:q(series,.75),
    ...diffByCity(ordinary,k,prior),higher,lower,improved:ordinary.filter(d=>score(d,k)>score(d,prior)).length,
    tied:ordinary.filter(d=>score(d,k)===score(d,prior)).length,declined:ordinary.filter(d=>score(d,k)<score(d,prior)).length,
    special:k<2?null:avg(special,k)}))
  if(a.length)bands.push(clean({assigned:mode,n:a.length,...asLevels(a)}))
  for(const [name,f] of [['Goes first',x=>!x.first],['Goes second',x=>!!x.first],['The High Roller',x=>!x.s],['The Dealer',x=>!!x.s]]){
    seats.push(clean({mode,name,score:mean(ordinary,d=>score(d,k,f))}))
  }
}
for(const id of ids){
  const a=ordinary.filter(d=>d.id===id)
  byRole.push(clean({name:who(id),n:a.length,assigned:a[0].mode==='Expert'?'Hard':a[0].mode,...asLevels(a)}))
}
for(const d of ordinary)ratings.push(clean({city:d.i,name:who(d.id),lead:cards[d.lead].name,slot:d.slot,signature:!!d.key,...asLevels([d])}))
// Cross-fit difficulty assignment: the other half never affects the rank.
// All three pilots share 16 deals within a half. Never regard those as
// 48 independent samples. Give the three strategies equal weight in ranking.
for(const [k,level] of modes.entries()){
  const records=[]
  for(const i of cities)for(const fold of [0,1]){
    const a=ordinary.filter(d=>d.i===i)
    const fit=x=>+(x.draw>=4)===fold
    const ranked=a.map(d=>{
      const training=mean(modes,(_,j)=>score(d,j,fit))
      return {...d,training,value:score(d,k,x=>!fit(x))}
    }).sort((x,y)=>x.training-y.training||x.slot-y.slot||x.id.localeCompare(y.id))
    const lower=Math.floor(ranked.length*k/3),upper=Math.floor(ranked.length*(k+1)/3)
    const band=ranked.slice(lower,upper)
    const choose=(group)=>{
      const j=Math.min(group.length-1,Math.floor((k+.5)*group.length/3))
      return group[j].value
    }
    const weight=ids.map(id=>{
      const all=ranked.filter(x=>x.id===id),signature=all.filter(x=>x.key),other=all.filter(x=>!x.key)
      const mix=f=>!other.length?f(signature):!signature.length?f(other):.65*f(signature)+.35*f(other)
      return {any:choose(all),mix:mix(choose),normal:mix(g=>mean(g,x=>x.value))}
    })
    records.push({i,fold,level,standardized:mean(ranked,d=>d.value),byRival:mean(weight,r=>r.any),signature:mean(weight,r=>r.mix),
      equal:mean(weight,r=>r.normal),city:mean(band,x=>x.value),quantity:band.length,identities:new Set(band.map(x=>x.id)).size,rank:mean(band,x=>x.training)})
  }
  for(const r of records)calibration.push(clean(r))
  const summary=Object.fromEntries(['standardized','byRival','signature','equal','city','quantity','identities','rank'].map(key=>[key,mean(records,r=>r[key])]))
  ladder.push(clean({level,...summary,target:100*levels[level].target,
    ...interval(cities.map(i=>mean(records.filter(r=>r.i===i),r=>r.city-r.standardized)))}))
}
const confirmed=[],flavor=[],preference=[],relative=[]
const fresh=cities.flatMap(i=>read('verify3-'+i))
assert.equal(fresh.length,14000)
for(const [m,mode] of modes.entries()){
  const band=fresh.filter(x=>x.mode===mode)
  for(const [key,set] of [['All',band]]){
    const starters=set.filter(x=>x.s<2),rivals=set.filter(x=>x.s===2)
    const rate=(a,f=()=>true)=>pct(a.filter(f),x=>x.score)
    confirmed.push(clean({mode,key,lists:set.length/40,identities:mean(cities,i=>new Set(set.filter(x=>x.i===i).map(x=>x.id)).size),
      starters:rate(starters),n:starters.length,roller:rate(starters,x=>x.s===0),dealer:rate(starters,x=>x.s===1),
      first:rate(starters,x=>!x.first),second:rate(starters,x=>x.first),rivals:rate(rivals),against:rivals.length,
      learned:pct(set,x=>x.estimate),min:Math.min(...cities.map(i=>rate(starters,x=>x.i===i))),max:Math.max(...cities.map(i=>rate(starters,x=>x.i===i)))}))
  }
}
for(const i of cities){
  const one=fresh.filter(x=>x.i===i)
  for(const mode of modes){
    const sets=one.filter(r=>r.mode===mode)
    relative.push(clean({i,mode,score:pct(sets.filter(x=>x.s<2),x=>x.score),rivals:pct(sets.filter(x=>x.s===2),x=>x.score)}))
  }
}
const preferenceTest=cities.map(i=>read('flavor-'+i))
const talk=preferenceTest.flatMap(x=>x[0]),replay=preferenceTest.flatMap(x=>x[1])
assert.equal(talk.length,boards.length)
assert.equal(replay.length,5760)
for(const [k,size] of [0,4,10].entries()){
  for(const kind of ['all','move','Ace','Equipment','Utility']){
    const a=talk.filter(x=>x[0]===kind||kind==='all'),previous=choices.find(x=>x.category===kind&&x.t===500)
    flavor.push(clean({size,kind,n:a.length,pair:k?pct(a,x=>x[k][0]):previous.pair,unanimous:k?pct(a,x=>x[k][1]):previous.unanimous}))
  }
  for(const [name,f] of [['Starters',x=>x.s<2],['Rivals',x=>x.s===2],...ids.map((id,j)=>[who(id),x=>x.s<2&&x.j===j])]){
    const a=replay.filter(f)
    const change=interval(cities.map(i=>pct(a.filter(x=>x.i===i),x=>x.points[k]-x.points[0])))
    preference.push(clean({size,name,n:a.length,rate:pct(a,x=>x.points[k]),...change}))
  }
}
const history=[],historyCities=[]
for(const elapsed of [50,100,300]){
  for(const i of cities){
    const a=ordinary.filter(r=>r.i===i)
    const entries=read('history-'+i).filter(v=>v.t<=elapsed+200)
    const ranked=a.map(d=>{
      let matches=0,points=0
      for(const v of entries){
        if(d.id===v.id&&d.slot===v.a){matches++;points+=v.score}
        if(d.id===v.other&&d.slot===v.b){matches++;points+=1-v.score}
      }
      return {...d,matches,estimate:(points+3)/(matches+6)}
    }).sort((a,b)=>a.estimate-b.estimate||a.slot-b.slot||a.id.localeCompare(b.id))
    for(const [k,mode] of modes.entries()){
      const pool=ranked.filter((x,j)=>Math.floor((j+.5)/ranked.length*3)===k)
      historyCities.push(clean({i,elapsed,mode,lists:pool.length,appearances:sum(pool.map(x=>x.matches)),score:mean(pool,r=>score(r,k)),
        n:pool.length*32,unseen:pool.filter(x=>!x.matches).length,below10:pool.filter(x=>x.matches<10).length}))
    }
  }
  for(const mode of modes){
    const set=historyCities.filter(x=>x.mode===mode&&x.elapsed===elapsed)
    history.push(clean({elapsed,mode,score:sum(set.map(x=>x.n*x.score))/sum(set.map(x=>x.n)),
      lists:sum(set.map(x=>x.lists)),appearances:sum(set.map(x=>x.appearances)),unseen:sum(set.map(x=>x.unseen)),
      below10:sum(set.map(x=>x.below10)),min:Math.min(...set.map(r=>r.score)),max:Math.max(...set.map(r=>r.score))}))
  }
}
const count={replayed:9600,boards:boards.length,safari:sa.length,funding:ab.length,sweep:ordinary.length*96+special.length*32,sharedGames:8*12*2*2,confirmation:fresh.length,preference:replay.length*2+8*12*2*2}
count.total=count.safari+count.funding+count.sweep+count.sharedGames+count.confirmation+count.preference
const data={count,history,historyCities,safari,parts,aces,against,specific,style,signature,choices,progress,tiers,bands,ladder,byRole,seats,confirmed,relative,flavor,preference}
console.log(count)
console.table(history)
console.table(confirmed)
console.table(flavor.filter(x=>x.kind==='all'))
console.table(preference.filter(x=>['Starters','Rivals'].includes(x.name)))
console.table(safari.filter(x=>x.key!=='Both'&&['regular','full','noAce'].includes(x.policy)))
if(!process.argv.includes('--summary')){
  fs.mkdirSync(out,{recursive:true})
  function csv(key,data){
    const line=a=>a.map(v=>typeof v==='string'?'"'+v.replaceAll('"','""')+'"':tidy(v)).join(',')
    fs.writeFileSync(out+key+'.csv',[line(Object.keys(data[0])),...data.map(row=>line(Object.values(row)))].join('\n')+'\n')
  }
  for(const [k,v] of Object.entries({...data,calibration,ratings}))if(Array.isArray(v))csv(k,v)
  fs.writeFileSync(out+'data.json',JSON.stringify(data,null,2))
  fs.writeFileSync(out+'REPORT.html',fs.readFileSync('sim/rival-audit.html','utf8').replace('/*DATA*/',()=>JSON.stringify(data)))
}
