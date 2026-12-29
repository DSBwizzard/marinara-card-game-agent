// A fresh set of deals. Count actual ability resolutions, including draws
// that followed knockouts. Swaps here do not affect the shipped opponents.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {validDeck} from '../src/cards.js'
import {strategies} from '../src/decks.js'
import {controls as regulars} from './controls.mjs'
import {battle} from './duel.mjs'
const experiments={
  F19:['S1','F01','Close-Up'],F20:['EC1','EC4','Cross-Reference'],
  F22:['E1','E4','Call Forwarding'],F24:['GH3','FG4','Shared Moment'],
  F26:['E7','EC5','Check Out']
}
const results={}
for(const [id,[remove,add,ability]] of Object.entries(experiments)){
  const base=regulars[id].list
  assert.ok(!base[add]&&base[remove]>=2)
  const modified=Object.fromEntries(Object.entries(base).flatMap(([k,n])=>
    k!==remove?[[k,n]]:n===2?[[add,2]]:[[k,n-2],[add,2]]))
  assert.ok(validDeck(modified))
  const row=results[id]={remove,add,ability,games:0,wins:[[0,0],[0,0]],used:[0,0],draws:[0,0]}
  for(const [i,mari] of Object.values(strategies).entries()){
    for(let d=0;d<12;d++)for(const first of [0,1]){
      for(const [j,list] of [base,modified].entries()){
        const seed=551203+2*(12*i+d)
        const {winner,log}=battle([list,mari.list],seed,first,undefined,true)
        if(winner===0)row.wins[j][first]++
        if(winner<0)row.draws[j]++
        if(log.some(e=>e.side===0&&e.text.startsWith(ability+' · ')&&!e.text.includes('No legal target')))row.used[j]++
      }
      row.games++
    }
  }
  console.log(id,row.wins,row.used)
}
writeFileSync(new URL('./role-trials.json',import.meta.url),JSON.stringify(results,null,2)+'\n')
