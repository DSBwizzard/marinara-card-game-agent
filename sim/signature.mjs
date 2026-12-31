import {cards} from '../src/cards.js'
import {moveFor,triggerName} from '../src/duel.js'

export const metrics={
  L1:['Collect the Call Your Shot draw','Call Your Shot · The High Roller'],
  F19:['Resolve Close-Up','Close-Up ·'],F20:['Return the Ace pair','Cross-Reference ·'],
  F22:['Resolve Call Forwarding','Call Forwarding ·'],F24:['Earn Shared Moment','Shared Moment ·'],
  F26:['Check out Equipment','Check Out ·'],
  M1A:['Borrow a wide attack'],M1B:['Trigger Live and Learn','Live and Learn ·'],M1C:['Attack beside Captain while Protected'],
  M2A:['Spend a File on Red Tape'],M2B:['Trigger Paper Shredder','Paper Shredder ·'],M2C:['Trigger Paid Leave','Paid leave ·'],
  M3A:['Keep a discard from Il Dottore'],M3B:['Reveal a spare attacker'],M3C:['Reveal a spare attacker'],
  M4A:['Win with all five pieces'],M4B:['Use Personal Best after Spotter that turn'],M4C:['Attack beside a fully trained Gym Leader'],
  M5A:['Use The Whole Expedition with three distinct reserves'],M5B:['Use First Response','First Response ·'],
  M5C:['Resolve Trail Guide','Trail Guide ·'],M6A:['Resolve Trash Panda','Trash Panda ·'],
  M6B:['Attack as Bin Raider with discarded gear'],M6C:['Trigger Finders Keepers','Finders Keepers ·']
}

export function signaturePlay(id,seat,threshold=3){
  let special=false,spot=-1
  function watch(g,a){
    const p=g.players[seat]
    if(id==='M3A'&&a.type==='souvenir'&&p.b.slice(0,2).some(u=>u?.key==='RQ'))special=true
    if((id==='M3B'||id==='M3C')&&a.type==='member'&&a.pick)special=true
    if(id==='M4B'&&a.type==='activate'&&g.choice?.title==='Spotter')spot=g.turn
    if(a.type!=='move')return
    const actor=p.b[a.from],partner=p.b[1-a.from],m=moveFor(g,a).move
    switch(id){
      case 'M1A':special||=a.borrow!=null&&!!m.each;break
      case 'M1C':special||=!!m.amount&&partner?.key==='M1C'&&actor.status.includes('Protected');break
      case 'M2A':special||=actor.key==='M2'&&!!m.file;break
      case 'M4B':special||=spot===g.turn&&actor.key==='M4B'&&m.kind==='Personal Best';break
      case 'M4C':special||=!!m.amount&&partner?.key==='M4C'&&partner.energy.length>=threshold;break
      case 'M5A':special||=actor.key==='M5'&&m.effect==='expedition'&&new Set(p.b.slice(2).filter(Boolean).map(u=>cards[u.key].name)).size===3;break
      case 'M6B':special||=!!m.amount&&actor.key==='M6B'&&p.discard.some(k=>cards[k].type==='Equipment');break
    }
  }
  function result(r){
    // Require the printed ability plus its wearer for shared trigger kinds.

    const prefix=['M2B','M5B','M5C'].includes(id)
      ?triggerName({key:id,kind:cards[id].trigger})+' · '+cards[id].name:metrics[id][1]
    if(prefix)special=r.log.some(l=>l.side===seat&&l.text.replace(/^↳ /,'').startsWith(prefix))
    if(id==='M4A')special=r.end==='golden'&&r.winner===seat
    return +special
  }
  return {watch,result}
}
