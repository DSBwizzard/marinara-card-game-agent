// Test the individual Ace features in isolation on the same 1,024 deals.
// Centering a feature's evidence sets its contribution to zero.
import {roster,brains,tasks} from './rival-audit.mjs'
import {stream,starts,match,odd,select} from './tactical-study.mjs'
import {features,weights} from './tactical-learning.mjs'
import assert from 'node:assert/strict'
function mask(brain,ignore){
  const b=structuredClone(brain)
  for(const k of ignore){
    b.credit[k]=b.counts[k]*b.points[1]/b.total[1]
    assert.ok(Math.abs(weights(b)[k])<1e-8)
  }
  return b
}
async function feature(i,pilot){
  const city=roster(i),book=brains(i),b=book.M5,foes=city.filter(x=>x.id!=='M5')
  const out=[],ks=[8,9,10,11,12]
  const variants=ks.map(k=>[features[k],mask(b,[k])])
  variants.push(['all five',mask(b,ks)],['keep reserve only',mask(b,[8,9,11,12])])
  const decks=city.find(x=>x.id==='M5').decks.filter(x=>x.key)
  for(const [k,d] of decks.entries()){
    const r=stream(1983171+i*95813+8741*k)
    const t=stream(874123+i*43983+2753*k)
    for(let draw=0;draw<16;draw++){
      const seed=odd(r)
      for(const [s,list] of starts.entries())for(const first of [0,1]){
        for(const [off,brain] of variants){
          const v=match(d,{list},seed,first,[brain,null],['M5','player'],pilot,false)
          out.push({i,key:d.key,s,seed,first,off,score:v.score})
        }
      }
    }
    for(const p of foes)for(let draw=0;draw<4;draw++){
      const enemy=select(p,t),seed=odd(t)
      for(const first of [0,1])for(const [off,left,right] of [
        ['neither',null,null],['Safari alone',b,null],['both',b,book[p.id]],['rival alone',null,book[p.id]]
      ]){
        const v=match(d,enemy,seed,first,[left,right],['M5',p.id],pilot,false)
        out.push({i,key:d.key,rival:p.id,seed,first,off,score:v.score})
      }
    }
  }
  return out
}
await tasks(import.meta.url,'funding',feature,undefined,5)
