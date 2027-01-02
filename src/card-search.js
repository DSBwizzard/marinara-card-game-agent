import {cards,retired,limit,setOf,printCode,collectorLine,collectorNumber,suitNames} from './cards.js'

// Index the source lines before the printer splits them into SVG text runs.
// A narrow card, a Full Art and its Standard print share one search result.
export function normalizeText(value){
  return value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
    .replace(/[’‘']/g,'').replace(/×/g,'x').replace(/(\d)\s*x\s*(?=\d)/g,'$1x')
    .replace(/(\d)\s*hp\b/g,'$1 hp').replace(/[^\p{L}\p{N}♠♥♦♣☆+]+/gu,' ').trim()
}

function cardText(c){
  const {key,name,suit='',type,hp,text,passive,rules=[],moves=[],flavor,themes=[]}=c
  const set=setOf(key),code=printCode(key)
  const fields=[name,suit,...[...suit].map(s=>suitNames[s]),type,set,collectorLine(key),code+collectorNumber(key),code,key,
    c.legendary?'legendary':'',limit(key)===1?'restricted one per deck':'']
  if(type==='Ace')fields.push('A'+suit,'Aces')
  else fields.push(hp&&hp+' HP',...(rules.length?rules.flatMap(r=>[r.kind,r.text]):[passive]),
    ...moves.flatMap(m=>[m.cost||'Free',m.kind,m.amount&&m.amount+(m.hits?' ×'+m.hits:m.each?' each':''),m.text]),
    text,flavor,...themes)
  return normalizeText(fields.filter(Boolean).join(' '))
}
const index=new Map([...Object.keys(cards),...retired].map(k=>[k,cardText(cards[k])]))

export function matchesText(key,query){
  const text=index.get(key)
  const term=normalizeText(query)
  return !!text&&(!query.trim()||!!term&&text.includes(term))
}
