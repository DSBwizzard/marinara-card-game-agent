// Compare matched schedules and both batches of starter games.
// Give every active, non-signature list its own independent test.
import fs from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {mechanics} from '../src/mechanics.js'
import {tastes} from './rival-habits.mjs'
import {opponents} from '../src/decks.js'

const read=(path,name)=>JSON.parse(fs.readFileSync(join(path,name+'.json')))
const sum=a=>a.reduce((s,x)=>s+x,0)
const mean=(a,f=x=>x)=>a.length?sum(a.map(f))/a.length:null
const pct=(a,f)=>a.length?100*mean(a,f):null
const round=x=>typeof x==='number'?+x.toFixed(2):x
const tidy=row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,round(v)]))
function alignment(d,profile){
  const ordinary=Object.entries(d.list).filter(([k])=>!mechanics[k].legendary&&mechanics[k].type!=='Ace')
  const matches=ordinary.filter(([k])=>profile.some(t=>mechanics[k].offers.includes(t)||mechanics[k].needs.includes(t)))
  return sum(matches.map(([,n])=>n))/sum(ordinary.map(([,n])=>n))
}
const gifts=new Set(Object.values(opponents).filter(o=>o.variant==='A'&&!mechanics[o.form].offers.includes('win')).map(o=>o.form))
export function compare({cities,base,dir,times,ids,summarize,csv}){
  const before=cities.map((city,i)=>{
    const life=read(base,'life-'+i),a=read(base,'probe-'+i),b=read(base,'repeat-'+i)
    assert.deepEqual(city.pairings,life.pairings)
    for(const t of times)for(const [j,p] of city.life[t].entries()){
      const q=life.life[t][j]
      assert.equal(p.id,q.id)
      assert.equal(p.games,q.games)
      if(!t)assert.deepEqual(p.decks,q.decks)
      const original=a.results[t][j].data
      original.push(...b.results[t][j].data)
      const project=({s,first,untouched,old})=>[s,first,untouched,old]
      assert.deepEqual(city.results[t][j].data.map(project),original.map(project))
    }
    return {...life,results:a.results}
  })
  const profiles=Object.fromEntries(before[0].life[0].map(p=>[p.id,Object.keys(tastes(p.decks)).slice(0,3)]))
  const tests=[]
  function study(t,group,model){
    const players=group.flatMap(c=>c.life[t])
    const decks=players.flatMap(p=>p.decks.filter(d=>!d.key).map(d=>({...d,id:p.id})))
    const holdout=t<25?[]:group.flatMap((c,i)=>{
      const sample=read(dir,'check-'+model+'-'+t+'-'+i)
      assert.deepEqual(sample.map(r=>[r.id,r.lead]),c.life[t].flatMap(p=>p.decks.filter(d=>!d.key).map(d=>[p.id,d.lead])))
      for(const r of sample){
        assert.equal(r.results.length,16)
        for(const s of [0,1])for(const first of [0,1])assert.equal(r.results.filter(x=>x.s===s&&x.first===first).length,4)
      }
      return sample.flatMap(r=>r.results)
    })
    const summary=summarize(t,null,group)
    const row=tidy({model,duels:t,active:decks.length,retired:sum(players.map(p=>p.archive?.length||0)),
      adopted:sum(players.map(p=>p.edits)),connected:sum(players.map(p=>p.pairedEdits||0)),
      pending:players.filter(p=>p.decks.every(d=>d.key)).length,
      gifts:decks.filter(d=>gifts.has(d.lead)).length,giftShare:pct(decks,d=>+gifts.has(d.lead)),
      fit:pct(decks,d=>alignment(d,profiles[d.id])),
      shuffled:pct(decks,d=>mean(ids.filter(k=>k!==d.id),k=>alignment(d,profiles[k]))),
      signature:t?100-summary.recentOther:null,leaders:summary.recentLeaders,
      usual:summary.actual,games:holdout.length,equal:pct(holdout,x=>x.value),
      roller:pct(holdout.filter(x=>x.s===0),x=>x.value),dealer:pct(holdout.filter(x=>x.s===1),x=>x.value)})
    tests.push(row)
    return row
  }
  const paired=times.map(t=>[study(t,before,'base'),study(t,cities,'habits')])
  const byRival=ids.map(id=>times.map(t=>summarize(t,id,before)))
  const prior=times.map(t=>summarize(t,null,before))
  const effects={
    singleDraw:'drawing one',multiDraw:'drawing several',protect:'protection',swap:'switching',empower:'Empowered',
    mill:'milling',enemyBench:'opposing reserves',partnerMill:'partner mills',discardThisTurn:'discarding this turn',
    searchCharacter:'finding Characters',discardGear:'discarding Equipment',distinctBench:'different Bench names',
    gear:'Equipment',benchGear:'equipping reserves',injury:'injured allies',heal:'healing',healBoth:'healing both allies',
    wideAttack:'hitting both opponents',negative:'negative effects',discardAce:'discarded Aces',spendAce:'spending Aces',
    discardCharacter:'discarded Characters',enemyGear:'opposing Equipment'
  }
  const flavor=ids.map((id,j)=>{
    function group(cities){
      const ps=cities.map(c=>c.life[200][j])
      const drafts=ps.flatMap(p=>p.decks.filter(d=>!d.key))
      return {n:drafts.length,fit:pct(drafts,d=>alignment(d,profiles[id]))}
    }
    const a=group(before),b=group(cities)
    const ps=cities.map(c=>c.life[200][j])
    return tidy({rival:byRival[j][0].rival,effects:profiles[id].map(k=>effects[k]||k).join(', '),
      oldSize:a.n,newSize:b.n,before:a.fit,now:b.fit,retired:sum(ps.map(p=>p.archive.length)),
      pairEdits:sum(ps.map(p=>p.pairedEdits)),edits:sum(ps.map(p=>p.edits))})
  })
  csv('preferences',flavor)
  const outcome=times.map(t=>{
    const delta=cities.map((c,i)=>summarize(t,null,[c]).actual-summarize(t,null,[before[i]]).actual)
    const mid=mean(delta),range=2.365*Math.sqrt(sum(delta.map(x=>(x-mid)**2))/7/8)
    return tidy({duels:t,difference:mid,min:Math.min(...delta),max:Math.max(...delta),lower:mid-range,upper:mid+range,
      positive:delta.filter(x=>x>0).length})
  })
  csv('comparison',tests)
  csv('matched-cities',outcome)
  csv('original-rivals',byRival.flat())
  return {paired,prior,byRival,profiles,flavor,outcome,holdout:sum(tests.map(x=>x.games))}
}
