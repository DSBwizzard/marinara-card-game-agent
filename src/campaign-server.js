// These three records belong to a Marinara installation. Use normal
// privileged package routes for both reads and writes, never media access.
const slots=['1','2','3']
const limit=8*1024*1024
const json=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'private, no-store'}})
const fail=status=>json({error:status===409?'stale':'unavailable'},status)
const record=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const token=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v)
const revision=v=>Number.isSafeInteger(v)&&v>=0
function validSave(data){
  return record(data)&&Number.isInteger(data.rules)&&record(data.book)&&Array.isArray(data.book.decks)&&
    record(data.stats)&&typeof data.stats.fast==='boolean'&&['wins','losses','draws'].every(k=>revision(data.stats[k]))&&
    record(data.collection)&&['pending','house','roller','both'].includes(data.collection.starter)&&
    record(data.life)&&record(data.league)&&record(data.city)&&
    (data.game===null||record(data.game)&&Array.isArray(data.game.plays)&&typeof data.game.list==='string')
}

export async function activate({api}){
  await api.registerRoutes(campaignRoutes(api.files),{prefix:'/api/cards'})
}

export function campaignRoutes(files){
  const path=slot=>'campaigns/'+slot+'.json'
  const locks=new Map()
  async function read(slot){
    const text=await files.readText(path(slot))
    if(text==null)return {version:0,data:null}
    const item=JSON.parse(text)
    if(!revision(item?.version)||!token(item.request)||(item.data!==null&&!validSave(item.data)))throw Error('Invalid save')
    return item
  }
  async function summary(slot){
    try{
      const {data,version,updated}=await read(slot)
      return {slot,version,updated,starter:data?.collection.starter??null,wins:data?.stats.wins,duel:!!data?.game}
    }catch{return {slot,unavailable:true}}
  }
  // Serialize the comparison and the atomic write, even for two devices
  // racing to create an empty slot. A deletion still advances the version.
  async function commit(slot,{base,request,data}){
    const prior=await read(slot)
    if(prior.version===base+1&&prior.request===request&&JSON.stringify(prior.data)===JSON.stringify(data))
      return json({version:prior.version})
    if(prior.version!==base)return fail(409)
    const next={version:base+1,request,updated:Date.now(),data}
    await files.write(path(slot),JSON.stringify(next),{private:true})
    return json({version:next.version})
  }
  return [
    {method:'GET',path:'/campaigns',handler:async()=>json(await Promise.all(slots.map(summary)))},
    {method:'GET',path:'/campaigns/:slot',handler:async(req,{params:{slot}})=>{
      if(!slots.includes(slot))return fail(404)
      try{
        const {data,version}=await read(slot)
        return json({version,data})
      }catch{return fail(503)}
    }},
    {method:'POST',path:'/campaigns/:slot',bodyLimit:limit,handler:async(req,{params:{slot}})=>{
      if(!slots.includes(slot))return fail(404)
      if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return fail(415)
      let body
      try{
        const bytes=await req.arrayBuffer()
        if(bytes.byteLength>limit)return fail(413)
        body=JSON.parse(new TextDecoder().decode(bytes))
      }catch{return fail(400)}
      if(!revision(body?.base)||!token(body.request)||(body.data===null?body.erase!==true:!validSave(body.data)))return fail(400)
      const pending=(locks.get(slot)??Promise.resolve()).then(()=>commit(slot,body)).catch(()=>fail(503))
      locks.set(slot,pending)
      try{return await pending}finally{if(locks.get(slot)===pending)locks.delete(slot)}
    }}
  ]
}
