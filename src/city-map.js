// Coordinates follow the approved portrait (390 × 710) and wide (%) artwork.
// Each hotspot has a generous touch rectangle and an independent sign anchor.
const icons={
 next:'<path d="M8 4l8 8-8 8"/>',
 collection:'<path d="M7.5 17l-3 1L1 5.5l11-3 .8 2.5"/><rect x="9" y="6.9" width="12" height="15" rx="1.6" transform="rotate(10 15 14.4)"/><path fill="currentColor" stroke="none" d="M15.6 10c.9 2.2 3.1 3.5 2.8 5.1-.4 2-2.5 1.7-3.4.7l.4 2.5-2.6-.5 1.5-2.3c-1.5.8-3.3-.3-2.8-2.1.3-1.2 2.4-1.9 4.1-3.4Z"/>',
 dust:'<g fill="currentColor" stroke="none"><path d="M10 2Q11 12 18.7 13Q11 14 10 23Q8.5 14 1 13Q9 11.5 10 2Z"/><path d="M18 0Q19 5 23 5.7Q19 6.6 18 11Q17 6.6 13 5.7Q17 5 18 0Z"/><path d="M20 14Q20.3 17.4 23 18Q20.3 18.5 20 22Q19 18.5 16 18Q19 17.5 20 14Z"/></g>',
 arena:'<path d="M7 3h10v5c0 4-2 6.5-5 6.5S7 12 7 8zM7 5H3c0 4 1 6.5 5 7m9-7h4c0 4-1 6.5-5 7m-4 3v4m-5 2h10m-8-2h6"/>',
 shop:'<path d="M4.5 10.6V21h15V10.6M5 3h14l3 5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0L5 3ZM9 21v-7h6v7M7 8l1.3-5M12 3v5m5 0-1-5"/>',
 workshop:'<path d="M6 18l-2.4.3L1.5 6l5-.8M8 18.5l-1.5-15 10-.6.3 2"/><rect x="10" y="7" width="11" height="14" rx="1" transform="rotate(12 15 14)"/><path d="m16 11-2.5 2.6 1.5 3.1 2.5-2.6Z" fill="currentColor" stroke-width="1.3"/>',
 spade:'<path stroke="none" fill="currentColor" d="M12 1C9.7 5.3 2.2 8.2 2.2 13.5c0 4.9 5.4 6.4 9 3.2-.4 2.4-1.3 4-3.2 5.3h8c-1.9-1.3-2.8-2.9-3.2-5.3 3.6 3.2 9 1.7 9-3.2C21.8 8.2 14.3 5.3 12 1Z"/>',
 heart:'<path fill="currentColor" stroke="none" d="M12 22 2.7 12C-3 5.2 7-1.4 12 5.4c5-6.8 15-.2 9.3 6.6Z"/>',
 diamond:'<path fill="currentColor" stroke="none" d="M12 1 21 12 12 23 3 12Z"/>',
 binder:'<path d="M12 6v15c-2-2-6-3-10-2V4c4-1 8 0 10 2 2-2 6-3 10-2v15c-4-1-8 0-10 2"/>',
 pickup:'<path d="M10.8 18.2 4 19.5 1.5 6l9-1.8.5 2.4M14 4l8.5 2.2-3.6 14.5-9-2.2Z"/><path d="m16.8 9-2.5 2.3 1.1 3 2.6-2.2Z" fill="currentColor" stroke-width="1.2"/>',
 club:'<path fill="currentColor" stroke="none" d="M8.8 10a5.1 5.1 0 1 1 6.4 0A5.2 5.2 0 1 1 13 17.4Q13.6 21 16.2 23H7.8Q10.3 21 11 17.4A5.2 5.2 0 1 1 8.8 10Z"/>',
}
export const cityIcon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>'
export const locations={
  club:['Mari’s Card Club','club'],
  diamond:['The Grand Diamond','diamond'],
  vesper:['The Vesper','spade'],
  hearts:['Two of Hearts','heart']
}
const scenes={
  city:[
    ['club','club',[0,43,209,169,112,197],[9,5,35,37,26,38.5]],
    ['diamond','diamond',[201,108,189,235,264,307],[56,6,43,42,78,44.5]],
    ['vesper','spade',[0,232,192,258,94,458],[3,43,35,51,21.4,87]],
    ['hearts','heart',[176,445,214,239,276,654],[65,49,32,45,80,88.5]]
  ],
  club:[
    ['pickup','pickup',[247,161,143,173,308,226],[69,35,31,34,82,64.5]],
    ['desk','binder',[3,154,241,369,136,488],[11,15,45,82,43.5,91]],
    ['practice','workshop',[248,407,142,233,330,470],[56,71,41,26,68.5,91]]
  ],
  diamond:[
    ['tournament','arena',[129,184,205,206,225,354],[53,28,28,42,68.2,59]],
    ['pickup','pickup',[0,390,241,218,119,541],[6,50,41,43,22,83]]
  ],
  vesper:[
    ['pickup','pickup',[0,192,193,216,96,366],[4,35,35,45,24,65.5]],
    ['highroller','spade',[105,403,285,270,218,622],[45,20,53,76,65,87.5]]
  ],
  hearts:[
    ['pickup','pickup',[0,201,153,161,80,332],[4,29,27,42,17.9,64]],
    ['shop','shop',[154,155,236,312,236,378],[32,17,58,48,53,53]],
    ['trades','dust',[240,469,150,148,307,584],[71,65,24,33,81.1,93.5]],
    ['workshop','binder',[0,474,239,214,205,662],[18,66,52,34,49,93.5]]
  ]
}
function bounds([x,y,w,h,cx,cy],wide){
  const values={x:x/(wide?1:3.9),y:y/(wide?1:7.1),w:w/(wide?1:3.9),h:h/(wide?1:7.1),sx:(cx-x)*100/w,sy:(cy-y)*100/h}
  return Object.entries(values).map(([key,value])=>'--'+(wide?'w':'p')+key+':'+Number(value.toFixed(3))+'%').join(';')
}
export function signs(room,t){
  return scenes[room].map(([id,icon,portrait,wide])=>{
    const label=locations[id]?.[0]||(id==='highroller'?'The High Roller':t[id])
    const mark=room==='city'?'<span class="token">'+cityIcon(icon)+'</span>':cityIcon(icon)
    const command=locations[id]?'visit '+id:id==='workshop'?'build':id
    return '<button type="button" data-do="'+command+'" data-place="'+id+'" class="landmark" style="'+bounds(portrait,false)+';'+bounds(wide,true)+'"><span class="placard">'+mark+label+'</span></button>'
  }).join('')
}
