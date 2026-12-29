// Test fixture only. The game and official set registry never import this file.
import {starter} from '../src/decks.js'
export const guest={key:'TestGuest',name:'Test guest',type:'Character',suit:'♠♥',hp:110,lend:true,
  moves:[{kind:'Test attack',cost:'♠☆',amount:20,each:true,effect:'',text:''}]}
export const guestPool={...starter,TestGuest:1,F05:3,P1A1:3,S9:2}
