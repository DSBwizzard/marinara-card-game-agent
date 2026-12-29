// Test fixtures only. No edits to the app's deck registry.
import {cards, validDeck} from '../src/cards.js'
import {starter, opponents, previousLists} from '../src/decks.js'

export const field={Starter:{title:'Call Your Shot',list:starter},...opponents}

function deck(id,title,units,utilities,gear,aces){
  const list={}
  for(const token of [units,utilities,gear,aces].join(' ').split(' ')){
    const [key,count]=token.split(':')
    if(!cards[key]||list[key])throw Error('Invalid key '+token)
    list[key]=Number(count)
  }
  if(!validDeck(list))throw Error('Invalid deck '+title)
  field[id]={title,list,custom:true}
}
// Monos, all six suit pairs, and a three-suit toolbox.
deck('Rush','Spade rush','S8:4 S7:4 S1:4 S5:4 S4:3','ES4:3 FU2:1 ES1:4 ES5:3 E2:2 E1:2','GS1:4 G5:2 FG6:1','♠:19')
deck('Ward','Heart fortress','H3:4 H2:3 H5:4 H1:3 H7:3 H10:3','EH2:3 EH5:2 EH1:3 E1:3 E2:2','GH1:1 FG7:1 GH3:3 G5:2','♥:20')
deck('Mill','Diamond mill','D3:4 D2:4 D1:4 D9:3 D10:3','D6:2 ED2:2 ED1:3 E4:4 E2:3 E1:2','GD3:4 G5:2 GD2:2','♦:18')
deck('Tools','Club workshop','C1:4 C3:4 C4:4 C6:3 C9:3','EC2:2 C10:3 E2:3 EC5:2','GC2:3 GC3:4 G2:2 G5:2','♣:21')
deck('Venom','Poison and punish','D7:4 D4:4 D8:4 D10:3 D1:3','E4:4 ED4:3 ED1:3 E1:3 E2:2','GD1:4 GD2:2 G5:2','♦:19')
deck('Spark','Draw into Spark','S9:4 S5:4 S8:4 S6:3 S1:3','E1:4 ES4:4 E8:3 E2:3 E7:2','G3:4 G4:4 G1:2','♠:16')
deck('Relay','Swap and relay','L1:3 S4:4 H8:4 H3:3 S8:3 H4:3','E3:4 E2:3 EH4:2 ES4:3 E6:2','GH2:3 G8:2 G5:2','♠:11 ♥:8')
deck('Lock','Protection and denial','M2:3 H5:4 B2:4 D1:3 H3:3 H9:2','EH2:4 EH5:2 E4:2 E2:3 E6:3','GH3:3 GH1:2 G5:2','♥:14 ♦:6')
deck('Lab','Self-poison','M3C:3 D7:4 B3:3 D4:3 S8:4 S2:2','ED5:4 ES4:4 E2:3 E6:2 ED4:2','GD1:3 GS1:3 G5:2','♠:8 ♦:10')
deck('Burst','Discard and reload','M4B:3 B4:4 S7:4 C7:3 S4:3 C6:2','EC1:4 EC4:2 ES4:3 E2:3 E6:2','GC1:3 G7:2 GS3:2','♠:11 ♣:9')
deck('Camp','Full Bench','M5:3 C6:4 C5:4 C8:3 H4:3 C7:3','E2:4 EC3:3 FU8:1 EH4:2 E6:2 B5:2','G3:3 G5:2 GH3:2','♥:7 ♣:12')
deck('Scrap','Recycled gear','M6:3 C1:3 C3:4 B6:4 D5:3 C9:2','EC2:2 E7:2 EC5:2 E2:3 E6:2','GC3:4 G2:2 GC2:3 G1:1','♦:8 ♣:12')
deck('Trio','Three-suit toolbox','M3C:3 D7:3 B3:3 S8:3 C9:3 C4:3 D9:2','E6:4 ED5:3 ES4:2 E2:2','G6:3 G5:2 GC3:2','♠:7 ♦:8 ♣:7')

// Bad Reception now plays in the separate Director control. Keep the same
// 38 opponents and seed ordering for comparisons across revisions.
export const coverageControl=previousLists.F19
for(const key of Object.keys(cards)){
  if(!coverageControl[key]&&!Object.values(field).some(d=>d.list[key]))throw Error('Missing '+key)
}
