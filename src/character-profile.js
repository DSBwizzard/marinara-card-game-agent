export const clean=s=>typeof s==='string'?s.trim():''
// Only reviewed dialogue material crosses the model boundary. Never import
// creator notes, chats, prompt overrides, scripts or extension metadata.
export const fields=['description','backstory','appearance','scenario','greetings','examples','lore']
export const takeFields=c=>Object.fromEntries(fields.filter(k=>clean(c[k])).map(k=>[k,clean(c[k])]))
export function reviewedCard(g){
  return {...takeFields(g),personality:g.voice,interests:g.interests}
}
