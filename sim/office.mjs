// Matched deals isolate Office A's two revised cards. The last list is a
// deckbuilding check only. It preserves the new cards and the Clerks.
import {cards,validDeck} from '../src/cards.js'
import {earlierPrints} from '../src/sets.js'
import {beforeReview as opponents} from './before-review.mjs'
import {starter,previousLists,lastOriginalRules} from '../src/decks.js'
import {think} from '../src/mari.js'
import {battle} from './duel.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Keep the three-copy Paid Holiday control and its original equipment policy.
const original=previousLists.M2A
const pilot=g=>{g.previousList=true;return think(g)}
const alternative={...original,P2AU:1,E3:2}
assert.ok(validDeck(alternative)&&!original.E3)
const current={P2AU:cards.P2AU,P2A2:cards.P2A2}
const results={}
for(const [label,holiday,server,deck] of [
  ['previous',0,0,original],['server only',0,1,original],['holiday only',1,0,original],
  ['current',1,1,original],['two Rotate',1,1,alternative]
]){
  cards.P2AU=(holiday?current:earlierPrints).P2AU
  cards.P2A2=(server?current:earlierPrints).P2A2
  const row=results[label]={games:0,wins:[0,0],holiday:0,draws:0}
  for(const [i,[id,d]] of Object.entries({Starter:{list:starter},...opponents}).entries()){
    if(id==='M2A')continue
    for(let r=0;r<16;r++)for(const first of [0,1]){
      const seat=r%2
      const other=lastOriginalRules[id]===5?previousLists[id]:d.list
      const {winner,sides}=battle(seat?[other,deck]:[deck,other],194831+2*(i*64+r),first^seat,pilot)
      row.games++
      if(winner===seat)row.wins[first]++
      if(winner<0)row.draws++
      if(sides[seat].plays.includes('P2AU'))row.holiday++
    }
  }
  console.log(label,row)
}
writeFileSync(new URL('office.json',import.meta.url),JSON.stringify(results,null,2)+'\n')
