// Standalone, seeded collection simulation. No saves, providers, or packaged data.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {cards,foundation,expansion,setOf} from '../src/cards.js'
import editions from '../src/full-art.json' with {type:'json'}
import {rarity,hasFullArt,price} from '../src/rarity.js'
import {starter,strategies,regulars} from '../src/decks.js'

const trials=10000,seed=250030
function rng(state){
  return ()=>{
    state=(state+0x6D2B79F5)>>>0
    let t=Math.imul(state^(state>>>15),state|1)
    t^=t+Math.imul(t^(t>>>7),t|61)
    return ((t^(t>>>14))>>>0)/4294967296
  }
}
const scenarios=[
  {set:foundation,target:'L1',ids:Object.keys(regulars),tiers:[6,8,8,8]},
  {set:expansion,target:'M3',ids:Object.keys(strategies),tiers:[15,5,5,5]}
]
// Measure the actual set lists and booster without mutating the print registry.
for(const s of scenarios){
  s.legends=Object.keys(cards).filter(k=>setOf(k)===s.set&&cards[k].legendary)
  s.eligible=Object.values(editions[s.set]).flat()
  assert.equal(new Set(s.eligible).size,30)
  assert.ok(s.legends.includes(s.target)&&s.legends.every(k=>s.eligible.includes(k)))
  assert.deepEqual(['Legendary','Rare','Uncommon','Common'].map(t=>s.eligible.filter(k=>rarity(k)===t).length),s.tiers)
  assert.deepEqual(Object.keys(cards).filter(k=>setOf(k)===s.set&&hasFullArt(k)).sort(),s.eligible.slice().sort())
}
const {booster}=await import('../src/booster.js')
const {collection,recordResult,dustExtras,craft,canCraft,winDust,lossDust}=await import('../src/collection.js')

function odds(s){
  // Sweep the current one-percent intervals of both rolls, then every possible
  // Legendary index. A high roll for another rarity cannot produce this target.
  let any=0,both=0
  for(let i=0;i<100;i++)for(let j=0;j<100;j++){
    const rolls=[(i+.5)/100,(j+.5)/100]
    const {full,pack}=booster(s.set,()=>rolls.shift()??.5)
    if(!full)continue
    any++
    assert.ok(s.eligible.includes(full)&&pack.includes(full))
    if(cards[full].legendary){
      assert.equal(full,pack[4])
      both++
      for(const [index,key] of s.legends.entries()){
        const draw=[(i+.5)/100,(j+.5)/100,(index+.5)/s.legends.length]
        assert.equal(booster(s.set,()=>draw.shift()??.4).full,key)
      }
    }
  }
  assert.equal(any,500)
  assert.equal(both,25)
  const pack=both/10000/s.legends.length
  const win=1-(1-pack)**2
  const quantile=q=>Math.ceil(Math.log1p(-q)/Math.log1p(-win))
  const at=n=>1-(1-win)**n
  // Check the rates against a large direct sample of real five-card packs.
  const random=rng(seed+s.legends.length),packs=1000000
  let hit=0,legendary=0,fullArt=0
  for(let i=0;i<packs;i++){
    const {full}=booster(s.set,random)
    if(full)fullArt++
    if(full&&cards[full].legendary)legendary++
    if(full===s.target)hit++
  }
  return {pack,win,averagePacks:1/pack,averageWins:1/win,medianWins:quantile(.5),p90Wins:quantile(.9),
    at22:at(22),at50:at(50),at100:at(100),sample:{packs,fullArt,legendary,hit}}
}

function summary(samples){
  const sorted=samples.map(x=>x.games).sort((a,b)=>a-b)
  const q=p=>sorted[Math.ceil(sorted.length*p)-1]
  return {mean:sorted.reduce((s,x)=>s+x,0)/samples.length,p10:q(.1),median:q(.5),p90:q(.9),
    wins:samples.reduce((s,x)=>s+x.wins,0)/samples.length,
    pulls:samples.filter(x=>x.pull).length}
}

function run(s,rate){
  const regular=[],extras=[],income=[]
  const cost=price(s.target,true).craft
  // Match outcomes and each set's pack rolls use separate random streams.
  // Paired saving strategies see identical opponents, duels and cards.
  const match=rng(seed+rate),pack=rng(seed+rate+s.legends.length)
  for(let i=0;i<trials;i++){
    const state=collection({free:false,wins:{}})
    let games=0,wins=0,paid=0,fromPacks=false,finish=false
    while(paid<cost){
      const winner=match()<rate/100?0:1
      const list=s.ids[wins%s.ids.length]
      paid+=recordResult(state,{list,playerDeck:starter,result:{winner}},pack)
      games++
      if(!winner){
        wins++
        assert.equal(state.last.packs.length,2)
        if(state.last.fullArt.includes(s.target)&&!fromPacks){
          fromPacks={games,wins,pull:true}
        }
        if(!finish)dustExtras(state)
      }
      if(!finish&&(fromPacks||canCraft(state,s.target,true))){
        finish=fromPacks||{games,wins,pull:false}
        // Check that a craft really delivers the target at the quoted price
        // without affecting the ongoing match stream for the other strategy.
        if(!fromPacks){
          const test={...state,copies:{...state.copies},fullArt:{...state.fullArt}}
          craft(test,s.target,true)
          assert.equal(test.fullArt[s.target],1)
          assert.equal(state.dust-test.dust,cost)
        }
        extras.push(finish)
      }
    }
    assert.ok(finish)
    assert.equal(paid,wins*winDust+(games-wins)*lossDust)
    income.push({games,wins})
    if(!fromPacks){
      state.dust=paid
      craft(state,s.target,true)
      assert.equal(state.fullArt[s.target],1)
    }
    regular.push(fromPacks||{games,wins,pull:false})
  }
  return {rate,income:summary(income),save:summary(regular),extras:summary(extras)}
}
const results=scenarios.map(s=>{
  const pull=odds(s)
  const runs=[30,50,70,100].map(rate=>run(s,rate))
  const result={set:s.set,target:s.target,name:cards[s.target].name,eligible:s.eligible,
    legendary:s.legends.length,craft:price(s.target,true).craft,pull,runs}
  console.log(s.set,pull)
  console.table(runs.map(({rate,income,save,extras})=>({rate,dust:income.median,save:save.median,
    medianExtras:extras.median,p10:extras.p10,p90:extras.p90,pulls:extras.pulls})))
  return result
})
const dir='output/battles/seven-maris/full-art-chase/'
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'results.json',JSON.stringify({seed,trials,winDust,lossDust,results},null,2)+'\n')
