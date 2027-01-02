import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,setNames,setOf} from '../src/cards.js'
import {cardIllustration,needsArt,localIllustration,planArt} from '../src/illustrations.js'
import {directionRequest,readDirections} from '../src/art-director.js'

const batch=['V05','V01','V02','V03'].map(cardIllustration)
const art=slot=>({slot,scene:'A different story '+slot,medium:'Glazed porcelain mosaic '+slot,
  composition:'A new viewpoint '+slot,palette:'Tea green',lighting:'Light from a stove'})
const reply=items=>({briefs:items.map((_,i)=>art(i+1)).reverse()})
const imported={name:'Piper',home:'club',appearance:'Silver braid',source:'SECRET',voice:'SECRET',
  interests:'SECRET',story:'SECRET',description:'SECRET',backstory:'SECRET',chats:['SECRET'],deck:['SECRET']}
const guest={...localIllustration('Uabc123',imported),personality:'Quiet practical joker'}

test('Send mechanics, character identity and set theme without sending implementation state',()=>{
  const {commissions}=directionRequest([...batch]).context
  assert.equal(commissions[0].set,'Grand Opening')
  assert.match(commissions[0].theme,/casino/)
  assert.match(commissions[0].sceneIdea,/motorcyclist/)
  assert.match(commissions[0].mechanics.passive,/recoil/)
  assert.match(commissions[0].mechanics.moves[1].name,/High Wire/)
  assert.doesNotMatch(JSON.stringify(commissions),/V05|recoilDraw|visualSeed|1930s pulp/)
  const [mari]=directionRequest([cardIllustration('M1C')]).context.commissions
  assert.match(mari.personality,/Professor Mari/)
  const [equipment]=directionRequest([cardIllustration('VG1')]).context.commissions
  assert.match(equipment.mechanics.effect,/Hard Six/)
})
test('Guest art uses reviewed personality for planning and never shares it with unrelated commissions',()=>{
  const record={id:guest.id,brief:art(1)}
  const current=directionRequest([guest],[record])
  assert.match(JSON.stringify(current),/Quiet practical joker/)
  assert.doesNotMatch(JSON.stringify(current),/SECRET|Uabc123/)
  assert.equal(current.context.recentPlans.length,1)
  assert.equal(directionRequest(batch,[record]).context.recentPlans.length,0)
  assert.equal(directionRequest([{...guest,id:'Ub'}],[record]).context.recentPlans.length,0)
  const directions=readDirections([guest],reply([guest]))
  const [job]=planArt([guest],{directions})
  assert.match(job.prompt,/Silver braid/)
  assert.doesNotMatch(job.prompt,/Quiet practical joker|SECRET|Uabc123/)
  assert.throws(()=>directionRequest([guest,batch[0]]))
})
test('Model directions replace the fallback, survive out-of-order responses, and always render Characters singly',()=>{
  const directions=readDirections(batch,reply(batch))
  const jobs=planArt(batch,{directions,group:true})
  assert.equal(jobs.length,4)
  assert.match(jobs[0].prompt,/Glazed porcelain mosaic 1/)
  assert.match(jobs[3].prompt,/Glazed porcelain mosaic 4/)
  assert.doesNotMatch(jobs[0].prompt,/1930s pulp|motorcyclist|gouache|Vesper/)
  for(const job of jobs){
    assert.match(job.prompt,/5:7/)
    assert.match(job.prompt,/Omit all lettering/)
    assert.match(job.prompt,/Tea green/)
    assert.match(job.prompt,/Light from a stove/)
    assert.equal(job.parts[0].crop,36)
  }
  assert.equal(planArt(batch,{variation:5,directions})[0].prompt,jobs[0].prompt)
  assert.throws(()=>planArt(batch,{directions:new Map()}))
})
test('Reject incomplete, duplicate, unauthorised and oversized outputs before using any direction',()=>{
  for(const change of [
    rows=>rows.pop(), rows=>rows.push(art(5)), rows=>rows[0].slot=0,
    rows=>rows[1].slot=4, rows=>rows[0].model='provider', rows=>delete rows[0].lighting,
    rows=>rows[0].scene='  ',rows=>rows[0].medium='x'.repeat(181),rows=>rows[0].palette={},
    rows=>rows[0].composition=rows[1].composition, rows=>rows[0].medium=rows[1].medium.toUpperCase()+'.',
    rows=>rows[0].scene=rows[1].scene
  ]){
    const result=reply(batch)
    change(result.briefs)
    assert.throws(()=>readDirections(batch,result))
  }
  assert.throws(()=>readDirections(batch,{...reply(batch),generate:true}))
  assert.throws(()=>directionRequest([]))
  assert.throws(()=>directionRequest([...batch,cardIllustration('V10')]))
})
test('Only the current approved library and a bounded recent history guide new jobs',()=>{
  const recent=Array.from({length:20},(_,i)=>({id:'V01',set:'Grand Opening',brief:art(i)}))
  const library={E1:{scene:'Current'},V05:{scene:'Not yet in the game'},F27:{scene:'Retired'}}
  const context=directionRequest(batch,recent,library).context
  assert.deepEqual(context.stockExamples,[{scene:'Current'}])
  assert.equal(context.recentPlans.length,5)
  assert.equal(context.recentPlans[4].scene,art(19).scene)
})
test('Plan every missing subject across all three sets, with independent sheet opt-in',()=>{
  let total=0
  for(const set of setNames){
    const items=Object.keys(cards).filter(k=>needsArt(k)&&setOf(k)===set).map(cardIllustration)
    for(const type of ['Character','Equipment','Utility']){
      const group=items.filter(x=>x.type===type)
      while(group.length){
        const list=group.splice(0,4)
        const {commissions}=directionRequest(list).context
        assert.equal(commissions.length,list.length)
        assert.ok(commissions.every(x=>x.sceneIdea&&x.mechanics&&x.theme))
        const directions=readDirections(list,reply(list))
        assert.equal(planArt(list,{directions}).length,list.length)
        const jobs=planArt(list,{directions,group:true})
        for(const job of jobs){
          assert.ok(job.prompt.length<6000)
          assert.match(job.prompt,/Glazed porcelain mosaic/)
          if(job.parts.length>1)assert.equal(job.parts.length,4)
        }
        total+=list.length
      }
    }
  }
  assert.equal(total,Object.keys(cards).filter(needsArt).length)
})
