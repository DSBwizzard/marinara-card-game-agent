// Paired counterfactual. Use the recorded live games, replaying the same
// deal, seats, bot and order with only Safari A's bonus changed.
import assert from 'node:assert/strict'
import {field,samples} from './summary.mjs'
import {field as current} from './field.mjs'
import {battle} from './duel.mjs'
import {cards} from '../src/cards.js'

assert.deepEqual(field,current)
const move=cards.M5.moves[1]
assert.equal(move.effect,'expedition')
const rows=samples('M5A')
const totals=['first','second'].map(order=>({order,games:0,distinct:0,all:0,changed:0}))
try{
  move.effect='camp'
  for(const {a,b,seed,games} of rows){
    const side=a==='M5A'?0:1
    for(const {first,winner} of games){
      const old=battle([field[a].list,field[b].list],seed,first)
      const t=totals[side===first?0:1]
      t.games++
      if(winner===side)t.distinct++
      if(old.winner===side)t.all++
      if(old.winner!==winner)t.changed++
    }
  }
}finally{
  move.effect='expedition'
}
console.table(totals)
