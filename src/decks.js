import {holidayRivals} from './holiday.js'
import {change} from './deck-swap.js'
import {cards, suits, validDeck} from './cards.js'
import {cards as originals} from './printings.js'

export const starter={"L1":3,"S1":3,"S2":3,"S4":2,"H1":2,"H3":3,"H4":2,"E1":3,"E2":3,"EH1":2,"E3":3,"G2":2,"GS2":1,"GH1":2,"G4":2,"♠":12,"♥":10,"E6":2}
export const houseEdge={DL:3,F10:3,F12:2,D4:3,F13:2,F15:3,C5:2,E1:3,E2:3,E3:3,E6:2,FU6:2,G2:2,GC3:3,GC1:2,'♣':10,'♦':12}
export const starterCards={...starter,...houseEdge}
for(const k of Object.keys(starter))starterCards[k]=Math.max(starter[k],houseEdge[k]||0)
// Negative shelf positions identify the two built-in lists. The protected
// grant stays with the original choice even when another deck is active.
export const starters={
  roller:{index:-1,title:'Call Your Shot',list:starter,leader:'L1'},
  house:{index:-2,title:'House Edge',list:houseEdge,leader:'DL'}
}
export const starterGrant=choice=>choice==='both'?starterCards:starters[choice]?.list||{}
export const practice={"M1":4,"S1":3,"S5":3,"S4":3,"H1":2,"H2":2,"S2":2,"H4":1,"E1":4,"E2":2,"E3":2,"ES1":1,"EH1":1,"E4":1,"E5":1,"G3":3,"G4":1,"GS1":2,"G6":1,"G5":1,"♠":12,"♥":8}
export const relay={"L1":3,"S1":3,"S2":3,"S4":3,"H1":3,"H3":3,"H4":2,"E1":3,"E2":3,"EH1":2,"E3":3,"E4":1,"G2":2,"GS2":1,"GH1":2,"G3":2,"G6":1,"♠":11,"♥":9}
const instructor={"M1":4,"S1":4,"S2":3,"H1":3,"H3":2,"S3":2,"H5":2,"E1":4,"E2":3,"ES1":2,"EH2":1,"E4":2,"G1":2,"GS2":1,"GH1":2,"G4":2,"G6":1,"♠":11,"♥":9}

export function aceSplit(list,n){
  const need=Object.fromEntries(suits.map(s=>[s,0]))
  for(const [k,count] of Object.entries(list)){
    const c=cards[k]
    if(!c.hp)continue
    for(const s of suits){
      // Don't triple-count a character just because it offers three moves.
      const demand=Math.max(0,...c.moves.map(m=>[...m.cost].filter(x=>x===s).length*(m.cost.length===1?1.5:1)))
      need[s]+=count*demand
    }
  }
  const total=Object.values(need).reduce((a,b)=>a+b,0)
  const order=suits.filter(s=>need[s]>0)
  if(!total||n<=0)return {}
  const share=s=>n*need[s]/total
  const result=Object.fromEntries(order.map(s=>[s,Math.floor(share(s))]))
  let left=n-Object.values(result).reduce((a,b)=>a+b,0)
  for(const s of order.sort((a,b)=>(share(b)-result[b])-(share(a)-result[a]))){
    if(left-->0)result[s]++
    if(!result[s])delete result[s]
  }
  return result
}

export const rivals=['M1','M2','M3','M4','M5','M6','M7']
export const variants=['A','B']
// The original draft recipes determine the exact deal order of earlier saves.
// Three ordered themes determine the draft. A plan can reserve specific
// slots for a combo. Some plans specify a full custom curve.
const plans={
  M1A: {title:"Borrowed thunder", tags:["sweep","draw","bench"],
    description:"Borrow a wide attack, then swap in the ally who taught it.",
    split:{S6:"S9"}, picks:{"play0":"E1","item2":"G1"}},
  M1B: {title:"Calculated risks", tags:["risk","heal","draw"],
    description:"Trade recoil for an Empowered partner. Heal up between hits.",
    picks:{"ally1":"H9","ally2":"H7","ally3":"H10","item1":"G1","item2":"GS4"}},
  M1C: {title:"Cover the class", tags:["shield","focus","heal"],
    description:"Protect your partner to power their next attack.",
    picks:{"ally2":"H4","ally3":"H1","play1":"E3","play2":"ES1","item0":"G8","item1":"G2","item2":"G1"}},
  M2A: {title:"Paper trail", tags:["shield","heal","control"],
    description:"Block attacks to file paperwork. Drag a vulnerable target off the Bench.",
    // More Clerks keep Protect active while still dealing damage.
    split:{P2AU:"E1"}, adjust:{H3:-1,H9:-1,P2A1:2,EH5:-1,EH1:-1,P2AU:2,GH1:-1,G2:1},
    picks:{"ally0":"H8","ally1":"B2","ally2":"H3","ally3":"H9","item0":"GH1","item1":"G5","item2":"GH3"}},
  M2B: {title:"Records department", tags:["mill","control","shield"],
    description:"Turn Protected into mill and finish with Audit.",
    picks:{"♦":"D9","ally0":"B2","ally1":"D3","ally2":"D6","ally3":"H3","play0":"EH2","play1":"D10","play2":"ED3"}},
  M2C: {title:"Shift change", tags:["swap","control","heal"],
    description:"Protect your partner for Paid Leave, then force a swap into Continuity Checker’s trap.",
    picks:{"ally0":"D9","ally1":"B2","ally2":"D6","ally3":"H3","play0":"D10","play1":"ED3","play2":"EH2","item1":"G1","item2":"G7"}},
  M3A: {title:"Dynamic Duo", tags:["control","draw","focus"],
    description:"Lock a foe with Mari or weaken one with Il Dottore. His notes draw a card and she cheers on the next attacker.",
    deck:{"M3":3,"RQ":3,"D8":3,"S10":3,"D9":2,"S6":3,"D3":2,"E2":3,"E6":2,"E3":2,"E1":2,"ED3":2,"G1":3,"G7":2,"G8":2}},
  M3B: {title:"Fan club", tags:["draw","focus","sweep"],
    description:"Draw in pairs to cheer on a partner. Save Standing Ovation for a big draw.",
    deck:{"M3B":3,"S9":3,"D3":3,"S6":3,"S1":2,"S10":1,"D8":2,"S5":2,"E2":2,"E6":2,"E1":3,"ES5":1,"ES4":3,"G3":1,"G4":3,"G5":2,"G7":1}},
  M3C: {title:"Going viral", tags:["risk","venom","draw"],
    description:"Give your own team a condition, spread it, then pass it on.",
    deck:{"M3C":3,"S5":3,"D7":4,"B3":3,"S8":2,"S2":2,"D4":2,"E2":2,"E6":2,"ED5":3,"ES4":2,"E5":2,"GS1":3,"G5":2,"GS3":2}},
  M4A: {title:"The Golden One", tags:["draw","shield","recycle"],
    description:"Hold all five different pieces together. Use Recruit, Storyboard and Prize Exchange to find the missing ones.",
    deck:{"M4":1,"LA":1,"RA":1,"LL":1,"RL":1,"H9":3,"H6":3,"H3":2,"C5":3,"H2":3,"E2":4,"PX":3,"E1":4,"EH4":2,"E8":2,"GC3":4,"G1":2,"♥":11,"♣":8,"C10":1}},
  M4B: {title:"Backspin", tags:["recycle","power","gear"],
    description:"Break shot discards an Ace. Spotter catches it to power Personal Best.",
    deck:{"M4B":3,"B4":3,"S4":3,"S7":2,"C7":3,"C2":3,"C1":2,"E2":3,"E6":2,"EC1":2,"EC6":2,"E1":2,"GC1":3,"G1":2,"G7":2,"♠":11,"♣":12}},
  M4C: {title:"No pain, no gain", tags:["risk","gear","draw"],
    description:"Give Gym Leader two Aces for +10 partner damage or three for +20. Equip her for Max Out.",
    split:{GS1:'G5'},
    deck:{"M4C":3,"E2":2,"E6":2,"S7":3,"C3":3,"S8":3,"C4":3,"C1":2,"C6":1,"B4":1,"ES4":3,"E5":2,"ES1":2,"GS1":3,"G8":2,"GC2":2,"♠":11,"♣":12}},
  M5A: {title:"Full party", tags:["bench","draw","power"],
    description:"Bring a scout back to hand, then play a different name. Three different Benched names give The Whole Expedition +30.",
    picks:{"ally0":"B5","ally3":"H10","play0":"C4","play1":"EC3","play2":"EH3","item0":"GC3","item1":"GC2","item2":"G1"}},
  M5B: {title:"Field clinic", tags:["heal","shield","bench"],
    description:"Heal your partner to Empower them. Use Clean Bill after healing for a 60-damage hit.",
    picks:{"♥":"H6","ally0":"H10","ally1":"B5","ally2":"H9","ally3":"H1","play0":"H7","play1":"EH5","play2":"EH3","item1":"GH3","item2":"G2"}},
  M5C: {title:"The long way home", tags:["recycle","swap","gear"],
    description:"Pass an Ace to the incoming fighter, recover Equipment and hit harder after a swap.",
    // Keep the Guide's Ace mix. Padding gives the new pilot a turn to relay.
    adjust:{C7:-2,P5C1:2,H6:-1,P5C2:1,G5:-1,GC3:-1,G2:2},
    picks:{"♥":"H8","ally0":"C4","ally1":"C7","ally2":"C9","ally3":"H6","play2":"E1","item0":"G5","item1":"GC3","item2":"GC4"}},
  M6A: {title:"Trash to treasure", tags:["gear","recycle","power"],
    description:"Stock the discard pile, throw Equipment at the other opponent and salvage something different.",
    picks:{"ally3":"D8","play1":"ED4","play2":"EC2"}, aces:{"♦":10,"♣":13}},
  M6B: {title:"Bin raid", tags:["mill","control","gear"],
    description:"Mill the opponent and hit harder as your own Equipment wears out.",
    picks:{"ally2":"D6","play2":"D5","item2":"GC3"}},
  M6C: {title:"Shiny things", tags:["draw","gear","bench"],
    description:"Load the Bench with items to boost your Active Characters.",
    picks:{"ally1":"C1","ally2":"B6","ally3":"D5","play1":"ED4","play2":"EC3","item1":"GC3","item2":"GC2"}, aces:{"♦":10,"♣":13}},
}

function draft(form,tags,picks={}){
  const pair=cards[form].suit
  // Recruit and Context Window keep the openings consistent.
  const list={[form]:3,E2:2,E6:2}
  const reserved=new Set(Object.values(picks))
  const quick=c=>c.moves?.some(m=>m.amount&&m.cost.length===1)
  const score=c=>tags.reduce((sum,t,i)=>sum+(c.themes.includes(t)?[9,5,2][i]:0),0)
    +(c.suit===pair?3:0)+(quick(c)?2:0)
  const pool=Object.values(originals)
    .filter(c=>c.type!=='Ace'&&!c.legendary&&!c.limb&&c.key!=='PX'&&[...c.suit].every(s=>pair.includes(s)))
    .sort((a,b)=>score(b)-score(a))
  function add(slot,type,n,filter=()=>true){
    // Reserved picks may change the type mix, e.g. a Utility in an ally slot.
    const key=picks[slot]||pool.find(c=>!list[c.key]&&!reserved.has(c.key)&&c.type===type&&filter(c))?.key
    if(!key||list[key]||!pool.includes(originals[key]))throw Error('Invalid '+form+' '+slot)
    list[key]=n
  }
  for(const s of pair)add(s,'Character',3,c=>c.suit===s&&quick(c))
  for(const [i,n] of [3,3,2,2].entries())add('ally'+i,'Character',n)
  const swap=tags.includes('swap')
  const salvage=tags.includes('gear')&&pair==='♦♣'
  for(const [i,n] of (swap?[2,3,2]:[3,2,2]).entries()){
    add('play'+i,'Utility',n,c=>!swap||i!==0||c.themes.includes('swap'))
  }
  for(const [i,n] of [3,2,2].entries()){
    add('item'+i,'Equipment',n,c=>!salvage||i!==0||c.survive||c.key==='G2')
  }
  return list
}

// Trade spare copies in the draft for each form's own two supporting
// Characters, Utility, Equipment and (where present) a second support card.
const replacements={
  M1A:['S10','H8','ES2','G1','E1'], M1B:['S8','H10','ES3','G1','GS1'], M1C:['H1','H4','ES1','G1'],
  M2A:['H9','H8','EH1','G5','EH5'], M2B:['H3','D3','ED3','G4','GD3'], M2C:['H3','D10','ED3','G7'],
  M3A:['S10','D9','ED3','G8','E1'], M3B:['S1','D3','ES4','G5','G4'], M3C:['S2','D4','E5','G5'],
  M4A:['H3','H2','EH4','GC3','E8'], M4B:['S7','C1','EC6','G7'], M4C:['S7','C1','E5','G8'],
  M5A:['C9','H10','EC3','G1','EH3'], M5B:['H9','C5','EH5','GH3'], M5C:['C9','H6','E7','G5','G5'],
  M6A:['C4','D8','E7','G2','ED4'], M6B:['D9','D5','ED2','GD3'], M6C:['C4','D5','EC3','G2','GC2']
}
// The exact pre-review order is needed to replay version 6 games. Apply
// substitutions after drafting so that the tested Ace split stays intact.
export const reviewSwaps={
  F26:['FG3','GC3',1],
  M2A:['E1','P1CU',2], M2B:['ED3','P2BU',1], M2C:['ED3','P1CU',2],
  M3B:['ES5','B5',1], M4A:['H2','P4A1',1], M6C:['ED4','P6CU',1]
}
export const preReviewLists={}
function revisedList(id,list){
  const swap=reviewSwaps[id]
  if(!swap)return list
  preReviewLists[id]??=Object.freeze({...list})
  return change(list,...swap)
}

function historicalRival(mari,variant){
  const {title,tags,description,deck,picks,aces,adjust,split}=plans[mari+variant]
  const form=variant==='A'?mari:mari+variant
  let list=deck?{...deck}:draft(form,tags,picks)
  replacements[mari+variant].forEach((k,i)=>{
    const key='P'+mari.slice(1)+variant+'12UGX'[i]
    if(!cards[key]||!(list[k]>1)||cards[k].type!==cards[key].type)throw Error('Invalid support '+key)
    list[k]--
    list[key]=1
  })
  if(!suits.some(k=>list[k]))Object.assign(list,aces||aceSplit(list,23))
  for(const [key,delta] of Object.entries(adjust||{})){
    list[key]=(list[key]||0)+delta
    if(!list[key])delete list[key]
  }
  // Keep one situational card and deal its two replacements in the same slots.
  if(split)list=Object.fromEntries(Object.entries(list).flatMap(([k,n])=>{
    if(!split[k])return [[k,n]]
    if(n!==3||list[split[k]])throw Error('Invalid split '+k)
    return [[k,1],[split[k],2]]
  }))
  list=revisedList(mari+variant,list)
  if(!validDeck(list)||!list[form])throw Error('Invalid rival deck '+title)
  return {mari,form,variant,title,tags,description,list}
}
export const previousRoster=Object.fromEntries(Object.keys(plans).map(id=>[id,historicalRival(id.slice(0,2),id[2])]))
// Card keys are permanent. A rematch's display letter and opponent ID now
// use B even where the original list was C.
const rematches={M1:'M1C',M2:'M2B',M3:'M3C',M4:'M4B',M5:'M5C',M6:'M6C'}
export function currentId(id){
  if(!Object.hasOwn(previousRoster,id)||id.endsWith('A'))return id
  const mari=previousRoster[id].mari
  return rematches[mari]===id?mari+'B':'retired-'+id
}
export const retiredRivals=Object.fromEntries(Object.entries(previousRoster)
  .filter(([id])=>currentId(id).startsWith('retired-')).map(([id,d])=>[currentId(id),d]))

// The rematches share the 125-card pool. Each transfer replaces one copy
// without disturbing the order of the remaining cards or the Ace split.
const transfers={
  M1A:[['GS2','GS4'],['ES1','P1BU']],
  M1B:[['H10','P1B2'],['G8','P1BX']],
  M2A:[['D1','SC'],['D1','P2C2'],['G5','P2CU']],
  M2B:[['D10','P6B1'],['D6','P6BU'],['GD3','P2CG']],
  M3A:[['D3','P3B2'],['G7','P3BG'],['E3','P3BU']],
  M3B:[['GS1','P1BG'],['S8','P1B1']],
  M4B:[['C2','PT'],['C7','P4C2'],['S4','P4C1'],['G1','P4CG'],['E1','P4CU'],['C2','S4',2],['EC1','E1',2]],
  M5A:[['H4','P5B1'],['H4','TN'],['GC3','P5BG']],
  M5B:[['C1','P5B2'],['E7','P5BU']],
  M6A:[['G2','P6BG'],['D5','P6B2']],
  M6B:[['C5','SD',2],['D3','C3',2]],
  M7A:[['P3C1','P3B1'],['G3','P3BX']],
  M7B:[['H2','TN'],['E3','P5BU'],['G8','P5BG']]
}
// Encounter data lives alongside the deck recipes. A difficulty label never
// grants extra resources, information or exceptions to the duel rules.
const encounters={
  F19:{quote:'One take. Both of you in the shot, please.'},
  F20:{quote:'I remember everyone who’s ever sat at this table.'},
  F22:{quote:'Hold, please. I’ve got your replacement on the line.'},
  F24:{quote:'They always get better together.'},
  F26:{quote:'You’d be amazed how much use I can get out of one little cache.'},
  M1A:{quote:'You’re watching my partner. Good. Now watch who taught her.'},
  M1B:{quote:'I’ll take the hit. You take the next one.'},
  M2A:{quote:'Oh, you’re on the Bench? I have your transfer right here.'},
  M2B:{quote:'I’ll need a copy of that. Actually, the whole deck.'},
  M3A:{quote:'Il Dottore saved me a seat! Right next to him!'},
  M3B:{quote:'I got a little carried away. It’s catching!'},
  M4A:{
    difficulty:'Hard',conditions:{prizes:0},swap:['PX','C10',3],
    quote:'I don’t need to attack you to win.',
    description:'When I reveal all five pieces, you have one turn to stop me.',
    recipe:{M4:1,LA:1,RA:1,LL:1,RL:1,P4A1:4,C5:4,H6:1,P4A2:1,E1:4,E2:4,PX:3,B5:3,EC3:1,GC3:4,G1:3,P4AG:1,'♥':9,'♣':6,P4AU:1,P4AX:1,C10:1,H8:4}
  },
  M4B:{quote:'One more rep. Spot me?',swap:['E6','PX',1]},
  M5A:{quote:'There’s room for one more. Who haven’t we met yet?'},
  M5B:{quote:'Follow my lead. We’ll trade places at the bend.'},
  M6A:{quote:'You’re throwing that away? Dibs!'},
  M6B:{quote:'That’s my good shiny. Those are my other good shinies.'},
  M7A:{quote:'One, two… wait, wait! Let me do the countdown!'},
  M7B:{quote:'One attack. Then we’re going back to bed.'}
}
const researchPlans={
  M3A:{title:'Discarded Research',quote:'You’re throwing those notes out? Can I keep them?!',
    description:'Sort the next three cards, save a discarded card with Superfan and build toward Breakthrough.',
    tags:['draw','recycle','focus'],
    list:{M3:3,RQ:3,P3A2:2,P3A1:2,S10:2,S6:2,P3B2:2,D8:2,
      E2:3,E6:2,E3:2,P3AU:2,P3AX:2,P3BU:1,E1:2,G1:2,P3BG:2,P3AG:1,G2:1,'♠':10,'♦':12}},
  M3B:{title:'Official Fan Club',quote:'One copy for the table, one for the scrapbook!',
    description:'Recruit an extra copy of your attacker. Reveal it for a stronger attack, then follow with Standing Ovation.',
    tags:['draw','focus','power'],
    list:{M3C:3,P3C2:4,P1B1:4,P3A1:3,S8:3,D8:3,
      E2:4,E1:3,ED5:2,P3CU:1,E3:1,P1BG:1,P3CG:1,GS1:1,GS3:1,G5:2,'♠':12,'♦':11}}
}
export function buildRival(mari,variant){
  const id=mari+variant
  const d=holidayRivals[id]||previousRoster[variant==='B'?rematches[mari]:id]
  if(!d||!variants.includes(variant))throw Error('Unknown opponent '+id)
  let list=d.list
  for(const [from,to,n=1] of transfers[id]||[]){
    if(!(list[from]>=n)||!cards[to]||[from,to].some(k=>cards[k].type==='Ace'))throw Error('Invalid swap '+id+' '+from+' '+to)
    list=change(list,from,to,n)
  }
  const rival={...d,variant,list,...encounters[id]}
  if(rival.swap){
    rival.prior=rival.recipe??list
    rival.list=change(rival.prior,...rival.swap)
  }
  if(researchPlans[id])Object.assign(rival,researchPlans[id])
  if(!validDeck(rival.list)||!rival.list[d.form])throw Error('Invalid deck '+id)
  return rival
}
export const strategies=Object.fromEntries(rivals.flatMap(m=>variants.map(v=>[m+v,buildRival(m,v)])))
// The old single multi-draw payoff was stranded in Office's mill list.
const tuning={
  M1A:[['S8','N08',1],['S1','V11',3]], M1B:[['H2','N14',1],['ES1','NU3',1]],
  M2A:[['H5','N14',2],['H5','N16',1],['H8','N16',2],['EH2','NU7',1],['GH1','NU7',2],['G2','GH3',1]],
  M2B:[['G4','P2BG',1],['D3','N26',2],['E2','NU14',1],['H5','N38',2],['H5','P2B1',1],['H3','P2B1',1],['EH2','NU7',3]],
  M3A:[['G2','VG5',1]], M3B:[['S8','N07',1]],
  M4B:[['C7','N36',1]], M5A:[['H10','N13',1]], M5B:[['C4','N35',1]],
  M6A:[['C4','N31',1]], M6B:[['D3','N29',1],['B6','F13',1]],
  M7A:[['S1','V08',1]], M7B:[['H3','V12',1]]
}
const oldStrategies=Object.fromEntries(Object.entries(strategies).map(([id,d])=>[id,d.list]))
for(const [id,swaps] of Object.entries(tuning)){
  for(const swap of swaps)strategies[id].list=change(strategies[id].list,...swap)
}

// Six stand-alone First Message opponents. The lead is also the lobby portrait.
// Saved duels replay from a seed. Preserve the exact card order from before
// each rebuild for those replays and as controls for the design trials.
export const lastOriginalRules={M4C:7,F20:2,F24:2,F19:5,M1A:5,M2A:5}
export const previousLists={
  M4C:change(previousRoster.M4C.list,'G5','GS1',2),
  F19:{F19:3,F05:3,F08:2,F11:2,S1:3,S10:3,B3:1,D7:2,E2:3,E1:3,E6:2,FU1:2,FU5:2,ES2:2,FG2:2,FG5:2,G3:3,'♠':11,'♦':9},
  M1A:{M1:3,E2:2,E6:2,S6:3,H8:2,S1:3,S8:3,S10:1,S5:2,E1:2,ES1:2,ES2:1,G3:3,GS2:2,G1:1,P1A1:1,P1A2:1,P1AU:1,P1AG:1,P1AX:1,'♠':18,'♥':5},
  M2A:{M2:3,E2:2,E6:2,H5:3,D1:3,H8:2,B2:3,H3:1,EH2:3,GH1:2,G5:1,GH3:2,P2A1:3,P2A2:1,P2AU:3,P2AG:1,P2AX:1,'♥':15,'♦':8,G2:1},
  F20:{F20:3,F02:2,F03:2,F04:2,F21:2,F15:2,F17:2,S4:2,C2:1,C7:1,E1:3,E2:3,E6:2,EC1:2,FU2:2,ES4:2,GS1:3,GC1:2,FG6:2,'♠':12,'♣':8},
  F24:{F24:3,F25:2,F14:2,F16:2,H7:3,C5:2,H6:2,H10:3,E2:3,E1:2,E6:2,FU8:2,EH3:3,EC3:1,G4:2,FG7:2,GH3:2,G5:2,'♥':10,'♣':10}
}
function regular(form,title,description,list){
  list=revisedList(form,list)
  if(!validDeck(list)||!list[form])throw Error('Invalid deck '+title)
  if(form==='F26'){
    list=change(list,'F27','F15',2)
  }
  return {form,title,description,list,...encounters[form]}
}
export const regulars={
  L1:regular('L1','Double or nothing','Open with a shield, then let your partner finish the job.',
    {L1:3,F18:3,F01:3,F06:2,F07:2,H4:3,S2:3,E1:3,E2:3,E6:2,FU3:2,FU4:2,ES1:2,FG1:2,FG4:2,G2:1,GH1:2,'♠':10,'♥':10}),
  F19:regular('F19','On the air','Hit both foes with a partner, then mark a survivor and finish the scene.',
    {F19:3,F05:3,F08:2,F11:2,S1:3,S10:3,B3:1,D7:2,E2:3,E1:3,E6:2,FU1:2,FU6:2,ES2:2,FG2:2,FG5:2,G3:3,'♠':11,'♦':9}),
  F20:regular('F20','Living archive','Open with Runner. Trade two discarded Ace suits for a lost Character.',
    {F20:3,F02:2,F03:2,F04:1,F21:2,F15:1,F17:1,S4:2,C2:1,C7:1,E1:3,E2:3,E6:2,EC1:2,ES4:2,GS1:3,'♠':10,'♣':10,S1:3,G6:2,FU1:2,G3:2}),
  F22:regular('F22','Night shift','Rotate the Siren into play. Force a swap and punish negative conditions.',
    {F22:3,F23:3,F09:2,F10:2,H8:3,H5:2,D9:1,D2:2,E2:3,E6:2,E1:3,E3:3,FU6:2,EH2:2,G1:3,GH1:2,GD1:2,'♥':10,'♦':10}),
  F24:regular('F24','Gather round','Rotate a wounded ally in. Heal both Actives together to draw two cards.',
    {F24:3,F25:2,F14:2,F16:1,H7:3,C5:2,H10:4,E2:3,E1:2,E6:2,EH3:3,EC3:1,G4:2,G5:2,'♥':12,'♣':8,H8:2,E3:2,G6:2,G3:2}),
  F26:regular('F26','Spare parts','Return gear from the Bench. Replay Offline Cache or equip your attacker.',
    {F26:3,F27:2,F12:2,F13:3,F17:1,C4:3,C1:2,D5:2,E1:3,E2:3,E6:2,FU7:1,E3:2,ED3:1,E7:2,FG3:2,GC3:3,GC2:3,'♦':9,'♣':11})
}
// Keep the older recipes for replay. Each visiting Agent now teaches
// a line playable with First Message and ordinary Aces alone.
export const priorFoundations={...oldStrategies,...Object.fromEntries(Object.entries(regulars).map(([id,d])=>[id,d.list]))}
const agentTables={
  F19:[['N03','N08','N11','N24','N27','S10','B3'],['NU2','NU13','NU20','ES2','NU4'],['NG1','NG3','NG4','GD1'],'♠♦'],
  F20:[['N10','N33','N37','N30','N07','C2','N36'],['NU17','NU20','NU21','NU4','EC1'],['NG14','NG4','NG2','GC2'],'♣♠'],
  F22:[['H8','N22','N25','N27','H10','N20','D2'],['NU20','NU11','NU13','NU14','NU8'],['NG9','NG12','NG5','GD1'],'♦♥'],
  F24:[['N14','N17','N33','N20','N16','N34','H7'],['NU6','NU20','EC3','NU8','NU7'],['NG5','GH3','NG6','NG8'],'♥♣'],
  F26:[['N31','C4','N29','N36','C1','N39','D5'],['NU18','NU16','NU20','E7','ED3'],['NG15','NG11','GC2','GD1'],'♣♦']
}
for(const [form,[partners,tools,gear,pair]] of Object.entries(agentTables)){
  const list={[form]:3,[pair[0]]:12,[pair[1]]:10}
  for(const [keys,counts] of [[partners,[3,3,3,2,2,2,1]],[tools,[3,3,2,2,2]],[gear,[2,2,2,1]]])
    keys.forEach((k,i)=>list[k]=counts[i])
  if(!validDeck(list))throw Error(form)
  regulars[form].list=list
}
regulars.F20.description='Stock the discard pile, then trade two different Ace suits for a lost Character.'
regulars.F26.description='Move tools from the Bench to the Active Character who needs them.'
regulars.DL={form:'DL',title:'Closing Time',description:'Keep your partner supplied with Aces and rotate in fresh help.',
  quote:'Last hand before I clock out?',list:{DL:3,F10:3,F12:2,D4:3,F13:2,F15:2,V20:2,V19:1,
    E1:3,E2:3,E3:2,E6:2,FU6:2,VU15:1,G2:2,GC3:2,GC1:2,VG5:1,'♣':10,'♦':12}}
export const opponents={...regulars,...strategies}
export const knownOpponents={...opponents,...retiredRivals}
export function deckFor(list){
  if(!validDeck(list))throw Error('Invalid deck')
  return Object.entries(list).flatMap(([key,count])=>Array(count).fill(key))
}
export function opponentDeck(id,previous=false,preReview=false,oldId,previousFinish=false,previousEncounter=false,priorSets=false){
  if(oldId)id=oldId
  if(typeof id==='object')return id
  if(previous&&Object.hasOwn(previousLists,id))return previousLists[id]
  if(preReview&&Object.hasOwn(preReviewLists,id))return preReviewLists[id]
  if(oldId&&Object.hasOwn(previousRoster,id))return previousRoster[id].list
  if(previousFinish&&opponents[id]?.recipe)return previousRoster[id].list
  if((previousFinish||previousEncounter)&&opponents[id]?.prior)return opponents[id].prior
  if(priorSets&&Object.hasOwn(priorFoundations,id))return priorFoundations[id]
  return id==='instructor'?instructor:opponents[id].list
}
