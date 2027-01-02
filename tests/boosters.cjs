// Exercise the packed client using a legal duel, disposable storage and real pointer input.
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {version}=require('../package.json')
const zip=new (require('adm-zip'))((process.env.CARDS_ARTIFACTS||'artifacts')+'/aces-high-'+version+'.zip')
const cache=new Map()
const key='marinara.cards.professor-mari',tag='marinara-capability-cards'
const shots='.playtest/boosters'
async function run(engine,phone){
  const {battle}=await import('../sim/duel.mjs')
  const {starter,strategies}=await import('../src/decks.js')
  const match=battle([starter,strategies.M1A.list],15,0,undefined,true)
  assert.equal(match.winner,0)
  const last=match.actions.pop()
  const game={list:'M1A',initialSeed:15,playerDeck:starter,practice:false,plays:match.actions}
  const browser=await engine.launch()
  const errors=[]
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1360,height:820},isMobile:phone,hasTouch:true})
    p.setDefaultTimeout(6500)
    p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
    await p.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body{height:100%;margin:0}</style>'})
      const file=url.pathname.split('/').pop()
      if(!zip.getEntry(file))return route.abort()
      if(!cache.has(file))cache.set(file,zip.readFile(file))
      return route.fulfill({contentType:file==='client.js'?'text/javascript':file.endsWith('webp')?'image/webp':'image/png',body:cache.get(file)})
    })
    const app=p.locator(tag)
    const by=id=>app.locator('[data-do="'+id+'"]')
    const hit=async el=>phone?el.tap():el.click()
    const act=id=>hit(by(id))
    const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
    const shot=async name=>{
      if(!process.env.CARDS_SHOTS)return
      fs.mkdirSync(shots,{recursive:true})
      await p.screenshot({path:shots+'/'+engine.name()+'-'+name+'.png'})
    }
    async function load(seed){
      await p.goto('https://cards.test/')
      await p.evaluate(async({seed,tag,key,game,version})=>{
        if(seed)localStorage.setItem(key,JSON.stringify({rules:15,game,stats:{wins:0,losses:0,draws:0,fast:true},
          book:{rival:'M1A',selected:-1,decks:[]},collection:{free:false,wins:{}},city:{seed:143,room:'club',match:'desk'}}))
        await import('/client.js')
        const e=document.createElement(tag)
        e.capabilityProps={packageId:'cards',packageVersion:version}
        document.body.append(e)
      },{seed,tag,key,game,version})
    }
    await load(true)
    const board=app.locator('.feltTable')
    await board.waitFor()
    const chip=app.locator('.away .stakes .prizeChip').first()
    const center=async el=>{const b=await el.boundingBox();return [b.x+b.width/2,b.y+b.height/2]}
    const drag=async (from,to,steps=10,release=true)=>{
      await p.mouse.move(...from);await p.mouse.down()
      await p.mouse.move(...to,{steps})
      if(release){await p.waitForTimeout(140);await p.mouse.up()}
    }
    const before=await read()
    const [x,y]=await center(chip)
    const adjacent=await center(app.locator('.away .stakes .prizeChip').nth(1))
    await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(300)
    await p.mouse.move(...adjacent,{steps:5})
    await p.waitForTimeout(135);await p.mouse.up()
    assert.equal(await app.evaluate(e=>!!e.toys.chips[1][0].pile),true)
    await drag(await center(chip),[x,y+60])
    await drag(await center(chip),[x+16,y+148])
    await app.evaluate(e=>e.draw())
    const pos=await center(chip)
    assert.ok(Math.abs(pos[1]-y)>100)
    assert.deepEqual(await read(),before)
    // Seed just the two booster rolls so the real reward includes a Royal print.
    await app.evaluate((e,a)=>{
      let s=43226
      const random=Math.random
      Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
      try{e.apply(a)}finally{Math.random=random}
    },last)
    await app.locator('.outcome').waitFor()
    const saved=await read()
    assert.equal(saved.collection.dust,150)
    assert.equal(saved.collection.last.fullArt[0],'M1')
    assert.equal(saved.collection.wins.M1A,1)
    assert.ok(await board.isVisible())
    assert.deepEqual(await center(chip),pos)
    await p.waitForTimeout(430)
    await shot('win')
    await act('loot toss')
    await p.waitForTimeout(1320)
    const packs=app.locator('.booster')
    assert.equal(await packs.count(),2)
    await shot('packs')
    const left=packs.first(),right=packs.last()
    const p0=await center(left),p1=await center(right)
    await drag(p0,[p1[0]-50,p1[1]])
    await p.waitForTimeout(300)
    const displaced=await center(right)
    assert.ok(Math.hypot(displaced[0]-p1[0],displaced[1]-p1[1])>8,JSON.stringify({p1,displaced}))
    await shot('contact')
    assert.equal(await packs.count(),2)
    await drag(await center(left),p0)
    // Tear the seal in local coordinates, even after a collision rotates it.
    const [start,end]=await app.evaluate(e=>{
      const b=e.toys.loose.find(b=>b.pack===0)
      return [-.4,.32].map(f=>[b.x+b.w*f*Math.cos(b.a)+b.h*.414*Math.sin(b.a),
        b.y+b.w*f*Math.sin(b.a)-b.h*.414*Math.cos(b.a)])
    })
    await drag(start,end)
    await app.locator('.spread').waitFor()
    await p.waitForTimeout(700)
    await shot('deal')
    const pulls=app.locator('.pull')
    assert.equal(await pulls.count(),5)
    await hit(app.locator('.pull.glint').first())
    assert.equal(await app.locator('.showPull.Legendary.premium .bleed').count(),1)
    await p.waitForTimeout(650)
    await shot('royal')
    await p.keyboard.press('Escape')
    await act('loot flipAll')
    assert.equal(await app.locator('.pull.faceUp').count(),5)
    await act('loot next')
    assert.equal(await packs.count(),1)
    const [cx,cy]=await center(packs.first())
    const {width,height}=p.viewportSize()
    await drag([cx,cy],[width*.5,height*.43])
    const [ax,ay]=await center(packs.first())
    await p.mouse.move(ax,ay);await p.mouse.down()
    for(let i=0;i<7;i++){
      await p.mouse.move(ax+(i%2?-1:1)*Math.min(width*.3,160),ay,{steps:3})
      if(await packs.count()===0)break
    }
    await p.mouse.up()
    await app.locator('.unpacked').first().waitFor({timeout:1300})
    assert.equal(await app.locator('.unpacked').count(),5)
    await p.waitForTimeout(360)
    await shot('burst')
    // The card is deliberately still in flight. Hit its live coordinates.
    const point=await center(app.locator('.unpacked').last())
    if(phone)await p.touchscreen.tap(...point)
    else await p.mouse.click(...point)
    await app.locator('.spread').waitFor()
    assert.equal(await app.locator('.pull.faceUp').count(),1)
    await act('loot flipAll')
    await act('loot summary')
    assert.equal(await app.locator('.collected').count(),11)
    assert.equal(await app.locator('.collected.premium').count(),saved.collection.last.fullArt.filter(Boolean).length)
    await p.waitForTimeout(450)
    await shot('results')
    await hit(app.locator('.collected').first())
    await act('loot dismiss')
    assert.deepEqual(await read(),saved)
    await load(false)
    await act('loot toss')
    await p.waitForTimeout(1250)
    await packs.last().dblclick()
    await app.locator('.spread').waitFor()
    if(engine===chromium){
      // Also exercise native touch/pointer capture on a narrow Android layout.
      await p.setViewportSize({width:360,height:640})
      const session=await p.context().newCDPSession(p)
      await session.send('Emulation.setTouchEmulationEnabled',{enabled:true})
      const touch=(type,x,y)=>session.send('Input.dispatchTouchEvent',{
        type,touchPoints:x==null?[]:[{x,y,id:1,radiusX:3,radiusY:3}]
      })
      await load(false)
      await by('loot toss').tap()
      await p.waitForTimeout(1300)
      const [px,py]=await center(packs.first())
      await touch('touchStart',px,py)
      for(let i=0;i<7;i++){
        await touch('touchMove',i%2?45:254,py)
        await p.waitForTimeout(55)
      }
      await touch('touchEnd')
      await app.locator('.unpacked').first().waitFor({timeout:1200})
      await app.locator('.spread').waitFor()
      await by('loot flipAll').tap()
      await by('loot next').tap()
      const [left,right]=await app.evaluate(e=>{
        const b=e.toys.loose.find(x=>x.kind==='pack')
        return [-.36,.35].map(f=>[b.x+b.w*f*Math.cos(b.a)+b.h*.41*Math.sin(b.a),
          b.y+b.w*f*Math.sin(b.a)-b.h*.41*Math.cos(b.a)])
      })
      assert.ok(await app.evaluate((e,[x,y])=>!!e.shadowRoot.elementFromPoint(x,y)?.closest('.booster'),left))
      await touch('touchStart',...left)
      for(let i=1;i<=6;i++)await touch('touchMove',...left.map((v,j)=>v+(right[j]-v)*i/6))
      await touch('touchEnd')
      await app.locator('.spread').waitFor()
      await by('loot flipAll').tap()
      await by('loot summary').tap()
      assert.deepEqual(await read(),saved)
      console.log('Passed touch shake and swipe at 360×640')
    }
    await load(false)
    await act('loot summary')
    assert.deepEqual(await read(),saved)
    await act('dismiss')
    assert.equal(await app.locator('.district').getAttribute('data-room'),'club')
    assert.deepEqual((await read()).collection,saved.collection)
    assert.deepEqual(errors,[])
    console.log(engine.name(),'passed chips, collisions, tear, Royal, feral, early flip, double tap, reload and return to Club')
  }finally{await browser.close()}
}
;(async()=>{await run(webkit,true);await run(chromium,false)})().catch(e=>{console.error(e);process.exitCode=1})
