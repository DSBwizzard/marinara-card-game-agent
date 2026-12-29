// Temporary card definitions exercise combinations that First Message does
// not contain. Neither the catalogue nor the player profile receives a card.
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
function examples(cards){
  const sample=(card,suit,costs)=>({...card,suit,
    moves:card.moves.map((move,i)=>({...move,cost:costs[i]}))})
  return [
    sample(cards.D8,'♠♥♦',['♦','♠♥♦☆']),
    sample(cards.M5,'♠♥♦♣',['♠♥♦♣','♠♥♦♣☆']),
    sample(cards.M1C,'♠♥♦♣',['♥','♠♠♥♦♣☆']),
    sample(cards.M1,'♠♥♦♣',['','♠♥♦♣'])
  ]
}
async function check(page,tag,cards){
  const renderer=buildSync({entryPoints:['src/pinstripe.js'],bundle:true,format:'iife',
    globalName:'PrintTest',write:false}).outputFiles[0].text
  await page.addScriptTag({content:renderer})
  const issues=await page.locator(tag).evaluate((host,examples)=>{
    const mount=document.createElement('div')
    mount.style.cssText='position:fixed;left:0;top:0;width:310px;visibility:hidden'
    host.shadowRoot.appendChild(mount)
    const issues=[]
    try{
      for(const c of examples)for(const full of c.legendary?[false,true]:[false]){
        mount.innerHTML=PrintTest.printFace(c,full)
        const bounds=n=>n.getBoundingClientRect()
        const one=selector=>mount.querySelector(selector)
        const suits=one('.print-suits'),name=one('.print-name'),hp=one('.print-hp')
        const bar=one('.print-bar')
        if(full&&!one('.print-royal-full'))issues.push(c.key+' missing full-art frame')
        const artTop=full?bounds(one('.printFace')).top+bounds(one('svg')).height*153/1484:bounds(one('.printArt')).top
        const colors=Array.from(suits.querySelectorAll('path'),p=>getComputedStyle(p).fill)
        if(new Set(colors).size!==new Set(c.suit).size)issues.push(c.key+' indistinct suit colors')
        if(suits.children.length!==c.suit.length||bounds(suits).right>=bounds(bar).left||
           bounds(bar).right>=bounds(hp).left||bounds(name).bottom>=artTop||
           parseFloat(name.style.fontSize)<60)
          issues.push(c.key+' title')
        const costs=mount.querySelectorAll('.print-cost')
        const titles=mount.querySelectorAll('.print-ability')
        for(const [i,move] of c.moves.entries()){
          const cost=costs[i]
          const next=cost.nextElementSibling.nextElementSibling
          if(next?.classList.contains('print-effect')&&bounds(cost).bottom>bounds(next).top)
            issues.push(c.key+' text across cost '+i)
          if(cost.querySelectorAll('path').length!==move.cost.length||
             (!move.cost&&cost.textContent!=='Free')||bounds(cost).right>=bounds(titles[i]).left)
            issues.push(c.key+' cost '+i)
          if(titles[i+1]&&bounds(cost).bottom>=bounds(titles[i+1]).top)
            issues.push(c.key+' overflow '+i)
        }
        for(const group of [suits,...costs]){
          const boxes=Array.from(group.children,bounds)
          for(const [i,b] of boxes.entries()){
            if(boxes.slice(i+1).some(a=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))
              issues.push(c.key+' overlapping symbols')
          }
        }
      }
      // An overlong quote must have no effect on rules, sizing or separators.
      for(const c of examples){
        const svg=flavor=>{
          mount.innerHTML=PrintTest.printFace({...c,flavor},false)
          return mount.querySelector('svg').innerHTML
        }
        if(svg('')!==svg('A story much too long for the card. '.repeat(12)))
          issues.push(c.key+' overflowed flavor')
      }
    }finally{mount.remove()}
    return issues
  },examples(cards))
  assert.deepEqual(issues,[])
}
module.exports={check,examples}
