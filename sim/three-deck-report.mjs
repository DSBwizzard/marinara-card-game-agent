// Summarize the per-deal observations from three-decks.mjs.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const output='output/battles/three-decks'
const descriptions={
  live:'Current list and rules',noClose:'Remove Close-Up and the related bot preference',noDraw:'Remove the End Scene draw',plain:'Disable both named payoffs, keep the attacks',
  noDirector:'Replace all three Legendary Directors with Beholder',noCue:'Suppress Cue the Lights empowerment on turn two only',
  noEmpower:'Suppress both Directors’ empowerment on turn two only',noConfusion:'Replace all six sources of Confused with Weakened',utilityOnly:'Bad Reception gives Weakened instead',
  utilitySwap:'Two Bad Reception → Small Print',noMirrors:'Two Hand Mirror → Red Pen',reduceControl:'Both Bad Reception and both Hand Mirror → Small Print and Red Pen',
  smallCut:'One Bad Reception and one Hand Mirror → Small Print and Red Pen',swapArtist:'Two Mirror Artist → Prose Guardian',
  fewerDirectors:'Two ordinary Narrative Director → Curtain Caller',changeSix:'All six Confused slots → Prose Guardian, Red Pen and Small Print',
  noBorrow:'Disable Professor’s Privilege',tag30:'Tag team deals 30 instead of 20',
  music:'Three Echo Announcer → Music DJ',musicNoBorrow:'Three Music DJs, borrowing disabled',twoDJs:'Two Echo Announcer → Music DJ',
  keepEcho:'Two Daredevil → Music DJ, keep all three Echo Announcers',flow:'Three Spades → Second Take',
  noFile:'Disable Paper Trail',noOffice:'Three Office Mari → Peacekeeper',
  rotate:'Two Paid Holiday → Rotate',swapOut:'Two Paid Holiday → Refill',refill:'Two Hearts → Refill',both:'Two Paid Holiday → Rotate and two Hearts → Refill',
  calendar:'Two Bandage and one Padding → Desk Calendar',aimCalendar:'Four Calendars, prioritize Mari',aimSingle:'Stock list, prioritize Calendar on Mari',
  protectHit:'Replace Protect with a 20-damage attack granting Protected',smallHit:'Replace Protect with a 10-damage attack granting Protected',
  smallRotate:'10-damage Protect and two Rotate',hitRefill:'10-damage Protect and two Paid Holiday → Refill',
  smartRefill:'Two Paid Holiday → Refill, prioritize Calendar on Mari',bench:'Start Mari behind other available Characters',
  benchRefill:'Start Mari behind other Characters and swap two Paid Holiday for Refill',
  noBonus:'Turn two draws one card',noUtility:'No turn-two Utility',noAction:'Skip turn-two actions, allow preparation'
}
const names={F19:'Narrative Director, Final Cut',M1A:'Classic Mari A',M2A:'Office Mari A'}
const trials={
  F19:'live noBonus noAction noUtility noClose noDraw plain noCue noEmpower noDirector noConfusion utilityOnly utilitySwap noMirrors swapArtist smallCut reduceControl fewerDirectors changeSix',
  M1A:'live noBonus noAction noUtility noBorrow tag30 twoDJs music musicNoBorrow keepEcho flow rebuild',
  M2A:'live noBonus noAction noUtility noFile noOffice rotate swapOut refill both calendar aimCalendar aimSingle smartRefill bench benchRefill smallHit protectHit smallRotate hitRefill rebuild'
}
const validation={F19:'live utilitySwap',M1A:'live twoDJs',M2A:'live swapOut smartRefill'}
function load(id,name,verify=false){
  const path='.playtest/diagnosis'+(verify?'-verify':'')+'/'+id+'-'+name+'.json.gz'
  const data=JSON.parse(gunzipSync(readFileSync(path)))
  assert.equal(data.id,id)
  assert.equal(data.name,name)
  return data.results
}
const avg=(xs,f=x=>x)=>xs.reduce((n,x)=>n+Number(f(x)||0),0)/xs.length
const pct=n=>(n*100).toFixed(2)+'%'
const rate=xs=>pct(avg(xs,x=>x.won))
const points=n=>(n>0?'+':'')+(100*n).toFixed(2)
const lines=['# Three decks under the microscope','',
  'These are simulation-only experiments. Start with the fresh deals below. Every trial in a section is measured against the original deck on the same deals. The original studies used the [two rulings runs](../rulings/COMPARISON.md). The verification sample uses separate seeds chosen after selecting three candidate changes.','']
const sample=(title,groups,verify)=>{
  let games=0
  lines.push('## '+title,'')
  for(const [id,variants] of Object.entries(groups)){
    const live=load(id,'live',verify)
    lines.push('### '+names[id],'',
      '| Change | Games | Matched baseline | Trial | First | Second | Change ± margin | Mari bot Δ | Alternate bot Δ |',
      '|---|---:|---:|---:|---:|---:|---:|---:|---:|')
    const seeds=new Map(live.map(g=>[g.seed+'-'+g.sideFirst,g]))
    assert.equal(seeds.size,1480)
    for(const name of variants.split(' ')){
      const xs=load(id,name,verify)
      games+=xs.length
      const base=xs.map(x=>seeds.get(x.seed+'-'+x.sideFirst))
      const diffs=xs.map((g,i)=>{
        assert.equal(g.opponent,base[i].opponent)
        assert.equal(g.other,base[i].other)
        return g.won-base[i].won
      })
      const pairs=[]
      for(let i=0;i<xs.length;i+=2){
        assert.equal(xs[i].seed,xs[i+1].seed)
        assert.notEqual(xs[i].sideFirst,xs[i+1].sideFirst)
        pairs.push((diffs[i]+diffs[i+1])/2)
      }
      const delta=avg(diffs),error=196*Math.sqrt(avg(pairs,v=>(v-delta)**2)/(pairs.length-1))
      const pilot=other=>points(avg(diffs.filter((_,i)=>xs[i].other===other)))
      const label=name==='rebuild'?(id==='M1A'?'Three DJs, three Second Take, two Daredevil → Finisher':
        'Rotate and Refill, three Continuity Checker → Hall Monitor and Guard → Advice Columnist'):descriptions[name]
      assert.ok(label)
      lines.push('| '+[label,xs.length,rate(base),rate(xs),rate(xs.filter(g=>g.sideFirst)),rate(xs.filter(g=>!g.sideFirst)),
        name==='live'?'—':points(delta)+' ± '+error.toFixed(2),pilot(false),pilot(true)].join(' | ')+' |')
    }
    lines.push('')
  }
  return games
}
const check=sample('Fresh deals',validation,true)
const initial=sample('Original deals',trials,false)
lines.push('## Why the decks play differently','')
const director=load('F19','live').filter(g=>!g.sideFirst)
const one=load('F19','noBonus').filter(g=>!g.sideFirst)
const firstTwo=xs=>pct(avg(xs,g=>g.f.util2&&g.f.attack2&&g.f.attack4===2))
lines.push('**Narrative Director.** Going second, the bot played a Utility and attacked on turn two in '+pct(avg(director,g=>g.f.util2&&g.f.attack2))+' of the original games. It did both and then declared two attacks on turn four in '+firstTwo(director)+'. With only one opening draw that sequence fell to '+firstTwo(one)+'. Confused caused '+avg(load('F19','live'),g=>g.f.foeFail).toFixed(2)+' failed enemy attacks per duel. The opening experiments move the turn-order gap much more than disabling Close-Up and the End Scene draw. Confusion changes overall strength more than the gap.','')
const classic=load('M1A','live'),music=load('M1A','twoDJs')
lines.push('**Classic Mari.** A partner borrowing a spread attack occupies one Active slot and Mari occupies the other. Echo Announcer needs its partner to hit both foes. It cannot occupy a third Active slot, and borrowing the move itself does not satisfy its partner condition. Music DJ offers a cheap draw even on a borrowed move. With two DJs, borrowing rose from '+pct(avg(classic,g=>g.f.borrow>0))+' to '+pct(avg(music,g=>g.f.borrow>0))+'. Spark resolved in '+pct(avg(music,g=>g.f.spark>0))+' of games, up from '+pct(avg(classic,g=>g.f.spark>0))+'.','')
const office=load('M2A','live')
lines.push('**Office Mari.** Her own moves cannot attack without Equipment. Her list won '+rate(office.filter(g=>g.f.open))+' when she started Active and '+rate(office.filter(g=>!g.f.open))+' otherwise. That split also reflects which allies were available. Simply changing the opening preference had a smaller effect. Paid Holiday needs an injured reserve and the original list lacks Rotate. Refill helps in more opening hands. Prioritizing Desk Calendar on Office Mari lets her attack while protecting a partner, leaving Red Tape available.','')
const metrics={
  F19:{close:'Close-Up accepted',finish:'End Scene draw resolved',foeFail:'Opponent failed a Confused attack',attack2:'Attack declared on turn two',util2:'Utility played on turn two',empower2:'Applied Empowered on turn two',confused2:'Applied Confused on turn two',poison2:'Applied Poisoned on turn two'},
  M1A:{borrow:'Borrowed a move',borrowWide:'Borrowed a spread attack',follow:'Swapped after borrowing',echo:'Echo Announcer draw',spark:'Spark trigger'},
  M2A:{held:'Paid Holiday in hand in Prep 1 with Utility available',playP2AU:'Played Paid Holiday',paper:'Paper Trail resolved',spend:'Spent a File on Red Tape',leadAttack:'Office Mari attacked',mariCalendar:'Equipped Office Mari with Desk Calendar'}
}
lines.push('## What happened on the original lists','',
  '| Deck | Event | Games with event | Going first | Going second |',
  '|---|---|---:|---:|---:|')
for(const [id,items] of Object.entries(metrics)){
  const live=load(id,'live')
  for(const [key,label] of Object.entries({open:'Leader began Active',...items})){
    const percent=group=>pct(avg(group,g=>g.f[key]>0))
    lines.push('| '+[id,label,percent(live),percent(live.filter(g=>g.sideFirst)),percent(live.filter(g=>!g.sideFirst))].join(' | ')+' |')
  }
}
lines.push('','## Method','',
  initial.toLocaleString('en-US')+' original-sample duels and '+check.toLocaleString('en-US')+' fresh-sample duels including controls. Each leader faced the other 37 decks, 80% under the game bot and 20% under the alternate bot. Every opening deal was played in both starting orders. The fresh seeds are disjoint from the original two runs. Draws count in the denominator. Changes are percentage points. Approximate 95% margins treat both starting orders of a deal as a single observation. They describe uncertainty in each comparison and do not correct for searching across many changes.','',
  'The baseline matches the archived winners, turn counts, first knockout turns and ending types. The engine checks card conservation and its trigger limit after each duel. Changes to draw, Utility access and actions apply to whichever side takes turn two. These tests isolate channels one at a time. Their effects overlap. Suppressing a Director’s empowerment on turn two affects only that deck. The Confused test changes the effects on Mirror Artist, Hand Mirror and Bad Reception without changing their costs.','',
  'Office card edits exclude the Lock comparison deck because it also runs Office Mari. Starting her on the Bench is tested only in the physical seat with the configurable team selector, still with both starting orders. Prioritizing Calendar equips Mari when the bot would equip an item and a legal Calendar play on Mari exists. The move replacement tests retain her normal Heart requirement and grant her partner Protected after a successful attack. These tests change a support move into an attack, including normal attack restrictions and triggers.','',
  'Matchups and random seeds are paired. Changing a list can also change the order of cards in the shuffled deck, mulligans, targeting and subsequent bot decisions. The variants that remove a leader are diagnostic controls only. The comparisons describe automated play. See the [simulation instructions](../../../sim/README.md) to reproduce them.','')
mkdirSync(output,{recursive:true})
writeFileSync(output+'/REPORT.md',lines.join('\n'))
console.log({initial,check})
