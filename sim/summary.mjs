import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const tag=process.argv[2]
export const dir=tag&&tag!=='final'?'.playtest/'+tag:'output/battles/current'
export const {ids,field,rows,rounds,extra,offset}=JSON.parse(gunzipSync(readFileSync(dir+'/games.json.gz')))
export const samples=(id,other=false,opp)=>rows.filter(r=>r.other===other&&(!id||r.a===id||r.b===id)&&(!opp||r.a===opp||r.b===opp))
export const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0)
export const avg=(xs,f=x=>x)=>sum(xs,f)/xs.length
export const pct=x=>(x*100).toFixed(1)
export const wins=(rs,id)=>avg(rs,r=>avg(r.games,g=>Number(g.winner===(id===r.a?0:1))))
export function order(rs,id){
  // A paired observation is +1 if the first player won both games,
  // -1 for two second-player wins, and 0 for a split. Draws split the point.
  const differences=rs.map(r=>avg(r.games,g=>g.winner<0?0:g.winner===g.first?1:-1))
  const delta=avg(differences)
  const error=1.96*Math.sqrt(avg(differences,x=>(x-delta)**2)/(rs.length-1))
  const by=first=>avg(rs,r=>{
    const side=r.a===id?0:1
    return Number(r.games[first?side:1-side].winner===side)
  })
  return {delta,error,first:by(true),second:by(false)}
}
export function overview(other){
  const rs=samples(null,other),games=rs.flatMap(r=>r.games),ends=sum(games,g=>g.ends)
  console.log(other?'foil':'main',games.length,'first',pct(avg(games,g=>+(g.winner===g.first))),'second',pct(avg(games,g=>+(g.winner>=0&&g.winner!==g.first))),'±'+pct(order(rs).error),'hands >7',pct(sum(games,g=>g.large)/ends),'>10',pct(sum(games,g=>g.over10)/ends),'max',Math.max(...rs.map(r=>Math.max(...r.games.map(g=>g.maxHand)))))
}
if(process.argv[1].endsWith('summary.mjs')){
  overview(false);overview(true)
  console.log('id / win / second bot / first-minus-second ± margin')
  for(const id of ids){
    const group=samples(id),{delta,error}=order(group,id)
    console.log(id,pct(wins(group,id)),pct(wins(samples(id,true),id)),pct(delta),'±'+pct(error))
  }
}
