// Pack the two approved map orientations and four interiors per orientation.
// Supply a folder containing Wide/ and Portrait/ PNG masters. Keep native pixels.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
const {readFileSync,writeFileSync}=require('node:fs')
const {join}=require('node:path')
async function pack(){
  const browser=await chromium.launch({headless:true})
  try{
    const page=await browser.newPage()
    for(const folder of ['Portrait','Wide'])for(const map of [true,false]){
      const names=map?['city']:['club','diamond','vesper','hearts']
      const urls=names.map(n=>'data:image/png;base64,'+readFileSync(join(process.argv[2],folder,n+'.png')).toString('base64'))
      const data=await page.evaluate(async({urls,wide,map})=>{
        const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
        const [width,height]=wide?[1672,941]:[941,1672]
        const split=wide?width:992
        canvas.width=map?width:split+width
        canvas.height=map?height:height*2
        for(const [i,url] of urls.entries()){
          const image=new Image()
          image.src=url
          await image.decode()
          const club=!map&&!wide&&i===0
          if(image.width!==(club?992:width)||image.height!==(club?1586:height))throw Error('Check the source framing')
          ctx.drawImage(image,i%2?split:0,i>1?height:0)
        }
        return canvas.toDataURL('image/webp',.91).split(',')[1]
      },{urls,wide:folder==='Wide',map})
      const file='assets/city-'+(map?'map':'rooms')+'-'+folder.toLowerCase()+'.webp'
      const bytes=Buffer.from(data,'base64')
      if(bytes.toString('ascii',8,12)!=='WEBP')throw Error('WebP encoder unavailable')
      writeFileSync(file,bytes)
      console.log(file,bytes.length)
    }
  }finally{await browser.close()}
}
pack().catch(error=>{console.error(error);process.exitCode=1})
