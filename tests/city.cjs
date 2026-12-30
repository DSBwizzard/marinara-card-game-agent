// Exercise the real Agent bundle and artwork in disposable Home tabs.
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
const assert=require('node:assert/strict')
const {mkdirSync}=require('node:fs')
const version=require('../package.json').version
const zip=new (require('adm-zip'))((process.env.CARDS_ARTIFACTS||'artifacts')+'/cards-'+version+'.zip')
const files=new Map()
const key='marinara.cards.professor-mari',tag='marinara-capability-cards'
const shots='.playtest/city'
const rooms=['club','diamond','hearts','vesper']
mkdirSync(shots,{recursive:true})
async function run(engine){
  const browser=await engine.launch({headless:true})
  try{
    const phone=engine===webkit
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},hasTouch:phone,isMobile:phone,reducedMotion:'reduce'})
    const errors=[]
    p.setDefaultTimeout(4200)
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    await p.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body{height:100%;margin:0}</style>'})
      const file=url.pathname.split('/').pop()
      if(!zip.getEntry(file))return route.abort()
      if(!files.has(file))files.set(file,zip.readFile(file))
      return route.fulfill({contentType:file==='client.js'?'text/javascript':file.endsWith('webp')?'image/webp':'image/png',body:files.get(file)})
    })
    const app=p.locator(tag)
    const load=async()=>{
      await p.goto('https://cards.test')
      await p.evaluate(async({tag,version})=>{
        await import('/client.js')
        const el=document.createElement(tag)
        el.capabilityProps={packageId:'cards',packageVersion:version,browserFullscreen:{active:false,setActive(v){
          this.active=v;el.dispatchEvent(new CustomEvent('marinara-capability-props'))
        }}}
        document.body.append(el)
      },{tag,version})
    }
    const by=id=>app.locator('[data-do="'+id+'"]')
    const act=async id=>{
      const button=by(id).filter({visible:true}).last()
      return phone?button.tap():button.click()
    }
    const shot=async name=>{
      await p.waitForLoadState('networkidle')
      await p.screenshot({path:shots+'/'+(phone?'mobile':'desktop')+'-'+name+'.png'})
    }
    const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
    const guestRows=app.locator('dialog[open] .guest')
    const seats=()=>guestRows.evaluateAll(els=>els.map(el=>el.dataset.do))
    const checkRoom=async room=>{
      const problems=await app.evaluate((el,room)=>{
        const root=el.shadowRoot,frame=root.querySelector('.district')
        const issues=[]
        if(frame.dataset.room!==room)issues.push('wrong room')
        const bounds=frame.getBoundingClientRect()
        const art=frame.querySelector(room==='city'?'.streets .scenery':'.venue>.scenery')
        const box=art.getBoundingClientRect()
        const [sx,sy]=getComputedStyle(art).backgroundSize.split(' ').map(n=>parseFloat(n)/100)
        const wide=bounds.width/bounds.height>=1.2
        // Check the pixel scale of the whole image, including the room atlas behind each crop.
        const [iw,ih]=room==='city'?(wide?[1672,941]:[941,1672]):(wide?[3344,1882]:[1933,3344])
        const ratio=(box.width*sx/iw)/(box.height*sy/ih)
        if(!Number.isFinite(ratio)||Math.abs(1-ratio)>.001)issues.push('distorted artwork '+ratio)
        const signs=[...root.querySelectorAll('.placard,.token,.skyline h1,.skyline button,.district>.cityLink')]
        for(const sign of signs){
          const rect=sign.getBoundingClientRect(),b=sign.closest('button')
          if(rect.left<bounds.left-1||rect.top<bounds.top-1||rect.right>bounds.right+1||rect.bottom>bounds.bottom+1)issues.push('clip '+sign.textContent)
          if(b&&root.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)?.closest('button')!==b)issues.push('blocked '+b.dataset.do)
          if(sign.classList.contains('token'))continue
          for(const other of signs.slice(signs.indexOf(sign)+1)){
            if(other.classList.contains('token'))continue
            const d=other.getBoundingClientRect()
            if(rect.left<d.right&&rect.right>d.left&&rect.top<d.bottom&&rect.bottom>d.top)issues.push('overlap '+sign.textContent+' / '+other.textContent)
          }
        }
        return issues
      },room)
      if(problems.length)errors.push([p.viewportSize(),room,problems])
    }
    await load()
    await app.evaluate(e=>e.save())
    assert.equal((await read()).collection.free,false)
    await act('catalogue')
    const section=app.locator('.journal select')
    await section.selectOption('professor')
    assert.equal(await app.locator('.unknown').count(),phone?6:18)
    assert.equal(await app.locator('.journal .printFace').count(),0)
    await act('turn 1')
    await app.locator('.journal input').fill('Classic Mari')
    assert.equal(await app.locator('.journal [data-card]').count(),0)
    await section.selectOption('recent')
    await shot('journal')
    assert.ok(await app.locator('.sleeve .printFace').evaluateAll(ns=>ns.length>0&&ns.every(n=>{
      const r=n.getBoundingClientRect(),s=n.parentElement.getBoundingClientRect()
      return r.width>s.width*.85&&Math.abs(r.width/r.height-5/7)<.01
    })))
    await app.locator('.journal input').fill('Ace of')
    assert.equal(await app.locator('.sleeve .pip').count(),4)
    assert.ok(await app.locator('.sleeve .pip').evaluateAll(ns=>ns.every(n=>
      n.firstElementChild.getBoundingClientRect().height<=n.clientHeight+1)))
    await app.locator('.journal input').fill('')
    await act('examine L1')
    assert.equal(await app.locator('.printTabs').count(),0)
    await act('pin L1');await act('close')
    await section.selectOption('pinned')
    assert.equal(await app.locator('.journal [data-card]').count(),1)
    await act('shelf');await shot('deck-boxes');await act('newDeck');await act('lead')
    await act('examine S4');await act('suggestList S4');await act('acceptDraft')
    const draft=(await read()).book.decks[0]
    assert.equal(Object.values(draft.list).reduce((n,v)=>n+v,0),60)
    assert.ok(draft.list.S4)
    await act('examine ♦');await act('swapCard ♦')
    const swap=app.locator('dialog article > [data-do^="tradeSlot "]')
    assert.equal(await swap.count(),3)
    await act(await swap.first().getAttribute('data-do'))
    const swapped=(await read()).book.decks[0].list
    assert.equal(swapped['♦'],(draft.list['♦']||0)+1)
    assert.equal(Object.values(swapped).reduce((n,v)=>n+v,0),60)
    await app.locator('.album .sheetCard > .printFace:visible').first().waitFor()
    await shot('deck-editor')
    if(phone)await act('tab list')
    await act('removeDeck');await act('confirmRemove');await act('close')
    await act('modes');await act('switch free')
    // Freeze the date and city seed only in the test profile, so the views agree.
    await p.clock.setFixedTime(new Date(2026,11,28,12))
    await app.evaluate(e=>{e.progress.city.seed=42;e.save()})
    await act('directory')
    await act((await seats()).find(v=>v.startsWith('guest M4 ')))
    assert.equal(await by('setLevel Hard').getAttribute('aria-pressed'),'true')
    await act('setLevel Expert')
    assert.equal(await by('setLevel Expert').getAttribute('aria-pressed'),'true')
    assert.match(await app.locator('.specialRules').textContent(),/no Prizes/)
    await shot('golden-levels')
    await act('plan B')
    assert.equal(await by('setLevel Standard').getAttribute('aria-pressed'),'true')
    assert.equal(await app.locator('.specialRules').count(),0)
    await act('dismiss');await act('visit city')
    await act('visit hearts');await act('shop')
    assert.equal((await read()).collection.free,true)
    await act('switch collection shop')
    assert.equal((await read()).collection.free,false)
    await act('exitBrowse');await act('visit city')
    await shot('city')
    await act('directory')
    const all=await seats()
    assert.equal(new Set(all.map(v=>v.split(' ')[1])).size,12)
    assert.ok(!all.some(x=>x.startsWith('guest L1 ')||x==='guest M1 club'))
    await act(all.find(v=>v.startsWith('guest M4 ')))
    assert.match(await app.locator('.rivalQuote').textContent(),/Hard.*don’t need to attack/)
    assert.match(await app.locator('.invitation p').textContent(),/one turn/)
    assert.match(await app.locator('.specialRules').textContent(),/no Prizes.*cannot claim Prizes/)
    assert.equal(await app.locator('.skillLevels').count(),0)
    await shot('golden-invitation')
    await act('new');await act('go 0')
    if(await app.evaluate(e=>e.g.phase==='bonus'))await act('go 0')
    assert.equal(await app.locator('.away .stakes').count(),0)
    assert.equal(await app.locator('.home .prizeChip').count(),4)
    await act('menu');await act('abandon');await act('leave');await act('visit city')
    for(const room of rooms){
      await act('visit '+room)
      await shot(room)
      await act('pickup')
      const here=await seats()
      assert.deepEqual(here,all.filter(v=>v.endsWith(' '+room)))
      assert.equal(here.length,3)
      await shot(room+'-pickup')
      await act(here[0])
      await shot(room+'-match')
      assert.ok(await by('new').isVisible())
      await act('others')
      assert.deepEqual(await seats(),here)
      await act('close')
      await act('visit city')
    }
    const portraits=[[360,684],[393,746],[424,683]]
    const sizes=phone?[[320,530],[390,710],[390,844],[430,932],[768,1024],[844,390]]:[[1366,768],[1440,900],[1024,768],[1280,1024],[800,600],[2560,1080],[720,380]]
    sizes.push(...portraits)
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height})
      await checkRoom('city')
      for(const room of rooms){
        await act('visit '+room);await checkRoom(room);await act('visit city')
      }
    }
    if(errors.length)console.error(errors)
    await p.setViewportSize(phone?{width:390,height:844}:{width:1440,height:900})
    await act('visit club');await act('desk');await act('personal')
    assert.ok(await by('plan B').isDisabled())
    await act('new')
    assert.equal((await read()).game.list,'M1A')
    assert.equal((await read()).city.match,'desk')
    await act('menu');await act('abandon');await act('leave')
    await act('practice');await act('lesson')
    await act('menu');await act('abandon');await act('leave')
    await act('visit city');await act('visit vesper');await act('highroller')
    assert.equal(await by('new').count(),0)
    assert.equal(await app.locator('dialog[open] [data-do=pickup]').count(),0)
    await act('close')
    await act('pickup')
    await act((await seats())[0]);await act('new')
    const initial=await read()
    assert.equal(initial.city.played,0)
    assert.equal(initial.city.match,'pickup')
    await load()
    assert.equal((await app.evaluate(e=>e.g)).initialSeed,initial.game.initialSeed)
    await act('go 0');await act('menu');await act('abandon');await act('leave')
    assert.equal((await read()).city.played,0)
    await act('visit city');await act('directory')
    assert.deepEqual(await seats(),all)
    const party=all.find(row=>row.startsWith('guest M7 '))
    await act(party)
    const {battle}=await import('../sim/duel.mjs')
    const {starter,strategies}=await import('../src/decks.js')
    for(const winner of [0,1,0]){
      if(winner===0&&!(await read()).city.played)await act('new')
      else await act('rematch')
      let result,seed=1
      for(;seed<100;seed+=2){
        result=battle([starter,strategies.M7A.list],seed,0,undefined,true)
        if(result.winner===winner)break
      }
      assert.equal(result.winner,winner)
      const last=result.actions.pop()
      await p.evaluate(({key,seed,plays})=>{
        const data=JSON.parse(localStorage.getItem(key))
        Object.assign(data.game,{initialSeed:seed,plays})
        localStorage.setItem(key,JSON.stringify(data))
      },{key,seed,plays:result.actions})
      await load()
      await app.evaluate((e,a)=>{if(!e.g.result)e.apply(a)},last)
      assert.ok(await app.locator('.feltTable .outcome').isVisible())
      assert.equal(await app.locator('.town').count(),0)
      if(winner===0){
        await act('loot toss')
        assert.equal(await app.locator('.booster').count(),2)
        await act('loot summary')
        assert.equal(await app.locator('.pullRow').count(),(await read()).city.played===1?3:2)
      }
      assert.ok(await by('rematch').isVisible())
    }
    const saved=await read()
    assert.equal(saved.city.played,3)
    assert.equal(saved.collection.dust,325)
    assert.equal(saved.collection.wins.M7A,2)
    await load()
    assert.deepEqual(await read(),saved)
    await act('loot summary')
    await act('rematch')
    assert.equal((await read()).game.list,'M7A')
    await act('menu');await act('abandon');await act('leave')
    await act('visit city');await act('directory')
    assert.notDeepEqual(await seats(),all)
    await act((await seats()).find(v=>v.startsWith('guest M7 ')))
    await act('plan B')
    assert.equal((await read()).book.rival,'M7B')
    assert.equal(await by('opponentList').count(),0)
    assert.match(await app.locator('.invitation h2').innerText(),/After-Party/)
    assert.match(await app.locator('.rivalQuote').textContent(),/back to bed/)
    assert.equal(await app.locator('.rivalQuote strong').count(),0)
    assert.equal(await app.locator('.placard:visible').count(),0)
    await shot('after-party')
    await act('dismiss');await act('visit city');await act('visit hearts')
    await act('shop')
    await shot('card-counter')
    const stock=(await read()).collection.shop.stock
    assert.equal(stock.length,4)
    await act('offer 0');await act('holdOffer 0')
    assert.equal((await read()).collection.shop.held.k,stock[0].k)
    await act('exitBrowse');await act('trades')
    const input=app.locator('input[type=search]')
    await input.fill('Heavy Hitter')
    await act('examine S4')
    if(await by('make S4').isEnabled()){
      await act('make S4');await act('craftOne S4')
      assert.equal((await read()).collection.dust,285)
      await act('close');await act('exitBrowse');await act('trades')
      await input.fill('Heavy Hitter');await act('examine S4');await act('dust S4');await act('dustOne S4')
      assert.equal((await read()).collection.dust,295)
    }
    await act('close');await act('exitBrowse')
    assert.equal((await read()).book.decks.length,0)
    await act('build');await act('catalogue');await act('exitBrowse')
    await act('shop')
    await act('packOffer 0');await act('buyPack 0')
    assert.equal(await app.locator('.booster').count(),1)
    const paid=(await read()).collection
    assert.equal(paid.shop.receipt.pack.length,5)
    assert.deepEqual(paid.last,saved.collection.last)
    await act('loot unseal');await act('loot flipAll');await act('loot summary')
    assert.equal(await app.locator('.collected').count(),5)
    await act('loot counter');await act('reopenPack');await act('loot summary')
    assert.deepEqual((await read()).collection,paid)
    await act('loot counter');await act('exitBrowse')
    await act('visit city');await act('menu');await act('quick')
    await act('roster')
    assert.equal(await by('rival L1').count(),0)
    await act('visit city');await act('full')
    assert.equal(await by('full').getAttribute('aria-pressed'),'true')
    await p.emulateMedia({reducedMotion:'no-preference'})
    await act('visit diamond')
    await app.evaluate(async e=>{await Promise.all(e.shadowRoot.querySelector('.district').getAnimations({subtree:true}).map(a=>a.finished))})
    await checkRoom('diamond')
    await act('tournament')
    await act('pickup')
    assert.equal(await guestRows.count(),3)
    await act('close')
    // A late collection can ask once a day and buy exactly one option.
    const {pageKeys}=await import('../src/discovery.js')
    await app.evaluate((el,keys)=>{
      el.collection.seen=[...new Set([...el.collection.seen,...keys])]
      el.collection.dust=5000
      el.save()
    },pageKeys('First Message').slice(0,100))
    await act('visit city');await act('visit hearts');await act('shop')
    await act('specialOrder 0')
    const request=(await read()).collection.shop.desk
    assert.equal(request.length,3)
    await shot('special-order')
    await act('offer d1');await act('buyOffer d1')
    const after=(await read()).collection
    assert.equal(after.copies[request[1].k],1)
    assert.ok(after.dust<5000)
    assert.equal(after.shop.desk.length,0)
    await load();await act('shop')
    assert.equal(await by('specialOrder 0').count(),0)
    assert.deepEqual((await read()).collection,after)
    assert.deepEqual(errors,[])
    console.log(engine.name(),'passed',sizes.length,'layouts, venues, desk, practice, pickup, rewards, rematch, shop and saves')
  }finally{await browser.close()}
}
;(async()=>{for(const engine of [chromium,webkit])await run(engine)})().catch(err=>{console.error(err);process.exitCode=1})
