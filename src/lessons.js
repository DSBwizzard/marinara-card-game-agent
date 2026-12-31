import {starter,houseEdge} from './decks.js'

// One entry per engine action after the deal. A saved game needs only its
// normal play log to recover the lesson, including a pending Prize choice.
const play=(key,to)=>({type:'play',key,...(to==null?{}:{to})})
const hit=(from,n,to,pay)=>({type:'move',from,n,to,...(pay?{pay}:{})})
const end={type:'end'},ready={type:'ready'},next={type:'prep2'},up={type:'promote',from:2,to:1}
const you=(action,cue,line)=>({side:0,action,cue,line})
const mari=(...actions)=>actions.map(action=>({side:1,action}))
const prize=you({type:'claim'},'Choose a Prize','You got me! Pick either Prize. It goes into your hand.')
const pass=you(end,'End your turn')
const setup=(left,right,reserve)=>[
  you(play(left[0],0),left[1]+' → left Active','The two spots up front are your Active slots. Put '+left[1]+' on the left. Tap the card in your hand, then Play.'),
  you(play(right[0],1),right[1]+' → right Active','Put '+right[1]+' beside '+left[1]+'. Each of them gets an action when you attack.'),
  you(play(reserve[0],2),reserve[1]+' → first Bench slot','Keep '+reserve[1]+' on the Bench. If someone up front goes down, you’ll have a replacement.'),
  you(ready,'Tap Ready','We’ll play for two Prizes each. Usually it’s four. Knock out one of mine and take one of yours. First to take both wins.')
]
const opening=you(end,'End your turn','You go first, so you can set up but you can’t attack or play a Utility yet. Pass it over here.')
const refill=you(play('E1'),'Play Refill','Refill draws two cards. You can play one Utility each turn, before or after you attack.')
const last=you(end,'End your turn','Both of your Active slots have acted. That puts you in Prep 2. You can still play cards here. Let’s pass for now.')
const roller={
  // Seven in hand, two Prizes, then draws in order. Keep the rest of the actual list.
  decks:[starter,houseEdge],
  order:[
    'S4 S1 L1 ♠ G4 E1 ♠ H1 H3 ♥ ♠ E3 H4 E2 S2 ♠ EH1',
    'D4 DL F10 ♦ ♦ ♦ ♣ F12 C5 G2 E1 F15 ♣ ♦'
  ],
  steps:[
    ...setup(['S4','Heavy Hitter'],['S1','Runner'],['L1','The High Roller']),
    you(play('♠',0),'♠ → Heavy Hitter','See the two spades next to Strike? Give Heavy Hitter one now. Aces stay attached, and you can add one per turn.'),
    you(play('G4',0),'Equip Surge to Heavy Hitter','Give her Surge, too. Each Character can wear one piece of Equipment. We’ll use this one next turn.'),
    opening,
    ...mari(play('♦',0),hit(0,0,1),end),
    you(play('♠',0),'♠ → Heavy Hitter','My Trickster hit Runner for 20. See his HP now? Your turn. Give Heavy Hitter her second spade.'),
    refill,
    you(hit(0,0,0),'Strike → Trickster','Drawing two triggered Surge. That gives your next hit 20 extra damage. Tap Heavy Hitter, choose Strike, then hit Trickster.'),
    you(next,'Tap Prep 2','That left Trickster with 40 HP. Runner has no Ace, so let’s pass on his action.'),
    pass,
    ...mari(play('♦',1),hit(1,0,1),hit(0,0,1),end),
    you(play('♥',2),'♥ → The High Roller','Runner’s down to 20. Give The High Roller a heart while she’s still on the Bench. She’ll need it soon.'),
    you(hit(0,0,1),'Strike → The Dealer','We could finish Trickster now. But I want to show you a trick. Hit The Dealer instead.'),
    you(next,'Tap Prep 2'),pass,
    ...mari(play('♦',2),hit(1,0,1),hit(0,0,1),{type:'claim',index:0},end),
    you(up,'Promote The High Roller','There goes Runner! I took a Prize. Before you draw, tap The High Roller and promote her into his spot.'),
    you(play('♠',1),'♠ → The High Roller','Cash Out costs one spade and one heart. She kept that heart you gave her.'),
    you({type:'bet',from:1,to:0},'Call Your Shot → Trickster','Tap The High Roller, then Call Your Shot. Mark Trickster. If you knock him out this turn, you draw two cards.'),
    you({type:'stake',pick:'E3'},'Discard Rotate','The bet costs a card. We won’t need Rotate.'),
    you(hit(0,0,0),'Strike → Trickster','Heavy Hitter has exactly enough damage. Finish the job.'),
    prize,
    you(hit(1,1,1),'Cash Out → The Dealer','One Prize and two cards from your bet. And you still have an attack! Use Cash Out on The Dealer.'),
    last,
    ...mari({type:'promote',from:2,to:0},play('♣',1),hit(0,0,0),hit(1,1,0),end),
    you(hit(1,1,1),'Cash Out → The Dealer','The Dealer has 50 HP left. Read Cash Out again. See why I wanted you to hit him earlier?')
  ]
}
const house={
  decks:[houseEdge,starter],
  order:[
    'DL D4 F10 ♦ G2 E1 ♦ F12 C5 ♣ ♦ E3 F15 E2 ♣ GC1 GC3 ♦',
    'S4 S1 L1 ♠ ♠ ♠ ♥ H3 H1 E1 G2 S2 EH1 ♥'
  ],
  steps:[
    ...setup(['DL','The Dealer'],['D4','Trickster'],['F10','Bouncer']),
    you(play('♦',1),'♦ → Trickster','The diamond on Trickster’s Strike is its cost. Give him a diamond. Aces stay attached, and you can add one per turn. Watch your hand.'),
    you(play('G2',0),'Equip Padding to The Dealer','That extra card came from The Dealer! He likes it when you give his partner an Ace. Give him Padding. Each Character can wear one piece of Equipment.'),
    opening,
    ...mari(play('♠',0),hit(0,2,1),end),
    you(play('♦',0),'♦ → The Dealer','One-two hit Trickster twice for 10. Check his HP. Now give The Dealer a diamond.'),
    refill,
    you(hit(0,0,0),'Cut → Heavy Hitter','Tap The Dealer, choose Cut, then hit Heavy Hitter. It only deals 10, but it leaves her Vulnerable.'),
    you(hit(1,0,0),'Strike → Heavy Hitter','Now tap Trickster and use Strike on her. Vulnerable adds 20 to that hit.'),
    last,
    ...mari(play('♠',0),hit(0,0,1),end),
    you(play('♣',0),'♣ → The Dealer','Give The Dealer a club. With a diamond and a club, he can use Double Down.'),
    you(hit(1,0,0),'Strike → Heavy Hitter','Let Trickster hit first this time. That’s how you set up Double Down.'),
    you(hit(0,1,0),'Double Down → Heavy Hitter','Trickster used his action, so Double Down deals 50 instead of 30. Go on. I can take it.'),
    pass,
    ...mari(play('♠',0),hit(0,1,1,'♠'),{type:'claim',index:0},end),
    you(up,'Promote Bouncer','I had to discard a spade for that hit, but I got a Prize. Tap Bouncer on your Bench and promote him before you draw.'),
    you(play('♦',1),'♦ → Bouncer','Bouncer’s The Dealer’s new partner. Give him a diamond and you’ll draw another card.'),
    you(hit(1,0,0),'No Entry → Heavy Hitter','Heavy Hitter has just 10 HP. Use No Entry to knock her out.'),
    prize,
    you(hit(0,1,1),'Double Down → Runner','Bouncer went first. You know what that means. Hit Runner with Double Down.'),
    pass,
    ...mari({type:'promote',from:2,to:0},play('♥',0),hit(0,0,0),end),
    you(hit(1,0,1),'No Entry → Runner','Padding stopped my attack. One Prize to go. Start with Bouncer.'),
    you(hit(0,1,1),'Double Down → Runner','And now? Take your last Prize.')
  ]
}
const scripts={'teach-roller':roller,'teach-house':house}
export const lessonFor=g=>typeof g?.practice==='string'&&Object.hasOwn(scripts,g.practice)?scripts[g.practice]:null
export const lessonStep=g=>lessonFor(g)?.steps[g.plays.length-1]
export function lessonMoves(g,moves){
  if(!g.plays.length)return moves.filter(a=>a.type==='deal'&&a.first===0)
  const step=lessonStep(g)
  if(!step||g.side!==step.side)return []
  return moves.filter(m=>Object.entries(step.action).every(([k,v])=>m[k]===v))
}
export function orderLesson(deck,line){
  const top=line.split(' ')
  for(const k of top){
    const i=deck.indexOf(k)
    if(i<0)throw Error('Missing lesson card '+k)
    deck.splice(i,1)
  }
  deck.unshift(...top)
}
