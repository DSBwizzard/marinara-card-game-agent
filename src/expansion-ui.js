import {engine} from './marinara.js'

// Give each print its normal CSS variable. Nothing about the edition,
// collection, framing or save format depends on where its master lives.
export function expansionUI(host,{id,slots}){
  const route='cards/sets/'+id
  const panel=document.createElement('dialog')
  panel.className='setInstall'
  panel.setAttribute('aria-label','Grand Opening')
  panel.addEventListener('cancel',event=>event.preventDefault())
  host.root.append(panel)
  let revision=0,pending,version
  const names=Object.values(slots).filter(Boolean)
  function show(message,action,close,percent){
    const t=host.copy
    panel.innerHTML='<article><h2>Grand Opening</h2><p role="status"></p>'+
      (percent!=null?'<progress style="width:100%;accent-color:var(--gold)" max="100" value="'+percent+'"></progress>':'')+
      (action?'<button class="gold" type="button">'+action+'</button>':'')+
      (close?'<button class="row" type="button">'+t.close+'</button>':'')+'</article>'
    panel.querySelector('p').textContent=message
    if(!panel.open)panel.showModal()
  }
  function apply(result){
    if(!Number.isSafeInteger(result.revision)||result.revision<1||
      names.some(name=>!/^[a-f0-9]{64}$/.test(result.art?.[name])))throw Error('Invalid library')
    for(const name of names)
      host.root.style.setProperty('--'+name,'url("/api/'+route+'/art/'+result.art[name]+'")')
    const initial=!revision
    revision=result.revision
    if(initial){
      host.main.inert=false
      panel.close()
      host.schedule()
    }
  }
  async function refresh(){
    pending?.abort()
    const task=pending=new AbortController()
    const {signal}=task,t=host.copy
    const before=revision
    try{
      if(!before){
        const result=await engine(route,signal)
        if(signal.aborted)return
        if(result.revision){apply(result);return}
      }
      show(before?t.setChecking:t.setInstalling,null,!!before)
      for(;;){
        const result=await engine(route+'/install',signal,{from:before})
        if(signal.aborted)return
        if(!result.pending){
          apply(result)
          if(before)show(before===revision?t.setLatest:t.setUpdated,null,true)
          return
        }
        const percent=Math.floor(100*result.loaded/result.total)
        show(t.setInstalling+' · '+percent+'%',null,!!before,percent)
      }
    }catch{
      if(!signal.aborted)show(before?t.setUpdateError:t.setError,t.retry,!!before)
    }
  }
  panel.addEventListener('click',event=>{
    event.stopPropagation()
    if(event.target.matches('button.gold'))return refresh()
    if(event.target.matches('button.row')){pending?.abort();panel.close()}
  })
  return {
    external:new Set(names.map(name=>name+'.webp')),
    get waiting(){return !!version&&!revision},
    start(next){
      if(!host.isConnected||!next||next===version)return
      version=next
      revision=0
      clearTimeout(host.timer)
      host.main.inert=true
      refresh()
    },
    check:refresh,
    stop(){pending?.abort();panel.close();version=null;host.main.inert=false}
  }
}
