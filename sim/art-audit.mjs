import {inventory} from './art-inventory.mjs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {cards,setOf,foundation} from '../src/cards.js'
import {opponents,starter} from '../src/decks.js'
import {prints} from '../src/art.js'
import {hasFullArt} from '../src/rarity.js'
const dir='output/battles/seven-maris/generated/'
mkdirSync(dir,{recursive:true})
const generated=JSON.parse(readFileSync(dir+'screen.json')).filter(t=>Object.hasOwn(opponents,t.final.id))
const rows=inventory(generated)
const csv=[['Review queue','ID','Card','Set','Type','Legendary','Current art','Source','Standard Pinstripe','Full Art','Starter copies','Official lists','Official IDs','Generated sample lists','Sign-off'],
  ...rows.map(({group,id,name,set,type,source,users,samples})=>[group,id,name,set,cards[id].type,cards[id].legendary?'Yes':'',type,source,prints[id]?'Yes':'',hasFullArt(id)?'Yes':'',starter[id]||0,users.length,users.join(' '),samples,''])]
writeFileSync(dir+'art.csv','\uFEFF'+csv.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
const out=['# Art coverage for the next playtest','','Counts use distinct gameplay IDs. A card with two editions counts once. The [card queue](art.csv) lists current sources, deck usage and a blank sign-off field. This snapshot is regenerated. Keep decisions in the [production record](../../../../ART_PRODUCTION.md). Generating this inventory checks sources and registration. Visual approval is a separate step.','',
  '| Pool | Cards | Pinstripe | Full Art | Sketch | Sprite | Icon | Shared role | Golden portrait | Other illustration | Basic Ace |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |']
function line(label,a){
  const count=kind=>a.filter(r=>r.type===kind).length
  out.push('| '+[label,a.length,count('Pinstripe'),a.filter(r=>hasFullArt(r.id)).length,...['Sketch','Sprite','Icon','Shared role','Golden portrait','Illustration','Basic Ace'].map(count)].join(' | ')+' |')
}
line('Both sets',rows)
line('First Message',rows.filter(r=>r.set===foundation))
line('Professor Mari',rows.filter(r=>r.set!==foundation))
line('Official opponents',rows.filter(r=>r.users.length))
line('Starter',rows.filter(r=>starter[r.id]))
line('Generated sample',rows.filter(r=>r.samples))
line('Official and starter',rows.filter(r=>r.users.length||starter[r.id]))
line('Legendaries',rows.filter(r=>cards[r.id].legendary))
for(const [id,d] of Object.entries(opponents))line(id+' · '+cards[d.form].name,rows.filter(r=>d.list[r.id]))
out.push('','Full Art is a subset of Pinstripe. Royal Pinstripe uses the Legendary frame. Powerlifter shares the approved Golden portrait. The two holiday cards use temporary portraits. Starter and opponent pools overlap.','')
writeFileSync(dir+'ART.md',out.join('\n'))
console.log(out.slice(6,13).join('\n'))
