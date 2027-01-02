import {campaigns,campaignSession,transaction} from './campaign-sync.js'
import {openProgress,progressKey} from './progress.js'
import {clearLocals} from './visitors.js'
import {messages} from './locale.js'
import {starters} from './decks.js'
import style from './campaign.css'

const prefsKey='marinara.cards.device'
function read(key){
  try{return localStorage.getItem(key)}catch{return null}
}
function device(){
  try{return JSON.parse(read(prefsKey))||{}}catch{return {}}
}
function preferences({stats,toys}){
  try{localStorage.setItem(prefsKey,JSON.stringify({fast:stats.fast,muted:toys.muted}))}catch{}
}

// Run browser saves through the usual migration, replay and deck checks.
// Only copy the normalized record. Leave the browser original untouched.
function copyBrowser(){
  let raw=read(progressKey)
  if(!raw)return null
  try{
    const state=openProgress(()=>({getItem:()=>raw,setItem:(k,v)=>{raw=v}}))
    if(state.problem)return null
    state.write({g:state.game,book:state.book,stats:{...state.stats,fast:false}})
    return state.problem?null:JSON.parse(raw)
  }finally{clearLocals()}
}

const button=(act,label,cls='')=>'<button type="button" data-act="'+act+'" class="'+cls+'">'+label+'</button>'

export function campaignHost(Table){
  return class extends HTMLElement{
    constructor(){
      super()
      this.attachShadow({mode:'open'})
      this.shadowRoot.innerHTML='<style>'+style+'</style><section><main></main></section><dialog></dialog>'
      this.pick=this.shadowRoot.querySelector('main')
      this.warning=this.shadowRoot.querySelector('dialog')
      this.warning.oncancel=e=>e.preventDefault()
      this.shadowRoot.addEventListener('click',e=>{
        const action=e.target.closest('button')?.dataset.act
        if(action)this.run(action)
      })
      this.addEventListener('marinara-capability-props',()=>{
        if(this.table){
          this.table.capabilityProps=this.capabilityProps
          this.table.hostProps()
        }else if(this.slots&&this.view==='list')this.list()
      })
      this.beforeLeave=e=>{
        if(this.session?.dirty){e.preventDefault();e.returnValue=true}
      }
    }
    get copy(){return messages(this.capabilityProps?.localization?.locale??this.lang)}
    connectedCallback(){
      window.addEventListener('beforeunload',this.beforeLeave)
      if(!this.table)this.run('refresh')
      else if(this.session.error)this.status(this.session.error)
    }
    disconnectedCallback(){window.removeEventListener('beforeunload',this.beforeLeave)}
    page(title,body){
      this.pick.parentElement.hidden=false
      this.pick.innerHTML='<h1>'+title+'</h1>'+body
    }
    list(){
      const t=this.copy
      this.view='list'
      this.page(t.campaigns,this.slots.map(({slot,unavailable,updated,starter,wins,duel})=>{
        const label=unavailable?t.noHost:!starter?t.beginCampaign:starter==='pending'?t.chooseStarter:
          (starters[starter]?.title||'Aces High')
        const date=updated&&new Date(updated).toLocaleString(this.copy===messages()?'en':'es',{dateStyle:'short',timeStyle:'short'})
        const info=starter?'<small>'+(duel?t.inDuel:wins+' '+t.wins)+' · '+date+'</small>':''
        return '<div class="slot"><button class="open" data-act="'+(unavailable?'refresh':'open '+slot)+'">'+
          '<i>'+slot+'</i><span>'+label+info+'</span></button>'+
          (unavailable?'':starter||read(progressKey)?'<button aria-label="'+t.optionsSlot+' '+slot+'" data-act="manage '+slot+'">•••</button>':'')+'</div>'
      }).join('')+'<p>'+t.hostNote+'</p>')
    }
    unload(){
      this.warning.close()
      this.warning.replaceChildren()
      this.session?.stop()
      this.table?.binder.disconnect()
      this.table?.remove()
      this.session=this.table=null
      clearLocals()
    }
    status(state){
      const t=this.copy
      const status=this.table?.dialog.querySelector('[data-sync]')
      if(status)status.textContent=t[state]
      if(state==='conflict'||state==='unsaved'){
        clearTimeout(this.table.timer)
        this.warning.innerHTML='<p>'+t[state]+'</p>'+(state==='conflict'?
          button('reload '+this.session.slot,t.reloadSlot)+button('refresh',t.campaigns,'quiet'):
          button('retry',t.retry))
        if(this.isConnected&&!this.warning.open)this.warning.showModal()
      }else if(state==='synced'&&this.warning.open){
        this.warning.close()
        this.table.schedule()
      }
    }
    async open(slot,entry){
      const t=this.copy
      this.page(t.connecting,'')
      const record=await campaigns(slot)
      // Refresh if a different device filled an empty slot or deleted a save.
      if(!record.data&&record.version!==entry?.version||record.data&&entry&&!entry.starter)
        return this.refresh()
      clearLocals()
      const session=campaignSession(slot,record,state=>this.status(state))
      Object.assign(session,{device:device(),preferences,leave:()=>this.run('leave')})
      const table=new Table(session)
      if(table.progress.problem){
        session.stop()
        table.binder.disconnect()
        clearLocals()
        return this.page(t.badSlot,button('refresh',t.campaigns))
      }
      this.session=session
      this.table=table
      table.capabilityProps=this.capabilityProps
      table.lang=this.lang
      table.setAttribute('view','browser')
      this.pick.parentElement.hidden=true
      this.pick.replaceChildren()
      this.shadowRoot.append(table)
    }
    async refresh(){
      this.unload()
      this.page(this.copy.connecting,'')
      this.slots=await campaigns()
      this.list()
    }
    async run(value){
      if(this.busy)return
      this.busy=true
      const [action,slot]=value.split(' '),t=this.copy
      const entry=this.slots?.find(s=>s.slot===slot)
      const title=t.campaign+' '+slot
      const cancel=button('refresh',t.cancel,'quiet')
      this.view=action
      try{
        switch(action){
          case 'refresh':return await this.refresh()
          case 'leave':
            if(await this.session.flush())return await this.refresh()
            return
          case 'retry':return await this.session.retry()
          case 'reload':this.unload();return await this.open(slot)
          case 'open':return await this.open(slot,entry)
          case 'manage':
            return this.page(title,(entry.starter?
              button('download '+slot,t.backupSlot)+button('confirm '+slot,t.eraseSlot,'red'):
              '<p>'+t.copyNotice+'</p>'+button('copy '+slot,t.copyBrowser))+cancel)
          case 'confirm':return this.page(title,'<p>'+t.eraseWarning+'</p>'+button('erase '+slot,t.eraseSlot,'red')+cancel)
          case 'download':{
            const {data}=await campaigns(slot)
            if(!data)return await this.refresh()
            const link=document.createElement('a')
            link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
            link.download='aces-high-'+slot+'.json'
            link.click()
            setTimeout(()=>URL.revokeObjectURL(link.href),30000)
            return
          }
          case 'copy':case 'erase':{
            if(!!entry.starter!==(action==='erase'))return
            const data=action==='copy'?copyBrowser():null
            if(!data&&action==='copy')return this.page(t.badSlot,cancel)
            await campaigns(slot,transaction(entry.version,data))
            return await this.refresh()
          }
        }
      }catch(e){
        if(this.table)return this.status('unsaved')
        this.page(e.status===409?t.conflict:t.noHost,button('refresh',t.retry))
      }finally{this.busy=false}
    }
  }
}
