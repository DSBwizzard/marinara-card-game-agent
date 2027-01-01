import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pilotForStudy,student,studyLesson,remember,reflect} from './review-learning.mjs'
import {battle} from '../src/sparring.js'
import {opponents,starter,houseEdge} from '../src/decks.js'
import {seat} from '../src/encounter.js'
import {cards} from '../src/cards.js'
import {legal,moveFor} from '../src/duel.js'
const pilot=await pilotForStudy()
const play=(names,seed,first,instance,levels)=>battle(names,seed,first,instance?.pilot,false,false,undefined,instance?.commit,levels)
test('new rivals reproduce identical untrained outcomes and turns in both orders',()=>{
  for(const first of [0,1])for(const mode of ['Standard','Hard','Expert']){
    const seats=[seat(null,mode),seat()]
    const lists=[opponents.M6A.list,houseEdge]
    const a=play(lists,32771,first,null,seats)
    for(const k of ['E','F','G']){
      const lesson=studyLesson([student(k),student(k)],['aa','bb'],pilot)
      const b=play(lists,32771,first,lesson,seats)
      assert.deepEqual(a,b)
    }
  }
})
test('new examples have distinct action credit, consistent rewards and a measured Ace payoff',()=>{
  const b=student('E')
  let different=false,used=0,missed=0
  for(let i=0;i<8;i++){
    const m=studyLesson([b,null],['us','player'],pilot)
    const result=play([starter,houseEdge],77+i*2,i%2,m)
    const rows=m.samples[0]
    for(const [n,x] of rows.entries()){
      assert.ok(Number.isFinite(x.reward)&&Math.abs(x.reward)<=1)
      if(x.turn===rows[n+1]?.turn&&rows[n+1].reward!==x.reward)different=true
      if(x.kind===1){
        assert.ok(x.done)
        if(x.used)used++
        else missed++
      }
    }
    m.settle(result.winner)
    assert.deepEqual(m.reviews,[null,null])
  }
  assert.ok(used>0&&missed>0&&different)
  assert.equal(b.paid,used)
  assert.equal(b.spent,used+missed)
})
test('review takes no secret cards or random seed and cannot mutate the duel',()=>{
  let repeat=false
  const guard=g=>{
    const chosen=pilot(g,()=>0)
    if(!repeat&&chosen.type==='move'&&moveFor(g,chosen).move.amount){
      const old=JSON.stringify(g)
      const board=remember(g,chosen,pilot)
      if(board){
        const altered={...g,seed:37,players:g.players.map(x=>({...x,
          hand:['opaque'],deck:x.deck.map(()=>'opaque'),prizes:x.prizes.map(()=>'opaque')}))}
        const copy=remember(altered,chosen,pilot)
        assert.deepEqual(board,copy)
        assert.equal(board.board.seed,0)
        for(const p of board.board.players)assert.deepEqual(p.hand,[])
        assert.equal(board.actions.length>=2&&board.actions.length<=3,true)
        assert.ok(board.actions.every(a=>legal(board.board).some(b=>JSON.stringify(b)===JSON.stringify(a))))
        const brain=student('F')
        reflect(brain,board,pilot)
        assert.equal(brain.audited,1)
        assert.equal(JSON.stringify(g),old)
        repeat=true
      }
    }
    return chosen
  }
  for(let i=0;i<5&&!repeat;i++)battle([starter,houseEdge],9251+2*i,i%2,guard)
  assert.ok(repeat)
})
test('one review per side, flexible Prep, bounded profiles, no training in held-out games',()=>{
  const b=student('G'),c=student('F')
  for(let i=0;i<30;i++){
    const m=studyLesson([b,c],['left','right'+i],pilot)
    const r=play([starter,houseEdge],641+2*i,i%2,m)
    m.settle(r.winner)
    assert.ok(b.audited<=i+1&&b.alternatives<=2*b.audited)
  }
  assert.equal(Object.keys(b.profiles).length,16)
  assert.ok(b.flex>b.changed&&b.changed>0)
  assert.ok(c.audited>1&&c.flex===0)
  const before=structuredClone([b,c])
  const test=studyLesson([b,c],['left','right'],pilot,true)
  test.settle(play([starter,houseEdge],7751,1,test).winner)
  assert.deepEqual([b,c],before)
})
test('Golden assembly keeps its special objective and skips the general Prep selector',()=>{
  const b=student('G')
  b.games=50
  for(const first of [0,1]){
    const m=studyLesson([b,null],['left','right'],pilot)
    const r=play([opponents.M4A.list,starter],13217,first,m,[seat(opponents.M4A),seat()])
    m.settle(r.winner)
    assert.equal(b.flex,0)
    assert.ok(r.winner!==0||r.end!=='prizes')
  }
})