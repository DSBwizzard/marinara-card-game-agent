// Exercise the shipped browser entry point without contacting any service.
// --bridge keeps the requests open for an external rendering tool during
// local review. --replay uses the exact same saved prompts and responses.
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
const {mkdirSync,readFileSync,writeFileSync,existsSync}=require('node:fs')
const assert=require('node:assert/strict')
const {setTimeout:wait}=require('node:timers/promises')
const version=require('../package.json').version
const zip=new (require('adm-zip'))((process.env.CARDS_ARTIFACTS||'artifacts')+'/aces-high-'+version+'.zip')
const tag='marinara-capability-cards'
const out='.playtest/studio'
const bridging=process.argv.includes('--bridge'),replay=process.argv.includes('--replay')
const sheetOnly=process.argv.includes('--sheet'),review=process.argv.includes('--review-plan')
mkdirSync(out,{recursive:true})

async function run(browser,key,phone,director=false){
  const plans=[]
  let failPlan=false
  const p=await browser.newPage({viewport:phone?{width:390,height:790}:{width:1200,height:920},hasTouch:phone,isMobile:phone,reducedMotion:'reduce'})
  const data=key==='guest',errors=[],calls=[]
  let badImage=false
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.setDefaultTimeout(7200)
  await p.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url()),path=url.pathname
    if(url.protocol==='blob:')return route.continue()
    assert.equal(url.origin,'https://cards.test')
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body{height:100%;margin:0}</style>'})
    if(path==='/api/generate/raw'){
      assert.equal(director,true)
      const body=req.postDataJSON()
      assert.equal(req.headers()['x-marinara-csrf'],'1')
      assert.equal(body.connectionId,'director-test')
      assert.equal(body.streaming,false)
      assert.deepEqual(body.messages.map(m=>m.role),['system','user'])
      const context=JSON.parse(body.messages[1].content)
      assert.equal(context.stockExamples.length,5)
      assert.doesNotMatch(JSON.stringify(body),/PRIVATE|guest1/)
      plans.push(context)
      if(failPlan)return route.fulfill({json:{content:'{"briefs":[]}'}})
      let content
      if(review){
        const path=out+'/plan-'+key
        if(existsSync(path+'-reply.json'))throw Error('Use a fresh review folder')
        writeFileSync(path+'.json',JSON.stringify({instructions:body.messages[0].content,context},null,2))
        for(let i=0;i<600&&!existsSync(path+'-reply.json');i++)await wait(500)
        content=readFileSync(path+'-reply.json','utf8')
      }else{
        content=JSON.stringify({briefs:context.commissions.map(({slot,name})=>({
          slot,scene:'Rehearsing '+name+' at sunrise.',medium:'Custom medium '+slot,
          composition:'Camera placement '+slot,palette:'Russet and grey',lighting:'Low rays'
        })).reverse()})
      }
      return route.fulfill({json:{content}})
    }
    if(path.startsWith('/api/characters/avatar-generation')){
      const body=req.postDataJSON()
      calls.push(body)
      assert.equal(req.headers()['x-marinara-csrf'],'1')
      assert.equal(body.connectionId,'isolated-test')
      const id='cover:'+body.name
      if(path.endsWith('/preview'))return route.fulfill({json:{items:[{id,kind:'illustration',width:body.width,height:body.height}]}})
      const override=body.promptOverrides[0]
      assert.equal(override.id,id)
      assert.equal(override.prompt,body.appearance)
      assert.doesNotMatch(JSON.stringify(body),/PRIVATE/)
      const file=out+'/'+(key==='VG1'?'equipment':key)
      if(badImage)return route.fulfill({json:{image:'data:image/png;base64,AA=='}})
      let bytes=zip.readFile('art-dl.webp'),mime='image/webp'
      if(bridging||replay){
        const prompt={prompt:override.prompt,negativePrompt:override.negativePrompt,width:body.width,height:body.height}
        if(bridging){
          if(existsSync(file+'.png'))throw Error('Old response in test folder. Use --replay')
          writeFileSync(file+'.json',JSON.stringify(prompt,null,2))
          console.log('Awaiting local render',key)
          for(let i=0;i<1200&&!existsSync(file+'.png');i++)await wait(500)
        }
        assert.deepEqual(JSON.parse(readFileSync(file+'.json','utf8')),prompt)
        bytes=readFileSync(file+'.png')
        mime='image/png'
      }
      return route.fulfill({json:{image:'data:'+mime+';base64,'+bytes.toString('base64'),generation:{connectionId:'isolated-test'}}})
    }
    if(path==='/api/characters/catalog')return route.fulfill({json:{items:[{id:'guest1',name:'Piper'}]}})
    if(path==='/api/characters/guest1')return route.fulfill({json:{id:'guest1',data:{name:'Piper',personality:'PRIVATE history of a quiet clockmaker',description:'PRIVATE',first_mes:'PRIVATE',extensions:{appearance:'An elderly woman with dark brown skin, a tousled silver braid, tiny round spectacles, a weathered indigo apron and a mechanical songbird perched on her wrist.'}}}})
    if(path==='/api/sprites/guest1/match')return route.fulfill({json:{source:'none'}})
    if(path==='/api/sprites/guest1')return route.fulfill({json:[]})
    const file=path.split('/').pop()
    if(!zip.getEntry(file))return route.abort()
    return route.fulfill({contentType:file==='client.js'?'text/javascript':file.endsWith('webp')?'image/webp':'image/png',body:zip.readFile(file)})
  })
  await p.goto('https://cards.test')
  await p.evaluate(async({tag,version})=>{
    await import('/client.js')
    const host=document.createElement(tag)
    host.capabilityProps={packageId:'cards',packageVersion:version,ui:{pickConnection:async opts=>{
      if(!['image','chat'].includes(opts.kind)||opts.includeDefault)throw Error('Invalid image picker')
      if(host.dialog.open)throw Error('Picker covered by game')
      if(host.cancelPicker)return {status:'cancelled'}
      return {status:'selected',value:opts.kind==='chat'?'director-test':'isolated-test'}
    }}}
    document.body.append(host)
  },{tag,version})
  const app=p.locator(tag)
  const act=cmd=>app.locator('[data-do="'+cmd+'"]').filter({visible:true}).last().click()
  await act('welcome');await act('learn city');await act('pickStarter roller');await act('keepStarter roller city')
  if(data){
    await app.evaluate(e=>e.click('addLocal'))
    await act('reviewLocal 0')
    await app.locator('select[name=home]').selectOption('club')
    await act('confirmLocal')
  }else{
    await app.evaluate((e,id)=>{e.collection.free=true;e.click('catalogue');e.click('examine '+id)},key)
  }
  await app.locator('dialog [data-do^="illustrate "]').click()
  const studio=app.locator('.artStudio')
  const draft=studio.locator('textarea[aria-label]')
  if(director){
    if(data){
      await studio.locator('summary').click()
      await studio.locator('[name=personality]').fill('A quiet clockmaker who loves practical jokes.')
    }else await studio.locator('[name=batch]').check()
    assert.equal(plans.length,0)
    assert.equal(calls.length,0)
    if(!review){
      failPlan=true
      await act('directArt')
      await studio.getByText(/didn’t return a complete/).waitFor()
      assert.equal(calls.length,0)
      failPlan=false
    }
    if(review)await studio.screenshot({path:out+'/plan-start-'+key+'.png'})
    await act('directArt')
    await draft.waitFor({timeout:review?320000:8000})
    assert.equal(plans.length,review?1:2)
    const context=plans.at(-1)
    assert.equal(context.commissions.length,data?1:4)
    assert.equal(calls.length,0)
    assert.ok(await studio.evaluate(n=>n.scrollWidth<=n.clientWidth+2))
    if(data){
      assert.match(context.commissions[0].personality,/clockmaker/)
      assert.match(context.commissions[0].appearance,/mechanical songbird/)
    }else{
      assert.ok(context.commissions[0].mechanics)
      const selector=studio.locator('select')
      assert.equal(await selector.locator('option').count(),4)
      if(key==='V05')assert.equal(await studio.locator('[name=sheet]').count(),0)
      const original=await draft.inputValue()
      const edited=review?original:original+' A fine mist.'
      await draft.fill(edited)
      await selector.selectOption({index:1})
      assert.notEqual(await draft.inputValue(),original)
      await selector.selectOption({index:0})
      assert.equal(await draft.inputValue(),edited)
      if(key==='V05'){
        await act('close')
        await app.evaluate(e=>e.click('illustrate V05'))
        assert.equal(await draft.inputValue(),edited)
      }
    }
    if(review){
      await app.locator('dialog').screenshot({path:out+'/plan-result-'+key+'.png'})
      writeFileSync(out+'/plan-prompt-'+key+'.txt',await draft.inputValue())
      assert.equal(calls.length,0)
      await p.close()
      return
    }
    assert.match(await draft.inputValue(),/Custom medium 1/)
    if(key==='V05'){
      await act('redraftArt '+key)
      await studio.locator('[name=batch]').check()
      await act('directArt')
      await draft.waitFor()
      assert.equal(plans.at(-1).recentPlans.length,4)
    }
  }else await act('manualArt')
  if(key==='VG1')await studio.locator('[name=sheet]').check()
  if(key==='VG1'){
    if(!bridging&&!replay&&!director){
      const initial=await draft.inputValue()
      await act('varyArt')
      assert.notEqual(await draft.inputValue(),initial)
    }
    await app.evaluate(e=>{e.cancelPicker=true})
    await act('chooseArtist')
    await draft.waitFor()
    assert.equal(await draft.isDisabled(),false)
    await app.evaluate(e=>{e.cancelPicker=false})
  }
  assert.equal(calls.length,0)
  await act('chooseArtist')
  await studio.locator('a[download], small[role=status]').filter({hasNotText:/Drawing|Review the prompt/}).first().waitFor({timeout:bridging?620000:8000})
  assert.ok(await studio.locator('a[download]').count(),await studio.locator('small').innerText())
  assert.equal(calls.length,2)
  if(data){
    assert.match(calls[1].appearance,/mechanical songbird/)
    await studio.locator('img').evaluate(i=>i.decode())
  }else{
    assert.equal(await studio.locator('.printFace').count(),2)
    assert.equal(await studio.locator('nav button').count(),key==='VG1'?4:0)
    await studio.locator('.printArt').evaluateAll(nodes=>Promise.all(nodes.map(n=>{
      const i=new Image()
      i.src=getComputedStyle(n).backgroundImage.slice(5,-2)
      return i.decode()
    })))
  }
  assert.ok(await studio.evaluate(n=>n.scrollWidth<=n.clientWidth+2))
  if(bridging||replay){
    await studio.screenshot({path:out+'/'+key+(phone?'-phone':'-desktop')+'.png'})
    if(!data&&!phone)await studio.locator('.proofs').screenshot({path:out+'/'+key+'-prints.png'})
  }
  if(!data){
    const slider=studio.locator('.artCrop input')
    const before=await studio.locator('.standard .printArt').evaluate(n=>getComputedStyle(n).backgroundPosition)
    await slider.fill('82')
    assert.notEqual(await studio.locator('.standard .printArt').evaluate(n=>getComputedStyle(n).backgroundPosition),before)
    if(key==='VG1'){
      const nav=studio.locator('nav')
      assert.ok((await nav.boundingBox()).y>(await slider.boundingBox()).y)
      const urls=new Set()
      for(const index of [0,2,3,1]){
        await nav.locator('button').nth(index).click()
        const id='VG'+(index+1)
        assert.equal(await studio.locator('.standard').getAttribute('data-card'),id)
        urls.add(await studio.locator('a').getAttribute('href'))
        if((bridging||replay)&&!phone&&index){
          await studio.locator('.printArt').first().evaluate(n=>{
            const img=new Image()
            img.src=getComputedStyle(n).backgroundImage.slice(5,-2)
            return img.decode()
          })
          await studio.locator('.proofs').screenshot({path:out+'/'+id+'-prints.png'})
        }
      }
      assert.equal(urls.size,4)
      assert.equal(await studio.locator('h2').textContent(),'Spotlight')
      await act('composeArt VG2')
      await act('manualArt')
      assert.match(await draft.inputValue(),/Spotlight/)
    }
    await act('close')
    await app.evaluate((e,id)=>e.click('examine '+id),key)
    assert.match(await app.locator('dialog .printArt').evaluate(n=>getComputedStyle(n).backgroundImage),/blob:/)
  }
  assert.equal(calls.length,2)
  if(data&&!replay&&!bridging){
    // Invalid response on a new sketch must leave the previous image intact.
    const old=await studio.locator('a').getAttribute('href')
    await studio.locator('button[data-do^="composeArt "]').click()
    await act('manualArt')
    badImage=true
    await act('chooseArtist')
    await studio.getByText(/No usable image/).waitFor()
    assert.equal(calls.length,4)
    await act('close')
    await app.evaluate(e=>e.click('illustrate '+Object.keys(e.progress.life.locals)[0]))
    assert.equal(await studio.locator('a').getAttribute('href'),old)
    await app.evaluate(e=>e.studio.clear())
    const revoked=await p.evaluate(async url=>fetch(url).then(()=>false,()=>true),old)
    assert.equal(revoked,true)
  }
  assert.deepEqual(errors,[])
  if(director)assert.match(calls[1].appearance,/Custom medium/)
  console.log('PASS',director?'director':'manual',key,phone?'mobile':'desktop')
  await p.close()
}
;(async()=>{
  for(const engine of bridging||review?[chromium]:[chromium,webkit]){
    const browser=await engine.launch({headless:true})
    try{
      const samples=sheetOnly?['VG1']:['V05','V10','guest','VG1']
      if(!review)await Promise.all(samples.map(key=>run(browser,key,engine===webkit)))
      if(!replay&&!bridging)await Promise.all((review?['V05','guest']:['V05','guest','VG1']).map(key=>run(browser,key,engine===webkit,true)))
    }finally{await browser.close()}
  }
})().catch(error=>{console.error(error);process.exitCode=1})
