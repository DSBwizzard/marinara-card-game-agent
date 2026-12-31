import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame,legal,perform} from '../src/duel.js'
import {lessonFor,lessonStep} from '../src/lessons.js'
import {openProgress} from '../src/progress.js'
import {starter,houseEdge,deckFor} from '../src/decks.js'

for(const mode of ['house','roller'])for(const choice of [0,1]){
  test(mode+' guided game resumes after every action and wins with Prize '+(choice+1),()=>{
    let value=null
    const store=()=>({getItem:()=>value,setItem:(key,next)=>{value=next}})
    const profile=openProgress(store)
    profile.chooseStarter(mode)
    profile.city.room='club'
    profile.city.match='practice'
    const before=structuredClone(profile.collection)
    const game=createGame('instructor',null,1,'teach-'+mode)
    const original=mode==='house'?[houseEdge,starter]:[starter,houseEdge]
    assert.deepEqual(legal(game),[{type:'deal',first:0}])
    perform(game,legal(game)[0])
    for(const [i,p] of game.players.entries()){
      assert.equal(game.seats[i].prizes,2)
      assert.deepEqual([...p.deck,...p.hand].sort(),deckFor(original[i]).sort())
    }
    assert.throws(()=>perform(game,{type:'ready'}),/Illegal play/)
    const script=lessonFor(game)
    let prize=false,promotion=false
    for(const step of script.steps){
      assert.equal(lessonStep(game),step)
      assert.equal(game.side,step.side)
      const moves=legal(game)
      const claim=!game.side&&step.action.type==='claim'
      assert.equal(moves.length,claim?2:1,JSON.stringify(step.action))
      if(claim)prize=true
      if(!game.side&&step.action.type==='promote')promotion=true
      perform(game,moves[claim?choice:0])
      profile.write({...profile,g:game})
      const saved=openProgress(store)
      assert.ok(!saved.problem)
      assert.deepEqual(saved.game,game)
      assert.deepEqual(saved.collection,before)
    }
    assert.ok(prize&&promotion)
    assert.equal(game.players[1].prizes.length,1)
    assert.equal(game.players[0].prizes.length,0)
    assert.equal(game.result.winner,0)
    assert.equal(game.turn,9)
  })
}
