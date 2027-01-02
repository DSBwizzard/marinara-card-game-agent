import {createHash} from 'node:crypto'

const hash=data=>createHash('sha256').update(data).digest('hex')
const digest=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value)
const validSize=(n,max)=>Number.isSafeInteger(n)&&n>0&&n<=max
const readJson=data=>JSON.parse(new TextDecoder().decode(data))
const MiB=1024*1024

// One fixed, trusted origin per build. Never follow a URL from a browser,
// manifest or redirect. Bound the stream even if the host omits its length.
async function download(get,url,limit,expected){
  const abort=new AbortController()
  const timer=setTimeout(()=>abort.abort(),20000)
  try{
    const res=await get(url,{signal:abort.signal,redirect:'error',credentials:'omit',cache:'no-store'})
    if(res.status!==200||!res.body||Number(res.headers.get('content-length'))>limit){
      await res.body?.cancel()
      throw Error('Download unavailable')
    }
    const reader=res.body.getReader(), bytes=new Uint8Array(limit)
    let offset=0
    for(;;){
      const {value,done}=await reader.read()
      if(done)break
      if(offset+value.length>limit){await reader.cancel();throw Error('Oversized file')}
      bytes.set(value,offset)
      offset+=value.length
    }
    if(expected&&(offset!==limit||hash(bytes)!==expected))throw Error('Integrity check failed')
    return bytes.subarray(0,offset)
  }finally{clearTimeout(timer)}
}

function validate(m,id,slots){
  if(m?.format!==1||m.set!==id||!validSize(m.revision,Number.MAX_SAFE_INTEGER)||
    !m.cards||typeof m.cards!=='object'||Array.isArray(m.cards)||Object.keys(m.cards).length!==Object.keys(slots).length)
    throw Error('Incompatible set')
  const cards={}
  let total=0
  for(const [key,slot] of Object.entries(slots)){
    const item=m.cards[key]
    if(slot===null&&item===null){cards[key]=null;continue}
    if(!slot||!digest(item?.sha256)||!validSize(item.bytes,8*MiB)||(total+=item.bytes)>512*MiB)
      throw Error('Invalid set entry')
    cards[key]={sha256:item.sha256,bytes:item.bytes}
  }
  return {format:1,set:id,revision:m.revision,cards}
}

function objects(manifest){
  return new Map(Object.values(manifest.cards).filter(Boolean).map(x=>[x.sha256,x.bytes]))
}

export function expansionStore(files,{id,origin,slots},get=fetch){
  const base=new URL(origin)
  if((base.protocol!=='https:'&&!(base.protocol==='http:'&&base.hostname==='127.0.0.1'))||
    origin!==base.origin||!/^[-a-z0-9]+$/.test(id))throw Error('Invalid set source')
  const source=origin+'/'+id+'/',dir='expansions/'+id+'/',index=dir+'installed.json'
  const path=sha=>dir+sha+'.webp'
  let active,allowed=new Set(),ready,job,running

  function select(manifest,previous){
    active=manifest
    allowed=new Set([...objects(active).keys(),...previous])
  }

  async function intact(sha,n){
    const data=await files.read(path(sha))
    return !!data&&data.length===n&&hash(data)===sha
  }

  // Check an existing install once per Engine start without contacting the
  // download server. A repair can still reuse each intact object.
  async function load(){
    const raw=await files.readText(index)
    if(!raw)return
    let saved,manifest
    try{
      saved=JSON.parse(raw)
      manifest=validate(saved?.current,id,slots)
    }catch{return}
    for(const [sha,n] of objects(manifest))if(!await intact(sha,n))return
    select(manifest,Array.isArray(saved.previous)?saved.previous.filter(digest):[])
  }
  async function open(){
    ready??=load().catch(e=>{ready=null;throw e})
    await ready
  }
  function info(){
    if(!active)return {revision:0}
    const art={}
    for(const [id,slot] of Object.entries(slots))if(slot)art[slot]=active.cards[id].sha256
    return {revision:active.revision,art}
  }
  async function plan(){
    const ref=readJson(await download(get,source+'current.json',1024))
    if(!digest(ref?.sha256)||!validSize(ref.bytes,256*1024))throw Error('Invalid set pointer')
    const data=await download(get,source+ref.sha256+'.json',ref.bytes,ref.sha256)
    const next=validate(readJson(data),id,slots)
    if(active&&next.revision<=active.revision){
      if(JSON.stringify(active)!==JSON.stringify(next))throw Error('Revision conflict')
      return
    }
    const entries=[...objects(next)]
    job={next,entries,done:0,loaded:0,total:entries.reduce((sum,[,n])=>sum+n,0)}
  }
  async function collect(){
    // Keep the previous edition for tabs still displaying its print URLs.
    for(const file of await files.list(dir)){
      const sha=file.path.slice(dir.length,-5)
      if(digest(sha)&&file.path===path(sha)&&!allowed.has(sha))await files.remove(file.path)
    }
  }
  async function step(from){
    await open()
    if(!job&&from===(active?.revision??0))await plan()
    if(!job)return info()
    // Return progress between small batches. No unbounded background work
    // and no parallel fetches on low memory hosts.
    const j=job
    for(let i=0;i<5&&j.done<j.entries.length;i++){
      const [sha,n]=j.entries[j.done]
      if(!await intact(sha,n)){
        const data=await download(get,source+sha+'.webp',n,sha)
        const tag=offset=>String.fromCharCode(...data.subarray(offset,offset+4))
        if(tag(0)!=='RIFF'||tag(8)!=='WEBP')throw Error('Invalid image')
        await files.write(path(sha),data)
      }
      j.loaded+=n
      j.done++
    }
    if(j.done<j.entries.length)return {pending:true,loaded:j.loaded,total:j.total}
    const prior=active?[...objects(active).keys()]:[]
    await files.write(index,JSON.stringify({current:j.next,previous:prior}))
    select(j.next,prior)
    job=null
    // Cleanup cannot invalidate a successful atomic switch.
    await collect().catch(()=>{})
    return info()
  }
  return {
    async status(){await open();return info()},
    sync(from){
      // Two browsers share one transaction and retry reuses verified files.
      running??=step(from).catch(error=>{job=null;throw error}).finally(()=>{running=null})
      return running
    },
    async serve(request,sha){
      await open()
      if(!allowed.has(sha))
        return new Response(null,{status:404})
      return files.serve(path(sha),request,{contentType:'image/webp',cacheControl:'private, max-age=31536000, immutable'})
    }
  }
}
