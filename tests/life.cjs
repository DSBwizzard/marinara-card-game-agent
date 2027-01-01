const assert=require('node:assert/strict')
module.exports=async function socialTest({p,app,load,key,by,act,read,shot}){
  const calls=[]
  let slow=false,fail=false
  await p.route('**/api/generate/raw',async route=>{
    const data=route.request().postDataJSON()
    calls.push(data)
    if(slow)await new Promise(done=>setTimeout(done,1200))
    const context=JSON.parse(data.messages[1].content)
    const lines=context.transcript.length?
      [{speaker:'B',text:'You beat me to it. I’ll bring the cocoa.'}]:
      [{speaker:'A',text:'I drew a map of every good table in the city.'},{speaker:'B',text:'On a napkin?'}]
    const content=fail?'<script>bad-reply</script>':JSON.stringify({lines,choices:['Show me.','Who taught you?']})
    await route.fulfill({json:{runId:'example-run',content}}).catch(()=>{})
  })
  await p.route('**/api/characters/catalog*',route=>route.fulfill({json:{items:[{id:'visitor1',name:'Piper',description:'A warm pirate who repairs clocks.',tags:['sailing']}]}}))
  await p.route('**/api/characters/visitor1',route=>route.fulfill({json:{id:'visitor1',data:{name:'Piper',description:'A warm pirate who repairs clocks.',personality:'Long story. '.repeat(100)+'tail',mes_example:'Ahoy!'}}}))
  await p.route('**/api/sprites/visitor1/match*',route=>route.fulfill({json:{source:'none'}}))
  await p.route('**/api/sprites/visitor1',route=>route.fulfill({json:[]}))
  await load()
  await act('welcome');await act('learn city');await act('pickStarter roller');await act('keepStarter roller city')
  await app.evaluate(e=>{
    e.capabilityProps.ui={pickConnection:async()=>({status:'selected',value:'test-only'})}
    e.progress.city.seed=42;e.save()
  })
  await act('visit hearts')
  assert.equal(calls.length,0)
  await shot('table-invite')
  await act('listenIn')
  const input=app.locator('.chatInput input')
  await input.waitFor()
  assert.equal(calls.length,1)
  assert.equal(calls[0].connectionId,'test-only')
  assert.equal(await app.locator('.cast .speakerSprite').count(),2)
  await shot('listening')
  await input.fill('I keep my maps under the counter.')
  await act('sendLine')
  await input.waitFor()
  assert.equal(calls.length,2)
  assert.ok(!/playerDeck|"prizes"|"hand"|"copies"/.test(JSON.stringify(calls)))
  await shot('banter')
  const ids=(await read()).life.scenes.hearts.ids
  const [id]=ids.filter(k=>k!=='L1')
  await act('close')
  await load();await act('listenIn')
  assert.equal(calls.length,2)
  assert.match(await app.locator('.exchange').innerText(),/cocoa/)
  const before=await read()
  fail=true
  await input.fill('Wait for what?')
  await act('sendLine')
  await input.waitFor()
  assert.equal(await input.inputValue(),'Wait for what?')
  assert.deepEqual((await read()).life,before.life)
  assert.equal(await app.locator('.conversation header button').count(),1)
  assert.doesNotMatch(await app.locator('.conversation').innerText(),/bad-reply|example-run|Inspect/)
  fail=false
  await act('sendLine')
  await input.waitFor()
  assert.equal(calls.length,4)
  assert.deepEqual(calls[2],calls[3])
  assert.equal((await read()).life.conversations[0].text,'Wait for what?')
  assert.equal((await read()).life.conversations[0].replies.length,1)
  assert.doesNotMatch(JSON.stringify(await read()),/bad-reply|example-run/)
  slow=true
  await act('say 0');await by('stopChat').waitFor()
  await act('close')
  await act('pickup')
  assert.equal(await app.locator('dialog .guest').count(),3)
  await act('close');await act('listenIn')
  await act('socialMenu '+id)
  await act('sitDown '+id)
  await act('listen');await act('new')
  assert.equal((await read()).game.rival.id,id)
  await act('menu');await act('abandon');await act('leave');await act('visit city')
  await act('directory');await act('players');await act('addLocal');await act('reviewLocal 0')
  await by('confirmLocal').waitFor()
  await shot('import')
  await act('confirmLocal')
  const data=await read(),guest=Object.keys(data.life.locals)[0]
  assert.ok(guest)
  assert.equal(data.life.locals[guest].base,'F26')
  assert.ok(data.life.locals[guest].voice.endsWith('tail'))
  assert.equal(data.life.locals[guest].examples,'Ahoy!')
  assert.equal(data.league.people[guest].games,0)
  await load()
  await act('directory');await act('players');await act('profile '+guest)
  await act('askPlayer '+guest)
  assert.match(await app.locator('.speech').innerText(),/Piper/)
  await act('listen');await act('new');await act('go 0')
  await load()
  assert.equal((await read()).game.rival.id,guest)
  assert.equal(await app.evaluate(e=>e.progress.problem),undefined)
  assert.ok((await read()).life.conversations.some(x=>x.text==='I keep my maps under the counter.'))
  // Play through the last action of a real game in the bundled UI and let
  // the real worker run three games, including the new resident's career.
  const {battle}=await import('../src/sparring.js')
  async function finish(){
    const {game,league}=await read(),seed=101
    const {actions,winner}=battle([game.playerDeck,game.rival.list],seed,0,undefined,true)
    const last=actions.pop()
    await p.evaluate(({key,seed,plays})=>{
      const data=JSON.parse(localStorage.getItem(key))
      Object.assign(data.game,{initialSeed:seed,plays})
      localStorage.setItem(key,JSON.stringify(data))
    },{key,seed,plays:actions})
    await load()
    await app.evaluate((e,a)=>{if(!e.g.result)e.apply(a)},last)
    await app.locator('.outcome').waitFor()
    if(game.terms?.kind==='trial'){
      assert.equal((await read()).league.round,league.round)
      assert.equal(await by('loot toss').count(),0)
      return winner
    }
    await p.waitForFunction(({key,n})=>JSON.parse(localStorage.getItem(key)).league.round===n,{key,n:league.round+1},{timeout:45000})
    if(winner===0)await act('loot summary')
    return winner
  }
  await finish()
  // A new collection can legitimately lack a spare support. Seed one
  // known neutral Utility for this specific activity in the test save.
  await app.evaluate((e,guest)=>{
    const c=e.progress.league.people[guest].c
    c.copies.E4=(c.copies.E4||0)+1
    if(!c.seen.includes('E4'))c.seen.push('E4')
    e.save()
  },guest)
  const after=await read()
  assert.equal(after.league.people[guest].games,1)
  assert.equal(after.history.duels[guest].games,1)
  assert.equal(Object.keys(after.history.pairs).length,3)
  await load()
  assert.equal(await app.evaluate(e=>e.progress.problem),undefined)
  assert.deepEqual((await read()).life,after.life)
  if(await by('loot summary').isVisible())await act('loot summary')
  await act('dismiss');await act('visit city');await act('directory');await act('players');await act('profile '+guest)
  await act('activities '+guest)
  await shot('activities')
  const openTable=async()=>{
    await act('visit city');await act('directory');await act('players')
    await act('profile '+guest);await act('activities '+guest)
  }
  await act('trialMatch '+guest);await act('listen');await act('new')
  assert.equal((await read()).game.terms.kind,'trial')
  await finish()
  const played=await read()
  assert.deepEqual(played.collection,after.collection)
  assert.deepEqual(played.stats,after.stats)
  assert.equal(played.city.time,after.city.time)
  await act('dismiss')
  await openTable()
  await act('stakeMatch '+guest);await act('listen')
  assert.match(await app.locator('.format').textContent(),/25 Dust/)
  assert.equal((await read()).collection.dust,after.collection.dust)
  await act('new');await load()
  assert.equal((await read()).collection.dust,after.collection.dust-25)
  await act('menu');await act('abandon');await act('leave')
  assert.equal((await read()).league.people[guest].c.dust,after.league.people[guest].c.dust+25)
  await openTable()
  await act('seriesMatch '+guest);await act('listen');await act('new')
  assert.deepEqual((await read()).game.terms.score,[0,0])
  const winner=await finish()
  await act('rematch')
  const next=await read()
  assert.equal(next.game.terms.score[winner],1)
  assert.deepEqual(next.game.rival.list,after.game.rival.list)
  await act('menu');await act('abandon');await act('leave')
  const {rarity}=await import('../src/rarity.js')
  const {cards,limit,retired}=await import('../src/cards.js')
  const [give,take]=Object.keys(cards).filter(k=>limit(k)===4&&rarity(k)==='Common'&&!retired.has(k)&&
    !starterOwns(k)&&!next.collection.copies[k]&&!next.league.people[guest].c.copies[k])
  function starterOwns(k){return next.game.playerDeck[k]>0}
  await app.evaluate((e,{guest,give,take})=>{
    const s=e.progress
    s.collection.copies[give]=2
    s.league.people[guest].c.copies[take]=2
    s.collection.seen.push(give,take)
    e.save()
  },{guest,give,take})
  await openTable()
  await act('browseGifts '+guest)
  const options=app.locator('.cardExchange')
  assert.ok(await options.count()>0)
  await options.first().click()
  await shot('exchange')
  await act('confirmGift');await load()
  assert.equal(await app.evaluate(e=>e.progress.problem),undefined)
  await p.evaluate(key=>localStorage.removeItem(key),key)
  await load()
}
