import {cards as original,namedRules} from './printings.js'
import {hit,utilityText} from './sets.js'

// The same effect definitions drive the rules, AI and printed cards. Only
// the move names, numbers and combinations below belong to these editions.
export const opening={},agents={}
export const housePrints={F04:'Ringside Chef',F14:'Banquet Chef',F17:'Vault Archivist',F23:'Gossip Columnist',F25:'Floor Runner',E6:'Ace in the Hole',GC1:'Chip Stack',GC3:'Coat Check'}
const [s,h,d,c]=['♠','♥','♦','♣']
const makeMove=(spec,suit)=>hit(spec[0],spec[3]??suit,spec[1],spec[2])
function actor(key,name,suit,hp,tags,a,b,ability){
  const card={key,name,suit,hp,type:'Character',themes:tags.split(' '),passive:'',
    moves:[makeMove(a,suit[0]),makeMove(b,suit.length===1?suit+'☆':suit)]}
  if(ability){
    const [source,kind]=ability,template=original[source]
    Object.assign(card,{legendary:true,trigger:template.trigger},namedRules({kind,text:template.rules[0].text}))
  }
  return card
}
// Forced swaps fuel a separate discard-and-draw engine. Each Segment works alone.
export const segment={...actor('RQ2','Il Dottore, Unbound',d+s,110,'swap control draw',
  ['Change of Subject',20,'retcon'],['Vivisection',50,'punish']),
  legendary:true,trigger:'clinical',...namedRules({kind:'Clinical Interest',
    text:'Once on your turn while Active, when an opposing Character swaps in, discard the top card of your deck. If you do, draw a card.'})}
function cast(set,prefix,rows){
  rows.forEach((row,i)=>{
    const key=prefix+String(i+1).padStart(2,'0')
    set[key]=actor(key,...row)
  })
}
cast(opening,'V',[
  ['The Headliner',s+d,100,'sweep draw focus',['Spotlight',20,'empower'],['Standing Room',40,'surge'],['S6','Encore']],
  ['The Pit Boss',d+h,120,'control swap',['Last Call',20,'Locked'],['Out You Go',50,'retcon'],['D1','House Rules']],
  ['The Illusionist',s+c,100,'gear recycle swap',['Sleight of Hand',20,'recycle'],['Smoke and Mirrors',40,'outfit'],['C1','Quick Change']],
  ['The Concierge',h+c,100,'heal bench draw',['Room Service',10,'bond'],['Full House',20,'camp'],['M5','Guest List']],
  ['The Stunt Queen',s+h,110,'risk draw power',['Fire Eater',30,'recoil'],['High Wire',50,'recoil'],['S5','Playing with Fire']],
  ['Card Sharp',s,90,'focus power',['Cut',20,'finish'],['Double Down',60,'spend',s+s]],
  ['Sword Swallower',s,110,'risk power',['Cold Steel',30,'recoil'],['Knife Act',40,'answer']],
  ['Drum Major',s,100,'sweep power',['Downbeat',10,'wide'],['Drumroll',20,'twice',s+s]],
  ['Boxing Champion',s,130,'risk focus',['Jab',20],['Uppercut',50,'recoil',s+s]],
  ['Lounge Singer',h,100,'heal draw',['Serenade',10,'restore'],['Request Line',40,'healthy']],
  ['Bellhop',h,110,'bench shield',['Hold the Door',10,'protect'],['All Aboard',20,'camp']],
  ['Night Porter',h,120,'swap heal',['Wake Up',20,'restore'],['Late Checkout',30,'relayBonus']],
  ['Chorus Girl',h,90,'heal power',['Kick Line',10,'bond'],['High Kick',40,'second']],
  ['Card Counter',d,100,'mill draw',['Keep Count',10,'mill'],['True Count',30,'erode']],
  ['Floor Detective',d,110,'control focus',['Pat Down',10,'strip'],['Caught Red-Handed',40,'punish']],
  ['Hypnotist',d,100,'control swap',['Swing',10,'Confused'],['Wake',30,'retcon']],
  ['Stickman',d,120,'control draw',['No Roll',10,'Locked'],['Seven Out',30,'draw',d+d]],
  ['Safecracker',c,100,'gear recycle',['Listen',10,'loot'],['Crack',30,'outfit']],
  ['Chauffeur',c,110,'swap recycle',['Pick Up',10,'recycle'],['Getaway',40,'relayBonus']],
  ['Piano Tuner',c,120,'gear draw',['Fine Tune',10,'draw'],['Grand Finale',30,'equip',c+c]],
  ['Token Vendor',c,100,'recycle power',['Make Change',20,'dig'],['Payday',30,'build']],
  ['Trapeze Duo',s+c,100,'swap power',['Catch',20,'protect',c],['Release',40,'relayBonus']],
  ['Red Velvet',h+d,110,'heal control',['House Special',10,'Weakened',d],['Bottoms Up',40,'bond']]
])
cast(agents,'N',[
  ['World Builder, First Dawn',c+h,120,'gear recycle draw',['Place a Relic',20,'empower'],['Living World',30,'equip'],['M6C','Set the Scene']],
  ['Prose Guardian, Last Word',s+d,110,'focus power control',['Margin Note',20,'strip',d],['Final Draft',50,'second'],['M4C','Rising Stakes']],
  ['Scene Director',s,100,'sweep focus',['Stage Left',10,'wide'],['Cut Away',50,'finish']],
  ['Dialogue Coach',s,110,'power draw',['Prompt',10,'empower'],['Rehearse',30,'surge']],
  ['Plot Architect',s,120,'power bench',['Foreshadow',20],['Payoff',30,'camp',s+s]],
  ['Perspective Coach',s,100,'swap focus',['Reverse Shot',10,'retcon'],['Match Cut',40,'relayBonus']],
  ['Combat Narrator',s,110,'risk power',['Brawl',30,'recoil'],['Climax',40,'second']],
  ['Scene Painter',s,100,'sweep draw',['Sketch',10,'draw'],['Panorama',20,'wide',s+s]],
  ['Pacing Editor',s,110,'focus control',['Slow Burn',10,'Weakened'],['Time Skip',30,'punish']],
  ['Storyteller',s,100,'recycle power',['Prologue',20,'dig'],['Epilogue',30,'memory']],
  ['Action Choreographer',s,90,'sweep power',['Split Focus',10,'wide'],['Follow Through',40,'empower']],
  ['Voice Director',s,120,'power shield',['Call',20,'protect'],['Response',30,'answer']],
  ['Persona Stylist',h,100,'bench heal',['Makeover',10,'restore'],['Meet Cute',30,'camp']],
  ['Mood Reader',h,110,'heal shield',['Check In',20,'bond'],['Safe Space',40,'protect']],
  ['Continuity Nurse',h,110,'heal recycle',['Mend',20,'restore'],['Reunion',20,'remember']],
  ['Trust Builder',h,120,'shield power',['Promise',10,'protect'],['Keep Faith',40,'full',h+h]],
  ['Character Coach',h,100,'power heal',['Encourage',20,'empower'],['Growth',40,'healthy']],
  ['Reunion Planner',h,90,'heal draw',['Invitation',10,'draw'],['Catch Up',30,'bond']],
  ['Companion Agent',h,120,'shield heal',['Stay Close',20,'protect'],['Make Amends',20,'healthy']],
  ['Expression Artist',h,100,'heal swap',['Soft Smile',20,'bond'],['New Face',40,'relayBonus']],
  ['Memory Weaver',h,110,'recycle heal',['Tie Off',10,'dig'],['Old Friends',30,'memory']],
  ['Timeline Auditor',d,110,'control swap',['Flag Error',20,'retcon'],['Paradox',40,'relayBonus']],
  ['Token Accountant',d,100,'mill control',['Over Budget',10,'mill'],['Trim',30,'strip']],
  ['Context Curator',d,100,'draw control',['Pin',10,'Locked'],['Zoom Out',20,'wide']],
  ['Rules Lawyer',d,110,'control power',['Objection',20,'Weakened'],['Sustained',40,'punish']],
  ['Contradiction Hunter',d,100,'control mill',['Question',10,'Confused'],['Disprove',40,'erode']],
  ['Style Critic',d,110,'control focus',['Underline',10,'Vulnerable'],['Redraft',30,'finish']],
  ['Thread Moderator',d,120,'control swap',['Timeout',10,'Locked'],['Redirect',20,'retcon']],
  ['Schema Validator',d,100,'gear control',['Type Check',20,'strip'],['Reject',40,'outfit']],
  ['Vector Scout',c,100,'recycle draw',['Index',20,'dig'],['Recall',20,'remember']],
  ['Asset Librarian',c,120,'gear recycle',['Check In',20,'loot'],['Catalog',30,'equip']],
  ['Inventory Clerk',c,120,'gear bench',['Sort',10,'dig'],['Head Count',30,'camp']],
  ['Backup Operator',c,110,'recycle power',['Snapshot',20,'recycle'],['Restore Point',40,'full']],
  ['Portrait Artist',c,100,'draw gear',['Line Art',20,'draw'],['Final Layer',40,'outfit']],
  ['Map Maker',c,100,'bench swap',['New Route',10,'retcon'],['Waypoint',30,'camp']],
  ['Promptsmith',c,110,'power gear',['Temper',20,'empower'],['Forge',40,'outfit']],
  ['Scene Archivist',s+c,110,'recycle sweep',['Record',10,'wide'],['Playback',30,'memory']],
  ['Sentiment Analyst',h+d,110,'heal control',['Read Intent',20,'Weakened',d],['Reassure',40,'bond']],
  ['Lore Detective',d+c,110,'control recycle',['Clue',20,'dig',c],['Reveal',40,'erode']],
  ['Co-Author',s+h,100,'heal power',['Write Together',10,'bond',h],['Finish the Line',40,'second']]
])

function spells(set,prefix,rows){
  rows.forEach(([name,suit,tags,target,effects],i)=>{
    const key=prefix+(i+1),play={target,...effects}
    set[key]={key,name,suit,type:'Utility',themes:tags.split(' '),play,text:utilityText(play)}
  })
}
spells(opening,'VU',[
  ['Opening Night',s,'sweep power','foes',{damage:10,dig:2}],
  ['Take a Bow',s,'focus draw','foe',{damage:20,draw:1,drawIf:'knockout'}],
  ['All In',s,'risk power','ally',{damage:10,status:'Empowered',draw:1}],
  ['Split the Pot',s,'focus recycle','foe',{damage:10,recover:'Ace'}],
  ['Late Breakfast',h,'heal shield','team',{heal:10,status:'Regenerating'}],
  ['Velvet Rope',h,'bench shield','benchShield',{heal:20,status:'Protected'}],
  ['Guest Pass',h,'bench draw','self',{draw:2,drawIf:'diverse',arrange:true}],
  ['On the House',h,'heal gear','ally',{heal:20,recover:'Equipment'}],
  ['House Cut',d,'control mill','foe',{damage:10,mill:2}],
  ['Cold Deck',d,'control focus','foe',{damage:10,status:'Weakened'}],
  ['Read the Tell',d,'control draw','foe',{status:'Vulnerable',arrange:true}],
  ['Last Bet',d,'mill recycle','self',{mill:2,recover:'Ace'}],
  ['Cash Out',c,'gear draw','self',{recover:'Equipment',draw:2,drawIf:'outfits'}],
  ['Lost and Found',c,'gear recycle','self',{dig:3,recover:'Ace'}],
  ['Lucky Seat',c,'gear shield','ally',{status:'Protected',recover:'Equipment'}],
  ['Count the Till',c,'power draw','ally',{status:'Empowered',draw:2,drawIf:'trained'}]
])
spells(agents,'NU',[
  ['Scene Break',s,'sweep control','foes',{damage:10,mill:1}],
  ['Rewrite',s,'focus draw','foe',{damage:10,arrange:true}],
  ['Dramatic Pause',s,'shield draw','ally',{status:'Protected',arrange:true}],
  ['Opening Line',s,'power recycle','ally',{status:'Empowered',dig:3,recover:'Ace'}],
  ['Plot Twist',s,'focus recycle','foe',{damage:10,recover:'Character'}],
  ['Private Thread',h,'heal recycle','team',{heal:10,recover:'Character'}],
  ['Group Chat',h,'heal draw','team',{heal:20,draw:1}],
  ['Emote',h,'heal power','ally',{heal:10,status:'Empowered'}],
  ['Reassurance',h,'shield recycle','ally',{status:'Protected',recover:'Ace'}],
  ['Mood Board',h,'heal draw','ally',{heal:20,arrange:true}],
  ['Token Limit',d,'control mill','foe',{status:'Weakened',mill:2}],
  ['Mute',d,'control recycle','foe',{status:'Locked',dig:2,recover:'Ace'}],
  ['Break Character',d,'control focus','foe',{damage:10,status:'Vulnerable'}],
  ['Fork Thread',d,'mill draw','self',{mill:1,draw:2}],
  ['Error Report',d,'control draw','foe',{status:'Confused',arrange:true}],
  ['Auto Save',c,'gear recycle','self',{recover:'Equipment',arrange:true}],
  ['Source Notes',c,'recycle draw','self',{dig:2,recover:'Ace',draw:1}],
  ['Asset Import',c,'gear recycle','self',{dig:1,recover:'Equipment',draw:1}],
  ['World Entry',c,'bench recycle','self',{recover:'Character',arrange:true}],
  ['First Message','','draw bench','self',{dig:1,draw:2}],
  ['New Persona','','recycle draw','self',{dig:2,recover:'Character',draw:1}]
])
function equipment(set,prefix,rows){
  rows.forEach(([name,suit,tags,kind,amount,effect,cost],i)=>{
    const key=prefix+(i+1),replace=hit(kind,cost??'☆',amount,effect)
    const text='Replace the wearer’s first move with '+kind+' ('+replace.cost+', '+amount+'). '+replace.text
    set[key]={key,name,suit,type:'Equipment',themes:tags.split(' '),replace,text}
  })
}
equipment(opening,'VG',[
  ['Loaded Dice',s,'risk power','Hard Six',30,'recoil',s],
  ['Spotlight',s,'sweep','Floodlight',10,'wide',s],
  ['Silk Gloves',h,'heal','Soft Touch',10,'restore'],
  ['Lucky Penny',h,'draw','Heads Up',10,'draw',h],
  ['Marked Deck',d,'control','Tell',10,'Vulnerable',d],
  ['Pocket Watch',d,'swap','Switch',10,'retcon'],
  ['Money Clip',c,'recycle','Collect',10,'recycle'],
  ['Croupier’s Rake',c,'gear','Sweep Up',20,'loot',c]
])
equipment(agents,'NG',[
  ['Director’s Chair',s,'sweep','Wide Shot',10,'wide'],
  ['Cue Sheet',s,'power','On Cue',10,'empower'],
  ['Action Script',s,'focus','Last Line',20,'second',s],
  ['Story Dice',s,'draw','Reroll',10,'draw'],
  ['Comfort Blanket',h,'heal','Warmth',10,'bond',h],
  ['Heart Sticker Sheet',h,'heal','Blush',20,'healthy',h],
  ['Keepsake Box',h,'bench','Homecoming',10,'camp',h],
  ['Safety Filter',h,'shield','Shield',20,'protect',h],
  ['Grammar Guide',d,'control','Correct',10,'Weakened'],
  ['Edit History',d,'mill','Prune',10,'mill',d],
  ['Syntax Lens',d,'control','Debug',10,'strip'],
  ['Plot Outline',d,'control','Consequences',30,'punish',d],
  ['Vector Compass',c,'recycle','Locate',10,'remember',c+c],
  ['Local Storage',c,'recycle','Store',20,'dig'],
  ['Tool Palette',c,'gear','Render',20,'equip',c],
  ['Version Control',c,'swap','Revert',20,'relayBonus',c]
])
