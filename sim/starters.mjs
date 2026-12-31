import {battle} from '../src/sparring.js'
import {strategies,starter,houseEdge,regulars} from '../src/decks.js'
import {validDeck,cards} from '../src/cards.js'
import {think} from '../src/mari.js'
import {perform,mariOpening} from '../src/duel.js'
import {change} from '../src/deck-swap.js'
const duo=strategies.M3A.list, club=strategies.M3B.list
const soloM=change(duo,'RQ','D4',3), soloR=change(duo,'M3','S9',3)
const decks={duo,soloM,soloR,neither:change(soloM,'M3','S9',3),club,clubControl:change(club,'M3C','D4',3),dealer:houseEdge,roller:starter}
// Matched seeds and starting orders. Replace each half with three copies
// of a same-suit attacker without changing the other 57 slots. Keep the
// opponent's normal encounter rules, including Golden A's prize condition.
const N=Number(process.argv[2]||100),offset=Number(process.argv[3]||1)
const set=process.argv[5]||'first'
const field=set==='mari'?Object.entries(strategies):Object.entries(regulars).filter(([id])=>id!=='L1')
function trial(deck,targets){
  if(!validDeck(deck))throw Error('size')
  const report={games:0,wins:0,ties:0,first:0,second:0,together:0,souvenir:0,review:0,member:0,appeared:0,by:{}}
  for(const [index,[id,rival]] of targets.entries()){
    let wins=0
    for(let k=offset;k<N+offset;k++)for(const first of [0,1]){
      const seed=Math.imul((k+index*50000)*2+1,0x9e3779b1)>>>0
      const used=new Set()
      function commit(g,a){
        if(g.side===0)used.add(a.type)
        perform(g,a)
        const row=g.players[0].b.slice(0,2).map(c=>c?.key)
        if(row.includes('M3')&&row.includes('RQ'))used.add('together')
        if(['M3','RQ','M3C','DL','L1'].some(k=>row.includes(k)))used.add('appeared')
      }
      const b=battle([deck,rival.list],seed,first,think,false,false,mariOpening,commit)
      report.games++
      if(b.winner===0){wins++;report.wins++;report[first?'second':'first']++}
      if(b.winner<0)report.ties++
      for(const key of ['together','souvenir','review','member','appeared'])report[key]+=Number(used.has(key))
    }
    report.by[id]=wins
  }
  return report
}
for(const [name,d] of Object.entries(decks))if(!process.argv[4]||process.argv[4].split(',').includes(name))console.log(JSON.stringify({set,name,...trial(d,field)}))
if(!process.argv[4]||process.argv[4]==='mirror')console.log(JSON.stringify({set,name:'mirror',...trial(houseEdge,[['roller',{list:starter}]])}))
