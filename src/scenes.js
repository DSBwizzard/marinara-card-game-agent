import {guestSprite} from './locals.js'
import {escape} from './binder.js'
import {cards} from './cards.js'

// Five columns, three rows. Variants share their host except for After-Party.
const actors=['M1','M2','M3','M4','M5','M6','M7','M7B','F19','F20','F22','F24','F26','L1']
export function sprite(id){
  const i=actors.indexOf(id)
  return '<span aria-hidden="true" class="speakerSprite" data-actor="'+id+'" style="background-position:'+i%5*25+'% '+Math.floor(i/5)*50+'%"></span>'
}
export function dialogue(id,line,action,local){
  const name=local?local.name:id==='M1'?'Professor Mari':id==='M4'?'Golden Mari':cards[id].name.split(',')[0]
  return '<button type="button" class="encounter" data-do="'+action+'">'+(local?guestSprite(local):sprite(id))+
    '<span class="speech" aria-live="polite"><strong>'+escape(name)+'</strong><span>'+escape(line)+'</span><i aria-hidden="true">›</i></span></button>'
}
