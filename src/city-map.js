// Coordinates follow the approved portrait (390 × 710) and wide (%) artwork.
// Each hotspot has a generous touch rectangle and an independent sign anchor.
const icons={
 news:'<path d="M3 4h15v15a2 2 0 0 0 4 0V8h-4M3 4v15a2 2 0 0 0 2 2h15M6 8h9M6 12h3v5H6zM12 12h3m-3 4h3"/>',
 letter:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
 morning:'<path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 8V2m-3 3 3-3 3 3M6.5 10 4 7.5M17.5 10 20 7.5"/>',
 afternoon:'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.2 2.2m11.6 11.6L20 20m0-16-2.2 2.2M6.2 17.8 4 20"/>',
 evening:'<path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 2v6M9 5l3 3 3-3M6.5 10 4 7.5M17.5 10 20 7.5"/>',
 night:'<path d="M20.8 14.3A9.3 9.3 0 1 1 9.7 3.2a8.4 8.4 0 0 0 11.1 11.1Z"/><path d="M17 2v6m-3-3h6"/>',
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
    ['pickup','pickup',[234,157,156,243,300,254],[65,19,33,39,79,33]],
    ['desk','binder',[0,221,232,425,110,535],[0,20,42,78,24,84]],
    ['practice','workshop',[236,402,154,238,310,514],[62,59,38,39,79,82]]
  ],
  diamond:[
    ['tournament','arena',[129,184,205,206,225,354],[53,28,28,42,68.2,59]],
    ['pickup','pickup',[0,390,210,218,91,530],[3,49,42,47,22,86]]
  ],
  vesper:[
    ['pickup','pickup',[0,222,159,203,90,414],[2,32,36,52,22,76]],
    ['highroller','spade',[15,429,375,244,218,622],[47,26,51,70,75,90]]
  ],
  hearts:[
    ['pickup','pickup',[0,195,153,195,83,390],[4,29,27,34,18.8,59]],
    ['shop','shop',[155,155,235,265,258,382],[32,17,65,48,66,56]],
    ['trades','dust',[232,425,158,254,294,594],[71,65,29,33,80,92]],
    ['workshop','binder',[0,425,232,269,122,620],[4,66,63,34,32,94]]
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
