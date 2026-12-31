// Touch and mouse coverage of the ZIP through the same controls as the player.
const assert=require('node:assert/strict')
module.exports=async function tutorials({p,app,load,key,by,act,read,shot}){
  const reset=async()=>{
    await p.evaluate(key=>localStorage.removeItem(key),key)
    await load()
  }
  for(const mode of ['roller','house']){
    if(mode==='house')await reset()
    await app.locator('.table.loadingCast').waitFor({state:'detached',timeout:15000})
    assert.equal(await app.locator('.firstDeal .speakerSprite[data-actor=M1]').count(),1)
    assert.equal(await by('pickStarter roller').count(),0)
    if(mode==='roller')await shot('welcome')
    await act('welcome')
    if(mode==='roller')await shot('invitation')
    await act('learn play')
    if(mode==='roller')await shot('choose')
    await act('pickStarter '+mode)
    await act('keepStarter '+mode+' play')
    const beginning=await read()
    assert.equal(beginning.collection.starter,mode)
    assert.equal(beginning.game.practice,'teach-'+mode)
    assert.equal(await by('auto').count(),0)
    assert.equal(await app.locator('.prizeChip').count(),4)
    await act('menu');await act('speed');await act('close')
    let moves=0
    for(;moves<40;moves++){
      await p.waitForFunction(el=>!el.motion&&(el.g.result||!el.g.side),await app.elementHandle(),{timeout:24000})
      const {won,a,n,turn,index}=await app.evaluate(el=>{
        const {g}=el,a=el.moves[0]
        return {won:g.result?.winner,a,n:g.plays.length,turn:g.turn,index:g.players[0].hand.indexOf(a?.key)}
      })
      if(won!=null){
        assert.equal(won,0)
        break
      }
      assert.ok(a,mode+' stalled at '+n)
      if(n===1)await shot(mode+'-lesson')
      if(a.type==='play'){
        await act('hand '+index)
        if(a.to==null)await act('go 0')
        else {
          await act('play '+a.key)
          assert.equal(await app.locator('.target.slot').count(),1)
          if(n===1)await shot(mode+'-placement')
          await act('slot 0 '+a.to)
        }
      }else if(a.type==='move'||a.type==='bet'){
        await act('slot 0 '+a.from)
        if(a.type==='bet')await shot('bet')
        await act(a.type==='bet'?'bet '+a.from:'move '+a.from+' '+a.n)
        assert.equal(await app.locator('.target.slot').count(),1)
        if(turn===5&&a.n===1||a.type==='bet')await shot(mode+'-target')
        await act('slot 1 '+a.to)
      }else if(a.type==='promote'){
        await shot(mode+'-promotion')
        await act('slot 0 '+a.from)
      }else if(a.type==='claim'||a.type==='stake'){
        await load()
        assert.equal(await app.locator('dialog[open]').count(),1)
        if(a.type==='stake')assert.match(await by('go 0').innerText(),/Rotate/)
        else {
          assert.equal(await app.locator('.prizePick').count(),2)
          await shot(mode+'-prize')
        }
        await act(a.type==='claim'&&mode==='house'?'go 1':'go 0')
      }else await act(a.type)
      assert.ok((await read()).game.plays.length>n,mode+' did not advance at '+n)
    }
    assert.ok(moves<40)
    await shot(mode+'-win')
    await act('finishLesson')
    const done=await read()
    assert.deepEqual(done.collection,beginning.collection)
    assert.equal(done.game,null)
    assert.equal(done.stats.wins,0)
    await act('visit club');await act('desk');await act('listen');await act('teach')
    await act('guided '+(mode==='roller'?'house':'roller'))
    await act('menu');await act('abandon');await act('leave')
    assert.deepEqual((await read()).collection,beginning.collection)
  }
  await reset()
}