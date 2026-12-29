// A temporary guest is registered in this isolated Node process for battles.
// Neither the browser preview nor a live game profile is used.
import assert from 'node:assert/strict'
import {cards,validDeck,foundation,setOf} from '../src/cards.js'
import {opponents} from '../src/decks.js'
import {guest,guestPool} from './guest.mjs'
import {mechanics,describe} from '../src/mechanics.js'
import {generate} from '../src/random-deck.js'
import {battle} from './duel.mjs'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'

const snapshot=JSON.stringify(opponents)
const book={...mechanics,[guest.key]:{...describe(guest),set:'Example'}}
const timings=[],checks=[]
assert.ok(!cards[guest.key])
cards[guest.key]=guest
try{
  const field=Object.values(opponents)
  for(const [i,{form,variant}] of [...field,{form:guest.key,variant:'example'}].entries()){
    const test=variant==='example',lists=new Set()
    const row={leader:form,drafts:0,distinct:0,duels:0,firstWins:0,secondWins:0,draws:0,warnings:0}
    for(let seed=1;seed<=40;seed++){
      const config=test?{book,lead:form,seed,available:guestPool}:
        {lead:form,seed,baseOnly:!variant}
      const start=performance.now()
      const {list,warnings}=generate(config)
      timings.push(performance.now()-start)
      assert.ok(validDeck(list)&&list[form])
      if(!variant)assert.ok(Object.keys(list).every(k=>setOf(k)===foundation))
      if(test)for(const [k,n] of Object.entries(list))if(cards[k].type!=='Ace')assert.ok(n<=config.available[k])
      row.drafts++
      if(warnings.length)row.warnings++
      lists.add(JSON.stringify(Object.entries(list).sort()))
      if(seed>8)continue
      const opponent=field[(i+seed*5)%field.length].list,seat=seed%2
      for(const first of [0,1]){
        const r=battle(seat?[opponent,list]:[list,opponent],170003+(i*40+seed)*2,first^seat,seed>4?foil:think)
        row.duels++
        if(r.winner===seat)row[first?'secondWins':'firstWins']++
        if(r.winner<0)row.draws++
      }
    }
    row.distinct=lists.size
    checks.push(row)
  }
}finally{delete cards[guest.key]}
assert.equal(JSON.stringify(opponents),snapshot)
assert.equal(Object.keys(cards).length,250)
timings.sort((a,b)=>a-b)
const summary={drafts:timings.length,distinct:checks.reduce((n,c)=>n+c.distinct,0),
  duels:checks.reduce((n,c)=>n+c.duels,0),localMedianMs:+timings[500].toFixed(2),localP95Ms:+timings[950].toFixed(2)}
mkdirSync('output/battles/generator',{recursive:true})
writeFileSync('output/battles/generator/random.json',JSON.stringify({summary,checks},null,2)+'\n')
console.log(summary)
