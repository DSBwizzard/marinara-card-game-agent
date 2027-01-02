import {scenes,direction} from './art-scenes.js'
import {cards,retired,setOf} from './cards.js'
import {printMaster} from './art.js'

export function needsArt(id){
  return Object.hasOwn(cards,id)&&!retired.has(id)&&cards[id].type!=='Ace'&&!printMaster(id)
}
export function cardIllustration(id){
  const {type,name,legendary}=cards[id]
  return {id,name,type,legendary,set:setOf(id)}
}

// No profile or provider data belongs in a print. Keep the approved visual
// description separate from dialogue, memories, deck contents and game state.
// Optional inspiration for the manual editor only. A directed job bypasses
// these examples and all stock camera, palette and scene defaults.
const media=[
  'Layered, hand-cut paper in peacock blue and brass, long cast shadows',
  'Loose black brush ink and flat scarlet washes, expressive tapered lines',
  'Smudged charcoal on buff paper, torn white highlights and one vermilion accent',
  'Gouache on rough board, opaque blocks of apricot and cool violet',
  'Hand-printed indigo woodcut, ivory hatching and traces of saffron',
  'Painted animation cel with a luminous emerald background, dynamic silhouettes',
  'Stained glass with bold lead contours, light scattered through jewel tones',
  'Delicate watercolor on textured ivory, a few precise pencil lines',
  'Monochrome cyanotype overprinted with delicate gold leaf',
  '1950s lithograph with bold shape design and a sun-faded palette',
  'Lively dry-brush sumi-e, expressive negative space and a vermilion accent',
  'A hand-built miniature in felt and clay, pools of theatrical light',
  'Luminous painterly fantasy illustration, deep ocean blues and coral pink',
  'A graphic novel splash page, two-tone shadows, strong contour work',
  'A dreamy soft chalk pastel with turquoise and mauve shadows',
  'Palette knife oil painting, luminous reflections in brass and midnight blue',
  'Intricate embroidered textile collage in bright wool and silver thread'
]
const views=[
  'Compose from directly overhead, with a strong diagonal.',
  'A low view with a bold object near the lens and the subject beyond it.',
  'A side view with the motion crossing the picture from edge to edge.',
  'Frame the action through a doorway, leaving space to one side.',
  'Use an expressive reflection to reveal a second plane of the scene.',
  'A wide, asymmetrical composition. Show the immediate surroundings.',
  'From behind, lead the eye past a nearby silhouette into the scene.',
  'Dramatic close detail, with the main subject breaking the silhouette of the background.',
  'A straight-on view with strong, almost theatrical symmetry.'
]
const venues={club:'a quiet card club',hearts:'a warm street café',vesper:'an Art Deco casino',diamond:'a grand resort hotel'}
export const themes={
  'Grand Opening':'The Vesper, a glamorous Art Deco casino on opening night.',
  'First Message':'A world inside a living story, where creative tools work like magic.',
  'Professor Mari':'A playful character-driven adventure in a bustling city of card players.'
}
const negativePrompt='text, numbers, logos, typography, watermarks, trading card frame, border, UI, repeated poses, extra limbs, malformed hands'
export function localIllustration(id,{name,appearance,home}){
  const venue=Object.hasOwn(venues,home)?venues[home]:venues.club
  return {id,type:'Character',name,appearance:appearance?.slice(0,3500),venue}
}
export function artBrief(item,variation=0,brief){
  const {id,type,name,set,appearance}=item
  if(!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(id)||!['Character','Equipment','Utility'].includes(type)||
    typeof name!=='string'||!name.trim()||!Number.isSafeInteger(variation)||variation<0)throw Error('Invalid art subject')
  const alt=item.alternate===true
  const subject=type==='Character'?'Character in action':type==='Utility'?'A single decisive moment':'One striking object in use'
  const label=subject+' — '+name.trim()+'.'
  const base={id,name,set,type,alternate:alt,legendary:!!item.legendary}
  if(brief){
    const description=[label,appearance?.trim(),brief.scene,brief.composition,brief.medium,brief.palette,brief.lighting]
      .filter(Boolean).map(line=>/[.!?]$/.test(line)?line:line+'.').join(' ')
    return {...base,style:brief.medium,description,crop:36}
  }
  const [medium,camera,crop]=direction[id]||[]
  const version=variation+(alt?1:0)
  const style=item.medium||(version?media[(version-1)%media.length]:medium)||''
  const scene=alt?item.alternateScene:item.scene||scenes[id]||(item.venue?'At '+item.venue+'.':'')
  if(alt&&(!scene?.trim()||scene.trim()===(item.scene||scenes[id])?.trim()))throw Error('Alternate artwork needs a different scene')
  const shot=item.view||(version?views[(version-1)%views.length]:camera)
  const moment=[label,appearance?.trim(),scene,shot].filter(Boolean).join(' ')
  const description=[style&&style+'.',themes[set],moment].filter(Boolean).join(' ')
  return {...base,style,description,moment,crop:item.crop??(version?36:crop??36)}
}
const composition='Keep the essential action legible in the upper middle. Let the lower third fall away into simpler shapes.'
const placement=['Upper left','Upper right','Lower left','Lower right']
export function planArt(items,{group=false,variation=0,directions}={}){
  if(directions&&items.some(item=>!directions.has(item.id)))throw Error('Incomplete art direction')
  const briefs=items.map(item=>artBrief(item,variation,directions?.get(item.id)))
  if(new Set(briefs.map(b=>b.id)).size!==briefs.length)throw Error('Duplicate illustration')
  const requests=[],groups=new Map()
  function job(parts){
    const sheet=parts.length===4
    // Only a manually chosen offline sheet uses the example materials.
    if(sheet&&!directions){
      const used=new Set()
      for(const part of parts){
        if(!part.style||used.has(part.style))part.style=media.find(style=>!used.has(style))
        used.add(part.style)
        part.description=part.style+'. '+part.moment
      }
    }
    const layout=sheet?[
      'Tall vertical canvas, width 5 height 7, portrait orientation. Fill it with four unrelated vertical 5:7 paintings by four different artists, arranged in two columns and two rows. Split at exactly 50% width and 50% height. Full bleed to every edge, zero margins or gutters.',
      'Different locations, horizons, angles, colors and techniques. Nothing repeats or crosses the boundaries. '+composition,
      parts[0].type==='Equipment'?'Isolate each object in its own environment. Omit people, observers and crowds.':''
    ].filter(Boolean).join(' '):
      'One continuous portrait illustration, full bleed, vertical 5:7. One scene only.'
    const prompt=[layout,...parts.map((b,i)=>sheet?placement[i]+'. '+b.description:b.description+' '+composition),
      'Pure artwork. Omit all lettering, watermarks, symbols of a user interface, frames and borders.'].join('\n')
    requests.push({parts,prompt,negativePrompt,width:sheet?1088:832,height:sheet?1536:1216})
  }
  for(const b of briefs){
    if(!group||b.legendary||b.type==='Character'||b.alternate){job([b]);continue}
    const key=JSON.stringify([b.set,b.type])
    if(!groups.has(key))groups.set(key,[])
    const pending=groups.get(key)
    pending.push(b)
    if(pending.length===4)job(pending.splice(0))
  }
  for(const rest of groups.values())for(const part of rest)job([part])
  return requests
}

// Only an explicit UI action reaches this boundary. A preview checks the
// Engine's illustration route and prompt ID before a single submission.
export async function requestIllustration(job,connectionId,signal,engine){
  const {parts,width,height,negativePrompt}=job,prompt=job.prompt.trim()
  if(!connectionId||!prompt||prompt.length>6000||![1,4].includes(parts.length))throw Error('Invalid art request')
  const path='characters/avatar-generation'
  const name='aces-high-'+parts.map(b=>b.set?b.id.toLowerCase():'guest').join('-')
  const body={connectionId,purpose:'cover',name,width,height,appearance:prompt}
  signal.throwIfAborted()
  const {items}=await engine(path+'/preview',signal,body)
  signal.throwIfAborted()
  const item=items?.[0]
  if(items?.length!==1||item?.kind!=='illustration'||item.id!=='cover:'+name||
    !(item.width>0&&item.height>item.width))throw Error('Unexpected illustration preview')
  const result=await engine(path,signal,{...body,promptOverrides:[{id:item.id,prompt,negativePrompt}]})
  signal.throwIfAborted()
  const image=result?.image
  if(typeof image!=='string'||!/^data:image\/(png|jpeg|webp);base64,/i.test(image))throw Error('Invalid illustration')
  const data=image.slice(image.indexOf(',')+1)
  if(!data||/[^a-z0-9+/=]/i.test(data)||/=[^=]/.test(data)||data.endsWith('==='))throw Error('Invalid illustration')
  return image
}
