// Experimental lists live only in this audit. Preserve card order so that
// replacing one copy cannot change the shuffle of unrelated cards.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {battle} from './duel.mjs'
import {cards,validDeck,foundation,setOf} from '../src/cards.js'
import {firstMessage} from '../src/sets.js'
import {strategies,starter} from '../src/decks.js'
import {controls as regulars} from './controls.mjs'

const swaps={
  M1A:['S8','F05',2],M1B:['S8','F02',2],M1C:['ES1','FU4',1],
  M2A:['H3','F23',1],M2B:['D3','F09',2],M2C:['D9','F10',2],
  M3A:['E1','FU1',1],M3B:['S5','F03',2],M3C:['S2','F08',1],
  M4A:['EH4','FU8',1],M4B:['S7','F15',1],M4C:['C6','F21',1],
  M5A:['C5','F14',1],M5B:['H1','F07',2],M5C:['C7','F16',1],
  M6A:['E7','FU7',2],M6B:['D5','F27',1],M6C:['C1','F13',1]
}
const deals=16
assert.deepEqual(Object.keys(swaps).sort(),Object.keys(strategies).sort())
const results={deals,games:0,trials:{},leaders:{}}
for(const [id,d] of Object.entries(regulars)){
  results.leaders[id]={matches:0,wins:[0,0],led:0,starter:[0,0],starterDraws:0}
  for(let deal=0;deal<deals;deal++)for(const first of [0,1]){
    const {winner}=battle([starter,d.list],21971+deal*2,first)
    if(winner===0)results.leaders[id].starter[first]++
    if(winner<0)results.leaders[id].starterDraws++
    results.games++
  }
}
for(const [id,[out,add,n]] of Object.entries(swaps)){
  const original=strategies[id].list
  assert.ok(firstMessage[add]&&!original[add]&&setOf(out)===foundation)
  assert.equal(cards[out].type,cards[add].type)
  const trial=Object.fromEntries(Object.entries(original).flatMap(([k,v])=>
    k!==out?[[k,v]]:v===n?[[add,n]]:[[k,v-n],[add,n]]))
  assert.ok(validDeck(trial)&&validDeck(original))
  const row=results.trials[id]={out,add,n,games:0,wins:[[0,0],[0,0]],draws:[0,0],appeared:0}
  for(const [i,[key,rival]] of Object.entries(regulars).entries()){
    const leader=results.leaders[key]
    for(let r=0;r<deals;r++)for(const first of [0,1]){
      const seed=61171+2*(i*deals+r)
      for(const [j,list] of [original,trial].entries()){
        const {winner,sides}=battle([list,rival.list],seed,first)
        if(winner===0)row.wins[j][first]++
        if(winner<0)row.draws[j]++
        if(j===1){
          if(sides[0].plays.includes(add))row.appeared++
        }else{
          leader.matches++
          if(winner===1)leader.wins[1-first]++
          if(sides[1].front.includes(key))leader.led++
        }
        results.games++
      }
      row.games++
    }
  }
  console.log(id,add,row.wins.flat(),row.appeared)
}
writeFileSync(new URL('./foundations.json',import.meta.url),JSON.stringify(results,null,2)+'\n')
console.log(results.games,'games verified')
