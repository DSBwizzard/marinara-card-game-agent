// Exercise the old, generic condition and draw triggers with their original
// sample cards in these isolated tests. The game uses only the live rules.
import {afterEach} from 'node:test'
import {cards} from '../src/cards.js'
import {cards as originals} from '../src/printings.js'

const examples=['M3','RQ','M3C']
const live=Object.fromEntries(examples.map(key=>[key,cards[key]]))
afterEach(()=>Object.assign(cards,live))
export function legacyPrints(game){
  for(const key of examples)cards[key]=originals[key]
  return game
}
