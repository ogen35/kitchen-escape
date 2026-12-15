// Production replay. Capture button transitions in a *separate* development
// browser. The packaged binaries receive DOM keyboard events and a deterministic
// requestAnimationFrame clock only. No debug symbols, save edits or position hooks.
import {_electron as electron,chromium} from 'playwright-core'
import {mkdtemp,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {practice} from './practice.mjs'

const exe=resolve(process.env.TEST_ROOT||'dist/KitchenEscape','KitchenEscape.exe')
const web=pathToFileURL(resolve(process.env.TEST_WEB||'dist/KitchenEscape.html')).href
const tape=[]
{
 const {course,page,done}=await practice({size:[912,534]})
 try{
  for(let i=0;i<5;i++){
    await course(i)
    tape.push(await page.evaluate(()=>{
      driver.advance(14500)
      if(qa.v.state!=='end'||qa.next===null)throw new Error('invalid recording')
      return {steps:driver.index,events:driver.logs}
    }))
  }
  await writeFile('.cache/input.json',JSON.stringify(tape))
 }finally{await done()}
}
const profile=await mkdtemp(resolve('.cache/通关回放-'))
const network=[],errors=[]
async function test(page,label){
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
 await page.context().setOffline(true)
 await page.addInitScript(()=>{
    let stamp=1000,queue=[],id=0
    Object.defineProperty(performance,'now',{value:()=>stamp})
    window.requestAnimationFrame=cb=>{queue.push(cb);return ++id}
    window.advanceClock=ms=>{
      stamp+=ms
      const callbacks=queue;queue=[]
      for(const fn of callbacks)fn(stamp)
    }
    window.pressKey=(code,down=true)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
    window.tapKey=code=>{pressKey(code);pressKey(code,false)}
 })
 if(label==='file')await page.goto(web)
 else await page.reload()
 await page.locator('.dish').first().waitFor({timeout:20000})
 assert.equal(await page.evaluate(()=>('qa' in window)),false)
 await page.evaluate(async()=>{await document.fonts.ready;advanceClock(0)})
 for(const [i,recording] of tape.entries()){
   const result=await page.evaluate(async({steps,events})=>{
     tapKey('Space')
     const held=new Set()
     for(let t=0,j=0;t<steps;){
       while(events[j]?.[0]===t){
         const [,key,down]=events[j++]
         pressKey(key,down)
         if(down)held.add(key)
         else held.delete(key)
       }
       const next=Math.min(steps,t+11,events[j]?.[0]??Infinity)
       if(next<=t)throw new Error('Unordered input tape')
       advanceClock((next-t)*1000/120+(!t?.001:0))
       t=next
       if(t%176<11)await new Promise(r=>setTimeout(r,0))
     }
     for(const key of held)pressKey(key,false)
     const receipt=document.querySelector('#end')
     return {visible:!receipt.hidden,receipt:receipt.innerText,
       stars:[...receipt.querySelectorAll('.lines span')].map(n=>n.textContent).join(''),
       time:document.querySelector('#watch').textContent}
   },recording)
   if(process.env.PICS||!result.visible||result.stars!=='★★★'){
     await page.waitForTimeout(300)
     await page.screenshot({path:'.cache/release-'+label+'-'+i+'.png'})
   }
   assert.ok(result.visible,JSON.stringify(result))
   assert.equal(result.stars,'★★★',JSON.stringify(result))
   console.log(label,i+1,recording.steps,'ticks',recording.events.length,'key events',result.stars)
 }
 await page.evaluate(()=>{tapKey('Space');advanceClock(0)})
 assert.match(await page.locator('#end').innerText(),/15 \/ 15/)
 await page.evaluate(()=>{tapKey('KeyG');advanceClock(16)})
 assert.ok(await page.locator('#photoHint').isVisible())
 await page.evaluate(()=>{tapKey('Escape');tapKey('Space');advanceClock(0)})
 await page.reload()
 await page.locator('#relayKey').waitFor({timeout:12000})
 assert.equal(await page.locator('.dish .stamp').count(),5)
 const bits=await page.evaluate(()=>JSON.parse(localStorage.getItem('jinri-guqing.profile.v2')).records.map(i=>i.bits))
 assert.deepEqual(bits,[7,7,7,7,7])
 assert.deepEqual(errors,[])
 assert.deepEqual(network,[])
 console.log('PASS · '+label+' 5/5 levels, 15/15 stars, group photo, reload and relay unlock, offline')
}
if(!process.env.FILE_ONLY){
 const app=await electron.launch({executablePath:exe,args:['--user-data-dir='+profile,'--disable-background-networking'],timeout:20000})
 try{
   const win=await app.firstWindow()
   await win.locator('.dish').first().waitFor({timeout:18000})
   await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setContentSize(960,540))
   await test(win,'native')
 }finally{await app.close()}
}
if(!process.env.NATIVE_ONLY){
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-gpu','--enable-unsafe-swiftshader']})
 try{
   await test(await browser.newPage({viewport:{width:960,height:540}}),'file')
 }finally{await browser.close()}
}
