// Local visual review uses the shipped frame and master files. No game profile.
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const palette=readFileSync('src/table.css','utf8').split('\n').filter(line=>line.includes('[data-pip')).join('\n')
const styles=readFileSync('src/pinstripe.css','utf8')+'\n'+readFileSync('src/illustration-frames.css','utf8')
const script=await build({entryPoints:['sim/full-art-gallery.js'],bundle:true,write:false,minify:true})
writeFileSync('FULL_ART.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><title>Aces High · Full Art collection</title>
<style>
${palette}
${styles}
*{box-sizing:border-box}
body{margin:0;background:#042e25;color:#fff1d0;font:16px/1.4 system-ui,sans-serif}
main{max-width:1610px;margin:auto;padding:clamp(14px,3vw,40px)}
header,section>div,nav{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
header,section>div{justify-content:space-between}
header{border-bottom:1px solid #bf9c56;padding-bottom:20px}
h1,h2{font:italic bold clamp(26px,3.6vw,46px)/1.15 Georgia,serif;margin:0}
h2{font-size:clamp(22px,3vw,33px)}
section{margin:32px 0 52px}
p{margin:5px 0;color:#d9e4d9;font-size:14px}
button{color:inherit;font:inherit;cursor:pointer}
nav button,dialog button{background:#07231e;border:1px solid #b4a36e;border-radius:40px;padding:8px 15px;font-size:14px}
button[aria-pressed=true]{background:#f5d997;color:#0d271f}
button:focus-visible{outline:3px solid #67e3db;outline-offset:3px}
section article{display:grid;gap:22px 18px;margin:18px 0;grid-template-columns:repeat(auto-fit,minmax(min(265px,100%),1fr))}
article button{border:0;padding:0;background:none;text-align:left;min-width:0;max-width:440px}
small{display:flex;justify-content:space-between;padding:8px 3px 0;color:#d8ded8;font-size:13px}
small b{color:#f0cd7e;letter-spacing:.06em}
dialog{width:min(98vw,1000px);border:1px solid #d7bd7f;background:#062a21;border-radius:16px;padding:16px;color:inherit}
dialog::backdrop{background:#041812ed}
dialog div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
figure{margin:0}
figcaption{text-align:center;padding-bottom:8px;color:#ffe3ab}
dialog form{text-align:center;margin-top:14px}
@media(max-width:620px){dialog div{grid-template-columns:1fr}dialog{padding:10px}dialog form{position:sticky;bottom:0}}
</style></head><body>
<main><header><div><h1>Full Art collection</h1><p>371 editions · 30 Legendaries · Select a card to compare both prints.</p></div><nav aria-label="Rarity"></nav></header></main>
<dialog aria-label="Compare editions"><div></div><form method="dialog"><button>Close comparison</button></form></dialog>
<script>${script.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`)
console.log('Open FULL_ART.html next to assets/')
