// Print in reference-space units. Only the illustration is raster artwork.
// Use the host's actual serif metrics so font fallback can change the wrap.
import {packagedMaster as printMaster,prints,tileStyle} from './art.js'
import {cards,setOf,collectorLine} from './cards.js'
import {escape} from './binder.js'

const felt='#063621', red='#750d12'
const paper = '#fff3d6', night = '#0b1734', black = '#0e1110', gold = '#f1b62d'
// Standard prints share a single window. Both the painting and the pinstripes
// use the same geometry in the 1060 × 1484 reference frame.
const inset=57,artTop=166,artHeight=1484*.4,artBottom=artTop+artHeight
const windowStyle=`--art-inset:${inset/1060*100}%;--art-top:${artTop/1484*100}%;--art-height:${artHeight/1484*100}%`
const fonts={
  name:[90,-.85,'italic'], effect:[49,-.6], ability:[70,-.65,'italic'],
  copy:[45,0], attack:[58,-.35], free:[39,0,'italic'],
  flavor:[41,0,'italic'],
  passive:[70,-.65,'italic'],
  label:[35,8], stripe:[60,7], hp:[66,-1,'','Cambria'],
  value:[84,-1,'','Cambria'], collector:[23,2.25,'','Cambria']
}
let context
function typeface(role,size){
  const [,,style='',font='Georgia']=fonts[role]
  const regular=role==='copy'||role==='flavor'
  return `${style} ${regular?400:700} ${size}px ${font},'Times New Roman',serif`
}
function width(value,role,size){
  context??=document.createElement('canvas').getContext('2d')
  context.font=typeface(role,size)
  return context.measureText(value).width+fonts[role][1]*value.length
}
function textAt(value,role,x,y,color,anchor='middle',max=Infinity,size=fonts[role][0]){
  value=String(value)
  if(Number.isFinite(max)){
    const length=width(value,role,size)
    if(length>max){
      const tracking=fonts[role][1]*value.length
      const fit=Math.floor(size*(max-tracking)/(length-tracking))
      if(role==='name')y-=Math.round((size-fit)*.34)
      size=fit
    }
  }
  const cls=role==='copy'?'effect':role==='attack'?'ability':role
  return `<text class="print-${cls}" x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" style="font:${typeface(role,size)};letter-spacing:${fonts[role][1]}px">${escape(value)}</text>`
}

// Prefer a sentence break, then balance the remaining lines without
// shrinking individual words or using card-specific text or line breaks.
function paragraph(text,max,rows,center,role,initial=fonts[role][0]){
  const min=role==='flavor'?initial:1
  for(let size=initial;size>=min;size--){
    const words=text.split(/\s+/)
    const lengths=words.map(word=>width(word,role,size))
    const space=width(' ',role,size)
    if(Math.max(...lengths)>max)continue
    function wrap(limit,breaks){
      const lines=[]
      let line='',used=0
      for(const [i,word] of words.entries()){
        if(line&&(used+space+lengths[i]>limit||breaks?.test(line))){
          lines.push(line)
          line=''
          used=0
        }
        if(line){line+=' ';used+=space}
        line+=word
        used+=lengths[i]
      }
      return [...lines,line]
    }
    let breaks=center?/[.!?]$/:null
    let lines=wrap(max,breaks)
    if(lines.length>rows){
      breaks=null
      lines=wrap(max,breaks)
    }
    if(lines.length>rows)continue
    if(role==='flavor'&&lines.length>1){
      const sentences=wrap(max,/[.!?]$/)
      if(sentences.length===lines.length)return {size,lines:sentences}
    }
    // Balance short final lines without forcing the other rules to wrap.
    if(center||(lines.length>1&&width(lines.at(-1),role,size)<max*.28)){
      const clauses=/[.!?,]$/
      if(center&&wrap(max,clauses).length===lines.length)breaks=clauses
      for(let limit=max;limit>Math.max(...lengths);limit-=12){
        const candidate=wrap(limit,breaks)
        if(candidate.length>lines.length)break
        lines=candidate
      }
    }
    if(role==='copy'&&lines.length===2){
      const note=text.split(/ (?=\()/)
      if(note.length===2&&note.every(s=>width(s,role,size)<=max))lines=note
    }
    return {size,lines}
  }
}
function suit(kind,x,y,scale,circle=true) {
  const shapes = {
    '♦':'M0 -48L36 0L0 48L-36 0Z',
    '☆':'M0 -45L12 -15L45 -14L19 7L28 40L0 22L-28 40L-19 7L-45 -14L-12 -15Z',
    '♥':'M0 40 C-10 26 -43 5 -43 -16 C-43 -42 -14 -52 0 -30 C14 -52 43 -42 43 -16 C43 5 10 26 0 40Z',
    '♠':'M0 -46 C-12 -29 -42 -11 -42 7 C-42 30 -17 34 -5 17 Q-7 33 -20 41 L20 41 Q7 33 5 17 C17 34 42 30 42 7 C42 -11 12 -29 0 -46Z',
    '♣':'M-7 -7 A21 21 0 1 1 7 -7 C27 -19 45 -7 45 10 C45 33 19 40 5 19 Q7 34 18 43 H-18 Q-7 34 -5 19 C-19 40 -45 33 -45 10 C-45 -7 -27 -19 -7 -7Z'
  }
  return `<g transform="translate(${x} ${y}) scale(${scale})">${circle?'<circle r="54" fill="'+paper+'"/>':''}<path transform="scale(${circle ? .85 : .96})" d="${shapes[kind]}" data-pip="${kind}"/></g>`
}
function up(x,y,s) {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M-31 2L0 -25L31 2 M-31 33L0 6L31 33" fill="none" stroke="${paper}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`
}

function artTrim(pad,weight,color){
  return `<rect x="${inset-pad}" y="${artTop-pad}" width="${1060-2*(inset-pad)}" height="${artHeight+2*pad}" rx="${13+pad}" stroke="${color}" stroke-width="${weight}"/>`
}
function frame(gear){
  return `<rect x="8" y="10" width="1044" height="1464" rx="39" stroke="${felt}" stroke-width="7"/>
    ${artTrim(4,10,felt)}${artTrim(2,2.7,'#ca9a39')}
    ${gear?`<path d="M12 137V50Q12 14 49 14H152V137Z M903 14H1010Q1048 14 1048 50V137H903Z" fill="${black}"/>
      <path d="M12 137H1048" stroke="${black}" stroke-width="2"/>
      <path d="M978 134L1047 80M1006 134L1047 102" stroke="${gold}" stroke-width="7"/>`:''}`
}
// Share paint definitions across the album and open reader in this shadow root.
function gradient(id,axis,stops){
  return `<linearGradient id="cards-${id}" ${axis}>${stops.map(([at,color])=>
    `<stop offset="${at}%" stop-color="#${color}"/>`).join('')}</linearGradient>`
}
export const printPaints=`<svg aria-hidden="true" style="position:absolute;width:0;height:0"><defs>
  ${gradient('rim','gradientUnits="userSpaceOnUse" gradientTransform="scale(1060 1484)" x2=".77" y2="1"',[[0,'b2711d'],[10,'ffda62'],[17,'fff2af'],[31,'c98624'],[39,'ffcf68'],[52,'fff0a6'],[66,'cd871b'],[74,'ffcf60'],[92,'fff1a4'],[100,'b56f0b']])}
  ${gradient('ink','y2="14%"',[[0,'070908'],[30,'171a18'],[55,'0d0f10'],[85,'181914'],[100,'090a0a']])}
  ${gradient('foil','y2="18%"',[[0,'ffdc86'],[18,'fff1af'],[38,'f2c05f'],[55,'fff1b2'],[73,'f5c25e'],[94,'ffe899'],[100,'efb74b']])}
</defs></svg>`

function outline(x,y,r){
  return `M${x+r} ${y}H${1060-x-r}q${r} 0 ${r} ${r}V${1484-y-r}q0 ${r} -${r} ${r}H${x+r}q-${r} 0 -${r} -${r}V${y+r}q0 -${r} ${r} -${r}Z`
}
function legendFrame(full){
  if(full){
    const seam='M18 184A31 31 0 0 1 49 153H1011A31 31 0 0 1 1042 184'
    const outer=outline(0,0,47),inner=outline(18,16,30)
    const stripes=outer+outline(5,5,42)+outline(11,10,36)+inner
    return `<g class="print-royal-full">
      <path d="${seam}H1060V0H0V184Z" fill="url(#cards-ink) #101212"/>
      <path d="${outer+inner}" fill="#101412" fill-rule="evenodd"/>
      <path d="${stripes}" fill="url(#cards-rim) #ffc960" fill-rule="evenodd"/>
      <path d="${seam}V324Q1036 211 1036 184A25 25 0 0 0 1011 159H49A25 25 0 0 0 24 184Q24 211 18 324Z" fill="url(#cards-rim) #edba4f"/>
    </g>`
  }
  // Round only the top edge of the ivory panel. The gold piping tapers into
  // the side rails so the rest of the frame and collector line stay clear.
  const seam='M38 181A29 29 0 0 1 67 152H993A29 29 0 0 1 1022 181'
  const rim=outline(0,0,47)+outline(38,18,19)
  const stripes=outline(5,4,43)+outline(11,7,38)+outline(20,11,32)+outline(25,13,28)+outline(32,15,24)+outline(38,18,19)
  return `<g class="print-royal">
    <path d="${seam}H1047V49Q1047 15 1011 15H49Q13 15 13 49V181Z" fill="url(#cards-ink) #101212"/>
    <path fill-rule="evenodd" d="${rim}" fill="url(#cards-rim) #e2af45"/>
    <path fill-rule="evenodd" d="${stripes}" fill="#111412"/>
    <path d="M17 75V1409 M1043 75V1409" stroke="#fff6ba" stroke-width="2.3"/>
    ${artTrim(4,10,felt)}${artTrim(4,5,'#b78224')}${artTrim(2,2.7,'#ca9a39')}
    <path d="${seam}V321Q1017 230 1017 181A24 24 0 0 0 993 157H67A24 24 0 0 0 43 181Q43 230 38 321Z" fill="url(#cards-rim) #edba4f"/>
  </g>`
}
// A Legendary replaces the green bar with gold and a crown.
function titleBar(legendary,y){
  const crown=`<path fill="#ffdb7b" stroke="#c89437" stroke-width="2"
    d="M-23 -12L-10 -2L0 -17L10 -2L23 -12L18 8H-18Z M-17 12H17V15H-17Z"/>`
  return `<g class="print-bar${legendary?' print-legend':''}" transform="translate(530 ${y})">
    <path d="${legendary?'M-200 0H-42M42 0H200':'M-200 0H200'}" stroke="${legendary?'#e8b451':felt}" stroke-width="3"/>
    ${legendary?crown:''}
  </g>`
}

// Give the name the entire width of the painting, even with four suits.
function characterTitle(c,full){
  const compact=full&&!c.legendary
  const y=compact?36:48
  const pips=[...c.suit].map((s,i)=>suit(s,inset+27+68*i,y,.63,false)).join('')
  return (c.legendary?legendFrame(full):'')+titleBar(c.legendary,y)+
    `<g class="print-suits${c.legendary?' onDark':''}">${pips}</g>`+
    textAt(c.hp+' HP','hp',1060-inset,y+21,c.legendary?'#fff1cd':full?black:red,'end',210,compact?60:64)+
    textAt(c.name,'name',530,compact?114:132,c.legendary?'url(#cards-foil) #ffdc86':full?black:felt,'middle',1060-2*inset,compact?64:68)
}
function title(c,full){
  if(c.hp)return characterTitle(c,full)
  const name=c.name
  const gear=c.type==='Equipment'
  const pips=[...c.suit].map((s,i)=>suit(s,(full?68:82)+81*i,full?65:78,.94,full||gear)).join('')
  let end=''
  if(gear)end=full?up(957,53,.91)+'<path d="M969 147L1063 61 M1001 147L1063 90" stroke="'+gold+'" stroke-width="8"/>':up(965,65,.93)
  if(c.type==='Utility')end=`<g transform="translate(962 ${full?67:80}) rotate(-19)">
    <path fill="#930e16" stroke="${paper}" stroke-width="4" d="M-56 -35H56Q56 -24 68 -24V-11A11 11 0 0 0 68 11V24Q56 24 56 35H-56Q-56 24 -68 24V11A11 11 0 0 0 -68 -11V-24Q-56 -24 -56 -35Z"/>
    <rect x="-48" y="-24" width="96" height="48" rx="2" fill="none" stroke="${paper}" stroke-width="3"/>
  </g>`
  const left=159,right=873,size=fonts.name[0]
  const center=Math.min(519, right-Math.min(width(name,'name',size),right-left)/2)
  const available=2*Math.min(center-left,right-center)
  return `<g class="print-suits">${pips}</g>`+
    textAt(name,'name',center,full?91:107,full?paper:felt,'middle',available,size)+end
}

// Flavor is optional. It can use surplus room, but cannot change the size
// or line breaks of any rule, and never leaves a divider on its own.
function flavorBlock(text,room){
  if(!text||room<120)return null
  const lines=paragraph(text,1060-2*inset,3,false,'flavor')?.lines
  if(!lines)return null
  const height=70+lines.length*51
  return height<=room?{lines,height}:null
}
function flavorText(block,top){
  if(!block)return ''
  return `<g transform="translate(0 ${top})">
    <path d="M${inset} 31H${1060-inset}" stroke="#af853b" stroke-width="2"/>
    ${block.lines.map((line,i)=>textAt(line,'flavor',inset,106+i*51,'#5b4328','start')).join('')}
  </g>`
}

// Let long rules borrow space from shorter attacks. Fit the whole block to
// one type scale so a wordy ability never gets its own tiny text.
function actionLayout(c,full){
  const rules=c.rules??(c.passive?[{kind:'Passive',text:c.passive}]:[])
  const entries=[...rules,...c.moves]
  const top=full?(c.legendary?945:970):artBottom+18
  const bottom=full?1431:1437
  const left=full?52:inset,right=1060-left
  const body='copy'
  for(let size=fonts[body][0];size>0;size--){
    const heading=Math.round(size*(full?1.42:1.29)),leading=Math.round(size*(full?1.16:1.25))
    const rows=entries.map(m=>{
      const move=c.moves.includes(m)
      // Only this move's price precedes its name. Wrap long costs in balanced rows.
      const count=m.cost?.length||0
      const bands=Math.max(1,Math.ceil(count/5))
      const columns=Math.max(1,Math.ceil(count/bands))
      const spacing=Math.min(Math.round(size*(full?1.65:1.62)),Math.floor(290/columns))
      const start=move?left+(count?columns*spacing+(full?11:14):width('Free','free',fonts.free[0])+25):left
      const indent=full&&!c.legendary?128:left
      const lines=m.text?paragraph(m.text,right-indent,Infinity,false,body,size).lines:[]
      const costDrop=(bands-1)*spacing
      const height=heading+lines.length*leading+costDrop
      return {m,move,start,indent,lines,height,costDrop,columns,spacing}
    })
    const room=bottom-top-rows.reduce((n,row)=>n+row.height,0)
    const reserved=size*.65*(full?rows.length-1:rows.length)
    if(room<reserved)continue
    const flavor=!full&&flavorBlock(c.flavor,room-reserved)
    const spare=room-(flavor?.height??0)
    const gap=Math.min(spare/rows.length,full?Infinity:leading*1.4)
    // Center the complete group instead of pushing sparse attacks apart.
    const padding=(spare-gap*(rows.length-1))/2
    return {rows,top:top+padding,left,right,body,size,heading,leading,gap,flavor}
  }
}

function actions(c,full){
  const {rows,top,left,right,body,size,heading,leading,gap,flavor}=actionLayout(c,full)
  const ink=full?paper:felt
  let cursor=top
  const rules=rows.map(({m,move,start,indent,lines,height,costDrop,columns,spacing},i)=>{
    const cost=[...m.cost||'']
    const amount=m.amount?m.amount+(m.hits?' ×'+m.hits:m.each?' each':''):''
    const y=Math.round(cursor+heading*.79)
    const boundary=cursor-gap/2
    let divider=''
    if(i&&full)divider=`<path stroke="#f5de9d" stroke-width="3" d="M53 ${boundary}H1007"/>`
    else if(i&&move!==rows[i-1].move)divider=`<path stroke="#b88c41" stroke-width="1.75" d="M${left} ${boundary-4}H${right}"/>`
    cursor+=height+gap
    const role=move?(full?'ability':'attack'):'passive'
    const scale=Math.min(size*.0135,spacing/111)
    const icons=cost.map((s,j)=>suit(s,left+(j%columns+.42)*spacing,
      y-heading*.35+Math.floor(j/columns)*spacing,scale,full)).join('')
    const price=move?(icons||textAt('Free','free',left,y-4,ink,'start',start-left-10)):''
    return divider+(price?`<g class="print-cost">${price}</g>`:'')+
      textAt(m.kind,role,start,y,ink,'start',(amount?828:right)-start,heading)+
      (amount?textAt(amount,'value',full?1009:right,y+2,full?'#ffda60':red,'end',175,Math.round(size*1.71)):'')+
      lines.map((v,j)=>textAt(v,body,indent,y+costDrop+size*1.24+j*leading,full?'#fffaf0':night,'start',right-indent,size)).join('')
  }).join('')
  return rules+flavorText(flavor,cursor-gap)
}

function perforation(full) {
  const paperEdge = '#ffe3a0'
  const dots = Array.from({length:13},(_,k)=>[48+k*24,1012-k*24].map(x=>`<circle cx="${x}" cy="0" r="6.1" fill="#091b24" stroke="${paper}" stroke-width="2.8"/>`).join('')).join('')
  return `<g transform="translate(0 ${full?1012:artBottom+90})">
    <path d="M${full?0:11} -25a25 25 0 0 1 0 50 M${full?1060:1049} -25a25 25 0 0 0 0 50" fill="#041d19" stroke="${paperEdge}" stroke-width="3"/>
    ${dots}
    <path d="M372 -36H688Q690 -18 707 -17V17Q690 18 688 36H372Q370 18 353 17V-17Q370 -18 372 -36Z" fill="#8f0e16" stroke="#611017" stroke-width="6"/>
    <path d="M372 -36H688Q690 -18 707 -17V17Q690 18 688 36H372Q370 18 353 17V-17Q370 -18 372 -36Z" fill="none" stroke="${paperEdge}" stroke-width="3"/>
    ${textAt('UTILITY','label',534,12,paper)}
  </g>`
}
function magstripe(c,full) {
  const start=full?0:12,end=1060-start
  return `<g><rect x="${start}" y="1330" width="${end-start}" height="108" fill="#0b0a0d"/><path stroke="${gold}" stroke-width="5.5" d="M${start} 1337H${end} M${start} 1431H${end}"/>
    ${up(78,1381,.75)}${textAt(c.name.toUpperCase(),'stripe',533.5,1405,paper,'middle',855)}${up(982,1381,.75)}</g>`
}

function effect(c,full){
  const ticket=c.type==='Utility'
  const body='copy'
  const max=full?745:1060-2*inset
  const {lines,size}=paragraph(c.text,max,full?4:6,full,body,full?fonts.effect[0]:fonts.copy[0])
  const leading=full?Math.min(66,Math.floor((ticket?280:248)/lines.length)):Math.round(size*1.25)
  const flavor=!full&&flavorBlock(c.flavor,(ticket?470:390)-lines.length*leading)
  const middle=full?(ticket?1210:1180):(ticket?1140:1090)-(flavor?.height??0)/2
  const start=middle-(lines.length-1)*leading/2+size*.32
  return (ticket?perforation(full):textAt(c.type.toUpperCase(),'label',534,full?1024:artBottom+102,full?night:felt)+magstripe(c,full))+
    lines.map((line,i)=>textAt(line,body,full?530:inset,start+i*leading,night,full?'middle':'start',max,size)).join('')+
    flavorText(flavor,middle+lines.length*leading/2)
}

export function printFace(c,full=prints[c.key]?.full,art=''){
  const print=prints[c.key]??{standardOnly:true,crop:50}
  if(print.standardOnly)full=false
  const code=collectorLine(c.key)
  const {crop,square,standardCrop=crop,fullWindow}=print
  const wide=full&&fullWindow
  const master=printMaster(c.key)
  const y=full?(fullWindow?.y??crop)+'%':master?standardCrop+'%':`var(--study-crop-${c.key},${standardCrop}%)`
  const framing=wide?`--art-width:${wide.width??100}%;--underlay:${wide.underlay??152}%;`:''
  const [codeX,codeY]=!full?[48,1462]:c.legendary?[52,1457]:[36,1469]
  const info=c.moves?[c.hp+' HP',c.passive,...c.moves.map(m=>
    [m.cost||'Free',m.kind,m.amount,m.hits?'×'+m.hits:m.each?'each':'',m.text].filter(Boolean).join(' ')
  )].filter(Boolean).join('. '):c.text
  const label=[c.name,c.suit,c.legendary?'Legendary '+c.type:c.type,info,c.flavor,code].filter(Boolean).join(' · ')
  return `<span class="printFace ${full?'bleed':'standard'} ${c.type}" data-card="${c.key}" role="img" aria-label="${escape(label)}"
      style="--painting:${art?'none':'var(--'+(master??'study-'+c.key)+')'};--crop:${y};${full?framing:windowStyle}">
    <span class="printArt${wide?' wide':square?' square':''}"${!art&&tileStyle(c.key)?' style="'+tileStyle(c.key)+'"':''}>${art}</span>
    <svg aria-hidden="true" viewBox="0 0 1060 1484" xmlns="http://www.w3.org/2000/svg">
      ${full||c.legendary?'':frame(c.type==='Equipment')}
      ${title(c,full)}${c.moves?actions(c,full):effect(c,full)}
      ${textAt(code,'collector',codeX,codeY,full&&c.hp?paper:night,'start')}
    </svg>
  </span>`
}

// The print stays at 5:7. Damage, attachments and counts only live on the table.
function aceChip(key,count,y,radius){
  const kind=cards[key].suit
  const width=count>=10?254:191
  const number=count>1?`<rect x="0" y="-69" width="${radius+width}" height="138" rx="50" fill="#061916" stroke="#ecc076" stroke-width="7"/>
    <text x="${radius+width/2-4}" y="42" text-anchor="middle" fill="#fff7df" style="font:bold 127px Cambria,Georgia,serif">×${count}</text>`:''
  return `<g class="aceChip" data-ace="${escape(key)}" transform="translate(-14 ${y})">${number}
    <g transform="scale(${radius/100})">
      <circle cy="4" r="100" fill="#080d0e" stroke="#070d0d" stroke-width="6"/>
      <circle r="96" data-pip="${kind}" stroke="url(#cards-foil) #ffdc86" stroke-width="6"/>
      <circle r="84" stroke="${paper}" stroke-width="15" stroke-dasharray="28 38" stroke-linecap="butt" transform="rotate(-9)"/>
      <circle r="71" fill="${paper}" stroke="#dcab52" stroke-width="3"/>
      ${suit(kind,0,0,1.29,false)}
    </g>
  </g>`
}
export function activePrint(face,equipment,u,stacks){
  const ratio=u.hp/cards[u.key].hp
  const radius=stacks.length<=2?116:Math.floor(300/stacks.length)
  const chips=stacks.map(([key,count],i)=>aceChip(key,count,
    stacks.length<=2?310+i*242:450+(i-(stacks.length-1)/2)*(radius*2+4),radius)).join('')
  return `<span class="activeStack" aria-hidden="true">
    ${equipment?'<span class="tucked">'+equipment+'</span>':''}${face}
    <svg class="liveStats" viewBox="0 0 1000 1400">
      <rect x="729" y="3" width="252" height="72" rx="20" fill="#091312"/>
      <text x="884" y="16" text-anchor="middle" fill="#fffbef" stroke="#061317" stroke-width="26"
        style="paint-order:stroke fill;font:bold ${u.hp>=100?150:179}px Cambria,Georgia,serif;letter-spacing:-.019em">${u.hp}</text>
      <rect x="745" y="30" width="274" height="40" rx="20" fill="#3e514b" stroke="#061215" stroke-width="9"/>
      <rect x="749" y="34" width="${266*ratio}" height="32" rx="16" fill="${ratio>.35?'#56ebaa':'#ff745f'}"/>
      <g class="aceRail">${chips}</g>
    </svg>
  </span>`
}
