// Freeze the cards and opponents in the original comparison processes.
// The main field audit always plays the current in-game lists.
import {regulars,previousLists,preReviewLists} from '../src/decks.js'
import {cards} from '../src/cards.js'
import {earlierPrints} from '../src/sets.js'
Object.assign(cards,earlierPrints)
export const controls=Object.fromEntries(Object.entries(regulars).map(([id,d])=>
  [id,{...d,list:previousLists[id]??preReviewLists[id]??d.list}]))
