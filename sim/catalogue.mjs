// Regenerate both catalogues from the exact player-facing registry.
import {cards,countList,foundation,expansion,setOf} from '../src/cards.js'
import {strategies,regulars,starter,houseEdge} from '../src/decks.js'
import {writeFileSync} from 'node:fs'
function catalogue(set){
  const rows=[]
  const add=(...lines)=>rows.push(...lines,'')
  const pool=Object.values(cards).filter(c=>setOf(c.key)===set)
  add('# '+set)
  add(pool.length+' distinct cards · '+(set===foundation?'Shared foundation · [Professor Mari and all 14 rival decks](PROFESSOR_MARI_CARDS.md)':'Shared expansion · [First Message and both starters](FIRST_MESSAGE.md) · [Design notes](PROFESSOR_MARI.md)'))
  add('Mix both sets in a 60-card deck. ☆ accepts any Ace. You may field one copy of each Legendary by full name. Basic Aces are unlimited. Each Golden piece is limited to one copy per deck. Other cards have a four-copy limit.')
  add(set===foundation?'[Two starters and six First Message opponents](#decks)':'[Opponent decks](#decks)')
  for(const category of ['Legendary','Character','Utility','Equipment','Ace']){
    const group=pool.filter(c=>(c.legendary?'Legendary':c.type)===category)
    if(!group.length)continue
    add('## '+category)
    for(const c of group.sort((a,b)=>a.name.localeCompare(b.name,'en'))){
      add('### '+[c.name,c.suit||'Neutral',c.hp?c.hp+' HP':''].filter(Boolean).join(' · '))
      if(c.passive)add(c.passive)
      if(c.text)add(c.text)
      if(c.moves?.length)add(...c.moves.map(m=>'- **'+m.kind+'** · '+(m.cost||'Free')+(m.amount?' · '+m.amount+(m.hits?' ×'+m.hits:m.each?' each':''):'')+(m.text?' · '+m.text:'')))
    }
  }
  add('## Decks')
  const decks=set===foundation?{'Starter 1':{title:'Call Your Shot',list:starter,form:'L1'},'Starter 2':{title:'House Edge',list:houseEdge,form:'DL'},...regulars}:strategies
  for(const [key,d] of Object.entries(decks)){
    add('### '+[key,d.title,cards[d.form].name].join(' · '))
    if(d.description)add(d.description)
    if(set===expansion){
      const picks=Object.keys(d.list).filter(k=>setOf(k)===expansion)
      const n=picks.reduce((total,k)=>total+d.list[k],0)
      add((60-n)+' First Message · '+n+' Professor Mari · '+picks.map(k=>cards[k].name).join(' / '))
    }
    const counts=countList(d.list)
    if(counts.total!==60)throw Error(key)
    add(...['Character','Utility','Equipment','Ace'].map(t=>'- **'+counts[t]+' '+({Character:'Characters',Utility:'Utilities',Equipment:'Equipment',Ace:'Aces'})[t]+'** · '+
      Object.entries(d.list).filter(([k])=>cards[k].type===t).map(([k,n])=>n+' × '+cards[k].name).join(', ')))
  }
  writeFileSync(set===foundation?'FIRST_MESSAGE.md':'PROFESSOR_MARI_CARDS.md',rows.join('\n'))
}
catalogue(foundation)
catalogue(expansion)
