import editions from '../src/full-art.json' with {type:'json'}
import {cards} from '../src/cards.js'
import {printFace,printPaints} from '../src/pinstripe.js'
import {packagedMaster} from '../src/art.js'

const main=document.querySelector('main'),dialog=document.querySelector('dialog')
document.body.insertAdjacentHTML('afterbegin',printPaints)
for(const [set,tiers] of Object.entries(editions)){
  const section=document.createElement('section')
  section.innerHTML='<div><h2>'+set+'</h2><p>'+Object.values(tiers).flat().length+' editions</p></div><article></article>'
  main.append(section)
  for(const [tier,ids] of Object.entries(tiers))for(const id of ids){
    const master=packagedMaster(id)
    document.body.style.setProperty('--'+master,'url("assets/'+master+'.webp")')
    const tile=document.createElement('button')
    tile.dataset.rarity=tier
    tile.innerHTML=printFace(cards[id],true)+'<small><b>'+tier+'</b>'+id+'</small>'
    tile.onclick=()=>{
      dialog.querySelector('div').innerHTML=[false,true].map(full=>
        '<figure><figcaption>'+(full?'Full Art':'Standard')+'</figcaption>'+printFace(cards[id],full)+'</figure>').join('')
      dialog.showModal()
      dialog.scrollTop=0
    }
    section.querySelector('article').append(tile)
  }
}
const nav=main.querySelector('nav')
for(const key of ['All','Legendary','Rare','Uncommon','Common']){
  const button=document.createElement('button')
  button.textContent=key
  button.setAttribute('aria-pressed',key==='All')
  button.onclick=()=>{
    for(const child of nav.children)child.setAttribute('aria-pressed',child===button)
    for(const group of main.querySelectorAll('section')){
      const tiles=[...group.querySelectorAll('article button')]
      for(const tile of tiles)tile.hidden=key!=='All'&&tile.dataset.rarity!==key
      group.querySelector('p').textContent=tiles.filter(tile=>!tile.hidden).length+' editions'
    }
  }
  nav.append(button)
}
