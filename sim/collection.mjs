// Deterministic reward pacing. No profile, UI, game actions or real saves.
import {collection,dustExtras,owned,recordResult} from '../src/collection.js'
import {rarity,price} from '../src/rarity.js'
import {cards,foundation,expansion,setOf,limit} from '../src/cards.js'
import {starter,strategies,regulars} from '../src/decks.js'

const runs=500,checks=[1,5,10,15,20,25,30,40,50]
let seed=198833
function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return seed/4294967296
}
for(const set of [foundation,expansion]){
  const keys=Object.keys(cards).filter(k=>setOf(k)===set&&cards[k].type!=='Ace')
  const ids=Object.keys(set===foundation?regulars:strategies)
  const rows=checks.map(wins=>({wins,names:0,full:0,dust:0}))
  const rates={Uncommon:0,Rare:0,Legendary:0,fullArt:0,fullLegend:0}
  const count=runs*checks.at(-1)*2
  let saved=0,afford=0
  for(let i=0;i<runs;i++){
    const state=collection()
    state.free=false
    for(let n=1;n<=checks.at(-1);n++){
      recordResult(state,{list:ids[(n-1)%ids.length],playerDeck:starter,result:{winner:0}},random)
      for(const pack of state.last.packs)rates[rarity(pack[4])]++
      for(const k of state.last.fullArt)if(k){
        rates.fullArt++
        if(cards[k].legendary)rates.fullLegend++
      }
      dustExtras(state)
      const row=rows[checks.indexOf(n)]
      if(row){
        row.names+=keys.filter(k=>owned(state,k)>0).length
        row.full+=keys.filter(k=>owned(state,k)>=limit(k)).length
        row.dust+=state.dust
      }
    }
    if(state.dust>=1600)saved++
    if(keys.reduce((sum,k)=>sum+(owned(state,k)?0:price(k).craft),0)<=state.dust)afford++
  }
  const mean=n=>+(n/runs).toFixed(1)
  console.log(set,keys.length,'non-Aces.',count,'packs',rates)
  console.log('After 50 wins,',saved,'of',runs,'could craft a Legendary and',afford,'could afford every missing name.')
  console.table(rows.map(({wins,names,full,dust})=>({wins,names:mean(names),full:mean(full),dust:mean(dust)})))
}

// Estimate time to save at a 50% win rate. Retry after a loss and alternate
// sets after each victory. Each goal is an independent spending choice.
const goals={legendary:price('RQ').craft,fullArtLegendary:price('M1',true).craft}
const targets={legendary:[],fullArtLegendary:[],M3A:[],M4A:[],M4B:[],M5A:[]}
const first=Object.keys(regulars),mari=Object.keys(strategies)
for(let i=0;i<runs;i++){
  const state=collection()
  state.free=false
  const remaining=new Set(Object.keys(targets))
  for(let games=1,wins=0;remaining.size;games++){
    const cycle=Math.floor(wins/2)
    const id=wins%2?mari[cycle%mari.length]:first[cycle%first.length]
    const winner=random()<.5?0:1
    recordResult(state,{list:id,playerDeck:starter,result:{winner}},random)
    if(winner===0){wins++;dustExtras(state)}
    for(const target of remaining){
      const cost=goals[target]??Object.entries(strategies[target].list).reduce((sum,[k,qty])=>
        sum+Math.max(0,qty-owned(state,k))*(price(k)?.craft||0),0)
      if(cost>state.dust)continue
      targets[target].push(games)
      remaining.delete(target)
    }
  }
}
console.log('Completed games to afford each goal at a 50% win rate')
for(const [id,values] of Object.entries(targets)){
  values.sort((a,b)=>a-b)
  console.log(id,'median',values[runs/2],'middle 80%',values[runs/10],values[9*runs/10])
}
