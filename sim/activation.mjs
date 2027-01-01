import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cards,validDeck} from '../src/cards.js'
import {opponents,practice,relay,opponentDeck} from '../src/decks.js'
import {auditDeck} from '../src/activation.js'
import {generate} from '../src/random-deck.js'
import {mechanics} from '../src/mechanics.js'
import {supportOptions} from '../src/support-options.js'
import {combatVariation} from '../src/combat.js'
import {withGuest} from '../src/rival-generator.js'
import {battle} from '../src/sparring.js'
import {lists,measure,trials} from './activation-games.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const pct=(a,b)=>(100*a/b).toFixed(1)+'%'
const name=k=>cards[k].name
const title=id=>id+' · '+opponents[id].title
const wins=s=>s.wins[0]+s.wins[1]
const rate=s=>pct(wins(s),s.games)
const fmt=(k,row)=>name(k)+' '+row.games+'/'+row.played
function drafts(jobs,paired){
  const unique=new Set()
  let initial=0,missing=0,thin=0,left=0,weak=0,variants=0,variantGaps=0
  for(const {lead,baseOnly} of jobs)for(let seed=1;seed<=40;seed++){
    let original
    const draft=generate({lead,seed,baseOnly,inspectDraft:list=>{
      original=list
      const raw=auditDeck(list)
      initial++
      if(raw.missing.length)missing++
      if(raw.thin.length)thin++
    }})
    assert.ok(validDeck(draft.list)&&draft.list[lead])
    unique.add(JSON.stringify(Object.entries(draft.list).sort()))
    const audit=auditDeck(draft.list)
    if(audit.missing.length)left++
    if(audit.thin.length)weak++
    if(paired&&JSON.stringify(original)!==JSON.stringify(draft.list)){
      paired.changed++
      const field=Object.values(opponents).filter(d=>d.form!==lead)
      for(let n=0;n<4;n++)for(const first of [0,1]){
        const enemy=field[(seed+n*5)%field.length].list
        const won=list=>battle([list,enemy],51001+seed*32+n*2,first).winner===0
        paired.before[first]+=Number(won(original))
        paired.after[first]+=Number(won(draft.list))
        paired.games++
      }
    }
    if(seed>4)continue
    const alternatives=supportOptions({...draft,baseOnly,extended:true}).slice(1)
    const combat=combatVariation({...draft,baseOnly})
    if(combat)alternatives.push(combat)
    for(const list of alternatives){
      assert.ok(validDeck(list)&&list[lead])
      variants++
      const check=auditDeck(list)
      if(check.missing.length||check.thin.length)variantGaps++
    }
  }
  return [initial,missing,left,thin,weak,unique.size,variants,variantGaps]
}
function effect(k){
  const c=mechanics[k]
  return c.type==='Equipment'||c.lines.some(a=>a.kind==='ability'&&!a.allDifferent&&a.id!=='taunt')
}
const conditions={singleDraw:'draw exactly one',multiDraw:'draw two or more',wideAttack:'partner hits both Actives',
  negative:'afflict an opponent',friendlyNegative:'afflict a friendly Character'}
function concerns(list){
  const rows=auditDeck(list).checks.filter(t=>t.status!=='supported')
  return rows.map(t=>name(t.key)+' ('+(conditions[t.job]||t.job)+', '+t.count+' sources, '+t.status+')').join(' · ')||'—'
}
export function report(games){
  const ids=Object.keys(opponents)
  const lines=['# Aces High | Starter and opponent activation audit','']
  const add=(...s)=>lines.push(...s,'')
  const table=(labels,rows)=>add('| '+labels.join(' | ')+' |','|'+labels.map(()=>'---').join('|')+'|',...rows.map(r=>'| '+r.join(' | ')+' |'))
  const total=ids.reduce((n,id)=>n+games[id].games,0)/2+games.original.games+games.starter.games+
    trials.reduce((n,[id,,to])=>n+games[id+'-'+to].games,0)
  add('The starter now includes two Surges. The 20 official opponents and the lesson lists keep their existing cards.',
    '','The in-game bot played both sides of '+total.toLocaleString('en-US')+' duels. Each pairing used seeds 1, 3, …, 19 with both starting orders. The 20 opponents played one another. The two starters each faced the same 19 opponents, excluding The High Roller. Trial decks kept the same shuffle seat as their original. Small win-rate differences need a larger sample.')
  add('## Call Your Shot')
  table(['Starter','First wins','Second wins','Win rate','Equips','Triggers','Games with a trigger'],[['original','G3'],['starter','G4']].map(([id,k])=>{
    const s=games[id],r=s.rows[k]
    return [name(k),...s.wins.map(n=>n+'/'+s.games*0.5),rate(s),r.plays,r.uses,r.games+'/'+s.games]
  }))
  add('Refill and Call Your Shot each draw two cards in one instruction. Surge gives its Active wearer Empowered for +20 on the next attack. Neither searching nor the normal turn draw triggers Spark. A nearly empty deck could shorten a two-card draw to one. The audit treats that as an edge case.')
  add('## Official decks')
  add('The checks look for usable providers, payable moves, compatible suits, correct actors and distinct cards where the rules require them. Missing means no regular route in that deck. Thin means only one or two supporting copies for an effect that needs another card. Conditional marks optional bonuses and conditions the opponent could supply. A dash means no such flag. The last column shows games with an effect out of games in which the bot played that card. It flags rates below 10% for review.')
  table(['Opponent','Going first','Going second','Win rate','Support concerns','Below 10%'],ids.map(id=>{
    const s=games[id]
    const rare=Object.entries(s.rows).filter(([k,r])=>effect(k)&&r.played&&r.games/r.played<.1)
    return [title(id)+' · '+name(opponents[id].form),...s.wins.map(n=>n+'/'+s.games*0.5),rate(s),concerns(lists[id]),rare.map(([k,r])=>fmt(k,r)).join(' · ')||'—']
  }))
  add('## Candidate swaps for review')
  table(['Opponent','Trial only','Current wins','Trial wins','Trial win rate','Relevant effect'],trials.map(([id,from,to,n])=>{
    const s=games[id+'-'+to],k=id==='M2B'?to:id==='M3A'&&s.rows.S6?'S6':opponents[id].form
    return [id,n+' × '+name(from)+' → '+name(to),wins(games[id]),wins(s)+'/'+s.games,rate(s),fmt(k,s.rows[k])]
  }))
  add('**Office Mari B.** Her list has no multi-card draw. Spark works with Knowledge Router, Paper Chase and Carbon Copy. Reserve pack offers a slightly different play pattern, drawing after the wearer falls to an attack. Both swaps keep her suit balance.',
    '', '**Dottore Mari A.** Her two ordinary Narrative Directors each need three Aces to hit both Actives. Echo Announcer contributed '+games.M3A.rows.S6.moves+' moves and drew '+games.M3A.rows.S6.uses+' extra card'+(games.M3A.rows.S6.uses===1?'':'s')+'. Music DJ draws for one Spade and can finish a turn with Drop the bass. In the three-copy trial, Mari’s ability fired in '+games['M3A-S9'].rows.M3.games+' games versus '+games.M3A.rows.M3.games+' before.',
    '', '**Party Mari A.** Enthusiastic Extra has useful base attacks. Its status bonuses came up in '+games.M7A.rows.P3C1.games+' of '+games.M7A.rows.P3C1.played+' games with the card in play. Swapping it for Opening Act pushed this already strong deck higher.',
    '', '**Other low counts.** Echo Announcer needs a specific partner in the other Active slot. Typing Indicator and Equipment Manager need swaps with Equipment in the right place. Personal Trainer and Lifting Straps need Aces on a particular Active. These counts reflect bot decisions as well as deck construction.')
  add('## Practice decks')
  table(['Loaner','Support concerns'],[['Professor’s Privilege',practice],['Call Your Shot',relay],['Instructor',opponentDeck('instructor')]].map(([label,d])=>[label,concerns(d)]))
  add('The Call Your Shot lesson uses its own fixed deal and still has two Sparks. It shares the old starter’s problem. The practice check inspects the lists only.')
  add('## Generated decks')
  const paired={changed:0,games:0,before:[0,0],after:[0,0]}
  const scan=drafts(Object.values(opponents).map(d=>({lead:d.form,baseOnly:!d.variant})),paired)
  const rows=[['Official leaders',...scan]]
  for(const trigger of ['crowd','lift','shared']){
    const guest={key:'guest-'+trigger,name:'Guest',type:'Character',hp:100,legendary:true,suit:'♠♥',trigger,
      moves:[{kind:'Hit',amount:20,cost:'♠'}]}
    withGuest(guest,()=>rows.push(['Guest · '+trigger,...drafts([{lead:guest.key}])]))
  }
  table(['Pool','Drafts','Missing before','Missing after','Thin before','Thin after','Unique after','Variants checked','Variants with gaps'],rows)
  add('Forty seeds per lead. The audit compares each raw draft to its revised list. Missing and thin can overlap. The thin check here covers triggered abilities and worn Equipment. The first four seeds per lead also exercise alternate support and combat lists. Three synthetic guest leaders test partner attacks that hit both foes, partner Ace spending and healing both Actives together. The generator gives no special treatment to their names. Playtesting still determines how often a combo comes together.')
  if(paired.games){
    add('### Balance check on changed drafts')
    add('The generator adjusted '+paired.changed+' of '+scan[0]+' official-leader drafts. In '+(paired.games*2).toLocaleString('en-US')+' additional games, each changed draft faced four opponents on identical deals in both starting orders before and after the adjustment. This small sample covers only the drafts that needed work. The background generator still playtests candidates against the full field before accepting them.')
    table(['Version','Going first','Going second','Wins','Win rate'],['before','after'].map(k=>{
      const total=paired[k][0]+paired[k][1]
      return [k,...paired[k].map(n=>n+'/'+paired.games*0.5),total+'/'+paired.games,pct(total,paired.games)]
    }))
  }
  add('## Effect counts')
  add('Each fraction counts games with at least one activation over games where the card entered play, including opening Characters. The simulation counts trigger resolutions, replacement moves, special actions, Padding consumption and attack bonuses or reductions. It counts a trigger even if a later step has no effect. Forced targeting has no separate activation event. Golden Mari won by assembly in '+games.M4A.golden+' games.')
  table(['Deck','Character abilities','Equipment'],['starter',...ids].map(id=>{
    const rows=Object.entries(games[id].rows).filter(([k])=>effect(k))
    const detail=type=>rows.filter(([k])=>cards[k].type===type).map(([k,r])=>fmt(k,r)).join(' · ')||'—'
    return [id,detail('Character'),detail('Equipment')]
  }))
  add('Reproduce with `node sim/activation.mjs` from the Aces High checkout.')
  const dir='output/battles/activation'
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'/REPORT.md',lines.join('\n'))
  writeFileSync(dir+'/counts.json',JSON.stringify(games,null,2)+'\n')
  console.log(total+2*paired.games+' duels',rows,paired)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)report(measure())
