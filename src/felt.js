import {cards} from './cards.js'

const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function backEngraving(){
 return '<svg class="carve" viewBox="0 0 100 140" fill="none" stroke="currentColor" stroke-width=".65">'+
 '<rect x="5" y="5" width="90" height="130" rx="3"/><rect x="7.3" y="7.3" width="85.4" height="125.4" rx="1"/>'+
 times(2,i=>'<g transform="rotate('+i*180+',50,70)">'+times(2,j=>'<g transform="'+(j?'translate(100 0) scale(-1 1)':'')+'"><path d="M9 42V9H42Q35 18 24 24Q18 35 9 42ZM8 55Q22 47 30 32Q36 24 44 29Q51 34 44 39C38 42 34 33 40 33C43 33 43 37 41 37M9 46Q20 43 28 30Q36 18 46 25Q50 27 50 30M16 16L29 12L20 20L12 29Z M11 59Q28 44 25 29 M25 29Q21 21 30 24T46 21 M14 67Q20 60 16 55C9 48 2 65 14 67ZM50 10Q35 12 33 22M31 22Q27 15 16 23"/><path d="M50 11L55 17L50 23L45 17Z" fill="currentColor"/></g>')+'</g>')+
 '<g transform="translate(50,70)">'+times(20,i=>'<ellipse rx="8" ry="32" transform="rotate('+i*9+')"/>')+'<circle r="21" fill="var(--bk)"/><circle r="18"/><path fill="currentColor" stroke="none" d="M0 -14 C-2 -9 -12 -3 -12 3 C-12 10 -5 11 -1 6 L-5 13H5L1 6C5 11 12 10 12 3C12 -3 2 -9 0 -14"/></g></svg>'
}
export const back='<div class="feltBack" aria-hidden="true">'+backEngraving()+'</div>'


export function ace(k){
  const pip=cards[k].suit
  const corner='<i>A<br>'+pip+'</i>'
  return '<span class="feltAce" role="img" aria-label="'+cards[k].name+'" data-card="'+k+'" data-pip="'+pip+'">'+corner+'<strong>'+pip+'</strong>'+corner+'</span>'
}

// Read the finished print in SVG units so hit areas follow the actual wrapping
// of both editions, including passives, multi-line effects and long Ace costs.
export function printedRows(face){
  const rows=[]
  let n=0
  for(const text of face.querySelectorAll('.print-passive,.print-ability,.print-effect')){
    const {y,height}=text.getBBox()
    if(text.matches('.print-effect')){
      if(rows.length)rows.at(-1).bottom=y+height
    }else rows.push({name:text.textContent,n:text.matches('.print-ability')?n++:null,top:y,bottom:y+height,title:y+height/2})
  }
  const frame=face.querySelector(':scope > svg').viewBox.baseVal
  return rows.map(({name,n,top,bottom,title},i)=>{
    const start=i?(rows[i-1].bottom+top)/2:top-24
    const end=i+1<rows.length?(bottom+rows[i+1].top)/2:bottom+24
    // Anchor to the bottom so a minimum touch height on short screens can
    // grow up into the gap without shifting the arrow away from the title.
    return {name,n,bottom:100*(frame.height-end)/frame.height,
      height:100*(end-start)/frame.height,marker:100*(end-title)/frame.width}
  })
}

// Move the paper, keeping the exposed slice of each card tappable.
export function fan(n,render){
  return times(n,i=>{
    const d=i-(n-1)/2
    return render(i,'style="--n:'+d+';--a:'+(d*d)+'"')
  })
}
