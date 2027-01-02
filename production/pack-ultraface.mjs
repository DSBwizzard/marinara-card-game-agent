// Optional maintainer tool. Normal builds use the checked-in weights and graph.
// Rebuild with node production/pack-ultraface.mjs MODEL ONNX_PROTO PROTOBUFJS
// See ART_REQUESTS.md for the exact inputs. Only accept the reviewed RFB-320.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const [file,schema,library]=process.argv.slice(2)
const pb=createRequire(import.meta.url)(resolve(library))
const model=readFileSync(file)
assert.equal(createHash('sha256').update(model).digest('hex'),'34cd7e60aeff28744c657de7a3dc64e872d506741de66987f3426f2b79f88017')
const {graph}=pb.loadSync(schema).lookupType('onnx.ModelProto').decode(model)
const tensors=new Map(graph.initializer.map(t=>[t.name,t]))
const data=[],layers=[],heads=[]
const values=t=>new Float32Array(Uint8Array.from(t.rawData).buffer)
const nodes=graph.node
const id=s=>s==='input'?0:Number(s)
for(let i=0;i<nodes.length;i++){
  const node=nodes[i],{opType,input,output}=node
  // The four classification and four regression heads already have their
  // final values before transpose. Decode their boxes directly at runtime.
  if(opType==='Transpose')heads.push(id(input[0]))
  if(heads.length===8)break
  if(opType==='Add'||opType==='Concat'&&input[0]==='290'){
    const layer={op:opType,inputs:input.map(id),out:id(output[0])}
    if(nodes[i+1].opType==='Relu')layer.out=id(nodes[++i].output[0])
    layers.push(layer)
  }
  if(opType!=='Conv')continue
  const weights=tensors.get(input[1])
  const [outChannels,inChannels,kernel]=weights.dims.map(Number)
  const attr=key=>Number(node.attribute.find(a=>a.name===key).ints[0])
  const layer={op:'Conv',inputs:[id(input[0])],out:id(output[0]),outChannels,inChannels,kernel,
    stride:attr('strides'),dilation:attr('dilations'),offset:data.reduce((n,b)=>n+b.length/4,0)}
  const w=values(weights)
  const bias=input[2]?values(tensors.get(input[2])):new Float32Array(outChannels)
  if(nodes[i+1].opType==='BatchNormalization'){
    const norm=nodes[++i]
    const [gamma,beta,mean,variance]=norm.input.slice(1).map(k=>values(tensors.get(k)))
    const epsilon=norm.attribute.find(a=>a.name==='epsilon').f
    const step=w.length/outChannels
    for(let c=0;c<outChannels;c++){
      const scale=gamma[c]/Math.sqrt(variance[c]+epsilon)
      bias[c]=beta[c]+(bias[c]-mean[c])*scale
      for(let j=c*step;j<(c+1)*step;j++)w[j]*=scale
    }
    layer.out=id(norm.output[0])
  }
  if(nodes[i+1].opType==='Relu'){
    layer.relu=true
    layer.out=id(nodes[++i].output[0])
  }
  layers.push(layer)
  data.push(Buffer.from(bias.buffer),Buffer.from(w.buffer))
}
assert.equal(heads.length,8)
function anchors(key){
  const tensor=nodes.find(n=>n.output[0]===key).attribute[0].t
  assert.equal(tensor.rawData.length,4420*8)
  return tensor.rawData
}
const params=Buffer.concat(data)
const packed=Buffer.concat([params,anchors('465'),anchors('467')])
writeFileSync('production/ultraface.bin',packed)
const digest=createHash('sha256').update(packed).digest('hex')
writeFileSync('production/ultraface.json',JSON.stringify({digest,anchorOffset:params.length/4,heads,layers},null,2)+'\n')
