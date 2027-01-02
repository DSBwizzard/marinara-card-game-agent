import test from 'node:test'
import assert from 'node:assert/strict'
import {campaignRoutes} from '../src/campaign-server.js'
import {campaignSession,transaction} from '../src/campaign-sync.js'
import {openProgress} from '../src/progress.js'
import {registerLocals,clearLocals,haunts} from '../src/visitors.js'
import {opponents,knownOpponents,regulars} from '../src/decks.js'

function profile(id='roller'){
  let raw=null
  const state=openProgress(()=>({getItem:()=>raw,setItem:(k,v)=>{raw=v}}))
  assert.ok(state.chooseStarter(id))
  state.write({g:null,stats:state.stats,book:state.book})
  return JSON.parse(raw)
}
function fixture(){
  const store=new Map()
  const files={
    async readText(key){return store.get(key)??null},
    async write(key,body,options){
      assert.equal(options.private,true)
      await new Promise(done=>setTimeout(done,1))
      store.set(key,body)
    }
  }
  const routes=campaignRoutes(files)
  assert.ok(routes.every(r=>!r.media))
  const send=(slot,body)=>{
    const path='/campaigns'+(slot?'/:slot':'')
    const method=body?'POST':'GET'
    const {handler}=routes.find(r=>r.method===method&&r.path===path)
    const request=new Request('http://localhost/',{method,headers:{'content-type':'application/json'},body:JSON.stringify(body)})
    return handler(request,{params:{slot}})
  }
  return {send,store,files}
}

test('Competing first writes, retries and deletion cannot overwrite or revive a campaign',async()=>{
  const {send}=fixture()
  const entries=[transaction(0,profile()),transaction(0,profile('house'))]
  const results=await Promise.all(entries.map(body=>send('1',body)))
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
  const winner=entries[results.findIndex(r=>r.ok)]
  assert.equal((await send('1',winner)).status,200)
  assert.equal((await send('1',{...winner,data:null,erase:true})).status,409)
  const read=await send('1')
  assert.match(read.headers.get('cache-control'),/no-store/)
  assert.deepEqual(await read.json(),{version:1,data:winner.data})
  const erase=transaction(1,null)
  assert.equal((await send('1',erase)).status,200)
  assert.equal((await send('1',erase)).status,200)
  assert.equal((await send('1',transaction(1,profile()))).status,409)
  assert.deepEqual(await (await send('1')).json(),{version:2,data:null})
  assert.deepEqual(await (await send('2')).json(),{version:0,data:null})
})

test('Isolate unreadable slots and reject invalid writes or paths',async()=>{
  const {send,store}=fixture()
  store.set('campaigns/2.json','{')
  assert.equal((await send('2',transaction(0,profile()))).status,503)
  assert.equal((await send('2')).status,503)
  assert.equal((await send('4',transaction(0,profile()))).status,404)
  assert.equal((await send('../1')).status,404)
  assert.equal((await send('3',transaction(0,{}))).status,400)
  assert.equal((await send('3',{...transaction(0,null),erase:false})).status,400)
  assert.equal((await send('1',transaction(0,profile()))).status,200)
  const list=await (await send()).json()
  assert.deepEqual(list.map(r=>r.slot),['1','2','3'])
  assert.ok(list[1].unavailable)
  assert.ok(list.every(s=>!s.data))
  assert.equal(store.size,2)
})

test('A failed host write preserves the prior save and allows an exact retry',async()=>{
  const {send,files}=fixture(),initial=profile()
  assert.equal((await send('1',transaction(0,initial))).status,200)
  const write=files.write
  files.write=async()=>{throw Error('No space')}
  const update=transaction(1,profile('house'))
  assert.equal((await send('1',update)).status,503)
  assert.deepEqual(await (await send('1')).json(),{version:1,data:initial})
  files.write=write
  assert.equal((await send('1',update)).status,200)
})

test('Slow connection coalesces actions behind a lost receipt without replaying twice',async()=>{
  const messages=[],calls=[],first=Promise.withResolvers()
  const session=campaignSession('3',{version:8,data:null},s=>messages.push(s),async(slot,body)=>{
    calls.push(body)
    if(calls.length===1)return first.promise
    return {version:body.base+1}
  })
  const state=openProgress(()=>session.storage)
  state.chooseStarter('roller')
  state.stats.fast=true
  for(const wins of [1,2,3,4]){
    state.stats.wins=wins
    state.write({g:null,stats:state.stats,book:state.book})
  }
  assert.equal(calls.length,1)
  first.reject(Error('Lost reply'))
  assert.equal(await session.flush(),false)
  assert.ok(session.dirty)
  assert.equal(await session.retry(),true)
  assert.deepEqual(calls[0],calls[1])
  assert.deepEqual(calls.map(r=>[r.base,r.data.stats.wins]),[[8,1],[8,1],[9,4]])
  assert.equal(calls[2].data.stats.fast,false)
  assert.deepEqual(messages,['saving','unsaved','saving','synced'])
  assert.ok(!session.dirty)
  session.stop()
  session.storage.setItem('unused',JSON.stringify(profile()))
  assert.equal(calls.length,3)
})

test('Changing campaigns removes the earlier city’s imported opponents',()=>{
  const id='U0123456789abcdef'
  registerLocals({[id]:{base:'F20',home:'club',period:'morning'}})
  assert.ok(opponents[id])
  clearLocals()
  for(const group of [opponents,knownOpponents,regulars,haunts])assert.ok(!Object.hasOwn(group,id))
  assert.ok(opponents.F20)
})
