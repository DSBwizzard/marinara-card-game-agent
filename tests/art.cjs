// Local production workflow. Run with the same Playwright setup as tests/lab.cjs.
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const {readFileSync,mkdirSync,mkdtempSync,writeFileSync}=require('node:fs')
const assert=require('node:assert/strict')

async function capture(p,engine){
  const prefix=process.env.ART_BATCH
  if(!prefix)return
  const rows=await p.evaluate(prefix=>JSON.parse(document.querySelector('#data').textContent).rows
    .filter(r=>r.batch.startsWith(prefix)),prefix)
  assert.equal(new Set(rows.map(r=>r.batch)).size,1,'Choose a single batch by its unique prefix')
  mkdirSync('.playtest/proofs',{recursive:true})
  const dir=mkdtempSync('.playtest/proofs/'+engine.name()+'-')
  for(const {id} of rows){
    assert.match(id,/^[A-Z0-9♠♥♦♣]+$/)
    await p.locator('[data-id="'+id+'"]').click()
    await p.locator('.stage').screenshot({path:dir+'/'+id+'.png'})
    for(const side of ['standard','bleed']){
      const face=p.locator('#printArea .'+side)
      if(await face.count())await face.screenshot({path:dir+'/'+id+'-'+side+'.png'})
    }
    await p.locator('#contexts').screenshot({path:dir+'/'+id+'-table.png'})
  }
  writeFileSync(dir+'/revisions.json',JSON.stringify(rows,null,2)+'\n')
  console.log(rows[0].batch,'proofs in',dir)
}

async function check(engine,width){
  const {cards}=await import('../src/cards.js')
  const {assets}=await import('../src/art.js')
  const browser=await engine.launch({headless:true})
  try{
    const p=await browser.newPage({offline:true,viewport:{width,height:844},deviceScaleFactor:process.env.ART_BATCH?2:1})
    p.setDefaultTimeout(5000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
    await p.goto(pathToFileURL(resolve('ART_REVIEW.html')).href)
    assert.deepEqual(errors,[])
    assert.equal(await p.locator('#queue button').count(),250)
    await p.evaluate(files=>Promise.all(files.map(async name=>{
      const img=new Image()
      img.src='assets/'+name
      await img.decode()
      if(!img.naturalWidth)throw Error(name)
    })),assets)
    await capture(p,engine)
    const counts=await p.evaluate(cards=>{
      const report={prints:0,aces:0,full:0,studies:0}
      const rows=JSON.parse(document.querySelector('#data').textContent).rows
      const norm=s=>s.replace(/\s+/g,'')
      for(const row of rows){
        const {id,name,full,source,reference}=row,c=cards[id]
        const check=(value,description)=>{if(!value)throw Error(id+' '+description)}
        document.querySelector('[data-id="'+id+'"]').click()
        check(document.querySelector('h1').textContent===name,'heading')
        check(document.documentElement.scrollWidth<=innerWidth,'page overflow')
        const roots=selector=>Array.from(document.querySelectorAll(selector+' .proof'),el=>el.shadowRoot)
        const area=roots('#printArea')
        const contexts=roots('#contexts')
        check(contexts.at(c.hp?-3:-2).querySelector('[data-card="'+id+'"]'),'deck builder')
        check(contexts.some(r=>r.querySelector(c.type==='Ace'?'.feltAce':'.printFace[data-card="'+id+'"]')),'hand')
        if(c.hp)check(contexts.filter(r=>r.querySelector('.standard[data-card="'+id+'"]')).length>=3,'Active, Bench and hand prints')
        if(c.type==='Ace'){
          check(area[0].querySelector('.feltAce[data-pip="'+id+'"]'),'suit')
          check(contexts[0].querySelector('.aceChip[data-ace="'+id+'"] text').textContent==='×3','stack')
          report.aces++
          continue
        }
        report.prints++
        if(c.hp||c.type==='Equipment'){
          const active=contexts[0]
          check(active.querySelector('.activeStack .tucked')&&active.querySelectorAll('.aceChip').length===2,'active')
        }
        const study=!reference&&source.endsWith('.webp')
        if(study)report.studies++
        if(full)report.full++
        check(area.length===(full||study?2:1),'edition count')
        for(const [index,r] of area.entries()){
          const print=r.querySelector(index?'.bleed':'.standard')
          check(print?.dataset.card===id,'wrong print')
          check(!!print.querySelector('.print-legend')===!!c.legendary,'frame')
          const spade=print.querySelector('.print-suits [data-pip="♠"]')
          if(spade)check(getComputedStyle(spade).fill===(c.legendary?'rgb(185, 190, 195)':
            index?'rgb(69, 73, 77)':'rgb(14, 17, 16)'),'header Spade')
          for(const symbol of print.querySelectorAll('.print-cost [data-pip="♠"]'))
            check(getComputedStyle(symbol).fill==='rgb(14, 17, 16)','Spade cost')
          for(const line of print.querySelectorAll('.print-effect'))check(getComputedStyle(line).fontWeight==='400','rule weight')
          check(print.querySelector('.print-name').textContent===name,'printed name')
          check(!print.innerHTML.includes('undefined'),'undefined print attribute')
          const headings=Array.from(print.querySelectorAll('.print-passive'),e=>e.textContent)
          check(headings.join('|')===(c.rules||[]).map(r=>r.kind).join('|'),'passive heading')
          const body=Array.from(print.querySelectorAll('.print-effect'),e=>e.textContent).join(' ')
          check(norm(body)===norm(c.text||[...(c.rules||[]),...(c.moves||[])].map(r=>r.text).filter(Boolean).join(' ')),'printed body')
          const copy=norm(Array.from(print.querySelectorAll('text'),t=>t.textContent).join(''))
          for(const item of [...(c.rules??[{text:c.passive}]),...(c.moves??[{text:c.text}])]){
            if(item.kind)check(copy.includes(norm(item.kind)),'missing '+item.kind)
            if(item.text)check(copy.includes(norm(item.text)),'missing rules')
          }
          if(c.moves)check(print.querySelectorAll('.print-cost').length===c.moves.length,'move costs')
          if(source.endsWith('.webp'))check(getComputedStyle(print.querySelector('.printArt')).backgroundImage.includes(source),'master')
        }
      }
      return report
    },cards)
    assert.equal(counts.prints,246)
    assert.equal(counts.aces,4)
    assert.equal(counts.full,60)
    await p.selectOption('#set','Professor Mari')
    assert.equal(await p.locator('#queue button').count(),125)
    await p.click('#clear')
    await p.fill('#search','Quartermaster')
    await p.locator('[data-id="F26"]').click()
    const trial=await p.evaluate(()=>JSON.parse(document.querySelector('#data').textContent).rows
      .find(r=>!r.reference&&r.type!=='Basic Ace'&&r.status!=='Verified'))
    await p.click('#clear')
    if(trial){
      await p.locator('[data-id="'+trial.id+'"]').click()
      const before=await p.locator('#printArea .bleed').count()
      await p.setInputFiles('#file','assets/pinstripe-m1.webp')
      await p.waitForFunction(()=>document.querySelector('#cropInfo').textContent.includes('temporary image'))
      assert.equal(await p.locator('#printArea .printArt').evaluateAll(els=>els.length===2&&els.every(e=>getComputedStyle(e).backgroundImage.includes('blob:'))),true)
      await p.locator('#crop').fill('37')
      await p.click('#record')
      assert.match(await p.inputValue('#notes'),/standardCrop 37%/)
      await p.click('#reset')
      assert.equal(await p.locator('#printArea .bleed').count(),before)
    }
    await p.locator('[data-id="M1"]').click()
    assert.equal(await p.locator('#cropTools').isVisible(),false)
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('#export')])
    const saved=JSON.parse(readFileSync(await download.path(),'utf8'))
    if(trial){
      assert.match(saved[trial.id].notes,/standardCrop 37%/)
      assert.equal(saved[trial.id].revision.length,64)
    }
    await p.setViewportSize({width:844,height:390})
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
    assert.deepEqual(errors,[])
    console.log(engine.name(),width,counts,assets.length+' assets decoded, trial and export passed')
  }finally{await browser.close()}
}
async function run(){
  await check(chromium,1366)
  await check(webkit,390)
}
run().catch(e=>{console.error(e);process.exitCode=1})
