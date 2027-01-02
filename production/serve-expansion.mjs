// Local stand-in for the official static download origin. Only serves
// exported Grand Opening manifests and WebP masters, never the Agent ZIP.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {pilotId} from './expansion.mjs'

const pathPattern=/^\/(current\.json|[0-9a-f]{64}\.(?:webp|json))$/
export function distribution(dir,observe=()=>{}){
  return createServer(async(req,res)=>{
    const path=req.url.slice(1+pilotId.length)
    if(req.method!=='GET'||req.url!=='/'+pilotId+path||!pathPattern.test(path)){
      res.writeHead(404).end()
      return
    }
    try{
      const data=await readFile(join(dir,pilotId,path))
      const status=observe(path,data)||200
      res.writeHead(status,{'content-type':path.endsWith('.webp')?'image/webp':'application/json',
        'cache-control':path==='/current.json'?'no-cache':'private, immutable, max-age=31536000'})
      res.end(status===200?data:undefined)
    }catch{res.writeHead(404).end()}
  })
}
if(import.meta.main){
  distribution((process.env.CARDS_ARTIFACTS||'artifacts/pilot')+'/content').listen(48761,'127.0.0.1',
    ()=>console.log('Local Grand Opening downloads on http://127.0.0.1:48761'))
}
