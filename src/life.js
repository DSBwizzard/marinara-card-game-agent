import {cards} from './cards.js'
import {mechanics} from './mechanics.js'
import {opponents} from './decks.js'
import {visitors,periodAt} from './visitors.js'

// Each regular has a voice, a reason to come back, and a small story to tell.
// Party and After-Party share their history, but speak differently.
const cast={
 M1:['Generous teacher. Asks a question, then lets you think. Loves cocoa and clever plays.',2,1,'I used to shuffle under the desk during faculty meetings.','Then the dean asked if I could deal him in. That’s how the club got its first four chairs.'],
 M2:['Dry, precise, fiercely competitive. Keeps score on stationery. Loves fountain pens.',0,3,'I ordered a stamp that says “APPROVED” just for deck lists.','I stamped my first tournament entry so hard I left the date on my desk.'],
 M3:['Sweet, excitable collector. Adores Il Dottore. Tucks research notes in her scrapbook.',3,1,'I brought a second notebook in case the Doctor ever asks to see my research.','The first one has little hearts in all the margins. You understand.'],
 M4:['Unhurried, exacting, quietly funny. Collects antique puzzle boxes and likes impossible finishes.',0,3,'My favorite puzzle box took me a summer to open. Guess what was inside.','Another box. I still carry the little one in my coat pocket.'],
 M5:['Curious naturalist. Loves team play, trail maps and bird calls. Invites newcomers along.',3,1,'There’s a bird outside the club that does a perfect impression of a shuffle.','I tried recording it yesterday. All you can hear is me begging it to do it again.'],
 M6:['Delighted scavenger. Sharp eye for value and a terrible poker face. Collects shiny wrappers.',1,3,'I’m making something out of those foil wrappers. No peeking.','It’s a crown. It crinkles so loud I can’t hear anyone ask for a rematch.'],
 M7:['Tipsy, affectionate party host. Laughs mid-sentence, loves dancing and a dramatic countdown.',3,2,'I promised I’d sing if I ever made a final. I really should pick a song.','I picked one! The problem is I only know the part where everyone claps.'],
 M7B:['Hungover, fond of friends, speaks softly. Wants toast, a quiet game and five more minutes.',2,1,'Whoever put felt on these tables deserves a medal.','The chips, though. Could we make those out of felt too?'],
 F19:['Theatrical, playful director. Loves stage lighting and photo finishes. Talks in short directions.',1,3,'I used to work the spotlight up at the Diamond.','Once, I followed the wrong player all the way to the kitchen. Beautiful exit.'],
 F20:['Thoughtful archivist with a wicked memory. Loves marginalia, precise rulings and old books.',1,2,'I keep a ledger of the things people use as bookmarks.','The strangest was a key. I’ve been looking for its owner ever since.'],
 F22:['Night operator. Dry wit, loves gossip and unexpected reversals. Speaks like taking a call.',2,2,'The best calls come in right after the last train.','There’s a gentleman who calls just to tell me how his cat did at cards.'],
 F24:['Warm and perceptive. Notices unlikely partnerships. Loves introductions and group photographs.',3,1,'I’m trying to get a photo of everyone who plays here.','Every time I count us in, someone makes a face. I think I’ll keep those.'],
 F26:['Practical tinkerer. Patient collector, loves bargains, repaired gear and long games.',1,2,'I made a deck box out of a broken clock.','It still ticks when I’m deciding what to play. Drives people up the wall.'],
 L1:['Elegant casino host. Flirts with risk, loves sleight of hand and bold calls. Never leaves the Vesper.',1,3,'I learned to cut a deck before I learned to tie my shoes.','My first audience was the coat check. Toughest crowd I ever had.']
}
export const nameOf=(life,id)=>life.locals[id]?.name||(id==='M4'?'Golden Mari':cards[id]?.name.split(',')[0])||'Player'
// The two holiday appearances share a relationship and a collection.
export function appearance(id,time){
  return id==='M7'&&periodAt(time)==='morning'?'M7B':id
}
export function persona(life,id){
  const g=life.locals[id]
  if(g)return {voice:[g.voice,g.interests].filter(Boolean).join(' Interests: '),warmth:g.warmth,drive:g.drive,stories:[g.story,g.interest]}
  const [voice,warmth,drive,...stories]=cast[id]||cast.M1
  return {voice,warmth,drive,stories}
}
export const venuesFlavor={
 hearts:'Coffee, gossip and the little things people do between games.',
 club:'Learning, trying a new idea and explaining a clever play.',
 vesper:'A little bravado, friendly wagers and daring plays.',
 diamond:'Tournament ambitions, practice routines and reputations. No tournament has taken place.'
}
export function lifeState(data={}){
  const record=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{}
  const connection=typeof data?.connection==='string'?data.connection:null
  return {visitedCafe:!!data?.visitedCafe,locals:record(data?.locals),bonds:record(data?.bonds),connection,scenes:record(data?.scenes),
    reputation:record(data?.reputation),offers:record(data?.offers)}
}
const initial=()=>({familiarity:0,affection:0,respect:0,trust:0,competition:0,memories:[]})
const key=(a,b)=>a+'|'+b
export const bond=(life,a,b='you')=>life.bonds[key(a,b)]||initial()
const clamp=n=>Math.max(-30,Math.min(100,n))
export function remember(life,a,b,delta,kind,at,detail={}){
  const r=life.bonds[key(a,b)]??=initial()
  for(const [stat,n] of Object.entries(delta))r[stat]=clamp(r[stat]+n)
  r.memories=[{kind,at,...detail},...r.memories].slice(0,7)
  return r
}
export function connection(life,a,b){
  const r=bond(life,a,b)
  return [r.familiarity>=6?'a regular':r.familiarity?'acquainted':'new acquaintance',
    r.affection>=5?'fond of them':r.affection<0?'a little wary':'',
    r.competition>=5?'eager to beat them':'',r.respect>=4?'respects their play':'',
    r.trust>=3?'trusts them':''].filter(Boolean).join(', ')
}
function compete(life,a,b,won,turns,at,close=false){
  const {drive,warmth}=persona(life,a==='you'?b:a)
  const sweep=turns>0&&turns<=7
  const prior=bond(life,a,b)
  const rematch=prior.memories.some(m=>m.turns)
  const kind=won===null?'draw':won?'win':sweep?'quick loss':close?'close loss':'loss'
  remember(life,a,b,{familiarity:2,respect:won?1:2,competition:drive+(close?2:sweep?1:0),
    trust:rematch&&close?2:rematch?1:0,affection:!won&&sweep&&drive>=3?-1:warmth>=2||close?1:0},kind,at,{turns})
}
export function practiceStyle(plays){
  const labels={heal:'healing',protect:'protecting partners',negative:'conditions',benchPlay:'building a Bench',
    multiDraw:'drawing cards',forceSwap:'forcing swaps',mill:'running decks out',recoverCharacter:'bringing characters back',
    recoverGear:'salvaging gear',throwGear:'throwing gear',stockDiscard:'stocking the discard pile',borrow:'borrowing moves'}
  const tally={}
  for(const k of plays){
    const c=cards[k]
    if(!c)continue
    const count=v=>tally[v]=(tally[v]||0)+1
    if(c.type==='Equipment')count('Equipment')
    for(const x of mechanics[k]?.offers||[])if(labels[x])count(labels[x])
  }
  return Object.entries(tally).sort((a,b)=>b[1]-a[1])[0]?.[0]
}
export function playerMemory(state,g,report){
  const {life,city,history}=state,id=g.rival.id,w=g.result.winner,at=city.time
  const last=history.duels[id].recent[0]
  for(const [i,a,b] of [[0,'you',id],[1,id,'you']]){
    compete(life,a,b,w<0?null:w===i,g.turn,at,last.close||last.broken>0)
    if(g.appointment)remember(life,a,b,{trust:3,affection:1},'kept a rematch promise',at)
  }
  const style=practiceStyle(report.sides[0].plays)
  if(style){
    const known=life.reputation[id]??=[]
    life.reputation[id]=[style,...known].slice(0,5)
  }
  // A real game gives other visitors time together. Waiting never farms memories.
  for(const [room,group] of Object.entries(visitors(city))){
    const available=group.filter(k=>k!==id)
    if(room==='vesper'&&tablePair(state,room)?.includes('L1'))available.unshift('L1')
    if(available.length<2)continue
    const a=available[(city.time+city.seed)%available.length]
    const b=available.find(k=>k!==a)
    for(const [x,y] of [[a,b],[b,a]])remember(life,x,y,{familiarity:1,affection:persona(life,x).warmth>=2?2:1,trust:bond(life,x,y).familiarity>=2?1:0},'spent time together',at,{room})
  }
  life.scenes={}
}
export function cityMemories(life,job,results){
  const headlines=[]
  if(!life||!results||job.time==null)return headlines
  for(const [i,[a,b]] of job.tables.entries()){
    const game=results[i]
    if(!game)continue
    for(const [side,x,y] of [[0,a,b],[1,b,a]]){
      const r=bond(life,x,y),first=r.competition<6
      compete(life,x,y,game.winner<0?null:game.winner===side,game.turns,job.time)
      if(first&&bond(life,x,y).competition>=6&&!headlines.some(e=>e.b===x))
        headlines.push({a:x,b:y,kind:'rematches',time:job.time,round:job.round})
    }
  }
  return headlines
}
export function tablePair(state,room){
  const {life,city}=state
  const row=visitors(city)[room]
  if(!row)return
  const old=life.scenes[room]
  if(old?.time===city.time&&old.ids?.length===2&&old.ids.every(id=>row.includes(id)||
    room==='vesper'&&id==='L1'||room==='club'&&id==='M1'))return old.ids
  // The first café visit always has a conversation. The other tables rotate.
  const salt=(city.seed+city.time*7+Object.keys(venuesFlavor).indexOf(room)*13)>>>0
  if(room==='hearts'?life.visitedCafe&&salt%4===0:salt%3!==0)return
  // Select the host explicitly. Using the same odd roll for both the
  // host check and the seat index otherwise excludes the fourth seat.
  const host=room==='vesper'?'L1':room==='club'?'M1':null
  const a=host&&salt%2?host:row[Math.floor(salt/3)%row.length]
  const rest=row.filter(k=>k!==a)
  const score=k=>{const r=bond(life,a,k);return r.affection+r.competition}
  const b=salt%2?rest.sort((x,y)=>score(y)-score(x))[0]:rest[salt%rest.length]
  return [a,b]
}
export function talkMemory(state,ids,text,tone){
  const {life,city}=state
  for(const id of ids){
    const r=bond(life,id)
    if(r.lastChat===city.time)continue
    const {drive,warmth}=persona(life,id)
    const tease=tone==='tease'
    const delta={familiarity:1,affection:tone==='taunt'?-2:tease?drive>=2?1:-1:warmth>=2?2:1,
      respect:tone==='advice'?2:0,competition:tone==='taunt'?3:tease?2:0,trust:tone==='taunt'?-1:tone==='kind'?1:0}
    const m=remember(life,id,'you',delta,'conversation',city.time,{text:text.slice(0,180)})
    m.lastChat=city.time
    m.lastWords=text.slice(0,180)
    m.audience=ids.slice().sort().join('|')
    remember(life,'you',id,{familiarity:1,affection:tease?0:1},'conversation',city.time)
  }
}
export function promise(state,id,room,offer){
  const {life,city,collection}=state
  if(collection.free||city.invite||!offer||id!==offer.id||!offer.key||!opponents[offer.key]||!visitors(city)[room]?.includes(id))return false
  const at=city.time+2
  city.invite={at,room,offer,list:offer.key}
  for(const [a,b] of [[id,'you'],['you',id]])remember(life,a,b,{},'planned a rematch',city.time,{meeting:at})
  return true
}
export function inviteLine(state,id,fallback){
  const r=bond(state.life,id)
  if(r.memories[0]?.kind==='kept a rematch promise')return 'Thanks for showing up last time. Same table?'
  if(r.competition>=8&&r.familiarity%3===0)return 'I’ve been waiting for another shot at you.'
  if(r.affection>=5&&r.familiarity%2===0)return 'There you are! I kept your seat.'
  return fallback
}
