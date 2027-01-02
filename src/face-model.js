// CPU inference for the single, fixed UltraFace RFB-320 graph. One worker
// per portrait keeps the activation buffers out of the UI thread and lets
// the browser release them together when the worker terminates.
import graph from '../production/ultraface.json' with {type:'json'}
const {anchorOffset,heads,layers}=graph

function convolve({w,h,pixels},layer,params){
  const {stride,kernel,dilation,outChannels,inChannels,offset,relu}=layer
  const width=Math.ceil(w/stride),height=Math.ceil(h/stride),plane=width*height
  const result=new Float32Array(plane*outChannels)
  let at=offset+outChannels
  for(let o=0;o<outChannels;o++){
    const start=o*plane
    result.fill(params[offset+o],start,start+plane)
    for(let c=0;c<inChannels;c++){
      // A depthwise convolution reads one channel per output.
      const from=(inChannels===1?o:c)*w*h
      if(kernel===1){
        const scale=params[at++]
        for(let i=0;i<plane;i++)result[start+i]+=scale*pixels[from+i]
        continue
      }
      for(let dy=-dilation;dy<=dilation;dy+=dilation){
        const first=Math.max(0,Math.ceil(-dy/stride)),last=Math.min(height,Math.ceil((h-dy)/stride))
        for(let dx=-dilation;dx<=dilation;dx+=dilation){
          const left=Math.max(0,Math.ceil(-dx/stride)),right=Math.min(width,Math.ceil((w-dx)/stride))
          const scale=params[at++]
          for(let y=first;y<last;y++){
            let src=from+(y*stride+dy)*w+dx+left*stride
            const dst=start+y*width
            for(let x=left;x<right;x++,src+=stride)result[dst+x]+=pixels[src]*scale
          }
        }
      }
    }
    if(relu)for(let i=start;i<start+plane;i++)result[i]=Math.max(0,result[i])
  }
  return {w:width,h:height,pixels:result}
}

function run(pixels,params){
  const tensors=new Map([[0,{pixels,w:320,h:240}]])
  const remaining=new Map()
  for(const {inputs} of layers)for(const id of inputs)remaining.set(id,(remaining.get(id)||0)+1)
  for(const layer of layers){
    const inputs=layer.inputs.map(id=>tensors.get(id))
    const [a,b]=inputs
    let result
    if(layer.op==='Conv')result=convolve(a,layer,params)
    else if(layer.op==='Concat'){
      const joined=new Float32Array(inputs.reduce((n,x)=>n+x.pixels.length,0))
      let offset=0
      for(const x of inputs){joined.set(x.pixels,offset);offset+=x.pixels.length}
      result={...a,pixels:joined}
    }else{
      // The sole residual addition feeds a ReLU.
      for(let i=0;i<a.pixels.length;i++)a.pixels[i]=Math.max(0,a.pixels[i]+b.pixels[i])
      result=a
    }
    tensors.set(layer.out,result)
    for(const id of layer.inputs){
      remaining.set(id,remaining.get(id)-1)
      if(!remaining.get(id))tensors.delete(id)
    }
  }
  return heads.map(id=>tensors.get(id))
}

function overlap(a,b){
  const area=f=>(f.r-f.l)*(f.b-f.t)
  const w=Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))
  const h=Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t))
  return w*h>.35*Math.min(area(a),area(b))
}
const round=v=>Math.round(v*10000)/10000
export function detectFaces(rgba,params){
  const n=320*240,input=new Float32Array(n*3)
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)input[j*n+i]=(rgba[i*4+j]-127)/128
  const maps=run(input,params)
  const raw=[]
  const centers=anchorOffset+(params.length-anchorOffset)/2
  let anchor=0
  for(let k=0;k<maps.length;k+=2){
    const {pixels:scores,w,h}=maps[k],boxes=maps[k+1].pixels
    const plane=w*h
    for(let i=0;i<plane;i++)for(let s=i;s<scores.length;s+=2*plane,anchor+=2){
      const conf=1/(1+Math.exp(scores[s]-scores[s+plane]))
      if(conf<.60)continue
      const p=2*s-i
      const dw=params[anchorOffset+anchor],dh=params[anchorOffset+anchor+1]
      const x=params[centers+anchor]+.1*dw*boxes[p],y=params[centers+anchor+1]+.1*dh*boxes[p+plane]
      const halfW=dw*Math.exp(.2*boxes[p+2*plane])/2,halfH=dh*Math.exp(.2*boxes[p+3*plane])/2
      raw.push({l:x-halfW,t:y-halfH,r:x+halfW,b:y+halfH,conf})
    }
  }
  const faces=[]
  for(const f of raw.sort((a,b)=>b.conf-a.conf)){
    if(!faces.some(g=>overlap(f,g)))faces.push(Object.fromEntries(Object.entries(f).map(([k,v])=>[k,round(v)])))
  }
  return faces
}
