import {cards,setOf} from './cards.js'
import {planArt,localIllustration,requestIllustration,needsArt,cardIllustration} from './illustrations.js'
import {directionRequest,readDirections} from './art-director.js'
import {engine,generate} from './marinara.js'
import {escape} from './binder.js'

// Keep images out of the game save and out of character definitions. A
// proof belongs to this tab until its owner downloads it or closes the tab.
export function artStudio(host,button){
  const proofs=new Map(),plans=new Map(),history=[]
  let pending
  function cancel(){
    pending?.abort()
    pending=null
  }
  function clear(){
    cancel()
    for(const [id,proof] of proofs){
      URL.revokeObjectURL(proof.url)
      host.root.style.removeProperty('--study-'+id)
      host.root.style.removeProperty('--study-crop-'+id)
    }
    proofs.clear()
    plans.clear()
    history.length=0
  }
  function open(id,newSketch=false){
    const local=Object.hasOwn(host.progress.life.locals,id)&&host.progress.life.locals[id]
    if(!local&&!(host.collection.free&&needsArt(id)))return
    const item=local?localIllustration(id,local):cardIllustration(id)
    const t=host.copy
    const page=document.createElement('section')
    page.className='artStudio'
    let variation=0,group=false,job,current=id,plan
    const others=local?[]:Object.keys(cards)
      .filter(k=>needsArt(k)&&k!==id&&!proofs.has(k)&&!plans.has(k)&&cards[k].type===item.type&&setOf(k)===item.set)
      .slice(0,3)
    const title=name=>'<h2>'+escape(name)+'</h2>'
    const check=(key,label,on=false)=>'<label><input name="'+key+'" type="checkbox" '+(on?'checked':'')+'> '+label+'</label>'
    function start(){
      page.innerHTML=title(item.name)+
        (others.length?check('batch',t.artTogether+' '+others.map(k=>escape(cards[k].name)).join(', ')):'')+
        (local?'<details class="artGuest"><summary>'+t.artDetails+'</summary><p>'+escape(item.appearance||'')+'</p>'+
          '<label>'+t.artPersonality+'<textarea name="personality"></textarea></label></details>':'')+
        '<div class="artBar">'+button('manualArt',t.artManual,'link')+button('directArt',t.artDirect,'gold')+'</div>'+
        '<small role="status">'+(local?t.artPrivate+' ':'')+t.artPlanNotice+'</small>'
      if(local)page.querySelector('textarea').value=local.voice||''
    }
    async function direct(){
      const list=[item]
      if(page.querySelector('[name=batch]')?.checked)list.push(...others.map(cardIllustration))
      const personality=page.querySelector('[name=personality]')?.value.trim()
      if(personality)list[0]={...item,personality}
      const request=directionRequest(list,history)
      await withModel('chat',async(connection,signal,alive)=>{
        const response=await generate(connection,request,signal)
        if(!alive())return
        const directions=readDirections(list,response)
        const batch={list:[item,...list.slice(1)],directions,edits:new Map()}
        for(const {id:k,set} of list){
          plans.set(k,batch)
          history.push({id:k,set,brief:directions.get(k),order:(history.at(-1)?.order??0)+1})
        }
        history.splice(0,Math.max(0,history.length-32))
        plan=batch
        compose()
      })
    }
    function compose(){
      const active=current===id?item:cardIllustration(current)
      const batch=plan?plan.list.filter(b=>plans.get(b.id)===plan):[item,...others.map(cardIllustration)]
      const sheet=batch.length===4&&batch.every(b=>b.type!=='Character'&&!b.legendary&&!b.alternate&&!proofs.has(b.id))
      if(!sheet)group=false
      job=planArt(group?batch:[active],{group,variation,directions:plan?.directions})[0]
      const tabs=plan&&batch.length>1&&!group
      page.innerHTML=(tabs?'<select aria-label="'+t.artPrompt+'">'+batch.map(b=>'<option value="'+b.id+'" '+
        (b.id===current?'selected':'')+'>'+escape(b.name)+'</option>').join('')+'</select>':title(active.name))+
        (sheet?check('sheet',t.artSheet,group):'')+
        '<textarea aria-label="'+t.artPrompt+'" maxlength="6000" spellcheck="false"></textarea>'+
        '<div class="artBar">'+(plan?button('redraftArt '+current,t.artReplan,'link'):button('varyArt',t.artVariation,'link'))+
        button('chooseArtist',t.artGenerate,'gold')+'</div><small role="status">'+t.artNotice+'</small>'
      const draft=page.querySelector('textarea')
      const key=group?'sheet':current
      draft.value=plan?.edits.get(key)??job.prompt
      if(plan)draft.addEventListener('input',()=>plan.edits.set(key,draft.value))
      page.querySelector('input')?.addEventListener('change',e=>{group=e.target.checked;compose()})
      page.querySelector('select')?.addEventListener('change',e=>{current=e.target.value;compose()})
    }
    function show(which){
      const proof=proofs.get(which)
      page.innerHTML='<h2>'+escape(proof.name)+'</h2>'+
        (local?'<img alt="">':'<div class="proofs">'+host.print(which,false)+host.print(which,true)+'</div>')+
        (local?'':'<label class="artCrop">'+t.artCrop+'<input type="range" min="0" max="100" value="'+proof.crop+'"></label>')+
        (proof.keys.length>1?'<nav>'+proof.keys.map(k=>button('proof '+k,escape(cards[k].name),k===which?'gold':'row')).join('')+'</nav>':'')+
        '<div class="artBar">'+button('composeArt '+which,t.artNew,'link')+'<a class="gold">'+t.artDownload+'</a></div>'+
        '<small>'+t.artTemporary+'</small>'
      if(local)page.querySelector('img').src=proof.url
      else page.querySelector('input').addEventListener('input',e=>{
        proof.crop=e.target.valueAsNumber
        host.root.style.setProperty('--study-crop-'+which,proof.crop+'%')
      })
      const a=page.querySelector('a')
      a.href=proof.url
      a.download='aces-high-'+which+'.'+proof.extension
    }
    async function withModel(kind,run){
      if(pending)return
      const planning=kind==='chat'
      const note=page.querySelector('small')
      const controls=page.querySelectorAll('button,input,textarea,select')
      const task=pending=new AbortController()
      const alive=()=>task===pending&&host.isConnected&&host.dialog.open&&page.isConnected
      controls.forEach(b=>b.disabled=true)
      try{
        const ui=host.capabilityProps?.ui
        if(!ui?.pickConnection){note.textContent=planning?t.artNoChat:t.artUnavailable;return}
        // Let the Engine's connection picker take focus outside our modal.
        host.dialog.close()
        let selection
        try{
          selection=await ui.pickConnection({kind,title:planning?t.artChooseChat:t.artChoose,includeDefault:false,
            ...(planning&&host.progress.life.connection?{value:host.progress.life.connection}:{})})
        }finally{
          if(task===pending&&host.isConnected&&page.isConnected&&!host.dialog.open)host.dialog.showModal()
        }
        if(!alive()||selection?.status!=='selected'||!selection.value)return
        note.textContent=planning?t.artPlanning:t.artWaiting
        await run(selection.value,task.signal,alive)
      }catch{
        if(alive())note.textContent=planning?t.artPlanError:t.artError
      }finally{
        if(pending===task)pending=null
        controls.forEach(b=>b.disabled=false)
      }
    }
    async function submit(){
      const prompt=page.querySelector('textarea').value.trim()
      if(!prompt)return
      await withModel('image',async(connection,signal,alive)=>{
        const image=await requestIllustration({...job,prompt},connection,signal,engine)
        if(!alive())return
        const pictures=await decodeIllustration(image,job.parts.length)
        if(!alive())return
        const keys=job.parts.map(b=>b.id)
        job.parts.forEach(({id:k,name,crop},i)=>{
          const blob=pictures[i]
          const url=URL.createObjectURL(blob)
          const previous=proofs.get(k)
          proofs.set(k,{url,name,keys,crop,extension:blob.type.split('/')[1]})
          if(previous)URL.revokeObjectURL(previous.url)
          if(!local){
            host.root.style.setProperty('--study-'+k,'url("'+url+'")')
            host.root.style.setProperty('--study-crop-'+k,crop+'%')
          }
        })
        show(current)
      })
    }
    page.addEventListener('click',e=>{
      const b=e.target.closest('button')
      if(!b)return
      e.stopPropagation()
      const [cmd,k]=b.dataset.do.split(' ')
      if(cmd==='manualArt')compose()
      if(cmd==='directArt')direct()
      if(cmd==='redraftArt')open(k,true)
      if(cmd==='chooseArtist')submit()
      if(cmd==='varyArt'){variation++;compose()}
      if(cmd==='composeArt')open(k,true)
      if(cmd==='proof')show(k)
    })
    host.modal('<div class="studioMount"></div>',false,t.artTitle)
    host.dialog.querySelector('.studioMount').append(page)
    if(proofs.has(id)&&!newSketch)show(id)
    else if(!newSketch&&plans.has(id)){
      plan=plans.get(id)
      compose()
    }else start()
  }
  return {open,cancel,clear}
}

// Only explicit 2×2 object/moment sheets need slicing. Preserve a standalone
// portrait byte for byte, including the image format returned by the Engine.
export async function decodeIllustration(image,count){
  const data=atob(image.slice(image.indexOf(',')+1))
  const bytes=new Uint8Array(data.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=data.charCodeAt(i)
  const blob=new Blob([bytes],{type:image.slice(5,image.indexOf(';'))})
  const bitmap=await createImageBitmap(blob)
  try{
    const {width,height}=bitmap
    if(width>=height||width<256||height<352)throw Error('Invalid portrait dimensions')
    if(count===1)return [blob]
    if(count!==4||width<512||height<704)throw Error('Invalid sheet dimensions')
    const canvas=document.createElement('canvas')
    // Drop only the inner seam so a one-pixel shift between panels
    // doesn't put a bright stripe at the edge of a Full Art print.
    canvas.width=Math.floor(width/2)-2
    canvas.height=Math.floor(height/2)-2
    const context=canvas.getContext('2d')
    const parts=[]
    for(let i=0;i<4;i++){
      context.clearRect(0,0,canvas.width,canvas.height)
      context.drawImage(bitmap,-(i%2)*(width-canvas.width),-Math.floor(i/2)*(height-canvas.height))
      parts.push(await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Invalid tile')),'image/png')))
    }
    return parts
  }finally{bitmap.close()}
}
