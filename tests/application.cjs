const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const fs=require('node:fs')
const archive=(process.env.CARDS_ARTIFACTS||'artifacts')+'/aces-high-'+require('../package.json').version+'.zip'
const zip=new (require('adm-zip'))(archive)
const manifest=JSON.parse(zip.readAsText('manifest.json'))
const base=process.env.CARDS_LOOPBACK
assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/)
const savedKey='marinara.cards.professor-mari'
fs.mkdirSync('.playtest',{recursive:true})
const tab='marinara-capability-cards'
async function main(){
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME})
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
    const p=await context.newPage()
    const health=await (await p.request.get(base+'/api/health')).json()
    assert.ok(manifest.builtAgainst.engineCommit.startsWith(health.commit))
    assert.ok(health.capabilityPackages.packages.some(pack=>pack.id==='cards'&&pack.version===manifest.version&&pack.ready))
    const read=async(path,file)=>{
      const res=await p.request.get(base+'/api/capability-packages/cards/'+path+'?v='+manifest.version)
      assert.equal(res.status(),200)
      assert.equal(createHash('sha256').update(await res.body()).digest('hex'),file.sha256)
      await res.dispose()
    }
    for(const file of manifest.files.filter(f=>f.path!=='agents.json')){
      await read(file.path==='client.js'?'client':'assets/'+file.path,file)
    }
    console.log(manifest.version,'live bundle and all artwork verified')
    p.setDefaultTimeout(30000)
    const cache=new Map()
    p.on('response',r=>{if(r.status()>=400&&r.url().includes('/cards/')) console.log('Aces High HTTP error',r.status())})
    await p.route('**/*',async r=>{
      const req=r.request()
      if(new URL(req.url()).origin!==base||!['GET','HEAD','OPTIONS'].includes(req.method()))return r.abort()
      if(req.method()==='GET'&&req.url().startsWith(base+'/api/capability-packages/cards/')){
        if(!cache.has(req.url()))cache.set(req.url(),r.fetch({timeout:90000,maxRetries:2}))
        const response=await cache.get(req.url())
        return r.fulfill({response})
      }
      return r.continue()
    })
    const agent=p.locator(tab)
    const click=async button=>button.first().tap()
    const act=key=>click(agent.locator('[data-do="'+key+'"]'))
    const state=()=>agent.evaluate(e=>e.g)
    const openHome=async()=>{
      const r=await p.goto(base,{waitUntil:'domcontentloaded',timeout:90000})
      assert.ok(r.ok())
      await p.locator('#marinara-home-tab-cards,[aria-controls="marinara-home-browser-tab-menu"]').first().waitFor({timeout:60000})
      await p.waitForTimeout(2300)
      const news=p.getByRole('dialog').filter({hasText:/What.s New\?/i})
      if(await news.isVisible()){
        await news.locator('button').last().click()
        await news.waitFor({state:'hidden'})
        await p.waitForTimeout(800)
      }
      const notice=p.getByRole('dialog',{name:'Your storage got an upgrade'})
      if(await notice.isVisible())await click(notice.getByRole('button',{name:/got it/i}))
      const chats=p.getByRole('button',{name:'Close chats',exact:true})
      if(await chats.isVisible()&&p.viewportSize().width<700){
        await chats.click()
        await p.waitForTimeout(600)
      }
      const direct=p.locator('#marinara-home-tab-cards')
      if(await agent.isVisible())return
      if(await direct.isVisible()){
        await direct.scrollIntoViewIfNeeded()
        await click(direct)
      }
      else{
        await click(p.locator('[aria-controls="marinara-home-browser-tab-menu"]'))
        await click(p.locator('#marinara-home-browser-tab-menu').getByText('Aces High',{exact:true}))
      }
      try{await agent.waitFor({timeout:9000})}
      catch(e){
        if(await direct.isVisible()&&await direct.getAttribute('aria-selected')!=='true')await direct.click()
        await agent.waitFor({timeout:45000})
      }
    }
    async function open(){
      await openHome()
      const skip=p.getByRole('button',{name:'Skip Tutorial',exact:true})
      if(await skip.isVisible()){
        await click(skip)
        await skip.waitFor({state:'hidden'})
      }
    }
    await open()
    const capture=label=>p.screenshot({path:'.playtest/'+manifest.version+'-'+label+'.png'})
    const save=()=>p.evaluate(key=>localStorage.getItem(key),savedKey)
    await capture('home')
    await act('menu')
    await act('quick')
    await act('rival M4')
    await act('chooseList')
    await act('list A')
    await act('shelf')
    await act('copyRival')
    assert.equal(await agent.locator('.catalogueItem').count(),250)
    await capture('golden')
    await act('done')
    await act('rival M3')
    await act('new')
    await act('go 0')
    if((await state()).phase==='bonus')await act('go 0')
    await act('auto')
    await act('ready')
    await p.waitForFunction(tag=>{const g=document.querySelector(tag).g;return g.turn>0&&g.side===0&&!g.choice},tab)
    await capture('duel')
    const snapshot=JSON.parse(await save())
    await open()
    const g=await state()
    assert.deepEqual(g.plays,snapshot.game.plays)
    assert.equal(g.initialSeed,snapshot.game.initialSeed)
    assert.deepEqual(await agent.evaluate(e=>e.book),snapshot.book)
    await act('full')
    await agent.locator('[data-do=full][aria-pressed=true]').waitFor()
    await capture('full')
    await act('full')
    await act('menu');await act('abandon');await act('leave')
    if(await agent.locator('.town').count()){await act('menu');await act('quick')}
    await act('build');await act('edit 0')
    assert.equal(await agent.locator('.catalogueItem').count(),250)
    const search=agent.locator('input[type=search]')
    await search.fill('pool shark')
    await act('full')
    assert.equal(await search.inputValue(),'pool shark')
    await capture('editor')
    await act('full')
    await p.setViewportSize({width:1440,height:900})
    await search.fill('')
    await capture('desktop')
    await act('done')
    await act('rival M2')
    await act('new')
    await act('go 0')
    if((await state()).phase==='bonus')await act('go 0')
    await act('auto');await act('ready')
    await p.waitForFunction(tag=>document.querySelector(tag).g?.turn>0,tab)
    console.log('PASS fresh saved deck, replay, phone fullscreen, search and new desktop duel')
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e.message.slice(0,640),e.stack.split('\n').slice(-4));process.exitCode=1})
