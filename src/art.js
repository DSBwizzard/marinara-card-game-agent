import illustrations from './illustrations.json' with {type:'json'}
import framing from './illustration-crops.json' with {type:'json'}
import editions from './full-art.json' with {type:'json'}
// Asset paths are shared by the Agent manifest and every table surface.
export const portraits={M4:'mari-golden',M4B:'mari-golden'}
// Generic cards use the people and objects sprite sheets.
export const sprites={
  S1:1,S2:2,S3:7,S4:6,S5:9,H1:4,H2:10,H3:3,H4:5,H5:8,
  E1:0,E2:1,E3:2,EH1:3,ES1:4,EH2:5,G1:6,G2:7,GS1:8,GS2:9,GH1:10,GH2:11
}
// Each themed card has its own file. The three Golden Mari printings
// retain their approved illustration. No atlas coordinates are involved.
const ids=`S6 S7 S8 S9 S10 H6 H7 H8 H9 H10
D1 D2 D3 D4 D5 D6 D7 D8 D9 D10 C1 C2 C3 C4 C5 C6 C7 C8 C9 C10
B2 B3 B4 B5 B6 E6 E7 E8 ES2 ES3 ES4 ES5 EH3 EH4 EH5 ED1 ED2 ED3 ED4 ED5
EC1 EC2 EC3 EC4 EC5 EC6 G7 G8 GS3 GS4 GH3 GD1 GD2 GD3 GC1 GC2 GC3 GC4
LA RA LL RL RQ PX L1 M1 M1B M1C M2 M2B M2C M3 M3B M3C M5 M5B M5C M6 M6B M6C`.split(/\s+/)
// The wide standard window sometimes needs a different focal point from
// the thumbnail. Both crops are percentages of available vertical overflow.
const portraitPrints={
  S9:{crop:24,full:false},
  EH4:{crop:20,full:false},
  GD1:{crop:24,full:false},
  B4:{crop:21,standardCrop:33,full:true},
  ES4:{crop:17,full:true},
  GH3:{crop:19,standardCrop:30,full:true},
  M1:{crop:24,full:false},
  L1:{crop:24,full:true}
}
// Square illustrations can use the same standard frame as a portrait master.
// Only offer an edition switch when the full illustration has been approved.
const standardCrops={S7:30,H6:14,D8:2,C2:30,B3:0,B6:35}
export const prints={
  ...portraitPrints,
  M4:{crop:3,full:true,square:true},
  // Keep the subjects above the rules without changing the thumbnail or standard crop.
  M1C:{crop:50,standardCrop:28,full:false,fullWindow:{y:32,width:105}},
  M2:{crop:50,standardCrop:24,full:false,fullWindow:{y:5,underlay:280}},
  M5:{crop:50,standardCrop:25,full:false,fullWindow:{y:29}},
  // The Standard window keeps Il Dottore’s mask in view.
  M3:{crop:50,standardCrop:56,full:false,fullWindow:{y:14}},
  RQ:{crop:50,standardCrop:0,full:false,fullWindow:{y:0}},
  ...Object.fromEntries(Object.entries(standardCrops).map(([key,standardCrop])=>
    [key,{crop:50,standardCrop,full:false,standardOnly:true}]))
}
import newPrints from './foundation-art.json' with {type:'json'}
import atlas from './atlas.json' with {type:'json'}
export const artwork=Object.fromEntries(ids.map(k=>[k,(portraitPrints[k]?'pinstripe-':'fm-')+k.toLowerCase()]))
// A dedicated illustration supersedes a role portrait only for that ID.
// Keep edition eligibility independent of the artwork inventory.
for(const id of Object.keys(illustrations)){
  artwork[id]='art-'+id.toLowerCase()
  const crop=framing[id]??50
  prints[id]={crop,standardCrop:crop,full:false,standardOnly:true}
}
for(const [id,standardCrop] of Object.entries(newPrints)){
  artwork[id]='art-'+id.toLowerCase()
  prints[id]={crop:50,standardCrop,full:false}
}
const royalCrops={M2B:23,M3C:26,M4B:3,M5C:14,M6:27,M6C:29}
const royalWindows={
  M6:{y:19},M2B:{y:17},M3C:{y:33},M5C:{y:32},M6C:{y:31}
}
for(const tiers of Object.values(editions))for(const id of Object.values(tiers).flat()){
  const print=prints[id]??={crop:50,standardCrop:royalCrops[id]??50,full:false}
  delete print.standardOnly
  if(royalWindows[id])print.fullWindow=royalWindows[id]
  if(id==='M4B')print.square=true
}
export const fallbackRole=(key,role)=>artwork[key]?undefined:role
// Golden Mari keeps her original portrait across all forms and both editions.
export const printMaster=key=>artwork[key]??portraits[key]
// A private playtest may replace art without changing the package version.
export const paintingRevision=Object.fromEntries(Object.entries(illustrations).map(([id,item])=>
  [artwork[id]+'.webp',item.sha256.slice(0,12)]))
paintingRevision['fm-rq.webp']='375476188f3b'
const cityArt=['portrait','wide'].flatMap(view=>['map','rooms'].map(page=>'city-'+page+'-'+view+'.webp'))
// Every original sprite has its own master. Only ship a fallback sheet if
// a card still needs it, keeping saved prints within the Engine asset budget.
const sheets=[...new Set(Object.keys(sprites).filter(k=>!artwork[k]).map(k=>/^[SH]/.test(k)?'people.png':'objects.png'))]
export const assets=[...sheets,'mari-golden.webp',...Object.values(artwork).map(id=>id+'.webp'),...cityArt,'hosts.webp']
export {atlas}
const folios=Object.fromEntries(Object.entries(atlas).map(([id,[sheet]])=>[printMaster(id)+'.webp',sheet+'.webp']))
export const packageAssets=[...new Set(assets.map(name=>folios[name]??name))]
export const packagedMaster=id=>atlas[id]?.[0]??printMaster(id)
// Five 5:7 portraits share one texture. Apply horizontal positioning only
// to this window so the vertical crop continues to use the artist's setting.
export const tileStyle=id=>atlas[id]?'background-size:500% auto;background-position-x:'+atlas[id][1]*25+'%;':''
