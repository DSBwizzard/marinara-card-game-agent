// Browser saves and host campaigns share the same validation and replay format.
import {lifeState} from './life.js'
import {historyState} from './history.js'
import {observeTable} from './discovery.js'
import {lessonFor} from './lessons.js'
import {fitsOpponent} from './generated-list.js'
import { validDeck } from './cards.js'
import { starters, opponents, knownOpponents, currentId, priorFoundations, previousRoster, previousLists, preReviewLists, lastOriginalRules } from './decks.js'
import { earlierPrints } from './sets.js'
import { createGame } from './duel.js'
import {leagueState,validOffer} from './residents.js'
import {recordPlay} from './learning.js'
import { recordAction } from './duel-events.js'
import { restore } from './binder.js'
import { collection,canUse,openRival } from './collection.js'
import {levels} from './encounter.js'
import {cityState,registerLocals,attachLocals} from './visitors.js'
import {validTerms} from './activities.js'
import {clearRivalCache} from './rival-cache.js'

// The original playtest has different decks and legal actions. Never replay
// or overwrite its saves with this build.
export const progressKey = 'marinara.cards.professor-mari'
const currentRules=15

function replay(game,rules,tape) {
  const { list, playerDeck, initialSeed, plays, practice } = game
  const old=game.previousRoster
  if(old!=null&&(typeof old!=='string'||currentId(old)!==list||!Object.hasOwn(previousRoster,old)&&!Object.hasOwn(opponents,old)))throw Error('Invalid original opponent')
  const source=old||list
  const lesson = !!lessonFor(game) || practice === true || ['relay','house','roller'].includes(practice)
  if (!Number.isInteger(initialSeed) || initialSeed < 0 || initialSeed > 0xffffffff ||
      !Array.isArray(plays) || typeof list !== 'string' ||
      (lesson ? list !== 'instructor'
        : practice !== false || !Object.hasOwn(old?knownOpponents:opponents, list) || !validDeck(playerDeck))) {
    throw Error('Invalid duel')
  }
  // Old actions refer to different deck orders and abilities. Never let a
  // coincidentally legal replay substitute new cards into a previous match.
  if(rules==null&&!lesson&&['F19','F20','F22','F24','F26'].some(k=>list===k||playerDeck[k]))return null
  const duel = createGame(list, playerDeck, initialSeed, practice)
  if(game.rival){
    if(old||lesson||game.generated||!validOffer(game.rival,list)||game.rival.difficulty!==game.difficulty)
      throw Error('Invalid city opponent')
    duel.rival=game.rival
    if(game.terms){
      if(!validTerms(game.terms))throw Error('Invalid match format')
      duel.terms=game.terms
    }
    if(game.appointment===true)duel.appointment=true
  }
  if(old)duel.previousRoster=old
  if(game.difficulty!=null){
    if(lesson||!Object.hasOwn(levels,game.difficulty))throw Error('Unknown difficulty')
    duel.difficulty=game.difficulty
  }
  const priorSets=rules<15||game.priorSets===true
  if((rules===12||game.previousEncounter===true)&&opponents[list]?.prior)duel.previousEncounter=true
  if(game.generated!=null){
    if(lesson||rules==null||rules<9||!fitsOpponent(list,game.generated,!!old||priorSets||game.previousEncounter===true||game.previousFinish===true))throw Error('Invalid generated opponent')
    duel.generated=game.generated
  }
  if(((rules??0)<=lastOriginalRules[source]||game.previousList===true)&&Object.hasOwn(previousLists,source))duel.previousList=true
  if(!duel.previousList&&((rules??0)<=6||game.preReview===true)&&Object.hasOwn(preReviewLists,source))duel.preReview=true
  // A historical generated list is already saved. Keep its old validation
  // boundary only if the current single-set rule would reject it.
  if(priorSets&&!lesson&&!old&&!game.rival&&!duel.previousList&&!duel.preReview&&!duel.previousEncounter){
    if(duel.generated?!fitsOpponent(list,duel.generated):
      priorFoundations[list]&&priorFoundations[list]!==opponents[list]?.list&&
      !(((rules??0)<12||game.previousFinish)&&opponents[list]?.recipe))duel.priorSets=true
  }
  const enemy=duel.priorSets&&!duel.generated?priorFoundations[list]:duel.previousList?previousLists[source]:duel.preReview?preReviewLists[source]:
    old&&previousRoster[source]?previousRoster[source].list:knownOpponents[list]?.list
  if(game.priorSegment===true||((rules??0)<15&&(playerDeck.RQ||(duel.rival?.list??duel.generated??enemy)?.RQ)))duel.priorSegment=true
  if(!lesson&&((rules??0)<4||game.previousText===true)&&Object.keys(earlierPrints).some(k=>enemy[k]||playerDeck[k]))duel.previousText=true
  if(!lesson&&((rules??0)<8||game.previousTraining===true)&&(enemy?.M4C||playerDeck.M4C))duel.previousTraining=true
  if((rules??0)<5||game.previousRulings===true)duel.previousRulings=true
  // Replaying a direct hand-to-Active play or a Prep promotion needs the old timing.
  if((rules??0)<11||game.previousFieldRules===true)duel.previousFieldRules=true
  if((rules??0)<12||game.previousFinish===true)duel.previousFinish=true
  for (const move of plays) {
    if(tape||duel.rival){
      const action=recordAction(duel,move,recordPlay)
      tape?.append(duel,action)
      if(duel.rival)observeTable(null,duel,action)
    }else recordPlay(duel,move)
  }
  return duel
}

// Rename opponent IDs once. A retired list keeps its own record and original
// replay source, even when its old B slot now belongs to a promoted C deck.
function migrateRoster(data){
  if(data.rules>=10)return
  if(data.book){
    const id=currentId(data.book.rival)
    data.book.rival=Object.hasOwn(opponents,id)?id:knownOpponents[id]?.mari+'A'
  }
  const state=data.collection
  if(state?.wins&&typeof state.wins==='object'&&!Array.isArray(state.wins)){
    state.wins=Object.fromEntries(Object.entries(state.wins).map(([k,n])=>[currentId(k),n]))
    if(state.last){
      const old=state.last.id
      state.last.id=currentId(old)
      if(previousRoster[old]?.variant!=='A'&&previousRoster[old]&&state.wins[state.last.id]===1)
        state.last.originalGift=previousRoster[old].form
    }
  }
  if(data.game&&!data.game.practice&&typeof data.game.list==='string'&&
      (Object.hasOwn(previousRoster,data.game.list)||['P1B1','P3BX'].some(k=>data.game.playerDeck?.[k]||data.game.generated?.[k]))){
    data.game.previousRoster=data.game.list
    data.game.list=currentId(data.game.list)
  }
}
function newProfile(){
  const stats = { wins: 0, losses: 0, draws: 0, fast: false }
  const city=cityState()
  return { stats, life:lifeState(), history:historyState(), game:null, book:restore(), collection:collection({free:false,wins:{},starter:'pending'}), city, league:leagueState(city.seed) }
}

export function openProgress(getStorage = () => globalThis.localStorage,tape) {
  let storage, snapshot, problem, archivedGame
  const state = { ...newProfile(), write, reset, chooseStarter, get problem() { return problem } }
  try {
    storage = getStorage()
    snapshot = storage.getItem(progressKey)
    if (snapshot === null) return state
    const data=JSON.parse(snapshot)
    state.life=lifeState(data.life)
    registerLocals(state.life.locals)
    migrateRoster(data)
    const { stats: saved, book, game, collection: savedCollection } = data
    if(data.rules!=null&&(!Number.isInteger(data.rules)||data.rules<2||data.rules>currentRules))throw Error('Unknown rules')
    if (!book || typeof saved.fast !== 'boolean' ||
        !['wins', 'losses', 'draws'].every(k => Number.isSafeInteger(saved[k]) && saved[k] >= 0)) {
      throw Error('Invalid progress')
    }
    // Pre-collection profiles played freely. Include both original Sparks
    // before deriving discoveries so they remain visible on the next load.
    if((data.rules??0)<15){
      for(const receipt of [savedCollection?.last,savedCollection?.shop?.receipt])
        if(receipt&&typeof receipt==='object')receipt.twoSets=true
    }
    const current = collection(savedCollection===undefined?{free:true,wins:{},legacySpark:true}:
      {...savedCollection,legacySpark:savedCollection?.legacySpark===undefined?true:savedCollection.legacySpark})
    const restored = restore(book)
    const duel = game === null ? null : replay(game,data.rules,tape)
    const gate=duel?.previousRoster&&knownOpponents[duel.list]?.mari?knownOpponents[duel.list].mari+'A':duel?.list
    if(duel?.rival&&!duel.rival.key&&!current.wins[opponents[duel.list].mari?duel.rival.id+'A':duel.rival.id])
      throw Error('Locked alternate deck')
    const choice=current.starter==='pending'
    const selected=restored.selected<0?Object.values(starters).find(d=>d.index===restored.selected):restored.decks[restored.selected]
    if (!openRival(current, restored.rival) ||
        (choice ? game!==null||current.free||restored.decks.length : !canUse(current,selected.list)) ||
        (duel && !duel.result && !duel.practice &&
          ((duel.generated&&!current.free)||!openRival(current, gate) || !canUse(current, duel.playerDeck)))) throw Error('Invalid collection progress')
    state.history=historyState(data.history,state.life.locals)
    state.book = restored
    archivedGame=data.archivedGame
    if(game&&!duel){
      archivedGame=game
      state.archived=true
    }
    state.collection = current
    state.city = cityState(data.city)
    attachLocals(state.city,state.life.locals)
    state.league=leagueState(state.city.seed,data.league,state.life.locals)
    if(state.city.invite&&validOffer(data.city.invite.offer,state.city.invite.list))
      state.city.invite.offer=data.city.invite.offer
    if(state.city.invite&&!openRival({...current,free:false},state.city.invite.list))state.city.invite=null
    if(!duel)state.city.match=null
    state.game = duel
    Object.assign(state.stats, saved)
  } catch {
    problem = snapshot == null ? 'unavailable' : 'unreadable'
    // Keep the menu available to replace a damaged save explicitly.
    if(problem==='unreadable')state.chooseStarter('roller')
  }
  return state

  function chooseStarter(id){
    if(state.collection.starter!=='pending'||!Object.hasOwn(starters,id))return false
    state.collection=collection({free:false,wins:{},starter:id})
    state.book.selected=starters[id].index
    return true
  }

  function current(){
    if(storage.getItem(progressKey)!==snapshot)problem='stale'
    return problem!=='stale'
  }

  // Replace the entire save in one write, including a new city seed. Older
  // tabs keep their old snapshots and cannot put the erased profile back.
  function reset(){
    try{
      if(snapshot===undefined||!current())return false
      const fresh=newProfile()
      const next=JSON.stringify({rules:currentRules,...fresh})
      clearRivalCache(storage)
      storage.setItem(progressKey,next)
      snapshot=next
      problem=archivedGame=undefined
      delete state.archived
      Object.assign(state,fresh)
      return true
    }catch{
      return false
    }
  }

  function write({ g, stats, book }) {
    if (problem) return
    try {
      if(!current())return
      const game = g && {
        practice: g.practice, list: g.list,
        ...(g.rival?{rival:g.rival}:{}),
        ...(g.terms?{terms:g.terms}:{}),
        ...(g.appointment?{appointment:true}:{}),
        ...(g.generated?{generated:g.generated}:{}),
        ...(g.previousRoster?{previousRoster:g.previousRoster}:{}),
        ...(g.preReview?{preReview:true}:{}),
        ...(g.previousList?{previousList:true}:{}),
        ...(g.previousText?{previousText:true}:{}),
        ...(g.previousTraining?{previousTraining:true}:{}),
        ...(g.previousRulings?{previousRulings:true}:{}),
        ...(g.previousFieldRules?{previousFieldRules:true}:{}),
        ...(g.priorSegment?{priorSegment:true}:{}),
        ...(g.priorSets?{priorSets:true}:{}),
        ...(g.previousFinish?{previousFinish:true}:{}),
        ...(g.previousEncounter?{previousEncounter:true}:{}),
        ...(g.difficulty?{difficulty:g.difficulty}:{}),
        playerDeck: g.playerDeck, initialSeed: g.initialSeed, plays: g.plays,
      }
      const next = JSON.stringify({ rules:currentRules, stats, game, book, collection: state.collection, city:state.city, league:state.league, history:state.history, life:state.life, archivedGame })
      if (next === snapshot) return
      storage.setItem(progressKey, next)
      snapshot = next
    } catch {
      problem = 'unavailable'
    }
  }
}
