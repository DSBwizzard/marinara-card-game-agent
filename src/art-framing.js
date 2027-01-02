// Both placements use the uncut source image. Standard measures the pan
// through a landscape window. Full Art offsets a proportional painting
// behind the title and rules. Neither placement changes the source pixels.
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const mean=(a,b)=>(a+b)/2
const limit=(x,from,max)=>from+clamp(x-from,-max,max)
const round=x=>Math.round(x*10000)/10000
// When the subject is too tall, share the loss across its two edges.
const fit=(x,min,max)=>min<=max?clamp(x,min,max):mean(min,max)

export function framingBounds({type,legendary},width,height){
  const character=type==='Character'
  const ratio=height/width/1.4
  return {ratio,min:Math.max(-.21,.68-ratio),max:character?(legendary?.102:.065):.06}
}

export function frameArt(part,width,height,faces=[]){
  const {type,legendary,focus}=part
  const person=type==='Character',square=width===height
  const {ratio:h,min,max}=framingBounds(part,width,height)
  const a=person?(legendary?.108:.098):.104,b=person?.60:type==='Equipment'?.62:.64
  const windowHeight=.4*1484/946*width/height,travel=1-windowHeight
  const defaultY=travel*(square?(person?.35:.45):(person?.15:.30))
  const start=person&&legendary?.102:0
  const slider=y=>Math.round(100*clamp(y,0,travel)/travel)
  const offset=y=>round(clamp(y,min,max))
  const candidates=person?faces.filter(f=>f.conf>=.7&&f.r-f.l>.045&&f.b-f.t>.05):[]
  const main=candidates.sort((u,v)=>v.conf*(v.b-v.t)-u.conf*(u.b-u.t))[0]
  // Nearby faces of similar scale matter. Ignore a small crowd behind them.
  const group=main&&candidates.filter(f=>f.b-f.t>=(main.b-main.t)*.52)
  const center=main?mean(Math.min(...group.map(f=>f.t)),Math.max(...group.map(f=>f.b))):null
  let y,top
  if(focus){
    const {lo,hi}=focus
    const hint=mean(lo,hi),margin=person?.011:.007
    const match=main&&center>=lo-.025&&center<=hi+.025
    const guided=hint+(match?clamp(center+windowHeight*.09-hint,-.028,.028)*.6:0)
    const pan=limit(guided-windowHeight/2,defaultY,match?.18:.075)
    y=fit(pan,hi+margin-windowHeight,lo-margin)
    top=fit(square?mean(a,b)-guided*h:start,a+margin-lo*h,b-margin-hi*h)
    if(match){
      y=fit(y,main.b+.008-windowHeight,main.t-.024)
      top=fit(top,a+.005-main.t*h,b-.005-main.b*h)
    }
  }else{
    const target=center??(defaultY+windowHeight/2)
    const lift=main?.083:0
    const pan=slider(target-windowHeight*(.5-lift))*travel/100
    y=limit(pan,defaultY,main?.20:.032)
    top=limit(offset(mean(a,b)-h*target-lift*(b-a)),start,main?.095:.024)
    if(main){
      y=clamp(y,main.b+.009-windowHeight,main.t-.026)
      top=clamp(top,a+.008-main.t*h,b-.005-main.b*h)
    }
    if(!square&&Math.abs(top-start)<.055)top=start
  }
  return {standard:slider(y),top:offset(top)}
}
