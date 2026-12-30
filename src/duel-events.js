// Observe the real resolver only while the table is committing an action.
// Restoring a saved duel can rebuild its last turn without a new save format.
const observers=new WeakMap()
export function effect(g,kind,fields){
  observers.get(g)?.(kind,fields)
}
// Simulations can count committed effects without allocating replay frames.
export function observeEffects(g,collect,run){
  const previous=observers.get(g)
  observers.set(g,collect)
  try{return run()}finally{
    if(previous)observers.set(g,previous)
    else observers.delete(g)
  }
}
function position(g,u){
  for(const [side,p] of g.players.entries()){
    const i=p.b.indexOf(u)
    if(i!==-1)return side+'-'+i
  }
}
function publicTable(g){
  const {turn,turnSide,side,phase,list}=g
  return {turn,turnSide,side,phase,list,seats:g.seats,spent:[...g.spent],bet:g.bet&&{...g.bet},
    players:g.players.map((p,s)=>({
      deck:{length:p.deck.length},prizes:{length:p.prizes.length},
      discard:p.discard.slice(),hand:s?{length:p.hand.length}:p.hand.slice(),revealed:!!p.revealed,
      b:p.b.map(u=>!u||s&&!turn?null:{
        id:u.id,key:u.key,gear:u.gear,hp:Math.max(0,u.hp),status:[...u.status],
        energy:[...u.energy],files:u.files,cheers:u.cheers
      })
    }))}
}

export function recordAction(g,a,perform){
  if(!g.turn&&a.type!=='ready'){ perform(g,a); return }
  const before=publicTable(g),events=[]
  const collect=(kind,{unit,...fields})=>{
    const side=fields.side??g.side
    const at=unit?position(g,unit):fields.at
    const last=events.at(-1)
    const frame=publicTable(g)
    // Independent targets share an impact. Repeated hits on one card keep
    // their order, even if an attack eventually deals zero damage.
    if(['damage','heal','condition','ko'].includes(kind)){
      const item={...fields,at}
      if(last?.kind===kind&&!last.items.some(x=>x.at===at)&&last.items[0].tag===fields.tag){
        last.items.push(item)
        last.frame=frame
      }else events.push({kind,items:[item],frame})
    }else events.push({kind,side,at,...fields,frame})
  }
  const fault=g.fault
  observeEffects(g,collect,()=>perform(g,a))
  if(g.fault!==fault||!events.length)return
  return {before,events,after:publicTable(g)}
}

// Only the most recent opposing turn belongs to the history control.
// Control can pass to the other player briefly to resolve a choice.
export class TurnReplay{
  reset(g){
    this.game=g
    this.turn=null
    this.actions=[]
  }
  append(g,action){
    if(this.game!==g)this.reset(g)
    if(!action){
      if(g.turnSide===1&&g.turn!==this.turn){this.turn=g.turn;this.actions=[]}
      return
    }
    const {before,after,events}=action
    const entering=after.turnSide===1&&before.turn!==after.turn
    if(entering){
      this.actions=[]
      this.turn=after.turn
      const draw=events.findIndex(e=>e.kind==='draw'&&e.opening&&e.side===1)
      if(draw>=0){
        this.actions.push({before:events[draw-1]?.frame??after,events:events.slice(draw),after})
      }
    }else if((before.turnSide??before.side)===1&&before.turn){
      this.turn=before.turn
      this.actions.push(action)
    }
  }
}
