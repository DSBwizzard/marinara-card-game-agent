// Inline playtest portraits for the additional cards. They share the same
// face in the album, on the table and in booster results.
import {artwork} from './art.js'
import {firstMessage,professorMari,rematchSupport} from './sets.js'

const inks=['#263444','#8a3546','#704635','#333452','#344439','#502e42','#304663']
const hair=['#7b4636','#29213a','#d68b36','#34506b','#a8403c','#56426d','#463c31','#dda960','#325951']
const skin=['#f5c497','#bd7355','#f4af83','#995942','#ffd6af']
const suit={'♠':'#36536a','♦':'#bb5928','♣':'#1b70a6','♥':'#ab404f'}
const cuts=[
  'M23 50Q12 13 45 14L75 7L69 18Q86 22 77 54L66 34Q50 44 35 38L29 49Z',
  'M21 64Q9 9 49 12Q86 9 80 68L70 57L68 34L57 37L54 30L51 37H31L27 59Z',
  'M21 52Q2 41 19 32Q14 17 31 19Q36 2 50 14Q66 3 72 21Q88 18 84 34Q97 46 74 53L66 35Q58 41 49 32Q41 40 33 35L28 50Z',
  'M22 61Q15 35 30 23Q47 9 64 20Q86 29 78 55L70 46L61 28Q49 42 27 47Z'
]
const hats=[
  '', '<path d="M13 30Q50 14 87 30Q94 40 72 36L58 29L22 38Z"/>',
  '<path d="M22 30L29 15H71L78 30Z"/><path fill="#fce4aa" d="M16 29H84V35H16Z"/>',
  '<path d="M20 30Q28 2 68 15L81 30Z"/><path fill="#fce4aa" d="M29 23H70V29H29Z"/>',
  '<path d="M74 20Q92 8 90 34L72 30L62 46L57 19Z"/><circle cx="72" cy="27" r="6" fill="#fff0b3"/>'
]
function portrait(i,color){
  const h=hair[i%hair.length],s=skin[i%skin.length],coat=inks[i%inks.length]
  return `<path fill="${h}" d="M21 53Q11 9 53 14Q88 12 81 58L87 80H14Z"/>
    <path fill="${color}" d="M5 108Q4 73 41 72H59Q98 73 96 108Z"/>
    <path fill="${s}" d="M41 66H59V80L50 90L41 80Z"/>
    <path fill="#fff5d3" d="M37 71L50 86L40 94L28 76ZM63 71L50 86L60 94L72 76Z"/>
    <path fill="${coat}" d="M50 83L56 89L53 103H47L44 89Z"/>
    <path fill="${s}" d="M25 45Q13 40 18 54L27 58Q32 73 50 75Q69 73 73 58L82 54Q88 41 75 45Q76 18 49 18Q25 22 25 45Z"/>
    <path fill="${h}" d="${cuts[i%4]}"/><g fill="${color}">${hats[Math.floor(i/4)%5]}</g>
    <path fill="none" d="M33 45Q38 42 42 44M58 44Q63 42 67 45M44 62Q50 ${i%2?70:66} 56 62"/>
    <path stroke-width="4" d="M38 50V53M62 50V53"/>
    ${i%3===0?'<path fill="none" d="M27 47H46V54Q36 63 28 54ZM54 47H73L72 54Q64 63 54 54ZM46 49H54"/>':''}
    <path stroke="#d46e5d" stroke-width="3" d="M31 58H35M65 58H69"/>`
}
const icons={
  springs:'M19 56Q50 63 81 56Q77 79 50 79Q23 79 19 56ZM31 47Q23 41 31 33T31 19M49 47Q41 41 49 33T49 19M67 47Q59 41 67 33T67 19',
  kit:'M23 33H77V72H23ZM39 33V23H61V33M50 42V63M40 52H60',
  power:'M57 18L25 54H46L39 80L75 43H54Z',
  focus:'M51 21A29 29 0 1 0 52 21M51 33A17 17 0 1 0 52 33M50 50L73 27M66 33V23L76 17L74 26L83 25L77 34Z',
  risk:'M50 19L81 73H19ZM50 37V52M50 62V63',
  draw:'M21 33L48 20L68 58L40 72ZM42 27H75V76H42ZM50 43H67M50 52H63M50 61H66',
  shield:'M50 19L77 28L72 57Q69 70 50 81Q31 70 28 57L23 28ZM50 30V67M36 42H64',
  heal:'M50 77Q9 51 22 31Q34 16 50 34Q67 16 78 31Q91 51 50 77ZM50 40V60M40 50H60',
  sweep:'M18 39H67Q88 39 75 24Q64 18 60 29M18 51H73M18 63H62Q79 63 71 76Q63 82 55 72',
  gear:'M20 67L48 40Q46 16 65 21L57 31L68 42L79 33Q84 54 60 54L34 81ZM29 69L31 71',
  swap:'M21 39H75L61 25M75 39L61 51M79 62H25L39 76M25 62L39 50',
  recycle:'M23 51A27 27 0 0 1 72 35L75 21M72 35L57 33M77 49A27 27 0 0 1 28 65L25 79M28 65L43 67',
  bench:'M18 70L50 23L82 70ZM50 23L39 70H61ZM63 18V28M58 23H68',
  mill:'M25 21H75V54H25ZM36 33H64M36 43H57M29 61V72M41 61V79M53 61V69M65 61V76',
  control:'M26 43H74V76H26ZM35 43V34A15 15 0 0 1 65 34V43M50 55V65',
  venom:'M39 22H61M43 22V39L23 68Q19 77 34 77H66Q80 77 77 68L57 39V22M34 55H66M45 65H47M55 59H56'
}
function emblem(c,i,color){
  const icon={P5BU:'springs',P5BG:'kit'}[c.key]||c.themes[0]
  const shape=c.type==='Equipment'?'M50 6L87 25V74L50 94L13 74V25Z':'M50 7A43 43 0 1 0 50.01 7Z'
  return `<path fill="#ffecb7" d="${shape}"/><path fill="none" stroke="${color}" stroke-width="4" d="${icons[icon]}"/>
    <path fill="${inks[i%7]}" d="M43 85L50 77L57 85L50 93Z"/>`
}
export const sketches=Object.fromEntries(Object.values({...firstMessage,...professorMari,...rematchSupport}).flatMap((c,i)=>{
  if(c.role||artwork[c.key])return []
  const color=suit[c.suit[0]]||inks[i%7]
  return [[c.key,`<svg class="sketch" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
    <rect width="100" height="100" fill="${color}"/><circle cx="50" cy="48" r="47" fill="#ffe3a1"/>
    <path d="M0 0L50 50L0 31ZM100 0L50 50L100 31ZM0 69L50 50L0 100ZM100 69L50 50L100 100Z" fill="#daa151"/>
    <g stroke="#282135" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${c.hp?portrait(i,color):emblem(c,i,color)}</g></svg>`]]
}))
