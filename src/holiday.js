import {fallbackRole} from './art.js'
// One opponent, two forms. Deck IDs are separate from collectible identities.
import {namedRules} from './printings.js'
export const holiday={
  M7:{
    key:'M7',name:'Party Mari',type:'Character',portrait:'M7',role:fallbackRole('M7','M3B'),form:'A',legendary:true,
    suit:'♠♥',hp:110,themes:['focus','heal','sweep'],trigger:'countdown',
    ...namedRules({kind:'Countdown to Midnight',text:'While Active, gain a Cheer after each successful friendly attack. At three, remove them all and give the attacker’s partner Empowered.'}),
    moves:[
      {kind:'Raise Your Glass',cost:'♥',amount:20,effect:'restore',text:'Heal your partner for 10 HP.'},
      {kind:'Fireworks',cost:'♠♥',amount:40,effect:'fireworks',text:'If Empowered, also deal 10 damage to the other opposing Active.'}
    ]},
  M7B:{
    key:'M7B',name:'After-Party Mari',type:'Character',portrait:'M7',role:fallbackRole('M7B','M2C'),form:'B',legendary:true,
    suit:'♥♣',hp:100,themes:['heal','shield','focus'],trigger:'quiet',
    ...namedRules({kind:'Keep It Down',text:'At the end of your turn while Active, if only one friendly Character attacked and is still Active, heal their partner for 20 HP.'}),
    moves:[
      {kind:'Coffee First',cost:'♥',amount:20,effect:'coffee',text:'Remove a negative condition of your choice from this Character.'},
      {kind:'Do You Mind?',cost:'♥♣',amount:40,effect:'sleepy',text:'+20 if your partner hasn’t attacked this turn.'}
    ]}
}
export const holidayRivals={
  M7A:{mari:'M7',variant:'A',form:'M7',title:'Countdown to Midnight',tags:['focus','heal','sweep'],
    description:'Build three Cheers. Time the third attack to give Music DJ an Empowered finish.',
    list:{M7:3,S9:3,S1:2,P3C1:2,H7:2,H1:2,P1C2:2,E2:3,E6:3,E1:3,E3:2,E5:2,G3:3,G5:2,GH3:2,G1:2,'♠':12,'♥':10}},
  M7B:{mari:'M7',variant:'B',form:'M7B',title:'Five More Minutes',tags:['heal','shield','focus'],
    description:'Let just one Character attack. The other can heal or protect, then recover 20 HP at the end of your turn.',
    list:{M7B:3,H3:3,H2:2,C2:2,P5C1:2,C7:2,P2C1:2,E2:3,E6:3,E1:3,P5CU:2,E3:2,G8:2,GH3:2,G2:2,G1:2,'♥':12,'♣':11}}
}
