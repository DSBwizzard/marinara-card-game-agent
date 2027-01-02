import {namedRules} from './printings.js'

// Deck construction, rendering and simulation all use the same live cards.
export const clubDamage=10
const attack=(kind,cost,amount,effect,text)=>({kind,cost,amount,...effect?{effect,text}:{}})
export const dealer={
  key:'DL',name:'The Dealer',type:'Character',suit:'♦♣',legendary:true,hp:120,
  themes:['draw','control','focus'],trigger:'dealIn',
  ...namedRules({kind:'One for You',text:'Once on your turn while Active, when you attach an Ace from your hand to your partner, draw a card.'}),
  moves:[
    attack('Cut','♦',10,'Vulnerable','Give the target Vulnerable.'),
    attack('Double Down','♦♣',30,'second','+20 if your other Active slot has spent its action this turn.')
  ]
}
const portraits={
  F10:['Bouncer','No Entry','Show the Door'],
  F12:['Lookout','Signal','Disarm'],
  D4:['Trickster','Strike','Sleight of Hand'],
  F13:['Mechanic','Spare Parts','Tuned Up'],
  F15:['Hustler','Coin Return','High Stakes'],
  C5:['Scout','Survey','New Horizons']
}
export function revisedPrints(base){
  const next={}
  for(const [key,[name,...moves]] of Object.entries(portraits)){
    next[key]={...base[key],name,moves:base[key].moves.map((m,i)=>({...m,kind:moves[i]}))}
  }
  next.D4.moves=[attack('Strike','♦',20),attack('Sleight of Hand','♦♦',40,'draw','Draw a card.')]
  // Lookout exposes a target for Bouncer. Trickster draws instead of repeating that pair.
  next.M3={...base.M3,trigger:'souvenir',themes:['draw','recycle','focus'],
    ...namedRules({kind:'Can I Keep That?!',text:'Once on your turn while Active, when your partner discards cards from your deck, you may put one of them into your hand.'}),
    moves:[
      attack('Autograph Please!','♦',20,'cycle','Draw a card, then discard a card.'),
      attack('Priceless Memorabilia','♠☆',30,'memorabilia','+20 if a card entered your discard pile this turn.')
    ]}
  next.RQ={...base.RQ,trigger:'review',themes:['draw','recycle','power'],
    ...namedRules({kind:'Peer Review',text:'Once in Prep 1 while Active, you may look at the top three cards of your deck. Discard one. Return the rest in any order.'}),
    moves:[
      attack('Failed Experiment','♦',20,'dig','Discard the top two cards of your deck.'),
      attack('Breakthrough','♠♦',40,'breakthrough','+20 if your discard pile has at least eight cards.')
    ]}
  next.M3C={...base.M3C,name:'Dottore Mari, Fan Club President',trigger:'membership',themes:['focus','power','draw'],
    ...namedRules({kind:'Official Fan Club',text:'Once on your turn while Active, before your partner attacks, you may reveal a copy of them from your hand and put it on the bottom of your deck. If you do, that attack deals '+clubDamage+' more damage.'}),
    moves:[
      attack('Sign Up','♦',10,'draw','Draw a card.'),
      attack('Standing Ovation','♠☆',30,'second','+20 if your other Active slot has spent its action this turn.')
    ]}
  // Independent Spade and Diamond partners let Superfan use either suit.
  next.S6={...base.S6,moves:[
    attack('Live commentary','♠',20,'dig','Discard the top two cards of your deck.'),base.S6.moves[1]]}
  next.P3A2={...base.P3A2,moves:[
    attack('Outtakes','♦',20,'dig','Discard the top two cards of your deck.'),base.P3A2.moves[1]]}
  next.P3C2={...base.P3C2,moves:[base.P3C2.moves[0],
    attack('Roll Call','♦☆',30,'remember','Choose a Character in your discard pile and return it to your hand.')]}
  return next
}
