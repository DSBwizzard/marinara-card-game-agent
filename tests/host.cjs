// Exercise the built ZIP in the public Home tab contract, without a personal profile.
const {webkit,chromium}=require(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
const {mkdirSync}=require('node:fs')
const assert=require('node:assert/strict')
const version=require('../package.json').version
const zip=new (require('adm-zip'))((process.env.CARDS_ARTIFACTS||'artifacts')+'/aces-high-'+version+'.zip')
const tag='marinara-capability-cards'
const key='marinara.cards.professor-mari'
const {manifest,client}={manifest:JSON.parse(zip.readAsText('manifest.json')),client:zip.readFile('client.js')}
const main=async()=>{
  mkdirSync('.playtest',{recursive:true})
  for(const engine of [webkit,chromium]){
    const browser=await engine.launch({headless:true,...(engine===chromium&&process.env.CHROME?{executablePath:process.env.CHROME}:{})})
    try{
      const p=await browser.newPage({viewport:{width:390,height:720},isMobile:true,hasTouch:true})
      const errors=[]
      const artRequests=new Set()
      p.on('pageerror',e=>errors.push(e.message))
      await p.route('**/*',r=>{
        // WebKit routes blob workers through this test interceptor.
        if(r.request().url().startsWith('blob:https://cards.test/'))return r.continue()
        const {pathname}=new URL(r.request().url())
        if(pathname==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>body,html{height:100%;margin:0}</style>'})
        if(pathname==='/client')return r.fulfill({contentType:'text/javascript',body:client})
        const path=pathname.slice('/api/capability-packages/cards/assets/'.length)
        if(!manifest.contributions.assets.paths.includes(path))return r.abort()
        artRequests.add(path)
        return r.fulfill({contentType:path.endsWith('.webp')?'image/webp':'image/png',body:zip.readFile(path)})
      })
      const load=async()=>{
        await p.goto('https://cards.test')
        await p.evaluate(async({tag,version})=>{
          await import('/client')
          const node=document.createElement(tag)
          node.setAttribute('view','browser')
          document.body.append(node)
          window.setHost=props=>{
            node.capabilityProps={packageId:'cards',packageVersion:version,...props}
            node.dispatchEvent(new CustomEvent('marinara-capability-props'))
          }
          setHost({})
        },{tag,version})
        if(await p.locator('.firstDeal').count()){
          await tap('welcome');await tap('learn city')
          await tap('pickStarter roller')
          await tap('keepStarter roller city')
        }
        if(await p.locator('.town').count()){
          await tap('menu')
          await tap('quick')
        }
      }
      const by=id=>p.locator('[data-do="'+id+'"]').first()
      const tap=id=>by(id).tap({timeout:5000})
      const snap=id=>p.screenshot({path:'.playtest/'+engine.name()+'-'+version+'-'+id+'.png'})
      const time=async id=>{
        const start=Date.now()
        await tap(id)
        await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
        return Date.now()-start
      }
      await load()
      const free=async()=>{await tap('modes');await tap('switch free')}
      await free()
      // Exercise the bundled worker with a disposable profile. The first
      // offer can be dismissed without cancelling a running batch.
      await tap('rival M4')
      await tap('setLevel Hard')
      assert.equal(await by('setLevel Hard').getAttribute('aria-pressed'),'true')
      await tap('new');await tap('go 0')
      await load()
      assert.deepEqual(await p.locator(tag).evaluate(e=>e.g.seats.map(s=>[s.difficulty,s.prizes])),[['Standard',4],['Hard',0]])
      await p.evaluate(()=>localStorage.clear())
      await load();await free()
      await tap('rival M3')
      await tap('chooseList')
      await tap('draftRival')
      await tap('close')
      await tap('chooseList')
      await tap('draftRival')
      await by('playGenerated').or(by('redraft')).first().waitFor({timeout:180000})
      assert.ok(await by('playGenerated').isVisible(),await p.locator('dialog').innerText())
      await tap('playGenerated')
      await tap('go 0')
      const readDraft=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)).game,key)
      const pinned=await readDraft()
      assert.ok(pinned.generated.M3&&pinned.generated.RQ)
      assert.ok(pinned.difficulty)
      assert.equal(await p.locator(tag).evaluate(e=>e.g.seats[1].difficulty),pinned.difficulty)
      assert.equal(Object.values(pinned.generated).reduce((a,b)=>a+b,0),60)
      await load()
      assert.deepEqual(await readDraft(),pinned)
      assert.deepEqual(await p.locator(tag).evaluate(e=>e.g.generated),pinned.generated)
      await p.evaluate(key=>localStorage.removeItem(key),key)
      await load();await free()
      await tap('rival M3')
      await tap('chooseList')
      await tap('draftRival')
      assert.ok(await by('playGenerated').isVisible())
      await tap('redraft')
      await tap('stopDraft')
      assert.equal(await p.locator(tag).evaluate(e=>e.rivalCache.job),null)
      await tap('close')
      // The real worker left both a cached deck and the in-memory copy.
      await p.evaluate(()=>{
        localStorage.setItem('marinara.cards.first-message','playtest sentinel')
        localStorage.setItem('marinara.cards.rival.old.Standard','retired')
        localStorage.setItem('other.engine.data','keep')
      })
      const raw=()=>p.evaluate(key=>localStorage.getItem(key),key)
      const beforeReset=await raw()
      await tap('menu');await tap('startFresh')
      assert.equal(await p.locator('dialog').getAttribute('aria-label'),'Start fresh?')
      await p.getByRole('button',{name:'Cancel',exact:true}).tap()
      assert.equal(await raw(),beforeReset)
      await tap('new')
      await tap('menu');await tap('startFresh')
      await snap('start-fresh')
      await tap('eraseSave')
      assert.ok(await p.locator('.firstDeal').isVisible())
      assert.equal(await p.locator(tag).evaluate(e=>!!e.rivalCache.read('M3')||!!e.g||e.collection.free),false)
      assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('marinara.cards.rival.'))),[])
      assert.equal(await p.evaluate(()=>localStorage.getItem('other.engine.data')),'keep')
      const reset=JSON.parse(await raw())
      assert.equal(reset.game,null)
      assert.equal(reset.collection.dust,0)
      assert.equal(reset.collection.starter,'pending')
      assert.equal(reset.city.room,'city')
      await tap('welcome');await tap('learn play')
      await tap('pickStarter house');await tap('keepStarter house play')
      assert.equal(JSON.parse(await raw()).book.selected,-2)
      assert.equal(JSON.parse(await raw()).collection.starter,'house')
      assert.equal(JSON.parse(await raw()).game.practice,'teach-house')
      await load()
      assert.equal(await p.locator(tag).evaluate(e=>e.g.practice),'teach-house')
      await tap('menu');await tap('startFresh');await tap('eraseSave')
      await load()
      await free()
      const checkSet=async(current,next)=>{
        assert.equal(await by('roster').innerText(),current+' ⇄')
        assert.equal(await by('roster').getAttribute('aria-label'),current+'. Switch to '+next)
      }
      await checkSet('Professor Mari','First Message')
      await tap('roster')
      await checkSet('First Message','Grand Opening')
      await load()
      await checkSet('First Message','Grand Opening')
      await tap('roster')
      await checkSet('Grand Opening','Professor Mari')
      await tap('roster')
      await checkSet('Professor Mari','First Message')
      await tap('chooseList');assert.equal(await by('list C').count(),0);await tap('list B')
      await tap('chooseList');await tap('copyRival');await tap('deckTools');await tap('done')
      await tap('modes');await snap('modes')
      await tap('switch collection')
      const savedRecord=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
      assert.equal((await savedRecord()).book.selected,-1)
      assert.equal((await savedRecord()).book.rival,'M1A')
      await tap('chooseList')
      assert.ok(await by('list B').isDisabled())
      await tap('close')
      await tap('build')
      assert.equal(await by('preview 0').count(),0)
      await tap('newDeck');await tap('blank');await tap('showCards')
      assert.equal(await by('examine M1').count(),0)
      await tap('deckTools');await tap('set all')
      assert.equal(await by('examine M1').count(),0)
      const finder=p.locator('.deckTray input')
      await finder.fill("Professor's Privilege")
      assert.equal(await by('examine M1').count(),0)
      await finder.fill('')
      await tap('deckTools');await tap('set owned');await tap('examine S4')
      await tap('plus S4');await tap('plus S4')
      assert.ok(await by('plus S4').isDisabled())
      await tap('close')
      await p.setViewportSize({width:320,height:530})
      await snap('owned')
      assert.ok(await p.locator('.deckDesk').evaluate(n=>n.scrollWidth<=n.clientWidth+1))
      await tap('deckTools');await tap('done');await tap('close')
      // Resume a legal seeded duel one move before a real starter win.
      const {starter,strategies,regulars}=await import('../src/decks.js')
      const {battle}=await import('../sim/duel.mjs')
      const finishDuel=(id,winner=0)=>{
        const list=(strategies[id]||regulars[id]).list
        for(let seed=1;seed<64;seed+=2){
          const match=battle([starter,list],seed,0,undefined,true)
          if(match.winner===winner)return {...match,seed}
        }
        throw Error('No matching seed '+id+' for winner '+winner)
      }
      const result=finishDuel('M1A')
      assert.equal(result.winner,0)
      const final=result.actions.pop()
      await p.evaluate(({key,game})=>{
        const data=JSON.parse(localStorage.getItem(key))
        data.game=game
        localStorage.setItem(key,JSON.stringify(data))
      },{key,game:{list:'M1A',initialSeed:result.seed,practice:false,playerDeck:starter,plays:result.actions}})
      await load()
      await p.locator(tag).evaluate((e,move)=>e.apply(move),final)
      assert.match(await p.locator('.outcome').innerText(),/Classic Mari/)
      const earned=(await savedRecord()).collection
      assert.equal(earned.dust,150)
      assert.equal((await p.locator('.outcome .payout').innerText()).trim(),'+150 Dust')
      await tap('loot summary')
      assert.equal(await p.locator('.collected').count(),11)
      assert.ok(await p.locator('.receiptView').evaluate(n=>n.scrollWidth<=n.clientWidth+1))
      await snap('collection-win')
      await load()
      assert.deepEqual((await savedRecord()).collection.wins,{M1A:1})
      assert.deepEqual((await savedRecord()).collection,earned)
      await tap('loot summary');await tap('quick')
      await tap('chooseList')
      assert.ok(await by('list B').isEnabled())
      await tap('list B')
      await tap('build');await tap('newDeck');await tap('blank');await tap('showCards');await tap('examine M1')
      for(let n=0;n<earned.copies.M1;n++)await tap('plus M1')
      assert.ok(await by('plus M1').isDisabled())
      assert.equal(await p.locator('dialog .moreCard,dialog .cardMeta,dialog .dustCopy').count(),0)
      await tap('close')
      await tap('deckTools');await tap('done');await tap('close')
      const workbench=async()=>{await tap('visit city');await tap('visit hearts');await tap('trades')}
      const lobby=async()=>{await tap('exitBrowse');await tap('visit city');await tap('menu');await tap('quick')}
      await workbench()
      const expand=async()=>{if(await p.locator('dialog .moreCard').count())await p.locator('dialog .moreCard').tap()}
      const {price,rarity}=await import('../src/rarity.js')
      const trades=earned.last.packs.flatMap((pack,i)=>pack.filter(k=>rarity(k)==='Common'&&earned.last.fullArt?.[i]!==k)).slice(0,4)
      assert.equal(trades.length,4)
      for(const k of trades){
        await tap('examine '+k);await expand();await tap('dust '+k);await tap('dustOne '+k);await tap('close')
      }
      assert.equal((await savedRecord()).collection.dust,150+price('S1').craft)
      await tap('examine S1');await expand();await tap('make S1');await tap('craftOne S1');await tap('close')
      assert.equal((await savedRecord()).collection.copies.S1,1)
      assert.equal((await savedRecord()).collection.dust,150)
      await lobby()
      await tap('roster');await tap('rival F19')
      await checkSet('First Message','Grand Opening')
      await snap('first-opponents')
      assert.equal((await savedRecord()).book.rival,'F19')
      await tap('chooseList');assert.equal(await by('opponentList').count(),0)
      assert.match(await p.locator('dialog').innerText(),/On the air/)
      await tap('close');await tap('new')
      assert.equal((await savedRecord()).game.list,'F19')
      const regular=finishDuel('F19')
      const finish=regular.actions.pop()
      await p.evaluate(({key,game})=>{
        const data=JSON.parse(localStorage.getItem(key))
        data.game=game
        localStorage.setItem(key,JSON.stringify(data))
      },{key,game:{list:'F19',initialSeed:regular.seed,practice:false,playerDeck:starter,plays:regular.actions}})
      await load()
      await p.locator(tag).evaluate((e,move)=>e.apply(move),finish)
      const regularWin=(await savedRecord()).collection
      assert.equal(regularWin.dust,300)
      const {setOf,foundation}=await import('../src/cards.js')
      await tap('loot toss')
      assert.equal(await p.locator('.afterDuel:not(.professor) .booster').count(),2)
      await tap('loot unseal')
      await p.locator('.pull').first().waitFor()
      await tap('loot flipAll')
      await tap('loot summary')
      assert.equal(await p.locator('.collected').count(),10)
      assert.deepEqual(await p.locator('.collected .printFace').evaluateAll(els=>els.map(e=>e.dataset.card)),regularWin.last.packs.flat())
      assert.ok(regularWin.last.packs.flat().every(k=>setOf(k)===foundation))
      await load()
      assert.deepEqual((await savedRecord()).collection,regularWin)
      await tap('loot summary');await tap('quick')
      await tap('modes');await tap('receipt')
      assert.equal(await p.locator('.pack .held').count(),10)
      await tap('close')
      // Leaving a Collection duel bypasses settlement. Completing a loss
      // pays once, including when the last move was played by the bot.
      await tap('new');await tap('menu');await tap('abandon');await tap('leave')
      assert.deepEqual((await savedRecord()).collection,regularWin)
      const defeat=finishDuel('F19',1),lastMove=defeat.actions.pop()
      await p.evaluate(({key,game})=>{
        const data=JSON.parse(localStorage.getItem(key))
        data.game=game
        localStorage.setItem(key,JSON.stringify(data))
      },{key,game:{list:'F19',initialSeed:defeat.seed,practice:false,playerDeck:starter,plays:defeat.actions}})
      await load()
      await p.locator(tag).evaluate((e,move)=>{if(!e.g.result)e.apply(move)},lastMove)
      assert.equal((await p.locator('.outcome .payout').innerText()).trim(),'+25 Dust')
      await tap('quick')
      await checkSet('First Message','Grand Opening')
      const lost=(await savedRecord()).collection
      assert.equal(lost.dust,325)
      assert.equal(lost.shop.played,regularWin.shop.played+1)
      assert.deepEqual(lost.last,regularWin.last)
      assert.deepEqual(lost.copies,regularWin.copies)
      await load()
      assert.deepEqual((await savedRecord()).collection,lost)
      // Give this synthetic profile a selected deck that needs the last F19.
      await p.evaluate(({key,starter})=>{
        const data=JSON.parse(localStorage.getItem(key))
        data.book.decks.push({title:'Director test',list:{...starter,S1:2,F19:1}})
        data.book.selected=data.book.decks.length-1
        Object.assign(data.collection.copies,{F19:1,F20:6})
        data.collection.dust=2400
        localStorage.setItem(key,JSON.stringify(data))
      },{key,starter})
      await load()
      await tap('visit city');await tap('visit hearts');await tap('trades');await tap('extras');await tap('dustAll')
      assert.equal((await savedRecord()).collection.copies.F20,4)
      await tap('exitBrowse');await tap('visit city');await tap('menu');await tap('quick')
      const selected=(await savedRecord()).book.selected
      await tap('build');await tap('preview '+selected);await tap('edit '+selected)
      await tap('deckBack');await tap('close');await workbench()
      await tap('examine M1');await expand()
      assert.match(await by('make M1 full').innerText(),/3200/)
      assert.match(await by('dust M1').innerText(),/400/)
      await tap('make M1 full');await tap('craftOne M1 full')
      const artCount=(earned.fullArt?.M1||0)+1
      assert.equal((await savedRecord()).collection.fullArt.M1,artCount)
      await expand();assert.match(await by('dust M1 full').innerText(),/1600/)
      await tap('dust M1 full')
      if(artCount===1)assert.match(await p.locator('dialog').innerText(),/last Full Art/)
      await tap('dustOne M1 full');await tap('close')
      assert.equal((await savedRecord()).collection.fullArt.M1,artCount-1)
      await tap('examine F19');await expand();await tap('dust F19')
      assert.match(await p.locator('dialog').innerText(),/last copy.*Director test/s)
      await tap('dustOne F19')
      assert.equal((await savedRecord()).book.selected,-1)
      assert.equal((await savedRecord()).book.decks.at(-1).list.F19,1)
      await tap('close');await lobby()
      await tap('roster');await tap('roster')
      await tap('modes');await tap('switch free')
      await tap('build')
      await tap('preview 0');assert.ok(await by('use 0').isEnabled())
      await tap('close')
      await p.setViewportSize({width:390,height:720})
      artRequests.clear()
      const home=await time('build');await tap('newDeck');const editor=await time('blank')
      await tap('showCards');assert.equal(await p.locator('.deckTray select').inputValue(),'')
      const album=p.locator('.album')
      const exposed=album.locator('.sheetCard > [data-card]')
      await exposed.first().waitFor({state:'visible'})
      await album.evaluate(n=>n.scrollTop=n.scrollHeight)
      await album.locator('.catalogueItem:last-child .sheetCard > [data-card]').waitFor({state:'visible'})
      assert.ok(artRequests.size<80,'Jumping through the album should fetch only nearby images')
      assert.ok(await exposed.count()<80,'Unvisited cards stay deferred')
      await album.evaluate(n=>n.scrollTop=0)
      await snap('album')
      assert.equal(await p.locator('.sheetCard [data-card]').count(),375)
      assert.equal(await p.locator('.sheetCard .printArt').count(),371)
      assert.equal(await p.locator('.sheetCard .paper,.sheetCard .portrait,.sheetCard .sketch,.sheetCard .art.people,.sheetCard .art.objects,.sheetCard .seal').count(),0)
      assert.equal(await p.locator('.sheetCard .feltAce').count(),4)
      await tap('deckTools');await tap('set professor')
      assert.equal(await p.locator('.catalogueItem').count(),125)
      await tap('examine RQ')
      assert.match(await p.locator('dialog .print-collector').textContent(),/PRF · \d{3}\/125/)
      assert.equal(await p.locator('dialog .print-name').textContent(),'Il Dottore, Meticulous')
      await tap('close')
      await tap('deckTools');await tap('set first')
      assert.equal(await p.locator('.catalogueItem').count(),125)
      await tap('deckTools');await tap('set all')
      const ink={'♠':'rgb(14, 17, 16)','♥':'rgb(173, 6, 17)','♦':'rgb(188, 81, 0)','♣':'rgb(0, 89, 198)'}
      const bright={'♠':'rgb(255, 255, 255)','♥':'rgb(255, 129, 134)','♦':'rgb(255, 177, 87)','♣':'rgb(114, 196, 255)'}
      const palette=locator=>locator.evaluateAll(nodes=>nodes.map(n=>[
        n.dataset.pip,n instanceof SVGElement?getComputedStyle(n).fill:getComputedStyle(n).color
      ]))
      for(const [selector,expected] of [
        ['.sheetCard .print-suits.onDark path',{...bright,'♠':'rgb(185, 190, 195)'}],
        ['.sheetCard .standard .print-suits:not(.onDark) path',ink],
        ['.sheetCard .feltAce',ink],
        ['.suitRow .symbol:not([data-pip=neutral])',ink]
      ]){
        const marks=await palette(p.locator(selector))
        assert.deepEqual(Object.fromEntries(marks),expected,selector)
        for(const [s,color] of marks)assert.equal(color,expected[s],selector)
      }
      for(const s of ['♣','♦']){
        await tap('suit '+s)
        assert.deepEqual(await palette(by('suit '+s).locator('.symbol')),[[s,ink[s]]])
        await tap('examine '+s)
        assert.deepEqual(await palette(p.locator('dialog .feltAce')),[[s,ink[s]]])
        assert.equal(await p.locator('dialog .feltAce i').count(),2)
        assert.equal(await p.locator('dialog .printFace,dialog p').count(),0)
        await tap('close')
      }
      await tap('suit all')
      assert.equal(await p.locator('.sheetCard .printArt:not(:has(.art)),.sheetCard .art').evaluateAll(nodes=>
        nodes.every(n=>getComputedStyle(n).backgroundImage.includes('/api/capability-packages/cards/assets/'))),true)
      await tap('examine M1');const plus=await time('plus M1');await tap('close')
      const input=p.locator('input[type=search]')
      const {cards,golden,expansion}=await import('../src/cards.js')
      const {prints,packagedMaster:printMaster}=await import('../src/art.js')
      await input.fill('Full Art')
      const editions=p.locator('.printAlbum .printFace.bleed')
      assert.equal(await editions.count(),371)
      await tap('deckTools');await tap('set opening')
      assert.equal(await editions.count(),121)
      await tap('deckTools');await tap('set first')
      assert.equal(await editions.count(),125)
      await tap('deckTools');await tap('set professor')
      assert.equal(await editions.count(),125)
      await tap('examine RQ')
      assert.equal(await p.locator('dialog .printFace.bleed[data-card="RQ"]').count(),1)
      await tap('edition RQ 0')
      assert.equal(await editions.count(),125)
      await tap('close')
      await tap('deckTools');await tap('set all')
      await input.fill('pinstripe')
      assert.deepEqual(errors,[])
      assert.equal(await p.locator('.printAlbum .printFace').count(),371)
      await snap('pinstripe')
      const record=await p.evaluate(key=>localStorage.getItem(key),key)
      // The art archive can include retired prints. Check every live non-Ace.
      const live=Object.keys(cards).filter(id=>cards[id].type!=='Ace')
      assert.equal(live.length,371)
      for(const id of live){
        const print=prints[id]??{standardOnly:true,full:false},card=cards[id],face=p.locator('dialog .printFace')
        assert.ok(printMaster(id),id+' has a print')
        await tap('examine '+id)
        assert.ok((await face.getAttribute('aria-label')).startsWith(card.name+' · '))
        assert.equal(await p.locator('dialog .print-collector').textContent(),(await import('../src/cards.js')).collectorLine(id))
        assert.equal(await p.locator('dialog .printTabs').count(),print.standardOnly?0:1)
        assert.ok(await face.evaluate(n=>{
          const close=n.closest('article').querySelector('[data-do="close"]')
          return close.getBoundingClientRect().bottom<=n.getBoundingClientRect().top
        }),id+' print below close button')
        for(const full of print.standardOnly?[false]:[print.full,!print.full]){
          if(print.full!==full)await tap('edition '+id+' '+Number(full))
          assert.ok(await face.evaluate((n,full)=>n.classList.contains(full?'bleed':'standard'),full))
          assert.deepEqual(await face.locator('.print-name').allTextContents(),[card.name])
          if(!full){
            const flavor=await face.locator('.print-flavor').allTextContents()
            assert.equal(flavor.join(' '),card.flavor??'')
            assert.ok(flavor.length<=3)
            assert.ok(await face.locator('.print-effect,.print-flavor').evaluateAll(lines=>lines.every(t=>
              t.getAttribute('text-anchor')==='start'&&t.getAttribute('x')==='57')),id+' left edge')
          }
          const box=await face.evaluate(n=>{
            const card=n.getBoundingClientRect(),art=n.querySelector('.printArt').getBoundingClientRect()
            return [(art.left-card.left)/card.width,(card.right-art.right)/card.width,art.height/card.height]
          })
          const expected=full?[0,0,1]:[57/1060,57/1060,.4]
          assert.ok(box.every((v,i)=>Math.abs(v-expected[i])<.001),id+' print window '+box)
          const path=await face.evaluate(n=>getComputedStyle(n.querySelector('.printArt .art')||n).getPropertyValue('--painting'))
          assert.ok(path.includes('/assets/'+printMaster(id)+'.webp?v='+version),id+' print artwork')
          assert.equal(await face.locator('g.print-legend').count(),Number(!!card.legendary))
          assert.equal(await face.locator('.print-royal').count(),Number(!!card.legendary&&!full))
          assert.equal(await face.locator('.print-royal-full').count(),Number(!!card.legendary&&full))
          if(full&&print.fullWindow){
            const framing=await face.locator('.printArt').evaluate(art=>{
              const style=getComputedStyle(art),underlay=getComputedStyle(art,'::before')
              return [style.backgroundPositionY,style.backgroundSize.split(' ')[0],
                underlay.backgroundImage===style.backgroundImage,underlay.backgroundSize.split(' ')[1]]
            })
            const {y,width=100,underlay=152}=print.fullWindow
            assert.deepEqual(framing,[y+'%',width+'%',true,underlay+'%'],id+' full-art framing')
          }
          if(card.legendary){
            assert.match(await face.getAttribute('aria-label'),/Legendary Character/)
            assert.doesNotMatch(await face.locator('svg').textContent(),/LEGENDARY/)
            assert.ok(await face.evaluate(n=>{
              const mark=n.querySelector('.print-legend'),name=n.querySelector('.print-name')
              const crown=mark.getBoundingClientRect(),title=name.getBoundingClientRect()
              return mark.querySelectorAll('path').length===2&&crown.bottom<=title.top&&
                Math.abs((title.left+title.right)-(crown.left+crown.right))<2
            }),id+' crown clearance and alignment')
          }
          const rules=card.rules||[]
          assert.deepEqual(await face.locator('.print-passive').allTextContents(),rules.map(r=>r.kind))
          assert.doesNotMatch(await face.textContent()+await face.getAttribute('aria-label'),/restricted|one per deck/i)
          const lines=await face.locator('.print-effect').allTextContents()
          assert.equal(lines.join(' '),card.text||[...rules,...card.moves].map(m=>m.text).filter(Boolean).join(' '))
          assert.ok(await face.locator('.print-effect').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).fontWeight==='400')))
          const header=card.legendary?{...bright,'♠':'rgb(185, 190, 195)'}:full?{...ink,'♠':'rgb(69, 73, 77)'}:ink
          assert.deepEqual(await palette(face.locator('.print-suits path')),
            [...card.suit].map(s=>[s,header[s]]))
          if(card.hp){
            assert.deepEqual(await palette(face.locator('.print-cost path')),card.moves.flatMap(m=>
              [...m.cost].map(s=>[s,s==='☆'?ink['♠']:ink[s]])))
            assert.ok(await face.evaluate(n=>{
              const title=n.querySelector('.print-name'),hp=n.querySelector('.print-hp')
              const pips=n.querySelector('.print-suits'),suits=pips.getBBox()
              const bar=n.querySelector('.print-bar'),line=bar.querySelector('path')
              const rule=bar.getBoundingClientRect()
              const legendary=bar.classList.contains('print-legend')
              if(rule.left<=pips.getBoundingClientRect().right||rule.right>=hp.getBoundingClientRect().left||
                 line.getBBox().width!==400||line.getAttribute('stroke-width')!=='3'||
                 line.getAttribute('stroke')!==(legendary?'#e8b451':'#063621')||
                 bar.children.length!==(legendary?2:1))return false
              const ctx=document.createElement('canvas').getContext('2d')
              // Check the actual ink, excluding the font's unused internal leading.
              function ink(t){
                ctx.font=t.style.font
                const box=ctx.measureText(t.textContent),base=Number(t.getAttribute('y'))
                return {top:base-box.actualBoundingBoxAscent,bottom:base+box.actualBoundingBoxDescent}
              }
              const text=ink(title)
              // The new long Legendary names include a subtitle. Keep both on the
              // title line and require at least 48 reference pixels (~16 at 350px).
              const minimum=legendary&&title.textContent.length>=28?48:60
              return parseFloat(title.style.fontSize)>=minimum&&parseFloat(hp.style.fontSize)>=60&&suits.height>=45&&
                text.top>Math.max(ink(hp).bottom,suits.y+suits.height)&&
                text.bottom<(legendary?152:n.classList.contains('standard')?157:138)
            }),id+' title clearance')
            const gaps=await face.locator('.print-cost').evaluateAll(nodes=>nodes.map(cost=>{
              const b=cost.getBBox()
              return cost.nextElementSibling.getBBox().x-(b.x+b.width)
            }))
            assert.ok(gaps.every(px=>px>0&&px<48),id+' space after each Ace cost '+gaps)
            assert.equal(await face.locator('.print-hp').textContent(),card.hp+' HP')
            assert.deepEqual(await face.locator('.print-ability').allTextContents(),card.moves.map(m=>m.kind))
            assert.deepEqual(await face.locator('.print-value').allTextContents(),card.moves.filter(m=>m.amount).map(m=>String(m.amount)+(m.hits?' ×'+m.hits:m.each?' each':'')))
            assert.deepEqual(await face.locator('.print-cost').evaluateAll(nodes=>nodes.map(n=>n.querySelectorAll('path').length)),card.moves.map(m=>m.cost.length))
            assert.equal(await face.locator('.print-free').count(),card.moves.filter(m=>!m.cost).length)
          }
          const clipped=await face.locator('text').evaluateAll(nodes=>nodes.filter(n=>{
            const box=n.getBoundingClientRect(),frame=n.ownerSVGElement.getBoundingClientRect()
            return box.left<frame.left-1||box.top<frame.top-1||box.right>frame.right+1||box.bottom>frame.bottom+1
          }).map(n=>n.textContent))
          assert.deepEqual(clipped,[],id+' has clipped text: '+clipped.join(', '))
          assert.ok(await p.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1))
        }
        if(!print.standardOnly)await tap('edition '+id+' '+Number(print.full))
        await tap('close')
      }
      assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),record)
      await require('./print-examples.cjs').check(p,tag,cards)
      // Only the quantity controls carry the one-copy rule.
      await input.fill('restricted')
      assert.equal(await p.locator('.catalogueItem').count(),golden.length)
      for(const id of golden){
        await tap('examine '+id)
        const controls=p.locator('dialog .inspectAdd')
        assert.match(await controls.textContent(),/One per deck/)
        assert.doesNotMatch(await p.locator('dialog').evaluate(dialog=>{
          const copy=dialog.cloneNode(true)
          copy.querySelector('.inspectAdd').remove()
          return copy.textContent
        }),/restricted|one per deck/i)
        assert.equal(await controls.locator('strong').textContent(),'0/1')
        const add=controls.locator('[data-do="plus '+id+'"]')
        await add.tap()
        assert.ok(await add.isDisabled())
        assert.equal(await controls.locator('strong').textContent(),'1/1')
        await controls.locator('[data-do="minus '+id+'"]').tap()
        await tap('close')
      }
      await input.fill('pool shark')
      assert.equal(await p.locator('.found').innerText(),'1 card')
      await input.fill('quarter')
      const kept=await p.evaluate(tag=>{
        const box=document.querySelector(tag).shadowRoot.querySelector('input')
        box.focus()
        box.setSelectionRange(1,3)
        window.setHost({browserFullscreen:{active:true,exitLabel:'Leave table',setActive(){}}})
        return box.isConnected&&box.selectionStart===1&&box.selectionEnd===3&&box.getRootNode().activeElement===box
      },tag)
      console.log(engine.name(),version,{home,editor,plus,kept})
      assert.ok(kept)
      await tap('deckTools')
      assert.equal(await by('full').getAttribute('aria-pressed'),'true')
      assert.equal(await by('full').getAttribute('aria-label'),'Leave table')
      await tap('rename')
      const title=p.locator('.deckTitle')
      await title.fill('My <img src=x> & ♥')
      await p.evaluate(()=>setHost({localization:{locale:'es-MX',direction:'ltr'}}))
      assert.equal(await title.inputValue(),'My <img src=x> & ♥')
      await tap('named')
      assert.equal(await by('full').count(),0)
      assert.equal(await input.getAttribute('aria-label'),'Buscar cartas y habilidades')
      assert.equal(await p.locator('.deckDesk h1 img').count(),0)
      assert.equal(await input.inputValue(),'quarter')
      await input.fill('Mari, the Golden One')
      await tap('examine M4')
      assert.match(await p.locator('dialog .inspectAdd').textContent(),/Una por mazo/)
      await tap('close')
      await input.fill('quarter')
      await p.setViewportSize({width:768,height:1024})
      await snap('tablet')
      await load()
      assert.equal(await by('full').count(),0)
      await p.evaluate(()=>setHost({localization:{locale:'es',direction:'ltr'}}))
      assert.equal(await by('build').innerText(),'Crear mazos')
      await p.evaluate(()=>setHost({localization:{locale:'ar',direction:'rtl'}}))
      assert.equal(await by('build').innerText(),'Build decks')
      // Inspect the same attachments through the live table and the printed card.
      const {createGame,perform,unit}=await import('../src/duel.js')
      const game=createGame('M1A',undefined,237)
      perform(game,{type:'deal',first:0})
      Object.assign(game,{phase:'prep',turn:3,side:0})
      const energy=['♠','♥','♠','♥','♥','♥','♥']
      game.players[0].b[0]={...unit('L1'),id:101,hp:80,gear:'GH3',energy}
      game.players[0].b[1]={...unit('S2'),id:102,energy:['♦']}
      game.players[1].b[0]={...unit('F01'),id:103}
      await p.setViewportSize({width:390,height:720})
      await p.evaluate(({tag,game})=>{
        const table=document.querySelector(tag)
        table.g=game
        table.draw()
      },{tag,game})
      const active=by('slot 0 0')
      assert.equal(await active.locator('.tucked .printFace[data-card="GH3"]').count(),1)
      assert.match(await active.getAttribute('aria-label'),/80 HP.*Ace of Spades ×2.*Ace of Hearts ×5.*Friendship Pin/)
      assert.equal(await active.locator('.aceChip').count(),2)
      assert.deepEqual(await active.locator('.aceChip text').allTextContents(),['×2','×5'])
      const partner=by('slot 0 1')
      assert.equal(await active.locator('.liveStats>text').textContent(),'80')
      assert.equal(await p.locator('.slot .paper,.slot .glimpse').count(),0)
      assert.equal(await partner.locator('.printFace[data-card="S2"]').count(),1)
      assert.equal(await partner.locator('.aceChip').count(),1)
      assert.equal(await partner.locator('.aceChip text').count(),0)
      await tap('slot 0 0')
      assert.equal(await p.locator('dialog .duelPrint .printFace[data-card="L1"]').count(),1)
      assert.equal(await p.locator('dialog .printTabs,dialog .move,dialog .spec').count(),0)
      assert.equal(await p.locator('dialog .printFace').getAttribute('class'),await active.locator('.activeStack>.printFace').getAttribute('class'))
      assert.equal(await p.locator('dialog .printedMove').count(),3)
      assert.deepEqual(await p.evaluate(tag=>document.querySelector(tag).g.players[0].b[0].energy,tag),energy)
      await tap('close')
      await p.setViewportSize({width:320,height:530})
      await p.evaluate(tag=>{
        const table=document.querySelector(tag)
        table.g.spent[0]=true
        table.g.players[0].b[0].energy.push('♦','♣')
        table.draw()
      },tag)
      assert.deepEqual(await active.locator('.aceChip text').allTextContents(),['×2','×5'])
      const bounds=await active.locator('.aceChip,.spent').evaluateAll(nodes=>nodes.map(node=>{
        const {top,bottom}=node.getBoundingClientRect()
        return {top,bottom}
      }))
      assert.equal(bounds.length,5)
      assert.ok(bounds.every(({top},i)=>!i||top>=bounds[i-1].bottom-1),JSON.stringify(bounds))
      for(const selector of ['.aceChip path','.aceChip circle[data-pip]']){
        assert.deepEqual(await palette(active.locator(selector)),Object.entries(ink))
      }
      await p.evaluate(key=>localStorage.setItem(key,'not json'),key)
      await load()
      await tap('rival M2')
      assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),'not json')
      assert.equal(await p.evaluate(()=>localStorage.getItem('marinara.cards.first-message')),'playtest sentinel')
      assert.ok(await p.locator('[role=status]').first().isVisible())
      await tap('menu');await tap('startFresh');await tap('eraseSave')
      assert.equal(await p.locator('[role=status]').first().isVisible(),false)
      assert.equal(JSON.parse(await raw()).collection.starter,'pending')
      assert.equal(await p.evaluate(()=>localStorage.getItem('marinara.cards.first-message')),'playtest sentinel')
      assert.deepEqual(errors,[])
    }finally{await browser.close()}
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})
