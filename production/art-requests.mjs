// Emit art briefs only. Keep all player data and provider credentials out.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cards} from '../src/cards.js'
import {inventory} from '../sim/art-inventory.mjs'
import portraitSamples from './portrait-samples.json' with {type:'json'}
import scenes from './scenes.json' with {type:'json'}
const directions=[
  'two-color silkscreen print, strong vermilion and cream shapes, chunky flat shadows, dramatic low angle',
  'hand cut layered paper diorama, intricate painted paper textures, deep hard cast shadows, turquoise and brass',
  'European adventure comic, expressive brush and ink, flat warm colors, dynamic perspective',
  'monochrome charcoal drawing, dramatic light and shadow, a single scarlet accent, textured paper',
  'field journal watercolor on soft ivory paper, delicate pencil detail, loose luminous washes, botanical greens',
  'risograph illustration, overlapping cobalt and magenta inks, halftone shadows, playful angles',
  'stop motion clay miniature, tactile handcrafted props, cinematic flash lighting and soft focused background',
  'vintage sports poster, bold geometric forms and angular speed lines, saturated emerald and golden yellow',
  'woodcut print, carved ivory line work and indigo shadows, richly hatched contours',
  'oil painting on canvas, thick impasto brushwork, reflected neon blue and orange, cinematic chiaroscuro',
  'hand painted gouache, soft matte color blocks, atmospheric depth, rich sunlit apricot and cool violet shadows',
  'stained glass mosaic, rich jewel colors, strong dark outlines and sparkling refracted light',
  '1980s hand painted animation cel, crisp line drawing, expressive shapes, detailed painted background',
  'storybook illustration, soft colored pencil and chalk, subtle grain, dusty rose and warm sage',
  'lavish art nouveau illustration, flowing sinuous shapes, delicate gilded highlights, luminous midnight blue',
  'ink wash painting, expressive dry brush marks, muted grey mist with vivid saffron and green accents'
]
const selected={FG4:11,E2:0,F26:2,F19:3,P5A2:4,P2B2:5,P6AU:6,P4B1:7,F20:8,P2BX:9,P5A1:10,G2:11,F22:12,F24:14,M7:12,M7B:13}
// Put the medium first. Describe the shot itself, keeping crop guides
// and print geometry out of the illustration prompt.
const squareSamples=new Set(['E2','M7','P5A2'])
const media=[
  'graphic screenprint, rough halftone ink, limited palette',
  'papercraft, hand cut cardstock, tactile relief sculpture, detailed paper edges',
  'traditional pen and ink illustration, expressive black contours, painted flat color',
  'traditional media, charcoal drawing, gestural marks and smudged graphite',
  'traditional media, watercolor (medium), colored pencil (medium), visible pigment granulation',
  'hand-printed risograph, visible offset ink dots and overlapping color',
  'stop motion animation, handmade miniature, felt and clay, macro photography, shallow depth of field',
  'vintage sports illustration, graphic lithograph, angular shadows, hand printed inks',
  'traditional woodblock print, carved linework, wood grain, bold relief engraving',
  'traditional media, oil painting (medium), expressive palette knife marks, luminous brushwork',
  'traditional gouache painting, opaque watercolor, atmospheric perspective, brush texture',
  'stained glass mosaic, luminous cut glass, finely patterned leading',
  'hand-painted cel animation, crisp expressive lineart and rich cinematic lighting',
  'traditional media, colored pencil (medium), soft pastel drawing, tactile paper grain',
  'art nouveau, richly detailed gilded illustration, intricate contour lines',
  'traditional sumi-e, expressive ink wash painting, gestural dry brush textures'
]
const emphasis={
  E2:'screenprint, graphic silhouette art, limited palette, rough ink texture, flat cutout shapes, vermilion, warm ivory and deep black, halftone grain',
  M7:'hand-painted cel animation, character illustration, refined expressive lineart, layered cel shading, rich luminous colors, sparkling highlights',
  P5A2:'traditional media, watercolor (medium), wet-on-wet watercolor painting, colored pencil (medium), natural history illustration, granular watercolor pigments bleeding into textured paper, translucent brushstrokes'
}
const avoid={
  E2:'distant figures, empty stage, auditorium seats, wide shot, photorealism, 3d render',
  M7:'split background, short straight hair, child, round glasses, multiple glasses, multiple views, flat lighting',
  P5A2:'anime screencap, cel shading, digital painting, flat colors, thick black outlines, first-person view, white background, blank paper, open book'
}
export function requests(){
  const jobs=[]
  for(const [i,[id,scene]] of Object.entries(scenes).entries()){
    if(!Object.keys(cards).includes(id))continue
    const card=cards[id]
    assert.ok(card&&scene.length>40,id)
    const direction=selected[id]??(i*7+Math.floor(i/16)*3)%directions.length
    const style=directions[direction]
    const subject=card.type==='Equipment'?'object focus, carefully detailed still life':card.type==='Character'?'character focus, expressive gesture':'single vivid scene, clear action'
    const prompt=[emphasis[id]||style,scene,subject,'single continuous illustration, immersive scenery to every edge'].join(', ')
    const negativePrompt=['text, lettering, watermark, signature, logo, typography, cropped head, UI, border, frame, panels, collage, card layout, letterboxed, black bars, white bars, blank margins, split screen, photorealistic nudity, nsfw, gore, malformed hands, low quality',avoid[id]].filter(Boolean).join(', ')
    if(squareSamples.has(id)){
      jobs.push({id,name:card.name,style,prompt,negativePrompt,width:1024,height:1024})
      continue
    }
    const focus=card.type==='Equipment'?'single object in crisp focus, close view, expressive lighting, colorful surroundings, no people':
      card.type==='Character'?'expressive medium close-up, focal point slightly above center, rich atmospheric depth, distinct silhouette':
      'one clear action, dynamic close view, main subject slightly above center, strong silhouette, detailed surroundings'
    const portrait=['DL','F10','F12','F13','F15','D4','C5'].includes(id)?{prompt:scene,negativePrompt}:portraitSamples[id]??{
      prompt:[media[direction],style,scene,focus,'single continuous scene filling the canvas, foreground details, immersive background'].join(', '),
      negativePrompt:negativePrompt+', flat empty background, multi-panel, blank paper, text boxes, cropped face, tiny distant subject'+
        (card.type==='Equipment'?', character portrait, human face, fashion model':'')+
        ([0,1,3,4,5,6,8,9,10,11,13,15].includes(direction)?', anime screencap, cel shading':'')
    }
    jobs.push({id,name:card.name,style,...portrait,width:832,height:1216})
  }
  return jobs
}
if(import.meta.main){
  const jobs=requests()
  const needed=inventory().filter(r=>['Shared role','Sketch','Sprite','Icon'].includes(r.type))
  for(const r of needed)assert.ok(scenes[r.id],r.id)
  const queue=jobs.filter(j=>needed.some(r=>r.id===j.id))
  const priority=['E2','M7','P5A2','F26','M7B','F19','F20','F22','F24']
  const rank=k=>priority.includes(k)?priority.indexOf(k):priority.length
  queue.sort((a,b)=>rank(a.id)-rank(b.id))
  writeFileSync(process.argv[2],JSON.stringify(queue,null,2)+'\n',{flag:'wx'})
  console.log(queue.length,'briefs',new Set(queue.map(j=>j.style)).size,'directions')
}
