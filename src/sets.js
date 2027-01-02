import {fallbackRole} from './art.js'
// New printings use the same moves as the original duel engine. Keep names,
// costs and effect text together, including moves supplied by Equipment.
import {cards as originals,namedRules} from './printings.js'

export const firstMessage={},professorMari={}
const effects=new Map()
for(const c of Object.values(originals))for(const m of c.moves||[]){
  if(m.effect&&!effects.has(m.effect))effects.set(m.effect,m.text)
}
export function hit(kind,cost,amount,effect=''){
  const m={kind,cost,amount,effect,text:effects.get(effect)||''}
  if(effect==='wide')return {...m,effect:'',each:true,text:'Hit each opposing Active Character.'}
  if(effect==='twice')return {...m,effect:'',hits:2,text:'Hit the same target twice.'}
  if(effect==='mill')return {...m,mill:2,text:'Discard the top two cards of your opponent’s deck.'}
  if(effect==='viral')return {...m,each:true}
  if(effect&&!m.text)throw Error('Unknown move '+effect)
  return m
}
const move=(key,n=0)=>({...originals[key].moves[n]})
function character(key,name,suit,hp,themes,a,b,role,trigger,rule){
  return {key,name,suit,hp,type:'Character',themes:themes.split(' '),moves:[a,b],
    ...(rule?namedRules(rule):{passive:''}),...(trigger?{legendary:true,role:fallbackRole(key,role),trigger}:{})}
}
function ally(...args){firstMessage[args[0]]=character(...args)}

// Twelve single-suit Characters per suit and two for each pair, including
// the returning cast. Each pair has a Legendary that can lead without Mari.
ally('F01','Curtain Caller','♠',100,'focus power',hit('Overture','♠',20,'empower'),hit('Last bow','♠☆',30,'finish'))
ally('F02','Stunt Double','♠',110,'risk focus',hit('Fall guy','♠',30,'recoil'),hit('Take two','♠♠',20,'twice'))
ally('F03','Redline Courier','♠',100,'draw risk',hit('Express','♠',10,'draw'),hit('No brakes','♠♠',50,'recoil'))
ally('F04','Arena Cook','♠',120,'heal power',hit('Taste test','♠',10,'restore'),hit('Flambé','♠♠☆',60,'spend'))
ally('F05','Foley Artist','♠',100,'sweep draw',hit('Clatter','♠',20),
  {...hit('Thunder sheet','♠☆',10,'wide'),drawOnBoth:true,text:'Hit each opposing Active Character. If both opposing Actives took damage this way, draw a card.'})
ally('F06','Stage Nurse','♥',100,'heal shield',move('H2',1),hit('Bedside manner','♥',10,'protect'))
ally('F07','Peacekeeper','♥',120,'shield focus',hit('Safe passage','♥',20),hit('Stand together','♥♥',30,'bond'))
ally('F08','Rumor Broker','♦',100,'venom draw',hit('Whisper','♦',20,'Poisoned'),hit('Byline','♦☆',20,'draw'))
ally('F09','Cutting Room Editor','♦',110,'mill control',hit('Final trim','♦',20,'mill'),hit('Jump cut','♦☆',40,'retcon'))
ally('F10','Hall Monitor','♦',120,'control focus',hit('Detention','♦',20,'Locked'),hit('Demerit','♦☆',30,'punish'))
ally('F11','Mirror Artist','♦',100,'control venom',hit('False lead','♦',10,'Confused'),hit('Reflection','♦♦',30,'repeat'))
ally('F12','Thread Puller','♦',100,'control gear',hit('Loose end','☆',10,'Vulnerable'),hit('Unravel','♦☆',30,'strip'))
ally('F13','Prop Builder','♣',120,'gear recycle',hit('Spare parts','♣',20,'loot'),hit('Dress rehearsal','♣♣',40,'outfit'))
ally('F14','Trail Cook','♣',110,'bench heal',hit('Hot lunch','♣',20,'restore'),hit('Potluck','♣☆',30,'camp'))
ally('F15','Arcade Keeper','♣',100,'power recycle',hit('Coin return','♣',20,'recycle'),hit('High score','♣♣☆',70,'spend'))
ally('F16','Switch Engineer','♣',110,'swap gear',hit('Signal','☆',20,'empower'),hit('Through line','♣♣',40,'relayBonus'))
ally('F17','Buried Archivist','♣',100,'draw recycle',hit('Excavate','♣',20,'dig'),hit('Rare volume','♣☆',20,'remember'))
ally('F18','Tag Partner','♠♥',110,'shield focus',hit('Lead out','♥',10,'protect'),hit('Anchor','♠♥',40,'second'))
ally('F19','Narrative Director, Final Cut','♠♦',110,'sweep control focus',hit('Cue the Lights','♦',20,'empower'),
  {...hit('End Scene','♠♦',40),drawOnKO:true,text:'If this attack knocks out its target, draw a card.'},
  'S10','closeUp',{kind:'Close-Up',text:'Once on your turn while Active, when your partner damages both opposing Actives with one attack, you may give target surviving opposing Active Vulnerable.'})
ally('F20','Lorebook Keeper, Living Archive','♠♣',110,'power recycle',hit('Unearth','♣',20,'dig'),hit('Burn the Page','♠♣',60,'spend'),
  'C2','archive',{kind:'Cross-Reference',text:'Once in Prep 1 while Active, you may put two basic Aces of different suits from your discard pile on the bottom of your deck to return one Character from your discard pile to your hand.'})
ally('F21','Sparring Dummy','♠♣',130,'gear power',hit('Jolt','♣',20,'recycle'),hit('Counterweight','♠♣',40,'outfit'))
ally('F22','Switchboard Siren, On Call','♥♦',100,'swap control',hit('Hold Music','♥',20,'protect'),hit('Busy Signal','♥♦',40,'punish'),
  'H8','forward',{kind:'Call Forwarding',text:'Once on your turn, when this Character swaps into an Active slot, you may have your opponent swap target opposing Active with a Benched Character of their choice.'})
ally('F23','Advice Columnist','♥♦',100,'control heal',hit('Second opinion','♦',20,'Weakened'),hit('Dear reader','♥☆',30,'restore'))
ally('F24','Relationship Tracker, Kindred Spirits','♥♣',110,'heal draw',hit('Check In','♥',20,'restore'),hit('Reunion','♥♣',30,'bond'),
  'H7','shared',{kind:'Shared Moment',text:'Once on your turn while Active, when one effect heals both friendly Actives for at least 10 HP each, draw two cards.'})
ally('F25','Supply Runner','♥♣',100,'recycle heal',move('H2',0),hit('Special delivery','♣☆',40,'recycle'))
ally('F26','Quartermaster, Fully Equipped','♦♣',100,'gear control recycle',hit('Take Stock','♦',20,'strip'),hit('Custom Fit','♦♣',40,'outfit'),
  null,'checkout',{kind:'Check Out',text:'Once in Prep 1 while Active, you may return target Equipment on your Bench to your hand. You may play it again normally.'})
ally('F27','Scrapyard Lookout','♦♣',110,'gear mill',hit('Stockpile','♣',10,'loot'),hit('Rust','♦♣',30,'mill'))

// Each pair has two partners for each of its three forms.
function pair(id,a,b){
  for(const [i,args] of [a,b].entries()){
    const key='P'+id+(i+1)
    professorMari[key]=character(key,...args)
  }
}
pair('1A',
  ['Guest Lecturer','♠',100,'sweep draw',hit('Pop quiz','♠',10,'draw'),hit('Group assignment','♠☆',20,'wide')],
  ['Study Buddy','♥',110,'shield bench',hit('Pass a note','♥',10,'protect'),hit('Class photo','♥☆',30,'camp')])
pair('1B',
  ['Lab Acrobat','♠',110,'risk draw',hit('Backflip','♠',30,'recoil'),hit('Applause','♠☆',30,'surge')],
  ['Safety Marshal','♥',120,'heal risk',hit('Cushion','♥',10,'restore'),hit('Walk it off','♥♥',30,'healthy')])
pair('1C',
  ['Flag Bearer','♥',100,'shield power',hit('Formation','♥',20,'protect'),hit('Last stand','♥☆',30,'answer')],
  ['Honor Student','♠',110,'focus shield',hit('Quiet focus','♠',20),hit('Perfect mark','♠☆',30,'full')])
pair('2A',
  ['Front Desk Clerk','♥',120,'shield heal',hit('Sign in','♥',20,'protect'),hit('Courtesy call','♥☆',40,'bond')],
  ['Process Server','♦',110,'control mill',hit('Serve notice','♦',20,'Locked'),hit('Enforce','♦☆',30,'mill')])
pair('2B',
  ['Mailroom Guard','♥',120,'shield mill',move('H3'),hit('Return to sender','♥☆',40,'erode')],
  ['Carbon Copy','♦',100,'mill draw',hit('Duplicate','♦',20,'draw'),hit('Feed roller','♦♦',30,'mill')])
pair('2C',
  ['Temp Worker','♥',110,'swap heal',hit('Hand over','♥',10,'restore'),hit('Overtime','♥☆',40,'relayBonus')],
  ['Floor Manager','♦',110,'control swap',hit('Seat change','♦',10,'retcon'),hit('Performance review','♦☆',30,'punish')])
pair('3A',
  ['Fan Artist','♠',100,'draw power',hit('Sketchbook','♠',10,'draw'),hit('Best angle','♠☆',30,'empower')],
  ['Lab Photographer','♦',100,'control draw',hit('Soft focus','♦',10,'Weakened'),hit('Develop','♦☆',30,'draw')])
pair('3B',
  ['Opening Act','♠',110,'draw sweep',hit('Soundcheck','♠',20,'empower'),hit('Chorus','♠♠',20,'wide')],
  ['Ticket Collector','♦',110,'draw control',hit('Stamp','♦',20),hit('Sold out','♦☆',30,'surge')])
pair('3C',
  ['Enthusiastic Extra','♠',110,'venom focus',hit('Join in','♠',10,'viral'),hit('Share the joy','♠☆',30,'punish')],
  ['Club Correspondent','♦',100,'venom draw',hit('Catch on','♦',10,'Poisoned'),hit('Pass it on','♦☆',30,'share')])
pair('4A',
  ['Museum Docent','♥',110,'draw recycle',hit('Guided tour','♥',10,'draw'),hit('Repatriate','♥♥',10,'remember')],
  ['Relic Diver','♣',100,'draw shield',hit('Surface','♣',10,'protect'),hit('Sunken find','♣☆',20,'draw')])
pair('4B',
  ['Break Artist','♠',110,'power recycle',hit('Bank shot','♠',20),hit('Clear the table','♠♠',50,'spend')],
  ['Cue Maker','♣',110,'recycle gear',hit('Rechalk','♣',10,'recycle'),hit('Custom cue','♣☆',30,'outfit')])
pair('4C',
  ['Iron Coach','♠',110,'power gear',hit('Form check','♠',10,'empower'),hit('Plate stack','♠☆',20,'build')],
  ['Rack Attendant','♣',110,'power gear',move('C2'),hit('Fully loaded','♣♣',40,'outfit')])
pair('5A',
  ['Route Scout','♣',100,'bench draw',hit('Bird call','♣',20,'trail'),hit('Lookout','♣☆',30,'camp')],
  ['Birdwatcher','♥',110,'bench draw',hit('Field sketch','♥',10,'draw'),hit('Flock','♥☆',20,'camp')])
pair('5B',
  ['Trail Veterinarian','♥',110,'heal shield',move('H2'),hit('Recovery walk','♥☆',20,'restore')],
  ['Spring Keeper','♣',110,'heal power',hit('Cool water','♣',10,'bond'),hit('Fresh start','♣☆',30,'healthy')])
pair('5C',
  ['Canoe Pilot','♣',120,'swap recycle',hit('Paddle back','♣',20,'recycle'),hit('Downstream','♣☆',40,'relayBonus')],
  ['Trailhead Host','♥',110,'swap shield',hit('Welcome','♥',20,'protect'),hit('Safe passage','♥☆',30,'relayBonus')])
pair('6A',
  ['Tin Can Tinkerer','♣',110,'gear recycle',hit('Rummage','♣',20,'dig'),hit('Patch job','♣☆',30,'loot')],
  ['Skip Inspector','♦',100,'gear control',hit('Price sticker','♦',10,'Vulnerable'),hit('Broken goods','♦☆',40,'strip')])
pair('6B',
  ['Paper Moth','♦',100,'mill focus',hit('Nibble','♦',10,'mill'),hit('Feast','♦☆',30,'erode')],
  ['Salvage Diver','♣',120,'gear mill',hit('Dredge','♣',20,'dig'),hit('Spare parts','♣☆',30,'equip')])
pair('6C',
  ['Button Collector','♣',100,'gear draw',hit('Polish','♣',10,'draw'),hit('Showcase','♣☆',30,'equip')],
  ['Window Shopper','♦',110,'gear control',hit('Bargain','♦',20),hit('Treasure haul','♦☆',30,'equip')])

// Print each instruction from the same values used to resolve it.
function support(key,name,suit,tags,data){
  const set=key.startsWith('F')?firstMessage:professorMari
  set[key]={key,name,suit,themes:tags.split(' '),...data}
}
export function utilityText({target,heal,status,damage,draw,mill,dig,recover,arrange,drawIf}){
  if(target==='benchShield')return 'Heal target injured friendly Benched Character for '+heal+' HP. Give target friendly Active Character '+status+'.'
  const who={ally:'target friendly Active Character',foe:'target opposing Active Character',
    team:'each friendly Active Character',foes:'each opposing Active Character'}[target]
  const lines=[]
  if(heal)lines.push('Heal '+who+' for '+heal+' HP.')
  if(damage)lines.push('Deal '+damage+' damage to '+who+'.')
  if(status)lines.push('Give '+(damage||heal?'that Character':who)+' '+status+'.')
  const number=n=>({1:'one',2:'two',3:'three',4:'four'})[n]??n
  if(mill)lines.push('Discard the top '+(mill===1?'card':number(mill)+' cards')+' of your opponent’s deck.')
  if(dig)lines.push('Discard the top '+(dig===1?'card':number(dig)+' cards')+' of your deck.')
  if(recover)lines.push('If able, return one '+(recover==='Equipment'?'Equipment card':recover)+' from your discard pile to your hand.')
  if(draw){
    const condition={knockout:'if this damage knocks out the target',trained:'if that Character has at least three Aces attached',
      diverse:'if your Bench has three distinct full Character names',outfits:'if at least three friendly Characters in play have Equipment'}
    lines.push((draw===1?'Draw a card':'Draw two cards')+(drawIf?' '+condition[drawIf]:'')+'.')
  }
  if(arrange)lines.push('Look at the top two cards of your deck and put them back in either order.')
  return lines.join(' ')
}
function utility(key,name,suit,tags,target,effects){
  const play={target,...effects}
  support(key,name,suit,tags,{type:'Utility',play,text:utilityText(play)})
}
utility('FU1','Second Take','♠','focus draw','foe',{damage:10,draw:1})
utility('FU2','Double Dare','♠','risk power','ally',{damage:20,status:'Empowered',draw:1})
utility('FU3','Tea Break','♥','heal draw','ally',{heal:20,draw:1})
utility('FU4','Hold the Line','♥','shield heal','ally',{heal:10,status:'Protected'})
utility('FU5','Bad Reception','♦','control mill','foe',{status:'Confused',mill:2})
utility('FU6','Small Print','♦','control draw','foe',{status:'Locked',draw:1})
utility('FU7','Open the Vault','♣','gear recycle','self',{dig:2,recover:'Equipment'})
utility('FU8','Cast Reunion','♣','bench recycle','self',{dig:2,recover:'Character'})

utility('P1AU','Class Activity','♠','sweep draw','foes',{damage:10,draw:1})
utility('P1AX','Office Hours','♥','heal draw','team',{heal:10,draw:1})
utility('P1BU','Calculated Gamble','♠','risk power','ally',{status:'Empowered',dig:2,draw:1})
utility('P1CU','Safety Drill','♥','shield draw','ally',{status:'Protected',draw:1})
utility('P2AU','Paid Holiday','♥','heal shield bench','benchShield',{heal:30,status:'Protected'})
utility('P2AX','Formal Warning','♦','control mill','foe',{status:'Locked',mill:3})
utility('P2BU','Red Tape','♦','mill shield','ally',{status:'Protected',mill:2})
utility('P2CU','Exit Interview','♦','control draw','foe',{status:'Weakened',draw:1})
utility('P3AU','Signed Photograph','♦','control draw','foe',{status:'Vulnerable',draw:1})
utility('P3AX','Thank You Note','♠','focus draw','ally',{status:'Empowered',draw:1})
utility('P3BU','Meet and Greet','♠','focus draw','foe',{damage:10,draw:2,drawIf:'knockout'})
utility('P3CU','Butterflies','♦','venom draw','ally',{status:'Poisoned',draw:2})
utility('P4AU','Museum Pass','♥','draw recycle','self',{recover:'Character',draw:1})
utility('P4AX','Exhibit Guide','♣','focus recycle','self',{recover:'Ace',arrange:true})
utility('P4BU','Chalk Dust','♣','power recycle','ally',{status:'Empowered',recover:'Ace'})
utility('P4CU','One More Rep','♠','risk power','ally',{damage:10,status:'Empowered',draw:1,drawIf:'trained'})
utility('P5AU','Campsite Stories','♣','bench draw','self',{recover:'Character',draw:2,drawIf:'diverse'})
utility('P5AX','Trail Snacks','♥','heal draw','ally',{heal:10,draw:2})
utility('P5BU','Hot Springs','♥','heal shield','ally',{heal:20,status:'Regenerating'})
utility('P5CU','Return Ticket','♣','heal recycle','ally',{heal:20,recover:'Ace'})
utility('P6AU','Bin Day','♣','gear recycle','self',{dig:3,recover:'Equipment',draw:1})
utility('P6AX','Broken Seal','♦','gear control','foe',{damage:10,status:'Vulnerable'})
utility('P6BU','Paper Chase','♦','mill gear','self',{mill:3,dig:2,draw:1})
utility('P6CU','Antique Fair','♣','gear draw','self',{recover:'Equipment',draw:2,drawIf:'outfits'})

// Earlier matches replay with their printed costs and effects. These records
// do not enter either collection, pack pool or deck generator.
function oldMove(key,index,move){
  const c=firstMessage[key]||professorMari[key]
  return {...c,moves:c.moves.with(index,move)}
}
function oldUtility(key,play){
  return {...professorMari[key],play,text:utilityText(play)}
}
export const earlierPrints={
  F05:oldMove('F05',1,hit('Thunder sheet','♠♠',20,'wide')),
  F12:oldMove('F12',0,hit('Loose end','♦',10,'Vulnerable')),
  P2A2:oldMove('P2A2',1,hit('Enforce','♦☆',40,'punish')),
  P3A1:oldMove('P3A1',1,hit('Best angle','♠☆',40,'second')),
  P2AU:oldUtility('P2AU',{target:'ally',heal:20,status:'Protected'}),
  P3BU:oldUtility('P3BU',{target:'foe',damage:10,draw:2}),
  P4AX:oldUtility('P4AX',{target:'self',recover:'Ace',draw:2}),
  P4CU:oldUtility('P4CU',{target:'ally',damage:10,status:'Empowered',draw:1}),
  P5AU:oldUtility('P5AU',{target:'self',recover:'Character',draw:2}),
  P6CU:oldUtility('P6CU',{target:'self',recover:'Equipment',draw:2})
}

function gear(key,name,suit,tags,replace){
  const text='Replace the wearer’s first move with '+replace.kind+' ('+replace.cost+', '+replace.amount+'). '+replace.text
  support(key,name,suit,tags,{type:'Equipment',replace,text})
}
function boost(key,name,suit,tags,bonus,condition,when){
  support(key,name,suit,tags,{type:'Equipment',boost:{bonus,condition},text:'The wearer deals '+bonus+' more attack damage '+when+'.'})
}
gear('FG1','Stage Hook','♠','focus',hit('Curtain drop','☆',20,'finish'))
gear('FG2','Hand Mirror','♦','control',hit('Glimmer','♦',10,'Confused'))
gear('FG3','Supply Apron','♣','gear',hit('Tool pocket','☆',10,'loot'))
gear('FG4','Signal Lamp','♥','shield',hit('Beacon','☆',10,'protect'))
boost('FG5','Photo Finish','♠','focus',20,'finish','to Characters with 50 HP or less')
boost('FG6','Lucky Pin','','power',10,'full','while at full HP')
boost('FG7','Bell Charm','♥','heal',10,'healed','if a friendly Character recovered HP this turn')
gear('P1AG','Lecture Notes','♠','sweep',hit('Read aloud','♠',10,'wide'))
boost('P1BX','Class Ring','♥','bench',10,'bench','if your Bench is full')
gear('P1BG','Spring Shoes','♠','risk',hit('Bounce','☆',30,'recoil'))
boost('P1CG','Captain’s Badge','♥','shield',20,'shield','while Protected')
gear('P2AG','Desk Calendar','♥','shield',hit('Day off','♥',20,'protect'))
boost('P2BX','Rubber Stamp','♦','mill',10,'discard','if your opponent’s discard pile has at least six cards')
gear('P2BG','Hole Punch','♦','mill',hit('Punch out','☆',10,'mill'))
gear('P2CG','Swivel Chair','♦','swap',hit('Next in line','♦',10,'retcon'))
gear('P3AG','Souvenir Pen','♦','control',hit('Autograph','☆',10,'Weakened'))
boost('P3BX','Light Stick','♠','draw',10,'draw','if you drew at least two cards this turn')
gear('P3BG','Concert Mic','♠','draw',hit('Sing along','♠',10,'surge'))
boost('P3CG','Heart Sticker','♦','venom',20,'ailment','while they have a negative condition')
gear('P4AG','Reading Glasses','♥','draw',hit('Examine','☆',10,'draw'))
gear('P4BG','Trick Cue','♣','power',hit('Side pocket','♣',40,'spend'))
boost('P4CG','Lifting Straps','♠','power',10,'trained','if the wearer’s partner has at least three Aces attached')
gear('P5AG','Field Binoculars','♣','bench',hit('Head count','♣',10,'camp'))
gear('P5BG','First Aid Pouch','♥','heal',hit('Quick care','☆',10,'bond'))
boost('P5CG','Walking Stick','♣','swap',20,'swap','if your team swapped this turn')
gear('P5CX','Travel Journal','♣','recycle',hit('Retrace','☆',10,'recycle'))
gear('P6AG','Bottle Opener','♦','gear',hit('Pry loose','♦',20,'strip'))
gear('P6BG','Garden Rake','♣','gear',hit('Rake through','☆',20,'dig'))
boost('P6CG','Silver Spoon','♣','gear',20,'outfits','if at least three friendly Characters in play have Equipment')
boost('P6CX','Price Tag','♦','gear',10,'bare','to Characters without Equipment')

// The retired forms are still available to older saved decks. The new
// supporters have their own names, art, stats and ordinary field limits.
function specialist(key,name,suit,hp,model,moves){
  const c=originals[model]
  return {key,name,suit,hp,type:'Character',themes:c.themes,trigger:c.trigger,
    ...namedRules(...c.rules),moves}
}
export const rematchSupport={
  SC:specialist('SC','Shift Coordinator','♦',100,'M2C',[
    hit('Clock in','♦',10,'protect'),hit('Change of shift','♦☆',30,'retcon')]),
  PT:specialist('PT','Personal Trainer','♣',100,'M4C',[
    hit('Heavy set','♣',30,'recoil'),hit('Max out','♣☆',30,'outfit')]),
  TN:specialist('TN','Trail Nurse','♥',90,'M5B',[
    move('M5B'),hit('Clean bill','♥☆',30,'healthy')]),
  SD:specialist('SD','Scrap Dealer','♣',100,'M6B',[
    hit('Scavenge','♣',10,'dig'),hit('Scrap metal','♣☆',30,'strip')])
}
export const preRosterPrints={P1B1:professorMari.P1B1,P3BX:professorMari.P3BX}
professorMari.P1B1={...professorMari.P1B1,trigger:'learn',...namedRules(...originals.M1B.rules)}
professorMari.P3BX={key:'P3BX',name:'Light Stick',type:'Equipment',suit:'♠',themes:['draw','focus'],trigger:'ovation',
  text:'Once on your turn while the wearer is Active, when you draw two or more cards at once from an effect, give the wearer’s partner Empowered.'}
