// Worker-local effects. Load before importing the duel engine or pilots.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
import {cards,pays} from '../src/cards.js'

export const combined={step:true,threshold:2,third:true,swap:[['GS1','G5',2]]}
export function install(cfg){
  const patches=[]
  if(cfg.bias!=null)patches.push(['mari.js',"cards[u.key].trigger==='training'&&u.energy.length<3?22:0","cards[u.key].trigger==='training'&&u.energy.length<3?"+cfg.bias+":0"])

  if(!cfg.step&&cfg.threshold)patches.push(['duel.js',"if(partner.energy.length>=3)d+=20","if(partner.energy.length>="+cfg.threshold+")d+=20"])
  let edits=0
  if(patches.length)registerHooks({load(url,context,next){
    const result=next(url,context)
    for(const [file,before,after] of patches)if(url===new URL('../src/'+file,import.meta.url).href){
      const body=Buffer.from(result.source).toString()
      assert.equal(body.split(before).length,2)
      edits++
      return {...result,source:body.replace(before,after)}
    }
    return result
  }})
  return ()=>assert.equal(edits,patches.length)
}

// Count opportunities independently of the selected policy.
export function thirdAce(g,f){
  const seat=g.side,p=g.players[seat]
  const i=p.b.findIndex(u=>u?.key==='M4C')
  const active=i>=0&&i<2,partner=active?p.b[1-i]:null,n=p.b[i]?.energy.length??0
  if(g.turnSide===seat&&active&&!g.choice&&g.turn>1&&g.phase==='prep'&&n===2&&!g.attached&&
    p.hand.some(k=>cards[k].type==='Ace')){
    f.spare=1
    const ready=partner&&cards[partner.key].moves.some(m=>m.amount&&pays(partner.energy,m.cost))
    if(ready)f.thirdReady=1
  }
}
