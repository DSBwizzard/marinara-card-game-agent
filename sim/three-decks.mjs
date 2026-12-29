// Isolated counterfactuals. Each worker has a private card registry.
// Observe legal plays and replay the exact deals recorded in both rulings runs.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {availableParallelism} from 'node:os'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {cards,validDeck,countList} from '../src/cards.js'
import {moveFor,legal,mariOpening} from '../src/duel.js'
import {think} from '../src/mari.js'
import {foil} from './foil.mjs'
import {battle} from './duel.mjs'

const source=file=>JSON.parse(gunzipSync(readFileSync('output/battles/rulings/'+file+'.json.gz')))
const verify=isMainThread?process.argv.includes('--verify'):workerData.verify
const [primary,confirmation]=['games','confirmation'].map(source)
const field=primary.field
const rows=[...primary.rows,...confirmation.rows]
if(verify){
  const seen=new Set(rows.map(r=>r.seed))
  for(const [i,row] of rows.entries()){
    row.seed=(Math.imul(3387149+i,2654435761)*2+1)>>>0
    assert.ok(!seen.has(row.seed))
    seen.add(row.seed)
  }
}
const tests={
  F19:{
    live:{},
    noCue:{mute:['F19']},noEmpower:{mute:['F19','S10']},
    fewerDirectors:{replace:{S10:{S10:1,F01:2}}},
    noDirector:{replace:{F19:'D4'}},
    utilityOnly:{status:'Weakened',utilityOnly:true},
    noMirrors:{replace:{FG2:'GD1'}},
    reduceControl:{replace:{FG2:'GD1',FU5:'FU6'}},
    swapArtist:{replace:{F11:'D2'}},
    smallCut:{replace:{FU5:{FU5:1,FU6:1},FG2:{FG2:1,GD1:1}}},
    noClose:{close:false},noDraw:{draw:false},plain:{close:false,draw:false},
    noConfusion:{status:'Weakened'},
    utilitySwap:{replace:{FU5:'FU6'}},
    changeSix:{replace:{F11:'D2',FG2:'GD1',FU5:'FU6'}},
    noBonus:{opening:'one'},noUtility:{opening:'utility'},noAction:{opening:'action'}
  },
  M1A:{
    live:{},noBorrow:{lend:false},tag30:{tag:30},
    twoDJs:{replace:{S6:{S6:1,S9:2}}},
    keepEcho:{replace:{S5:'S9'}},musicNoBorrow:{replace:{S6:'S9'},lend:false},
    music:{replace:{S6:'S9'}},
    flow:{replace:{'♠':{ '♠':15,FU1:3 }}},
    rebuild:{replace:{S6:'S9',S5:'S2','♠':{'♠':15,FU1:3}}},
    noBonus:{opening:'one'},noUtility:{opening:'utility'},noAction:{opening:'action'}
  },
  M2A:{
    live:{},rotate:{replace:{P2AU:{P2AU:1,E3:2}}},
    bench:{bench:true},
    benchRefill:{bench:true,replace:{P2AU:{P2AU:1,E1:2}}},
    smartRefill:{aim:true,replace:{P2AU:{P2AU:1,E1:2}}},
    hitRefill:{attack:10,replace:{P2AU:{P2AU:1,E1:2}}},
    both:{replace:{P2AU:{P2AU:1,E3:2},'♥':{'♥':13,E1:2}}},
    noOffice:{replace:{M2:'F07'}},
    noFile:{file:false},
    swapOut:{replace:{P2AU:{P2AU:1,E1:2}}},
    calendar:{replace:{GH1:'P2AG',G2:'P2AG'}},
    protectHit:{attack:true},
    smallHit:{attack:10},
    smallRotate:{attack:10,replace:{P2AU:{P2AU:1,E3:2}}},
    aimCalendar:{aim:true,replace:{GH1:'P2AG',G2:'P2AG'}},
    aimSingle:{aim:true},
    refill:{replace:{'♥':{'♥':13,E1:2}}},
    rebuild:{replace:{P2AU:{P2AU:1,E3:2},'♥':{'♥':13,E1:2},D1:'F10',H3:'F23'}},
    noBonus:{opening:'one'},noUtility:{opening:'utility'},noAction:{opening:'action'}
  }
}
function prepare(id,config){
  const deck={}
  for(const [k,n] of Object.entries(field[id].list)){
    const sub=config.replace?.[k]||k
    for(const [key,count] of Object.entries(typeof sub==='string'?{[sub]:n}:sub))deck[key]=(deck[key]||0)+count
  }
  assert.ok(validDeck(deck))
  assert.equal(countList(deck).total,60)
  if(config.close===false){
    // The stock bot awards a bonus to a partner of F19 by key. Use
    // a distinct key for the same body to remove both the payoff and that bias.
    cards.NoClose={...cards.F19,key:'NoClose',trigger:''}
    return Object.fromEntries(Object.entries(deck).map(([k,n])=>[k==='F19'?'NoClose':k,n]))
  }
  return deck
}
function play(task,deck,cfg,id,name){
  const {a,b,seed,other}=task
  const seat=+(a!==id),opponent=seat?a:b,op=field[opponent].list
  // Only the first physical seat has a customizable team selector. The
  // opposing seat still uses the shipped opener, with both turn orders.
  if(cfg.bench&&seat!==0)return []
  const opening=p=>{
    const team=mariOpening(p)
    return cfg.bench?team.sort((a,b)=>Number(a==='M2')-Number(b==='M2')):team
  }
  if((cfg.attack||cfg.file===false)&&op.M2)return [] // Keep the opponent’s Office Mari intact.
  const result=[]
  for(const first of [0,1]){
    const sideFirst=first===seat,leader=cfg.close===false?'NoClose':field[id].form
    const f={},count=k=>f[k]=(f[k]||0)+1
    let adjusted=false,firstPlay=true,latest=0
    function observe(g){
      const p=g.players[seat],q=g.players[1-seat]
      const active=p.b.slice(0,2).filter(Boolean)
      if(firstPlay){
        firstPlay=false
        f.open=+active.some(u=>u.key===leader)
      }
      if(g.turn===2&&!adjusted){
        adjusted=true
        // Apply the same restriction to whoever goes second. Restore excess
        // turn-draw cards to the top in order, including the draw count.
        const second=g.players[g.turnSide]
        if(cfg.opening==='one'){
          const n=second.drawn-1
          if(n>0)second.deck.unshift(...second.hand.splice(-n))
          second.drawn=1
        }
        if(cfg.opening==='utility')g.event=true
        if(cfg.opening==='action')g.phase='prep2'
      }
      if(cfg.mute)for(const key of cfg.mute)
        cards[key].moves[0].effect=g.turn===2&&g.turnSide===seat?'':'empower'
      if(g.turn!==latest){
        latest=g.turn
        if(g.turn<=5&&g.turnSide===seat){
          const own=sideFirst?(g.turn+1)/2:g.turn/2
          if(own===1){f.aces=p.hand.filter(k=>cards[k].type==='Ace').length;f.hand=p.hand.length}
        }
      }
      g.previousList=true // Reproduce the original pilots. Only the aim trial prefers Calendar.
      let a=(other?foil:think)(g)
      if(g.side!==seat)return a
      if(cfg.aim&&a.type==='play'&&cards[a.key].type==='Equipment')
        a=legal(g).find(t=>t.type==='play'&&t.key==='P2AG'&&p.b[t.to].key==='M2')??a
      const turn=g.turn
      if(a.type==='play'){
        count('play'+a.key)
        if(cards[a.key].type==='Utility'&&turn<=3)count('util'+turn)
        if(turn===2&&cards[a.key].type==='Utility')count('first'+a.key)
        if(a.key==='P2AG'&&p.b[a.to]?.key==='M2')count('mariCalendar')
      }
      if(!g.choice&&g.turnSide===seat&&g.phase==='prep'&&p.hand.includes('P2AU')&&!g.event&&turn>1){
        f.held=1
        if(legal(g).some(m=>m.key==='P2AU'))f.playable=1
      }
      if(a.type==='closeUp')count('close')
      if(a.type==='follow')count('follow')
      if(a.type==='move'){
        const u=p.b[a.from],m=moveFor(g,a).move
        if(a.borrow!=null){
          count('borrow')
          if(m.each)count('borrowWide')
          count('teacher'+p.b[a.borrow].key)
        }
        if(m.each)count('wide')
        if(u.key===leader){
          count('leadMoves')
          if(m.file)count('spend')
          if(m.kind==='Protect')count('protect')
          if(m.kind==='Tag team')count('tag')
          if(m.amount)count('leadAttack')
        }
        if(m.amount){
          count('attacks')
          if(turn<=5)count('attack'+turn)
          if(turn===2){
            count('openAttack'+u.key)
            if(['Poisoned','experiment','Confused'].includes(m.effect))count('openStatus')
          }
        }
      }
      if(!g.choice&&g.turnSide===seat&&turn>1){
        const mari=active.find(u=>u.key===leader)
        if(mari){
          f.active=1
          if(mari.files)f.files=1
          if(legal(g).some(m=>m.type==='move'&&m.borrow!=null))f.borrowReady=1
          if(id==='M2A'&&mari.files){
            if(!mari.energy.includes('♦'))f.missingDiamond=1
            if(!q.b.slice(2).some(Boolean))f.emptyBench=1
          }
        }
      }
      return a
    }
    const r=battle(seat?[op,deck]:[deck,op],seed,first,observe,true,false,opening)
    if(name==='live'&&!verify)for(const key of ['winner','turns','firstKO','end'])assert.equal(r[key],task.games[first][key],id+' '+seed+' '+key)
    for(const l of r.log){
      if(l.side===seat){
        if(l.text.startsWith('The crowd goes wild · '))count('echo')
        for(const [label,key] of [['End Scene','finish'],['Paper Trail','paper'],['Spark','spark']])if(l.text.startsWith(label+' · '))count(key)
      }else if(l.text.includes('Tails. Attack failed.')){count('foeFail');if(l.turn<=4)count('earlyFail')}
      if(l.turn<=2&&l.text.endsWith(' · Confused')&&l.side===seat)f.confused2=1
      if(l.turn<=2&&l.text.endsWith(' · Poisoned')&&l.side===seat)f.poison2=1
      if(l.turn===2&&l.text.endsWith(' · Empowered')&&l.side===seat)f.empower2=1
      if(l.turn<=4&&l.text.includes(' hit ')){
        const hit=Number(l.text.match(/ for (\d+)/)?.[1]||0)
        if(l.side===seat)f.damage4=(f.damage4||0)+hit
      }
    }
    const ko=r.log.find(l=>l.text.endsWith('was knocked out.'))
    if(ko)f.firstKO=+(ko.side!==seat)
    result.push({seed,opponent,other,sideFirst,won:+(r.winner===seat),draw:+(r.winner<0),turns:r.turns,f})
  }
  return result
}
function trial(id,name){
  const cfg=tests[id][name]
  if(cfg.draw===false)cards.F19.moves[1].drawOnKO=false
  if(cfg.status){
    cards.FU5.play.status=cfg.status
    if(!cfg.utilityOnly)cards.FG2.replace.effect=cards.F11.moves[0].effect=cfg.status
  }
  if(cfg.lend===false)cards.M1.lend=false
  if(cfg.tag)cards.M1.moves[1].amount=cfg.tag
  if(cfg.attack)cards.M2.moves[0]={...cards.P2AG.replace,amount:cfg.attack===true?20:cfg.attack}
  if(cfg.file===false)cards.M2.trigger=''
  const deck=prepare(id,cfg)
  const results=rows.filter(r=>r.a===id||r.b===id).flatMap(r=>play(r,deck,cfg,id,name))
  return {id,name,deck,results}
}
const dir='.playtest/diagnosis'+(verify?'-verify':'')
if(isMainThread){
  mkdirSync(dir,{recursive:true})
  const jobs=Object.entries(tests).flatMap(([id,spec])=>Object.keys(spec).map(name=>({id,name})))
  const filter=verify?['live','utilitySwap','twoDJs','smartRefill','swapOut']:process.argv.slice(2)
  const queue=jobs.filter(j=>!filter.length||filter.includes(j.name)||filter.includes(j.id+'-'+j.name))
  const worker=async()=>{
    while(queue.length){
      const job=queue.shift()
      await new Promise((resolve,reject)=>{
        const w=new Worker(new URL(import.meta.url),{workerData:{...job,verify}})
        w.on('message',row=>{
          const {id,name,results}=row
          writeFileSync(dir+'/'+id+'-'+name+'.json.gz',gzipSync(JSON.stringify(row)))
          console.log(id,name,results.length,results.reduce((n,g)=>n+g.won,0))
        })
        w.on('error',reject)
        w.on('exit',code=>code?reject(Error(String(code))):resolve())
      })
    }
  }
  await Promise.all(Array.from({length:Math.min(7,availableParallelism())},worker))
}else parentPort.postMessage(trial(workerData.id,workerData.name))
