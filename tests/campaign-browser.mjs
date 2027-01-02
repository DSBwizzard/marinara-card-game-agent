import assert from 'node:assert/strict'
import {createRequire} from 'node:module'

const tag='marinara-capability-cards',key='marinara.cards.professor-mari'
const action=(p,id)=>p.locator('[data-act="'+id+'"]').first().click()
const tap=(p,id)=>p.locator('[data-do="'+id+'"]').first().click()
const table=(p,fn)=>p.locator(tag).evaluate(fn)
const flush=async p=>assert.ok(await table(p,n=>n.session.flush()))
const board=async p=>JSON.parse(await table(p,n=>JSON.stringify({g:n.table.g,moves:n.table.moves})))
async function starter(p,id){
  for(const a of ['welcome','learn city','pickStarter '+id,'keepStarter '+id+' city'])await tap(p,a)
  await flush(p)
}
async function interact(p,kind){
  return p.locator(tag).evaluate((n,kind)=>{
    const t=n.table
    const move=t.moves.find(m=>m.type===kind)||t.moves[0]
    if(!move||t.g.side!==0)throw Error('Expected a player decision')
    t.click('go '+t.moves.indexOf(move))
    return move.type
  },kind)
}
async function turn(p){
  await p.waitForFunction(()=>{
    const t=document.querySelector('marinara-capability-cards').table
    return !t.motion&&t.g.side===0&&t.g.turn>0&&t.moves.length
  },null,{timeout:25000})
  await flush(p)
}
export async function handoff(core,zip,manifest,prior){
  const serve=(path,method='GET',body)=>core.handle(new Request('http://localhost'+path,{
    method,headers:{'content-type':'application/json','x-marinara-csrf':'1'},body
  }))
  const get=async(slot='')=>{
    const response=await serve('/api/cards/campaigns'+(slot?'/'+slot:''))
    assert.equal(response.status,200,(await response.clone().text()).slice(0,200))
    return response.json()
  }
  const all=await get()
  assert.deepEqual(all.map(s=>s.slot),['1','2','3'])
  if(prior){
    assert.deepEqual(await get('1'),prior)
    assert.equal(all[1].starter,null)
    assert.equal(all[2].starter,'roller')
    console.log('PASS host restart, campaign deletion and active duel retained')
  }else assert.ok(all.every(s=>s.starter===null&&!s.unavailable))
  const {webkit,chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
  const browsers=[],errors=[]
  let drop=false
  async function device(mobile){
    const engine=mobile?webkit:chromium
    const browser=await engine.launch({headless:true})
    browsers.push(browser)
    const p=await browser.newPage({viewport:mobile?{width:390,height:740}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
    p.setDefaultTimeout(6500)
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,250))})
    await p.route('**/*',async r=>{
      const req=r.request()
      if(req.url().startsWith('blob:'))return r.continue()
      const {pathname}=new URL(req.url())
      if(pathname==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>body,html{height:100%;margin:0}</style>'})
      if(pathname==='/client')return r.fulfill({contentType:'text/javascript',body:zip.readFile('client.js')})
      if(pathname.startsWith('/api/cards/campaigns')){
        if(req.method()==='POST')assert.equal(req.headers()['x-marinara-csrf'],'1')
        const res=await serve(pathname,req.method(),req.postData()??undefined)
        if(!res.ok&&res.status!==409)console.error('host',res.status,(await res.clone().text()).slice(0,200))
        if(drop&&req.method()==='POST'){drop=false;return r.abort()}
        return r.fulfill({status:res.status,contentType:'application/json',body:await res.text()})
      }
      const file=pathname.split('/').pop()
      if(manifest.contributions.assets.paths.includes(file))return r.fulfill({contentType:'image/webp',body:zip.readFile(file)})
      return r.abort()
    })
    await p.goto('https://cards.test')
    await p.evaluate(async({tag,version})=>{
      await import('/client')
      const el=document.createElement(tag)
      el.setAttribute('view','browser')
      el.capabilityProps={packageId:'cards',packageVersion:version}
      document.body.append(el)
    },{tag,version:manifest.version})
    await p.locator('[data-act="open 1"]').waitFor()
    await p.screenshot({path:'.playtest/campaign-'+(mobile?'mobile':'desktop')+'.png'})
    if(mobile)await p.locator('[data-act="open 1"]').tap()
    else await action(p,'open 1')
    await p.locator('aces-high-table').waitFor()
    return p
  }
  try{
    const pc=await device(false)
    if(prior){
      const restored=await board(pc)
      assert.deepEqual(restored.g.plays,prior.data.game.plays)
      assert.deepEqual(errors,[])
      console.log('PASS fresh browser reopens the duel after host restart')
      return prior
    }
    await starter(pc,'roller')
    await tap(pc,'menu');await tap(pc,'speed');await tap(pc,'quick')
    await tap(pc,'new');await tap(pc,'go 0')
    if((await board(pc)).g.phase==='bonus')await tap(pc,'go 0')
    await tap(pc,'auto')
    await tap(pc,'ready')
    await turn(pc)
    await interact(pc,'end')
    await turn(pc)
    const first=await board(pc)
    assert.ok(first.g.turn>=3&&first.g.plays.length>3&&!first.g.practice)
    await pc.screenshot({path:'.playtest/duel-desktop.png'})
    const saved=await get('1')
    assert.deepEqual(saved.data.game.plays,first.g.plays)
    assert.equal(await pc.evaluate(k=>localStorage.getItem(k),key),null)
    const phone=await device(true)
    assert.equal(await table(phone,n=>n.table.stats.fast),false)
    assert.deepEqual(await board(phone),first)
    await phone.locator('.feltTable').waitFor()
    await phone.screenshot({path:'.playtest/duel-mobile.png'})
    await phone.locator('[data-do="menu"]').first().tap()
    assert.equal(await phone.locator('[data-sync]').innerText(),'Saved on host')
    await phone.locator('[data-do="campaigns"]').tap()
    await phone.locator('[data-act="open 1"]').tap()
    await phone.locator('.feltTable').waitFor()
    assert.deepEqual(await board(phone),first)
    console.log('PASS desktop Chromium to mobile WebKit, exact duel and legal moves, turn',first.g.turn,'plays',first.g.plays.length)
    const move=first.moves.find(m=>m.type==='play')||first.moves.find(m=>m.type!=='end')
    assert.ok(move)
    drop=true
    await interact(phone,move.type)
    await phone.locator('[data-act="retry"]').waitFor()
    await action(phone,'retry')
    await phone.locator('[data-act="retry"]').waitFor({state:'hidden'})
    await flush(phone)
    const next=await board(phone)
    assert.equal(next.g.plays.length,first.g.plays.length+1)
    const newer=await get('1')
    assert.equal(newer.version,saved.version+1)
    console.log('PASS retry after lost acknowledgement, one committed move')
    await interact(pc,'end')
    await pc.locator('[data-act="reload 1"]').waitFor()
    assert.deepEqual(await get('1'),newer)
    await action(pc,'reload 1')
    await pc.locator('.feltTable').waitFor()
    assert.deepEqual(await board(pc),next)
    console.log('PASS stale desktop blocked, desktop resumes mobile move')
    await tap(pc,'menu');await tap(pc,'campaigns')
    await action(pc,'open 2');await starter(pc,'house')
    const two=await get('2')
    assert.equal(two.data.collection.starter,'house')
    assert.equal(two.data.game,null)
    assert.notEqual(two.data.city.seed,saved.data.city.seed)
    const raw=JSON.stringify(saved.data)
    await pc.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw})
    await tap(pc,'menu');await tap(pc,'campaigns')
    await action(pc,'manage 3');await action(pc,'copy 3')
    await action(pc,'open 3')
    await pc.locator('.feltTable').waitFor()
    assert.deepEqual(await board(pc),first)
    assert.equal(await pc.evaluate(k=>localStorage.getItem(k),key),raw)
    await tap(pc,'menu');await tap(pc,'campaigns')
    await action(pc,'manage 2');await action(pc,'confirm 2');await action(pc,'erase 2')
    await pc.locator('[data-act="open 2"]').waitFor()
    assert.deepEqual(await get('2'),{version:two.version+1,data:null})
    assert.deepEqual(await get('1'),newer)
    assert.deepEqual(errors,[])
    console.log('PASS three independent campaigns, copy browser save, erase only slot 2')
    return newer
  }finally{for(const browser of browsers)await browser.close()}
}
