// Keep the localStorage-only harness away from the distributable host package.
import {execFileSync} from 'node:child_process'
const env={...process.env,CARDS_ARTIFACTS:'artifacts/browser'}
const run=(...args)=>execFileSync(process.execPath,args,{env,stdio:'inherit'})
run('build.mjs','--browser-test')
for(const suite of ['city','boosters','host','browser'])run('tests/'+suite+'.cjs')
