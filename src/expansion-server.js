import {expansionStore} from './expansion-store.js'

export async function activate({api}){
  const settings=__EXPANSION__
  const store=expansionStore(api.files,settings)
  const root='/sets/'+settings.id
  const json=async work=>{
    try{return Response.json(await work(),{headers:{'cache-control':'no-store'}})}
    catch{return Response.json({error:'Set unavailable'},{status:503})}
  }
  await api.registerRoutes([
    {method:'GET',path:root,handler:()=>json(store.status)},
    {method:'POST',path:root+'/install',bodyLimit:256,handler:request=>json(async()=>{
      const {from}=await request.json()
      if(!Number.isSafeInteger(from)||from<0)throw Error('Invalid revision')
      return store.sync(from)
    })},
    {method:'GET',path:root+'/art/:hash',media:true,
      handler:(request,{params})=>store.serve(request,params.hash)}
  ],{prefix:'/api/cards'})
}
