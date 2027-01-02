// Package-level browser smoke test. Fake only the host element and package-file endpoints.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || '@playwright/test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const archive=new (require('adm-zip'))((process.env.CARDS_ARTIFACTS||'artifacts')+'/aces-high-'+require('../package.json').version+'.zip')
const {version,id}=JSON.parse(archive.readAsText('manifest.json'))
const tag='marinara-capability-'+id
const problems=[]
const bytes=new Map(archive.getEntries().map(e=>[e.entryName,e.getData()]))
async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true})
  try{
    const p=await browser.newPage({viewport:{width:390,height:710},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
    p.on('pageerror',e=>problems.push(e.message))
    p.on('console',m=>{if(m.type()==='error')problems.push(m.text())})
    await p.route('**/*',async r=>{
      const path=new URL(r.request().url()).pathname
      if(path==='/')return r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;height:100dvh}</style>'})
      const fn=path.endsWith('/client')?'client.js':path.split('/').pop()
      if(path.startsWith('/api/capability-packages/cards/')&&archive.getEntry(fn)){
        return r.fulfill({contentType:fn==='client.js'?'text/javascript':fn.endsWith('.webp')?'image/webp':'image/png',body:bytes.get(fn)})
      }
      return r.abort()
    })
    const load=async()=>{
      await p.goto('https://host.invalid/')
      await p.evaluate(async({tag,id,version})=>{
        await import('/api/capability-packages/cards/client?v='+version)
        const e=document.createElement(tag)
        e.setAttribute('view','browser')
        document.body.append(e)
        e.capabilityProps={packageId:id,packageVersion:version,browserFullscreen:{active:false,setActive(v){
          this.active=v;e.dispatchEvent(new CustomEvent('marinara-capability-props'))
        }}}
        e.dispatchEvent(new CustomEvent('marinara-capability-props'))
      },{tag,id,version})
      // This suite covers the quick duel controls. The city has its own
      // end-to-end suite, including the first screen of a fresh install.
      if(await p.locator('.firstDeal').count()){
        await p.locator('[data-do="welcome"]').tap()
        await p.locator('[data-do="learn city"]').tap()
        await p.locator('[data-do="pickStarter roller"]').tap()
        await p.locator('[data-do="keepStarter roller city"]').tap()
      }
      if(await p.locator('.town').count()){
        await p.locator('[data-do=menu]').tap()
        await p.locator('[data-do=quick]').tap()
      }
    }
    await load()
    await p.locator('[data-do=modes]').first().tap()
    await p.locator('[data-do="switch free"]').tap()
    fs.mkdirSync('.playtest',{recursive:true})
    const snap=async label=>{await p.waitForTimeout(130);await p.screenshot({path:'.playtest/'+label+'.png'})}
    const by=key=>p.locator(`[data-do="${key}"]`)
    const tap=async key=>{
      if(!key.startsWith('play '))return by(key).first().tap({timeout:2200})
      await p.locator('.mine .leaf[data-key="'+key.slice(5)+'"]').first().tap({timeout:2200})
      const play=p.locator('dialog .handView .cardCommand')
      if((await play.getAttribute('data-do',{timeout:2200})).startsWith('play '))await play.tap()
    }
    const state=()=>p.locator(tag).evaluate(e=>e.g)
    const has=async key=>await by(key).count()>0
    const size=(width,height)=>p.setViewportSize({width,height})
    const stage=async(g)=>{
      await p.locator(tag).evaluate((e,g)=>{e.g=g;e.flash='';e.clear()},g)
    }
    const {artwork,prints,packagedMaster}=await import('../src/art.js')
    const portraits=['pinstripe-m1','fm-m2','fm-m3','mari-golden','fm-m5','fm-m6']
    const newSizes=Object.fromEntries(Object.entries(require('../src/illustrations.json')).map(([id,v])=>[artwork[id],[v.width,v.height]]))
    const checkPortrait=async(el,label)=>{
      const url=await el.evaluate(node=>getComputedStyle(node).backgroundImage.slice(5,-2))
      assert.equal(new URL(url).pathname,'/api/capability-packages/cards/assets/'+label+'.webp')
      assert.equal(new URL(url).searchParams.get('v'),version)
      assert.deepEqual(await p.evaluate(async url=>{
        const image=new Image()
        image.src=url
        await image.decode()
        return [image.naturalWidth,image.naturalHeight]
      },url),label==='fm-rq'?[914,1280]:label==='mari-golden'?[1254,1254]:label==='pinstripe-m1'?[1042,1510]:label.startsWith('pinstripe-')?[1060,1484]:label.startsWith('folio-')?[3500,980]:label.startsWith('art-')?newSizes[label]??(/^art-vg[1-4]$/.test(label)?[540,756]:[800,1120]):[720,720])
    }
    const painting=key=>prints[key]?'.printArt':'.printArt .art'
    for(const [i,label] of portraits.entries()){
      await checkPortrait(by('rival M'+(i+1)).locator('.art'),label)
      await tap('rival M'+(i+1))
      await checkPortrait(p.locator('.hero '+painting('M'+(i+1))),label)
      await snap('approved-'+label)
    }
    await tap('rival M7')
    assert.equal(await p.locator('.lineup .rival').count(),7)
    assert.equal(await p.locator('.lounge h1').innerText(),'Party Mari')
    await checkPortrait(p.locator('.hero '+painting('M7')),artwork.M7||'fm-m3b')
    await tap('chooseList');await tap('list B');await load()
    assert.equal(await p.locator('.lounge h1').innerText(),'After-Party Mari')
    assert.match(await by('chooseList').innerText(),/Five More Minutes/i)
    await checkPortrait(p.locator('.hero '+painting('M7B')),artwork.M7B||'fm-m2c')
    for(const [w,h] of [[320,560],[720,380],[390,710]]){
      await size(w,h)
      const visible=await p.locator('.lineup').evaluate(el=>{
        const rect=el.getBoundingClientRect()
        const items=Array.from(el.children,b=>b.getBoundingClientRect())
        return items.every(x=>x.left>=0&&x.right<=innerWidth&&x.left>=rect.left-1&&x.right<=rect.right+1)
      })
      assert.ok(visible,'Seven portraits fit at '+w)
    }
    await snap('after-party')
    await tap('rival M1')
    await snap('opening')
    await tap('rival M6');await tap('chooseList');await tap('list B')
    await tap('build');await tap('newDeck');await tap('blank');await tap('showCards')
    const drawer=p.locator('.deckTray'),search=drawer.locator('input')
    assert.equal(await search.getAttribute('placeholder'),'Search')
    assert.equal(await drawer.locator('select').inputValue(),'')
    for(const [line,id] of [['130hp','S4'],['10x2','S4'],['same target twice','S4'],
      ["professor's privilege",'M1'],['the tracks were hers','D8'],['friendly active character regenerating','EH5']]){
      await search.fill(line)
      assert.equal(await by('examine '+id).count(),1,line)
    }
    await tap('cardSize')
    await tap('previewCopy EH5');await tap('insert EH5')
    assert.equal(await p.locator('.deckTotal').innerText(),'1/60')
    assert.equal(await by('deckRead EH5').count(),1)
    assert.equal(await drawer.locator('.largeCards').count(),1)
    await tap('hideCards')
    await tap('showCards')
    assert.equal(await search.inputValue(),'friendly active character regenerating')
    await tap('undoDeck')
    assert.equal(await p.locator('.deckTotal').innerText(),'0/60')
    await tap('cardSize')
    await search.fill('')
    assert.equal(await p.locator('.catalogueItem').count(),375)
    for(const [i,label] of portraits.entries())await checkPortrait(by('examine M'+(i+1)).locator(painting('M'+(i+1))),label)
    const {retired}=await import('../src/cards.js')
    for(const [key,path] of Object.entries(artwork)){
      if(retired.has(key)){
        assert.equal(await by('examine '+key).count(),0)
        continue
      }
      await checkPortrait(by('examine '+key).locator(painting(key)),packagedMaster(key))
    }
    await snap('binder')
    assert.ok((await p.locator('.catalogueItem').first().boundingBox()).height>110)
    await tap('suit ♦')
    assert.equal(await p.locator('.catalogueItem').count(),100)
    await tap('suit all')
    const cardType=p.locator('select[aria-label="Card type"]')
    await cardType.selectOption({label:'Aces'})
    assert.equal(await p.locator('.catalogueItem').count(),4)
    await snap('aces')
    const aces=p.locator('.album .feltAce')
    assert.equal(await aces.count(),4)
    assert.ok(await aces.evaluateAll(nodes=>nodes.every(n=>n.querySelectorAll('i').length===2&&
      [...n.querySelectorAll('i')].every(i=>i.textContent==='A'+n.dataset.pip)&&n.querySelector('strong').textContent===n.dataset.pip)))
    await tap('examine ♦')
    assert.equal(await p.locator('dialog').getAttribute('aria-label'),'Ace of Diamonds')
    assert.equal(await p.locator('dialog .feltAce').count(),1)
    assert.doesNotMatch(await p.locator('dialog').innerText(),/Attach this Ace/)
    await tap('close')
    await cardType.selectOption({label:'All types'})
    await tap('deckTools');await tap('rename')
    await p.locator('.deckTitle').fill('The <strong>test</strong>')
    await tap('named')
    await p.locator('input[type=search]').fill('quartermaster')
    assert.equal(await p.locator('.catalogueItem').count(),1)
    await tap('examine F26')
    assert.match(await p.locator('dialog').innerText(),/Fully Equipped/)
    await tap('close')
    await p.locator('input[type=search]').fill('equipment manager')
    await tap('examine C1');await snap('item04');await p.locator('dialog [data-do="plus C1"]').tap();await tap('close')
    assert.equal(await p.locator('main').evaluate(e=>e.scrollWidth-e.clientWidth),0)
    await tap('deckTools')
    assert.equal(await by('fill').innerText(),'Suggest Aces')
    await tap('fill')
    assert.match(await p.locator('dialog').innerText(),/59 × Ace of Clubs/)
    assert.equal(await p.locator('dialog .aceMix .feltAce[data-pip="♣"]').count(),1)
    await tap('acceptAces')
    await tap('deckTools');await tap('done');await load()
    assert.ok((await p.locator('.lounge').innerText()).includes('The <strong>test</strong>'))
    await tap('chooseList');await tap('copyRival');await snap('rivalCopy')
    await size(1320,810);await snap('desktopBuild')
    await tap('deckTools');await tap('done');await snap('desktopLobby')
    await tap('new');await tap('go 0')
    const match=await state()
    assert.ok(match.list==='M6B'&&match.playerDeck.M6C===3)
    await load()
    assert.deepEqual(await state(),match)
    await tap('menu');await tap('abandon');await tap('leave')
    await size(390,710)
    await tap('rival M1');await tap('shelf');await tap('preview -1');await tap('use -1')
    await tap('deck')
    await p.locator('dialog .printFace:has(.print-legend) .printArt').first().waitFor()
    await snap('starter03')
    await tap('close')
    await tap('practice');await snap('practice03');await tap('relay')
    await snap('ace')
    const hand=p.locator('.hand')
    const rack=(await state()).players[0].hand
    assert.equal(await hand.locator('.leaf').count(),rack.length)
    assert.equal(await hand.locator('.feltAce[data-pip="♠"]').count(),rack.filter(k=>k==='♠').length)
    assert.equal(await hand.locator('.feltAce,.printFace').count(),rack.length)
    assert.equal(await p.locator('.handBtn,.benchLabel,.limits').count(),0)
    assert.equal(await p.locator('.away .prizeChip').count(),4)
    await tap('discard 0')
    assert.match(await p.locator('dialog').innerText(),/Empty discard pile/)
    await tap('close')
    await tap('play ♠');await tap('slot 0 0')
    await tap('end')
    await p.waitForFunction(t=>{const g=document.querySelector(t).g;return g.turn===3&&!g.choice},tag)
    await tap('play ♠');await tap('slot 0 0')
    await tap('slot 0 0');await tap('move 0 0');await tap('slot 1 0')
    await tap('prep2');await tap('end')
    await p.waitForFunction(t=>{const g=document.querySelector(t).g;return g.turn===5&&!g.choice},tag)
    await tap('play ♠');await tap('slot 0 0')
    await tap('slot 0 1');await tap('bet 1');await tap('slot 1 0')
    const shot=await state()
    assert.equal(shot.choice.title,'Call Your Shot')
    await load()
    assert.deepEqual(await state(),shot)
    await tap('go 0')
    assert.equal(await p.locator('.stake').count(),1)
    await snap('highroller')
    await tap('slot 0 0');await tap('move 0 1');await tap('slot 1 0')
    await tap('go 0')
    assert.equal((await state()).players[0].hand.length,shot.players[0].hand.length+2)
    assert.equal((await state()).phase,'action')
    await tap('hand 0')
    assert.equal(await p.locator('.handView .cardCommand').count(),0)
    await p.keyboard.press('Escape')
    await tap('prep2')
    assert.equal((await state()).phase,'prep2')
    await tap('menu');await tap('abandon');await tap('leave')
    await tap('full')
    assert.ok(await p.locator('[aria-label="Exit fullscreen"]').count())
    await tap('practice');await tap('lesson')
    await tap('play ♠');await tap('slot 0 1')
    await tap('play G4');await tap('slot 0 1')
    await tap('end')
    await p.waitForFunction(t=>document.querySelector(t).g.turn===3,tag)
    assert.equal((await state()).choice,null)
    assert.deepEqual((await state()).players[0].b[1].status,[])
    await tap('play ♥');await tap('slot 0 1')
    await tap('play E1');await p.locator('dialog .cardCommand').tap()
    const empowered=await state()
    assert.deepEqual(empowered.players[0].b[1].status,['Empowered'])
    assert.equal(empowered.choice,null)
    await load()
    assert.deepEqual(await state(),empowered)
    await snap('surge')
    await tap('slot 0 1')
    await snap('borrow')
    await tap('borrow 1')
    assert.equal(await p.locator('dialog .printFace').getAttribute('data-card'),'S1')
    await tap('move 1 2 2')
    assert.ok(await p.locator('.aiming .forecast').count())
    await p.locator('.dealer .go').tap()
    assert.deepEqual((await state()).players[1].b.slice(0,2).map(u=>u.hp),[70,60])
    assert.deepEqual((await state()).players[0].b[1].status,[])
    await tap('go 0')
    assert.equal((await state()).players[0].b[1].key,'S1')
    await tap('menu');await tap('abandon');await tap('leave')
    await tap('new')
    await tap('go 0')
    if((await state()).phase==='bonus')await tap('go 0')
    await snap('setup')
    await tap('auto')
    await tap('ready')
    if((await state()).side)await p.waitForFunction(t=>!document.querySelector(t).g.side,tag)
    const g=await state()
    await load()
    assert.deepEqual(await state(),g)
    g.turn=5;g.phase='prep';g.attached=g.event=false;g.spent=[false,false]
    const u=(key,hp,energy=[],gear=null)=>({key,hp,energy,gear,status:[],hit:-1})
    g.players[0].b=[u('H3',30,['♥','♠'],'GH1'),u('S2',110,['♠','♥']),u('H1',120),u('H4',110),null]
    g.players[1].b=[u('M1',120,['♠','♥']),u('S1',50,['♠']),u('S3',110),u('H5',100),null]
    g.players[0].hand=['E1','E2','♥','G2','♠','E3','EH1']
    await require('./gestures.cjs')({p,by,tap,snap,state,stage,base:g})
    await stage(g)
    for(const [w,h] of [[320,530],[844,330],[390,710]]){
      await size(w,h)
      await tap('hand 2')
      const face=await p.locator('.inHand').boundingBox()
      const play=await p.locator('.handView .cardCommand').boundingBox()
      assert.ok([face,play].every(b=>b.x>=0&&b.y>=0&&b.x+b.width<=w&&b.y+b.height<=h))
      assert.ok(face.x+face.width<=play.x||face.y+face.height<=play.y)
      await p.touchscreen.tap(5,5)
      assert.equal(await p.locator('dialog').isVisible(),false)
    }
    // A read-only tap shows exactly the print. The table still owns live stats.
    const reader=structuredClone(g)
    reader.players[1].b[0]=u('F01',60,['♠','♥'],'G6')
    reader.players[1].b[0].status=['Poisoned']
    await stage(reader)
    await tap('slot 1 0')
    const dialog=p.locator('dialog')
    assert.equal(await dialog.locator('.printFace').count(),1)
    assert.equal(await dialog.locator('.print-name').textContent(),'Curtain Caller')
    assert.equal(await dialog.locator('.spec,.onTable,.move,.printTabs,.printEdition,.printedMove,.cardCommand,.icon').count(),0)
    assert.equal(await dialog.locator('.printFace').evaluate(el=>el.outerHTML),await by('slot 1 0').locator('.activeStack>.printFace').evaluate(el=>el.outerHTML))
    for(const [width,height] of [[320,530],[844,330],[1366,768],[390,710]]){
      await size(width,height)
      const box=await dialog.locator('.printFace').boundingBox()
      assert.ok(Math.abs(box.width/box.height-5/7)<.001)
      assert.ok(box.x>0&&box.y>0&&box.x+box.width<width&&box.y+box.height<height)
      assert.ok(Math.abs(box.y*2+box.height-height)<2)
    }
    await snap('curtain-caller')
    await p.touchscreen.tap(4,4)
    assert.equal(await dialog.isVisible(),false)
    const worn=await by('slot 1 0').locator('.tucked').boundingBox()
    await p.touchscreen.tap(worn.x+worn.width/2,worn.y+worn.height*.94)
    assert.equal(await dialog.locator('.printFace').getAttribute('data-card'),'G6')
    await p.keyboard.press('Escape')
    await by('slot 1 0').locator('.boost').tap()
    assert.match(await dialog.innerText(),/Poisoned/)
    await tap('close')
    assert.deepEqual(await state(),reader)
    await stage({...g,result:{winner:0,reason:'The Golden One · All five pieces in hand.',golden:true}})
    assert.equal(await p.locator('.assembled .art').count(),5)
    await snap('assembled')
    await stage(g)
    for(const phase of ['prep','prep2']){
      const vacancy=structuredClone(g)
      vacancy.phase=phase
      vacancy.players[0].hand=['S1']
      vacancy.players[0].b[1]=null
      await stage(vacancy)
      assert.equal(await p.locator('.promotable').count(),0)
      await tap('play S1')
      assert.deepEqual(await p.locator('.slot.target').evaluateAll(slots=>slots.map(s=>s.dataset.slot)),['0-4'])
      await tap('slot 0 4')
      assert.equal((await state()).players[0].b[1],null)
      assert.equal((await state()).players[0].b[4].key,'S1')
    }
    const promote=structuredClone(g)
    promote.phase='promote'
    promote.players[0].b[0]=promote.players[0].b[1]=null
    await stage(promote)
    assert.equal(await p.locator('.promotable').count(),2)
    await tap('slot 0 2')
    await tap('slot 0 1')
    assert.equal((await state()).phase,'promote')
    assert.deepEqual((await state()).players[0].hand,promote.players[0].hand)
    await tap('slot 0 3')
    const filled=await state()
    assert.equal(filled.phase,'prep')
    assert.deepEqual(filled.players[0].b.slice(0,2).map(u=>u.key),['H4','H1'])
    assert.equal(filled.players[0].hand.length,promote.players[0].hand.length+1)
    const suited=structuredClone(g)
    suited.players[0].hand=['ES4']
    suited.players[0].b[1]=u('H1',100)
    suited.players[0].b[2]=u('S1',90)
    await stage(suited)
    await tap('play ES4')
    await p.locator('dialog .handView .cardCommand').tap()
    assert.equal((await state()).event,true)
    assert.ok((await state()).players[0].discard.includes('ES4'))
    await stage(g)
    for(const u of g.players.flatMap(p=>p.b).filter(Boolean)){
      assert.ok(await p.locator('.slot .activeStack > .printFace[data-card="'+u.key+'"]').count(),u.key)
    }
    await snap('phone')
    // Use the actual Pinstripe renderer across both rows, including all ten ink paintings.
    const ink=structuredClone(g)
    for(const [s,letter] of ['S','H'].entries())ink.players[s].b=Array.from({length:5},(_,i)=>u(letter+(i+1),50))
    await stage(ink)
    for(const [s,letter] of ['S','H'].entries())for(let i=0;i<5;i++){
      const key=letter+(i+1)
      const occupied=by('slot '+s+' '+i)
      assert.equal(await occupied.locator('.activeStack > .standard[data-card="'+key+'"]').count(),1,key)
      await checkPortrait(occupied.locator('.printArt'),packagedMaster(key))
    }
    await snap('ten-pinstripes')
    const busy=structuredClone(g)
    busy.players[0].hand=Array(12).fill('♠').concat('G2')
    busy.players[0].discard=['E1','S4','♣','E1']
    busy.players[1].discard=['S2','H2']
    await stage(busy)
    assert.equal(await p.locator('.mine .leaf').count(),13)
    assert.equal(await p.locator('.oppo .feltBack').count(),busy.players[1].hand.length)
    assert.equal(await p.locator('.oppo [data-key],.oppo .printFace').count(),0)
    const scrollable=await p.locator('.mine').evaluate(h=>h.scrollWidth>h.clientWidth)
    assert.ok(scrollable)
    const cd=await p.context().newCDPSession(p)
    const box=await hand.locator('.leaf').first().boundingBox()
    const touch=(type,dy=0)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width/2,y:box.y+30+dy}]})
    await touch('touchStart')
    await touch('touchMove',-65)
    await touch('touchEnd')
    await dialog.locator('.wideFan').waitFor({timeout:1300})
    assert.equal(await dialog.locator('.browseLeaf').count(),13)
    await snap('hand-spread')
    assert.equal(await dialog.locator('.fanFocus .feltAce').count(),1)
    await p.keyboard.press('ArrowRight')
    assert.equal(await dialog.locator('[aria-pressed=true]').getAttribute('data-index'),'1')
    await dialog.locator('.handView').tap({position:{x:8,y:22}})
    assert.equal(await dialog.isVisible(),false)
    await touch('touchStart')
    await p.waitForTimeout(620)
    await touch('touchEnd')
    await dialog.locator('.feltAce[data-pip="♠"]').waitFor({timeout:1300})
    assert.equal(await dialog.getAttribute('aria-label'),'Ace of Spades')
    await tap('close')
    await cd.detach()
    await tap('play G2')
    await tap('cancel')
    await tap('discard 0')
    assert.deepEqual(await p.locator('dialog .discarded').evaluateAll(ns=>ns.map(n=>n.dataset.do)),['read E1','read ♣','read S4','read E1'])
    await tap('read S4')
    assert.ok(await p.locator('dialog .standard[data-card=S4]').count())
    await p.locator('dialog [data-do="discard 0"]').tap()
    await tap('close')
    await tap('discard 1')
    assert.deepEqual(await p.locator('dialog .discarded').evaluateAll(ns=>ns.map(n=>n.dataset.do)),['read H2','read S2'])
    await tap('close')
    await tap('stock 1')
    assert.equal(await p.locator('dialog .printFace').count(),0)
    await tap('close')
    assert.deepEqual(await state(),busy)
    await tap('stock 0')
    await dialog.locator('[data-do^="peek "]').first().tap()
    assert.equal(await dialog.locator('.duelPrint').count(),1)
    await dialog.locator('.dismissPrint').tap()
    assert.ok(await dialog.locator('[data-do^="peek "]').count())
    await tap('close')
    await stage(g)
    await tap('slot 0 0')
    await snap('detail')
    await tap('swap 0')
    await snap('swap')
    for(const [w,h] of [[320,530],[360,595],[390,660],[430,810],[844,330],[1024,690],[1380,830]]){
      await size(w,h)
      const metrics=await p.locator(tag).evaluate(e=>{
        const r=e.shadowRoot,main=r.querySelector('main')
        return [main.scrollWidth-main.clientWidth,main.scrollHeight-main.clientHeight,...[...r.querySelectorAll('.slot,.go,.pile,.handBtn,.controls .icon,.icon')].filter(b=>{
          const box=b.getBoundingClientRect()
          return box.width>0&&!b.contains(r.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
        }).map(b=>b.dataset.do)]
      })
      console.log(w,h,metrics)
      assert.deepEqual(metrics,[0,0])
      if([320,844,1380].includes(w))await snap('swap'+w)
    }
    await size(390,710)
    await tap('slot 0 2')
    assert.ok((await state()).spent[0])
    await tap('slot 0 1');await tap('move 1 1')
    await snap('attack')
    await tap('slot 1 1')
    await snap('prizes')
    await tap('go 2')
    assert.equal((await state()).players[0].prizes.length,3)
    assert.equal((await state()).phase,'prep2')
    // Exercise the new mobile prompts including a voluntary pass and a hidden exchange.
    const duo=structuredClone(g)
    duo.players[0].b=[u('M3',110,['♦']),u('RQ',120,['♦','♠']),null,null,null]
    duo.players[1].b=[u('H9',120),u('C8',130),null,null,null]
    const research=structuredClone(duo)
    research.players[0].deck=['S4','♦','S1','G2']
    research.players[0].hand=['E2']
    await stage(research)
    await tap('slot 0 1')
    await dialog.locator('[aria-label="Peer Review"]').tap({timeout:2200})
    assert.equal((await state()).choice.title,'Peer Review')
    await tap('go 0');await tap('go 1')
    assert.equal((await state()).choice.title,'Can I Keep That?!')
    await tap('go 0')
    assert.deepEqual((await state()).players[0].hand,['E2','S4'])
    assert.deepEqual((await state()).players[0].deck,['S1','♦','G2'])
    await tap('slot 0 0');await tap('move 0 0');await tap('slot 1 0')
    assert.equal((await state()).choice.title,'Autograph Please!')
    await tap('go 0')
    assert.deepEqual((await state()).players[0].hand,['S4','S1'])
    await tap('slot 0 1');await tap('move 1 1');await tap('slot 1 0')
    assert.equal((await state()).players[1].b[0].hp,70)
    const office=structuredClone(duo)
    office.players[0].b[0]={...u('M2',120,['♦']),files:1}
    office.players[1].b[2]=u('S1',90)
    office.players[1].b[3]=u('H3',120)
    await stage(office)
    await tap('slot 0 0');await tap('move 0 1');await tap('slot 1 1')
    await p.locator('dialog button',{hasText:'Guard'}).tap()
    assert.equal((await state()).players[1].b[1].key,'H3')
    const gold=structuredClone(duo)
    // Leave room for the opposing draw so this response needs no discard.
    gold.players[1].hand=[]
    Object.assign(gold.players[0],{assembly:true,hand:['M4','LA','RA','LL','PX','♣'],prizes:['RL','E4','G5','♥']})
    await stage(gold)
    await tap('play PX');await dialog.locator('.cardCommand').tap()
    await p.locator('dialog button',{hasText:'Right Leg'}).tap()
    assert.equal((await state()).result,null)
    await p.locator('dialog button',{hasText:'Ace of Clubs'}).tap()
    assert.equal((await state()).result,null)
    await p.locator(tag).evaluate(e=>{e.apply({type:'end'});clearTimeout(e.timer)})
    assert.equal((await state()).players[0].revealed,true)
    assert.match(await p.locator('.lastTurn').innerText(),/You win next turn/)
    await p.locator(tag).evaluate(e=>e.apply({type:'end'}))
    assert.equal((await state()).result.winner,0)
    assert.ok((await p.locator('.feltTable .outcome').innerText()).includes('All five pieces'))
    const danger=structuredClone(duo)
    Object.assign(danger,{list:'M4A',turnSide:1,side:1})
    Object.assign(danger.players[1],{assembly:true,hand:['M4','LA','RA','LL','RL','E2','♥']})
    await p.locator(tag).evaluate((e,g)=>{e.g=g;e.apply({type:'end'})},danger)
    assert.equal(await p.locator('.oppo .printFace').count(),5)
    assert.equal(await p.locator('.oppo .feltBack').count(),2)
    assert.match(await p.locator('.lastTurn').innerText(),/Mari wins next turn/)
    await snap('golden-warning')
    const trim=structuredClone(duo)
    trim.players[0].hand.push('E2','♥')
    await stage(trim)
    await p.locator(tag).evaluate(e=>e.apply({type:'end'}))
    // Tap the exposed edge of the overlapping print, as in the hand fan.
    const selectDiscard=async i=>{
      const leaf=await by('focus '+i).boundingBox()
      await p.touchscreen.tap(leaf.x+leaf.width*.18,leaf.y+leaf.height*.39)
    }
    await selectDiscard(7)
    assert.match(await dialog.locator('.cardCommand').innerText(),/Discard.*9.*7/)
    await snap('discard-to-seven')
    await dialog.locator('.cardCommand').tap()
    assert.equal((await state()).players[0].discard.at(-1),'E2')
    assert.equal((await state()).players[0].hand[1],'E2')
    assert.match(await dialog.locator('.cardCommand').innerText(),/Discard.*8.*7/)
    await selectDiscard(2)
    await dialog.locator('.cardCommand').tap()
    assert.equal((await state()).players[0].hand.length,7)
    assert.equal((await state()).players[0].discard.at(-1),'♥')
    // Test a real recovery decision in a narrow viewport, including the older Ace.
    const pool=structuredClone(g)
    pool.players[0].b[0]=u('B4',120,['♣'])
    pool.players[0].discard=['♠','G2','♣','♣']
    await size(320,530)
    await stage(pool)
    await tap('slot 0 0')
    assert.equal(await dialog.locator('.print-name').textContent(),'Pool Shark')
    assert.equal(await dialog.locator('.printFace').getAttribute('class'),await by('slot 0 0').locator('.activeStack>.printFace').getAttribute('class'))
    assert.deepEqual(await state(),pool)
    await tap('move 0 0');await tap('slot 1 0')
    const options=p.locator('dialog .recoverPick')
    assert.equal(await options.count(),2)
    await snap('choose-ace')
    assert.ok(await options.evaluateAll(rows=>rows.every(b=>b.scrollWidth<=b.clientWidth)))
    await options.filter({hasText:'Ace of Spades'}).tap()
    assert.equal((await state()).players[0].hand.at(-1),'♠')
    assert.equal((await state()).choice,null)
    await size(390,710)
    const heavy=structuredClone(g)
    heavy.players[0].b[0]=u('S4',130,['♠','♠','♥'])
    const equipped=structuredClone(heavy)
    equipped.players[0].b[0].gear='G6'
    equipped.players[0].b[1]=u('M1',120)
    equipped.players[0].b[2]=u('S1',90)
    await stage(equipped)
    await tap('slot 0 0')
    assert.equal(await by('move 0 0').innerText(),'Jab')
    assert.equal(await dialog.locator('.printedMove[data-do="move 0 0"]').count(),0)
    for(const [w,h] of [[320,530],[844,330],[390,710]]){
      await size(w,h)
      const card=await dialog.locator('.duelPrint').boundingBox()
      const buttons=await dialog.locator('.cardCommand').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().toJSON()))
      assert.equal(buttons.length,3)
      assert.ok(buttons.every(b=>b.left>=0&&b.right<=w&&b.top>card.y+card.height&&b.bottom<=h))
    }
    await tap('borrow 0');await tap('slot 0 2')
    assert.equal(await dialog.locator('.print-name').textContent(),'Runner')
    assert.equal(await dialog.locator('.printedMove[data-do="move 0 2 2"]').count(),1)
    await tap('close')
    assert.deepEqual(await state(),equipped)
    await tap('slot 0 0');await tap('move 0 0');await tap('slot 1 0')
    assert.deepEqual((await state()).players[1].b[0].status,['Vulnerable'])
    await stage(heavy)
    await tap('slot 0 0')
    await snap('heavy-actions')
    const attacks=dialog.locator('.print-ability')
    for(const [width,height] of [[844,330],[320,530],[390,710]]){
      await size(width,height)
      for(let n=0;n<3;n++){
        const name=await attacks.nth(n).boundingBox()
        const action=by('move 0 '+n)
        assert.ok((await action.boundingBox()).height>=24)
        assert.ok(await action.evaluate((button,{x,y,width,height})=>
          button.contains(button.getRootNode().elementFromPoint(x+width/2,y+height/2)),name))
      }
    }
    await tap('move 0 1');await tap('slot 1 0')
    await p.locator('dialog .row').filter({hasText:'Ace of Hearts'}).tap()
    assert.deepEqual((await state()).players[0].b[0].energy,['♠','♠'])
    assert.equal((await state()).players[1].b[0].hp,50)
    await stage(g)
    await tap('play E3');await tap('slot 0 0');await tap('slot 0 2')
    assert.equal((await state()).spent[0],false)
    await tap('play ♠');await tap('slot 0 3')
    assert.deepEqual((await state()).players[0].b[3].energy,['♠'])
    await tap('play G2');await tap('slot 0 1')
    assert.equal((await state()).players[0].b[1].gear,'G2')
    await stage(g)
    await tap('play E2');await p.locator('dialog .held').first().tap()
    assert.equal((await state()).event,true)
    await stage(g)
    await tap('end')
    if(await has('finish'))await tap('finish')
    await p.waitForFunction(t=>document.querySelector(t).g.side===0,tag,{timeout:18000})
    assert.equal((await state()).turn,7)
    g.players[0].prizes=['S1']
    await stage(g)
    await tap('slot 0 1');await tap('move 1 1');await tap('slot 1 1')
    assert.equal((await state()).result.winner,0)
    await snap('win')
    await tap('quick')
    await tap('chooseList');await tap('list B');await tap('shelf');await tap('preview -1');await tap('edit -1');await tap('deckTools');await tap('done')
    await tap('new')
    const rematch=await state()
    assert.ok(rematch.playerDeck.L1===3&&rematch.list==='M1B')
    const {think}=await import('../src/mari.js')
    for(const [width,height] of [[390,690],[1250,770]]){
      await size(width,height)
      // Exercise the same UI choices, with a legal automated player and the built-in opponent.
      await p.locator(tag).evaluate(e=>{e.stats.fast=true;e.click('new')})
      await tap('go 0')
      if((await state()).phase==='bonus')await tap('go 0')
      await tap('auto')
      await tap('ready')
      let commands=0
      while(!(await state()).result){
        const initial=await state()
        if(initial.side){
          await p.waitForFunction(t=>{const g=document.querySelector(t).g;return g.result||!g.side},tag,{timeout:15000})
          continue
        }
        const a=think(initial)
        await p.locator(tag).evaluate((e,a)=>{
          const root=e.shadowRoot
          function click(id) {
            const b=root.querySelector('[data-do="'+id+'"]')
            if(!b||b.disabled)throw Error('Button unavailable '+id)
            b.click()
          }
          const slot=(side,i)=>click('slot '+side+' '+i)
          const run=()=>click('go '+e.moves.findIndex(x=>JSON.stringify(x)===JSON.stringify(a)))
          if(a.type==='trim')click('focus '+a.index)
          if(e.g.choice)return run()
          if(a.type==='play'){
            click('hand '+e.g.players[0].hand.indexOf(a.key))
            const play=e.dialog.querySelector('.handView .cardCommand')
            if(play.dataset.do.startsWith('play '))play.click()
            if(a.to==null)run()
            else{
              if(a.tag)click('mode '+a.tag)
              if(a.from!==undefined)slot(0,a.from)
              slot(e.pick.attack?1:0,a.to)
              if(e.dialog.open&&!e.g.choice)run()
            }
          }else if(a.type==='bet'){
            slot(0,a.from);click('bet '+a.from);slot(1,a.to)
          }else if(a.type==='checkout'){
            slot(0,a.from);click('checkout '+a.from);slot(0,a.to)
          }else if(a.type==='archive'){
            slot(0,a.from);run()
          }else if(a.type==='promote'){
            slot(0,a.from)
            if(e.dialog.open)run()
            else if(e.pick)slot(0,a.to)
          }else if(a.type==='move'||a.type==='swap'){
            slot(0,a.from)
            const suffix=a.borrow==null?'':' '+a.borrow
            if(a.borrow!=null){
              click('borrow '+a.from)
              if(e.pick)slot(0,a.borrow)
            }
            click(a.type==='swap'?'swap '+a.from:'move '+a.from+' '+a.n+suffix)
            if(a.to==null)return run()
            if(a.pick)click('recall '+a.pick+' '+a.from+suffix)
            slot(e.pick.attack?1:0,a.to)
            if(e.dialog.open&&!e.g.choice)run()
          }else{
            click(a.type)
            if(e.dialog.open&&e.dialog.querySelector('[data-do="finish"]'))click('finish')
          }

        },a)
        assert.ok(++commands<500)
        const after=await state()
        assert.ok(after.plays.length>initial.plays.length)
      }
      const completed=await state()
      console.log(width+'px duel',completed.turn,'turns',completed.result.reason)
      await load()
      assert.deepEqual(await state(),completed)
      await tap('quick')
      assert.ok(await has('new'))
    }
    // Reach both new decisions using legal games, then resume each pending
    // prompt from just the seed and plays at the smallest phone size.
    await size(320,530)
    const {createGame,perform,openingTeam}=await import('../src/duel.js')
    const {cards}=await import('../src/cards.js')
    const {strategies,regulars}=await import('../src/decks.js')
    const {legal:available}=await import('../src/duel.js')
    for(const [want,id,seed] of [['archive','F20',1],['checkout','F26',1],['closeUp','F19',5],['forward','F22',3],['P2AU','M2A',23],['arrange','M4A',23]]){
      const match=createGame('L1',(regulars[id]||strategies[id]).list,seed)
      const wanted=a=>a.type===want||a.key===want
      perform(match,{type:'deal',first:1})
      if(match.phase==='bonus')perform(match,{type:'bonus',count:match.bonus})
      openingTeam(match.players[0],k=>cards[k].legendary?10:1).forEach((key,to)=>perform(match,{type:'play',key,to}))
      perform(match,{type:'ready'})
      while(match.side||!available(match).some(wanted)){
        assert.ok(!match.result&&match.turn<20,'No legal '+want+' on seed '+seed)
        perform(match,think(match))
      }
      const {list,playerDeck,initialSeed,plays}=match
      await p.evaluate(game=>{
        const key='marinara.cards.professor-mari',saved=JSON.parse(localStorage.getItem(key))
        saved.game=game
        localStorage.setItem(key,JSON.stringify(saved))
      },{list,playerDeck,initialSeed,plays,practice:false})
      await load()
      const index=want==='arrange'?1:available(match).findIndex(wanted),action=available(match)[index]
      if(want==='P2AU'){
        await tap('play P2AU')
        await tap('slot 0 '+action.from)
        await tap('slot 0 '+action.to)
      }else if(want==='checkout'){
        await tap('slot 0 '+action.from)
        await tap('checkout '+action.from)
        await tap('slot 0 '+action.to)
      }else{
        if(!match.choice)await tap('slot 0 '+action.from)
        assert.equal(await p.locator('dialog').evaluate(d=>d.scrollWidth-d.clientWidth<=1),true)
        await tap('go '+index)
      }
      assert.deepEqual((await state()).plays[plays.length],action)
      if(want==='arrange'){
        await load()
        assert.equal((await state()).players[0].deck[0],action.pick)
      }
    }
    for(const [want,seed,opponent] of [['findAce',43,'M2B'],['bringIn',1,'M2A']]){
      const match=createGame(opponent,strategies.M3B.list,seed)
      perform(match,{type:'deal',first:1})
      if(match.phase==='bonus')perform(match,{type:'bonus',count:match.bonus})
      openingTeam(match.players[0],k=>cards[k].legendary?10:1).forEach((key,to)=>perform(match,{type:'play',key,to}))
      perform(match,{type:'ready'})
      while(match.side||match.choice?.actions[0]?.type!==want){
        assert.ok(!match.result&&match.turn<=10)
        perform(match,think(match))
      }
      const {list,playerDeck,initialSeed,plays}=match
      const restore=async game=>{
        await p.evaluate(game=>{
          const key='marinara.cards.professor-mari',saved=JSON.parse(localStorage.getItem(key))
          saved.game=game
          localStorage.setItem(key,JSON.stringify(saved))
        },game)
        await load()
      }
      const saved={list,playerDeck,initialSeed,plays,practice:false}
      if(want==='findAce'){
        await restore({...saved,plays:plays.slice(0,-1)})
        await tap('play ED5')
        await tap('slot 0 '+plays.at(-1).to)
      }else await restore(saved)
      await load()
      assert.deepEqual((await state()).choice,match.choice)
      const selected=match.choice.actions[1]
      await snap(want+'-062')
      await tap('go 1')
      const after=await state()
      assert.deepEqual(after.plays[plays.length],selected)
      assert.ok(want==='findAce'?after.players[0].hand.includes(selected.pick):
        after.players[0].b.slice(0,2).some(v=>v?.id===match.players[0].b[selected.to].id))
    }
    await size(390,710)
    await require('./motion.cjs')({p,tag,stage,tap,state,load})
    assert.deepEqual(problems,[])
    console.log('PASS package UI, promotion of starter, reload, battle, reward, rematch')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e,problems);process.exitCode=1})
