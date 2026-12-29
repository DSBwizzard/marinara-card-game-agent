// Test a second way to build the two weakest First Message opponents.
// No card text changes. Keep the original rival lists as controls.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {battle} from './duel.mjs'
import {validDeck,foundation,setOf} from '../src/cards.js'
import {starter,strategies,regulars,deckFor} from '../src/decks.js'
import {controls} from './controls.mjs'
const opponents={...controls,...strategies}
const trials={
  F20:{ability:'Cross-Reference',variants:[
    {F04:-1,F15:-1,F17:-1,S1:3,GC1:-2,G6:2},
    {F04:-1,F15:-1,F17:-1,S1:3,GC1:-2,G6:2,FU2:-2,FU1:2,FG6:-2,G3:2,'♠':-2,'♣':2}]},
  F24:{ability:'Shared Moment',variants:[
    {H6:-2,H8:2,FU8:-2,E3:2,GH3:-2,GH2:2},
    {H6:-2,H8:2,FU8:-2,E3:2,GH3:-2,G6:2,FG7:-2,G3:2,F16:-1,H10:1,'♣':-2,'♥':2}]}
}
for(const [id,test] of Object.entries(trials)){
  const base=opponents[id].list
  test.results=[]
  for(const delta of [{},...test.variants]){
    const list={...base}
    for(const [key,n] of Object.entries(delta)){
      list[key]=(list[key]||0)+n
      if(!list[key])delete list[key]
    }
    assert.ok(validDeck(list)&&Object.keys(list).every(k=>setOf(k)===foundation))
    if(delta===test.variants[1])assert.deepEqual(deckFor(list),deckFor(regulars[id].list))
    const result={games:0,wins:[0,0],used:0,draws:0}
    for(const [i,opponent] of [starter,...Object.entries(opponents).filter(([k])=>k!==id).map(([,d])=>d.list)].entries()){
      for(let round=0;round<12;round++)for(const first of [0,1]){
        const {winner,log}=battle([list,opponent],998311+2*(i*12+round),first,undefined,true)
        result.games++
        if(winner===0)result.wins[first]++
        if(winner<0)result.draws++
        if(log.some(e=>e.side===0&&e.text.startsWith(test.ability+' · ')))result.used++
      }
    }
    test.results.push(result)
    console.log(id,result)
  }
}
writeFileSync(new URL('./partners.json',import.meta.url),JSON.stringify(trials,null,2)+'\n')
