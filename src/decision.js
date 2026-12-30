import {cards} from './cards.js'
import {legal,perform,damage,moveFor,actives} from './duel.js'

// Called only on a disposable public projection. The opponent gets to use
// attached Aces and visible moves. We never give them a guess at a hidden card.
export function replyRisk(board,depth,decide,rank){
  const us=board.side
  function resolve(move){
    perform(board,move)
    while(board.choice&&!board.result)perform(board,decide(board,legal(board)))
  }
  resolve({type:'end'})
  while(board.phase==='promote'&&!board.result){
    const moves=legal(board),row=board.players[board.side].b
    resolve(moves.sort((a,b)=>rank(row[b.from])-rank(row[a.from]))[0])
  }
  let risk=0
  for(let i=0;i<depth&&!board.result;i++){
    if(!['prep','action'].includes(board.phase))break
    let best,high=0
    for(const a of legal(board)){
      if(a.type!=='move')continue
      const m=moveFor(board,a).move
      if(!m.amount)continue
      const p=board.players[us]
      let cost=0
      for(const to of m.each?[0,1]:[a.to]){
        const target=p.b[to]
        if(!target)continue
        const d=damage(board,a.from,a.n,to,a.borrow)
        const ko=d>=target.hp&&!cards[target.gear]?.survive
        cost+=Math.min(target.hp,d)+(ko?65+rank(target)*.25:0)
      }
      if(cost>high){high=cost;best=a}
    }
    if(!best)break
    risk+=high
    resolve(best)
    if(!actives(board.players[us]).length)break
  }
  if(board.result)return board.result.winner===us?-500:board.result.winner===1-us?500:0
  return Math.min(120,risk*.36)
}
