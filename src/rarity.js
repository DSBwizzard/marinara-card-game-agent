import {cards} from './cards.js'
import {prints} from './art.js'

// Basics are always free. Legendary already has a field rule. All other
// rarities affect collecting only, never targeting, damage or deck limits.
const rare=new Set([
  'SC','PT','TN','SD',
  'S10','H10','D10','C9','B3','D7','F09','F11','F17','F18','F21','F23','F25','F27',
  'E8','EH4','ES5','ED3','EC1','EC5','G5','GH3','GD3','FG5','FG6',
  'B2','B6','C8','LA','RA','LL','RL','C10','B5','ED5','GS4','GD2','GC4','P3CG',
  'P1BX','P2AX','P3BU','P4BU','P5CX','P6CX'
])
const uncommon=new Set([
  'S5','S7','S8','H5','H7','H8','H9','D4','D5','D9','C2','C6','C7',
  'F02','F08','F12','F16','D6','E7','ES3','EH5','ED1','ED2','EC3','EC6',
  'FU2','FU5','FU7','G4','G7','GD1','GS3','GC2','FG2','FG4','FG7',
  'B4','D1','D8','C3','ED4','EC2','PX',
  'P1A1','P1B1','P1C2','P2A2','P2B2','P2C2','P3A2','P3B1','P3C2',
  'P4A2','P4B2','P4C1','P5A2','P5B2','P5C1','P6A2','P6B2','P6C1',
  'P1AX','P2BX','P3BX','P4AX','P5AX','P6AX','P1CG','P2CG','P3A1','P4CG'
])
export const rarity=k=>cards[k].type==='Ace'?null:cards[k].legendary?'Legendary':
  rare.has(k)?'Rare':uncommon.has(k)?'Uncommon':'Common'
export const hasFullArt=k=>!!prints[k]&&!prints[k].standardOnly&&!prints[k].previewOnly
const costs={
  Common:   [{craft:40,dust:10},    {craft:120,dust:40}],
  Uncommon: [{craft:100,dust:25},   {craft:300,dust:100}],
  Rare:     [{craft:400,dust:100},  {craft:800,dust:400}],
  Legendary:[{craft:1600,dust:400}, {craft:3200,dust:1600}]
}
export const price=(k,full=false)=>full&&!hasFullArt(k)?null:costs[rarity(k)]?.[Number(full)]??null
