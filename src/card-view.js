import {cards} from './cards.js'
import {portraits,artwork,sprites,prints,packagedMaster,tileStyle} from './art.js'
import {sketches} from './sketches.js'
import {ace} from './felt.js'
import {printFace} from './pinstripe.js'

const glyph={G3:'M50 5 Q56 46 91 49 Q56 54 50 94 Q44 54 9 49 Q44 46 50 5 M77 9 V32 M65 21 H89',G4:'M60 8 L21 59 H45 L38 92 L80 40 H55Z',G5:'M50 84 Q-6 41 24 20 Q40 11 50 30 Q60 11 76 20 Q106 41 50 84Z M49 36 V61 M37 49 H62',G6:'M34 83 L29 65 Q4 40 29 33 L31 22 Q40 12 48 20 Q57 11 65 21 Q80 18 81 34 L78 51 L69 67 L68 83Z M30 65 H69 M30 32 L44 44 L34 51 M48 20 V32 M65 21 V32',E4:'M12 36 H68 C88 36 88 9 66 17 M19 50 H78 C95 50 93 78 75 70 M12 64 H50 C66 64 64 91 44 82',E5:'M50 17 A33 33 0 1 1 49.99 17 M50 35 A15 15 0 1 1 49.99 35 M50 8 V25 M50 75 V92 M8 50 H25 M75 50 H92'}
export const symbol=s=>`<span class="symbol" data-pip="${s}">${s}</span>`
export const face=k=>{
  k=cards[k].role||k
  if(artwork[k])return `<span class="art illustration" style="--painting:var(--${packagedMaster(k)});background-position:center ${prints[k]?.crop??50}%;${tileStyle(k)}"></span>`
  const portrait=cards[k].portrait||k
  if(portraits[portrait])return `<span class="art mari ${portrait} form${cards[k].form}" style="--painting:var(--${portraits[portrait]})"></span>`
  const c=cards[k],i=sprites[k]
  if(sketches[k])return sketches[k]
  if(glyph[k])return `<span class="seal ${k}"><svg aria-hidden="true" viewBox="0 0 100 100"><path d="${glyph[k]}"/></svg></span>`
  if(i===undefined)return `<span class="pip">${symbol(k)}</span>`
  return `<span class="art ${c.hp?'people':'objects'}" style="--col:${i%4};--row:${Math.floor(i/4)}"></span>`
}

export function cardPrint(card,full){
  const k=card.key
  return card.type==='Ace'?ace(k):printFace(card,full,prints[k]?'':face(k))
}
