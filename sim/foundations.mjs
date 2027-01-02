import {battle} from '../src/sparring.js'
import {opponents,starter,houseEdge} from '../src/decks.js'
import {generate} from '../src/random-deck.js'
import {cards,validDeck,setOf,setNames,suits} from '../src/cards.js'
import {auditDeck} from '../src/activation.js'
import {stream} from '../src/residents.js'
import assert from 'node:assert/strict'
const [cycles='3',base='71',mode='all']=process.argv.slice(2)
const drafts=new Map()
const entries=Object.entries(opponents).map(([id,d])=>[id,d.list])
entries.push(['roller',starter],['house',houseEdge])
const rng=stream(Number(base))
for(const [lead,c] of Object.entries(cards))if(c.legendary&&!Object.values(opponents).some(d=>d.form===lead)){
  const available=Object.fromEntries(Object.keys(cards).filter(k=>suits.includes(k)||setOf(lead)===setNames[2]||setOf(k)===setOf(lead)).map(k=>[k,60]))
  const lists=Array.from({length:Number(cycles)},(_,round)=>{
    const {list}=generate({lead,seed:(Number(base)+round*7759)>>>0,available})
    assert(validDeck(list)&&!auditDeck(list).missing.length,'Unsupported '+lead)
    return list
  })
  drafts.set('draft-'+lead,lists)
  entries.push(['draft-'+lead,lists[0]])
}
const rows=entries.map(([id,list])=>{
  assert(validDeck(list),id)
  return {id,first:0,second:0,games:0,turns:0,early:0,missing:auditDeck(list).missing.length}
})
const used=new Set(),ends={}
function game(i,j,a,b){
  const seed=((rng()*2**32)>>>0|1)>>>0
  for(const first of [0,1]){
    const {winner,end,turns,sides}=battle([a,b],seed,first)
    ends[end]=(ends[end]||0)+1
    for(const [s,idx] of [i,j].entries()){
      const r=rows[idx]
      if(!r)continue
      r.games++
      r.turns+=turns
      if(turns<=5)r.early++
      if(s===winner)r[s===first?'first':'second']++
      for(const k of sides[s].plays)used.add(k)
    }
  }
}
const pieces=Number(process.argv[5]||1),part=Number(process.argv[6]||0)
for(let n=0;n<Number(cycles);n++){
  for(const [i,[id,a]] of entries.entries()){
    for(const [j,[other,b]] of entries.entries()){
      if(j<=i||mode==='starters'&&!(id==='roller'&&other==='house'))continue
      if((i*entries.length+j+n)%pieces!==part){rng();continue}
      game(i,j,drafts.get(id)?.[n]??a,drafts.get(other)?.[n]??b)
    }
  }
}
if(pieces>1){
  const {writeFileSync}=await import('node:fs')
  writeFileSync('.playtest/table-'+part+'.json',JSON.stringify({rows,ends,used:[...used]}))
  process.exit(0)
}
for(const r of rows){
  if(!r.games)continue
  console.log(r.id.padEnd(12),...[(r.first+r.second)*100/r.games,r.first*200/r.games,r.second*200/r.games,r.turns/r.games].map(v=>v.toFixed(1).padStart(5)),r.games,r.early,r.missing)
}
console.log(ends,'Distinct cards played',used.size)
