// Exact control for the original deck lab and the earlier three-deck study.
import {opponents,preReviewLists,previousLists} from '../src/decks.js'
export const seven={...opponents,M4C:{...opponents.M4C,list:previousLists.M4C}}
export const beforeReview=Object.fromEntries(Object.entries(seven).map(([id,d])=>
  [id,preReviewLists[id]?{...d,list:preReviewLists[id]}:d]))
