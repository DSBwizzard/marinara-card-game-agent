import {cards} from './cards.js'
import {ids} from './residents.js'
import {dayAt} from './visitors.js'

// A separate, optional record. Never reconstruct losses, streaks or sightings
// from the old win counters or the contents of a computer player's deck.
const empty=()=>({favorites:[],duels:{},pairs:{},news:[]})
const count=n=>Number.isSafeInteger(n)&&n>=0
const validScore=r=>r&&[r.games,r.wins,r.draws].every(count)&&r.wins+r.draws<=r.games
const lead=k=>typeof k==='string'&&Object.hasOwn(cards,k)&&cards[k].legendary
const outcome=n=>[-1,0,1].includes(n)
const record=r=>r&&typeof r==='object'&&!Array.isArray(r)
const kinds=['rematches','arrival','seriesWin','seriesLoss','result','series','streak','debut','edit','new','retired']
const validStory=(e,ids)=>e&&kinds.includes(e.kind)&&ids.includes(e.a)&&count(e.time)&&count(e.round)&&
  (e.turns==null||count(e.turns))&&(e.b==null||ids.includes(e.b))&&(e.lead==null||lead(e.lead))&&(e.n==null||count(e.n))
export function historyState(saved,locals={}){
  const roster=ids.concat(Object.keys(locals))
  if(!saved)return empty()
  // Damage to the optional newspaper should never block the player's collection.
  try{
    const {favorites,duels,pairs,news}=saved
    if(!record(duels)||!record(pairs)||!Array.isArray(favorites)||!favorites.every(k=>roster.includes(k))||
      !Array.isArray(news)||!news.every(e=>validStory(e,roster)))return empty()
    for(const [id,r] of Object.entries(duels)){
      if(!roster.includes(id)||!record(r.decks)||!validScore(r)||!count(r.run)||!outcome(r.last)||!Array.isArray(r.recent)||
        !r.recent.length||!r.recent.every(m=>lead(m.lead)&&count(m.at)&&count(m.turns)&&outcome(m.winner)))return empty()
      for(const [k,d] of Object.entries(r.decks)){
        if(!lead(k)||!validScore(d)||!count(d.at)||!count(d.edits)||!Array.isArray(d.shown)||
          !d.shown.every(k=>typeof k==='string'&&Object.hasOwn(cards,k)))return empty()
      }
    }
    for(const [key,p] of Object.entries(pairs)){
      if(!validScore(p)||!roster.includes(p.a)||!roster.includes(p.b)||key!==p.a+'|'+p.b||
        !count(p.run)||!count(p.time)||!outcome(p.last))return empty()
    }
    return {favorites,duels,pairs,news:news.slice(0,96)}
  }catch{return empty()}
}
const score=()=>({games:0,wins:0,draws:0})
function add(r,winner){
  r.games++
  if(winner===0)r.wins++
  if(winner===-1)r.draws++
}
function streak(r,winner){
  const previous=r.run||0
  add(r,winner)
  r.run=winner===-1?0:winner===r.last?previous+1:1
  r.last=winner
  return previous
}

// All results use the player's perspective, even if the opponent went first.
// Only store keys that appeared face up. The opponent's list stays private.
export function rememberGame(history,g,time,shown){
  const {id,lead,edits=0}=g.rival,winner=g.result.winner
  const r=history.duels[id]??={...score(),recent:[],decks:{}}
  const previous=streak(r,winner)
  const d=r.decks[lead]??={...score(),shown:[]}
  add(d,winner)
  d.at=time
  d.edits=edits
  d.shown=[...new Set([...d.shown,...shown.filter(k=>Object.hasOwn(cards,k))])]
  const close=winner>=0&&g.seats?.every(s=>s.prizes>0)&&g.players?.[1-winner]?.prizes?.length===1
  const meeting={at:time,lead,winner,turns:g.turn||0,close:!!close,invited:!!g.appointment,
    broken:winner>=0&&r.run===1&&previous>=2?previous:0}
  r.recent=[meeting,...r.recent.slice(0,4)]
}

// Called only when the corresponding pending job commits. Take names and
// deck milestones from the two snapshots, never store the simulated lists.
export function publish(history,job,results,before,after,stories=[]){
  if(!count(job.time)||!Array.isArray(results)||results.length!==job.tables.length)return
  const write=(kind,a,detail)=>stories.push({kind,a,time:job.time,round:job.round,...detail})
  for(const [i,[a,b]] of job.tables.entries()){
    const game=results[i]
    if(!game||!outcome(game.winner))continue
    const [x,y]=[a,b].sort(),key=x+'|'+y
    const pair=history.pairs[key]??={...score(),a:x,b:y}
    const first=game.winner===1?b:a,second=first===a?b:a
    const prev=streak(pair,game.winner<0?-1:Number(first!==x))
    pair.time=job.time
    const level=pair.games>=4&&pair.wins*2===pair.games-pair.draws&&pair.wins>=2
    const broken=game.winner>=0&&pair.run===1&&prev>=2
    const kind=broken?'streak':level&&game.winner>=0?'series':'result'
    write(kind,first,{b:second,draw:game.winner<0,n:broken?prev:pair.wins,end:game.end,turns:game.turns})
    for(const [j,id] of [a,b].entries()){
      const d=before[id].decks.find(d=>d.lead===game.leads[j])
      if(d&&!d.games&&!d.key)write('debut',id,{lead:d.lead})
    }
  }
  const personal=before[job.id].decks.find(d=>d.lead===job.lead)
  if(personal&&!personal.key&&!personal.games)write('debut',job.id,{lead:job.lead})
  for(const id of [job.id,...job.tables.flat()]){
    const old=before[id].decks,current=after[id].decks
    for(const d of current){
      const was=old.find(item=>item.lead===d.lead)
      if(!was)write('new',id,{lead:d.lead})
      else if(d.edits>was.edits)write('edit',id,{lead:d.lead})
    }
    for(const d of old)if(!current.some(item=>item.lead===d.lead))write('retired',id,{lead:d.lead})
  }
  history.news=[...stories,...history.news].slice(0,96)
}

const weight={rematches:2,arrival:3,seriesWin:4,seriesLoss:4,result:0,series:4,streak:5,debut:2,edit:1,new:3,retired:1}
export function edition(history,day){
  const priority=e=>weight[e.kind]+Number(e.end==='golden')+(history.favorites.some(k=>k===e.a||k===e.b)?3:0)
  return history.news.filter(e=>dayAt(e.time)===day).sort((a,b)=>priority(b)-priority(a)||b.round-a.round)
}
