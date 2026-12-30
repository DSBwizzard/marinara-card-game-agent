// Positions are in CSS pixels on the felt. Nothing here reads or writes the duel RNG.
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
export function body(kind,x,y,w,h=w){
  const mass={chip:2.2,pack:3.4,card:1,foil:.24}[kind]
  return {kind,x,y,w,h,mass,vx:0,vy:0,a:0,spin:0}
}

const axes=b=>[[Math.cos(b.a),Math.sin(b.a)],[-Math.sin(b.a),Math.cos(b.a)]]
const dot=(x,y,u)=>x*u[0]+y*u[1]
function radius(b,basis,u){
  if(!basis)return b.w/2
  return (b.w*Math.abs(dot(...basis[0],u))+b.h*Math.abs(dot(...basis[1],u)))/2
}
// Separating axes for rotating wrappers and cards. A round chip also needs
// the axis from its centre to the nearest corner of the rectangle.
function contact(a,b){
  const dx=b.x-a.x,dy=b.y-a.y
  if(Math.abs(dx)+Math.abs(dy)>a.w+a.h+b.w+b.h)return
  const A=a.kind==='chip'?null:axes(a),B=b.kind==='chip'?null:axes(b)
  if(!A&&!B){
    const d=Math.hypot(dx,dy),over=(a.w+b.w)*.5-d
    if(over>0)return [d?dx/d:1,d?dy/d:0,over]
    return
  }
  const normals=[...A||[],...B||[]]
  if(!A||!B){
    const [u,v]=A||B,box=A?a:b
    const x=clamp(dot(dx,dy,u),-box.w/2,box.w/2)
    const y=clamp(dot(dx,dy,v),-box.h/2,box.h/2)
    const px=dx-u[0]*x-v[0]*y,py=dy-u[1]*x-v[1]*y,d=Math.hypot(px,py)
    if(d>.001)normals.push([px/d,py/d])
  }
  let depth=Infinity,normal
  for(const u of normals){
    const s=dot(dx,dy,u),over=radius(a,A,u)+radius(b,B,u)-Math.abs(s)
    if(over<=0)return
    if(over<depth){
      depth=over
      normal=s<0?[-u[0],-u[1]]:u
    }
  }
  return [...normal,depth]
}

function collide(a,b){
  if(a.flying||b.flying||a.lifted||b.lifted||a.held&&b.held)return
  if(a.pile&&a.pile===b.pile)return
  const c=contact(a,b)
  if(!c)return
  const [nx,ny,depth]=c
  const va=a.held?0:1/a.mass,vb=b.held?0:1/b.mass
  const ease=Math.max(0,depth-.08)*.83/(va+vb)
  a.x-=nx*va*ease;a.y-=ny*va*ease
  b.x+=nx*vb*ease;b.y+=ny*vb*ease
  const speed=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
  if(speed<=0)return
  // A strike to the side of a stack can scatter individual chips.
  if(speed>35){a.pile=null;b.pile=null}
  const j=speed*(a.held||b.held?1.02:1.57)/(va+vb)
  a.vx-=nx*va*j;a.vy-=ny*va*j
  b.vx+=nx*vb*j;b.vy+=ny*vb*j
  const skew=(b.x-a.x)*ny-(b.y-a.y)*nx
  if(!a.held)a.spin=clamp(a.spin-j*va*skew/(a.h*a.h),-11,11)
  if(!b.held)b.spin=clamp(b.spin-j*vb*skew/(b.h*b.h),-11,11)
  return speed
}

export function confine(b,w,h){
  // Keep even an upside-down seal reachable above the opening controls.
  if(b.floor)h=Math.min(h,b.floor)
  const box=b.kind==='chip'?null:axes(b)
  const rx=Math.min(w/2,radius(b,box,[1,0])+Math.min(12,w*.019))
  const ry=Math.min(h/2,radius(b,box,[0,1])+Math.min(12,h*.016))
  const x=clamp(b.x,rx,w-rx),y=clamp(b.y,ry,h-ry)
  if(!b.held){
    if((b.x-x)*b.vx>0){b.vx*=-.52;b.spin+=b.vy*.002}
    if((b.y-y)*b.vy>0){b.vy*=-.52;b.spin-=b.vx*.002}
  }
  b.x=x;b.y=y
}

export function advance(bodies,width,height,elapsed,onHit){
  const steps=Math.max(1,Math.ceil(elapsed*150)),dt=elapsed/steps
  for(let s=0;s<steps;s++){
    for(const b of bodies){
      if(b.held||b.flying)continue
      const drag=Math.exp(-dt*({chip:3.4,pack:4.6,card:2.9,foil:5.6}[b.kind]))
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.spin*dt
      b.vx*=drag;b.vy*=drag;b.spin*=drag
      if(Math.hypot(b.vx,b.vy)<5)b.vx=b.vy=0
      if(Math.abs(b.spin)<.055)b.spin=0
    }
    for(let i=0;i<bodies.length;i++){
      const b=bodies[i]
      for(let j=0;j<i;j++){
        const hit=collide(b,bodies[j])
        if(hit>80)onHit?.(b,bodies[j],hit)
      }
      if(!b.flying)confine(b,width,height)
    }
  }
}

// Count fast, substantial reversals. A single throw, noisy touch samples
// or slow back-and-forth drags don't count, regardless of frame rate.
export function shake(){
  let hits=0,dx=0,dy=0,last=0,heading
  return (x,y,time,size)=>{
    if(time-last>275){hits=dx=dy=0;heading=null}
    last=time
    dx+=x;dy+=y
    const d=Math.hypot(dx,dy)
    if(d>=Math.max(25,size*.29)){
      if(heading&&dot(dx,dy,heading)<-.56*d)hits++
      heading=[dx/d,dy/d]
      dx=dy=0
    }
    return hits
  }
}
