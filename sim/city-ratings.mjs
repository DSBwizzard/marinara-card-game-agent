// Cross-check the live pilot on the eight frozen study cities. Each ordinary
// deck faces both starters in both orders, with no training between matches.
import {read,roster,brains,cities} from './rival-audit.mjs'
import {ratings,stream,population,special} from '../src/residents.js'
import {starter,houseEdge,opponents} from '../src/decks.js'
import {seat,levelName} from '../src/encounter.js'
import {policy} from '../src/learning.js'
import {think} from '../src/mari.js'
import {battle} from '../src/sparring.js'
const totals={Easy:[0,0],Medium:[0,0],Hard:[0,0]}
const rng=stream(419728)
for(const i of cities){
  const book=brains(i),people=population(i)
  for(const {id,decks} of roster(i)){
    people[id].decks=decks
    people[id].brain=book[id]
  }
  for(const event of read('history-'+i)){
    const {id,other,a,b,score}=event
    for(const [d,points] of [[people[id].decks[a],score],[people[other].decks[b],1-score]]){
      d.rated=(d.rated||0)+1
      d.points=(d.points||0)+points
    }
  }
  const mode=ratings(people)
  for(const p of Object.values(people)){
    const pilot=policy(p,'player')
    for(const d of p.decks){
      if(special(d))continue
      const seed=(Math.floor(rng()*4294967296)|1)>>>0
      const level=mode.get(d),out=totals[levelName(level)]
      for(const list of [starter,houseEdge])for(const first of [0,1]){
        const result=battle([list,d.list],seed,first,g=>g.side?pilot(g):think(g),false,false,undefined,undefined,
          [seat(),seat(opponents[d.key],level)])
        out[0]+=result.winner===1?1:result.winner<0?.5:0
        out[1]++
      }
    }
  }
}
console.log(totals)
