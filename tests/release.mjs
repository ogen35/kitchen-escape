// Production replay. Capture button transitions in a *separate* development
// browser. The packaged binaries receive DOM keyboard events and a deterministic
// requestAnimationFrame clock only. No debug symbols, save edits or position hooks.
import {_electron as electron,chromium} from 'playwright-core'
import {mkdtemp,writeFile,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {nightSetup} from './late-route.mjs'
import {practice} from './practice.mjs'

const exe=resolve(process.env.TEST_ROOT||'dist/KitchenEscape','KitchenEscape.exe')
const web=pathToFileURL(resolve(process.env.TEST_WEB||'dist/KitchenEscape.html')).href
const tape=[],night=[]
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
  for(let i=0;i<5;i++){
    await nightSetup(page,i)
    night.push(await page.evaluate(()=>{
      driver.advance(14500)
      if(qa.v.state!=='end'||qa.next!=='menu')throw Error('night route did not finish')
      return {steps:driver.index,events:driver.logs}
    }))
  }
  await writeFile('.cache/late-input.json',JSON.stringify(night))
 }finally{await done()}
}
const profile=await mkdtemp(resolve('.cache/通关回放-'))
const network=[],errors=[]
async function test(page,label,app){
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
 async function replay(i,recording,label){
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
 for(const [i,entry] of tape.entries())await replay(i,entry,label)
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
 await page.evaluate(async()=>{await document.fonts.ready;advanceClock(0)})
 for(const [i,entry] of night.entries()){
   await page.evaluate(i=>{if(i)tapKey('KeyD');tapKey('KeyE');advanceClock(0)},i)
   assert.match(await page.locator('#end').innerText(),/夜宵加单/)
   await replay(i,entry,label+'-night')
   if(i===4)assert.match(await page.locator('#end').innerText(),/夜宵满星/)
   await page.evaluate(()=>{tapKey('Space');advanceClock(0)})
   assert.equal(await page.locator('#menu').isVisible(),true)
 }
 const bills=await page.evaluate(()=>JSON.parse(localStorage.getItem('jinri-guqing.supper.v1')))
 assert.deepEqual(bills.map(v=>v.bits),[7,7,7,7,7])
 assert.deepEqual(bills.map(v=>v.wins),[1,1,1,1,1])
 const original=await page.evaluate(()=>JSON.parse(localStorage.getItem('jinri-guqing.profile.v2')).records.map(i=>i.bits))
 assert.deepEqual(original,bits)
 console.log('PASS · '+label+' 5 night orders, another 15/15 stars, original save preserved')
 if(app){
   // Only the OS choice of Cancel / target is stubbed. The photo, PNG,
   // preload bridge, validation, file I/O and response all run in production.
   const path=resolve(profile,'金海留影 测试.png')
   await app.evaluate(({dialog},path)=>{
     let calls=0
     dialog.showSaveDialog=async(_,settings)=>{
       if(!settings.defaultPath.endsWith('.png'))throw Error('missing default')
       return ++calls===1?{canceled:true}:{canceled:false,filePath:path}
     }
   },path)
   await page.evaluate(()=>{tapKey('KeyC');advanceClock(5)})
   await page.locator('#album .saveCard').waitFor({timeout:5000})
   await page.evaluate(()=>tapKey('KeyH'))
   await page.waitForFunction(()=>!document.querySelector('#album').innerText.includes('正在洗印'),null,{polling:50,timeout:8000})
   await assert.rejects(readFile(path),{code:'ENOENT'})
   await page.evaluate(()=>tapKey('KeyH'))
   await page.waitForFunction(()=>document.querySelector('#album').innerText.includes('照片已保存'),null,{polling:50,timeout:8000})
   const photo=await readFile(path)
   assert.equal(photo.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
   assert.deepEqual([photo.readUInt32BE(16),photo.readUInt32BE(20)],[1600,1200])
   console.log('PASS · native album · cancel, print, 1600x1200 PNG',photo.length,'bytes')
 }
 await page.reload()
 await page.locator('#relayKey').waitFor({timeout:12000})
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('jinri-guqing.supper.v1'))),bills)
 assert.deepEqual(errors,[])
 assert.deepEqual(network,[])
}
if(!process.env.FILE_ONLY){
 const app=await electron.launch({executablePath:exe,args:['--user-data-dir='+profile,'--disable-background-networking'],timeout:20000})
 try{
   const win=await app.firstWindow()
   await win.locator('.dish').first().waitFor({timeout:18000})
   await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setContentSize(960,540))
   await test(win,'native',app)
 }finally{await app.close()}
}
if(!process.env.NATIVE_ONLY){
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-gpu','--enable-unsafe-swiftshader']})
 try{
   await test(await browser.newPage({viewport:{width:960,height:540}}),'file')
 }finally{await browser.close()}
}
