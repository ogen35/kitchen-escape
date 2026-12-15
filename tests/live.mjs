// Performance observation for a real packaged window using unsynchronised
// player inputs. Never override the game's time, driver, state or save data.
// It is normal to miss jumps when a recording is rounded to display frames.
import {_electron as electron} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdtemp,readFile,writeFile,cp} from 'node:fs/promises'
import assert from 'node:assert/strict'
const tape=JSON.parse(await readFile('.cache/input.json','utf8'))
const profile=await mkdtemp(resolve('.cache/实机帧率-'))
if(process.env.RETURNING){
 assert.match(process.env.RETURNING,/^实机帧率-[A-Za-z0-9]{6}$/)
 await cp(resolve('.cache',process.env.RETURNING,'Local Storage'),resolve(profile,'Local Storage'),{recursive:true})
}
const exe=resolve(process.env.TEST_ROOT||'dist/KitchenEscape','KitchenEscape.exe')
const app=await electron.launch({executablePath:exe,args:['--user-data-dir='+profile,'--disable-background-networking'],timeout:30000})
try{
 const win=await app.firstWindow()
 const errors=[],net=[],stats=[]
 win.on('pageerror',e=>errors.push(e.stack))
 win.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())})
 await win.context().setOffline(true)
 await win.locator('.dish').first().waitFor()
 assert.equal(await win.evaluate(()=>'qa' in window),false)
 await app.evaluate(({BrowserWindow})=>{
   const w=BrowserWindow.getAllWindows()[0]
   w.setContentSize(1600,900);w.center()
 })
 await win.waitForTimeout(490)
 if(process.env.RETURNING)await win.locator('#photoKey').waitFor({timeout:8000})
 for(let [i,recording] of tape.entries()){
   if(process.env.ONLY&&!process.env.ONLY.split(',').includes(String(i)))continue
   await win.locator('#menu').waitFor()
   const idx=await win.locator('.dish.chosen').getAttribute('data-dish')
   if(Number(idx)!==i)await win.locator('[data-dish="'+i+'"]').click()
   await win.waitForTimeout(400)
   const result=await win.evaluate(async({steps,events,i})=>{
     const next=()=>new Promise(r=>requestAnimationFrame(r))
     const press=(code,down=true)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
     const held=new Set()
     const frames=[],trace=[],stalls=[]
     const slip=document.querySelector('#end')
     let start=await next(),last=start,ticks=0,j=0
     press('Space');press('Space',false)
     const info=()=>document.querySelector('#info').textContent
     const hud=()=>document.querySelector('#value').textContent
     const startPress=code=>{if(!held.has(code)){press(code);held.add(code);j++}}
     const release=code=>{if(held.delete(code)){press(code,false);j++}}
     const tap=code=>{startPress(code);release(code)}
     let stage=0,edge=0,hotAt=0,nextCue=0,cue=''
     function respond(){
       // The oil has inertia, so a pre-recorded left/right pattern drifts.
       // Read exactly what the player sees and react to a lit key after 185 ms.
       const now=ticks/120
       if(!stage){startPress('Space');stage=1}
       if(stage===1&&info().startsWith('现在松开')){stage=2;edge=now+.19}
       if(stage===2&&now>=edge){release('Space');startPress('KeyW');stage=3}
       if(stage===3){
         if(!cue&&now>=nextCue&&document.querySelector('#balance:not([hidden]) kbd.need')){
           cue='Key'+document.querySelector('#balance kbd.need').textContent
           nextCue=now+.185
         }
         if(cue&&now>=nextCue){tap(cue);cue='';nextCue=now+.102}
         if(info().startsWith('现在按空格！')){stage=4;hotAt=now+.202}
       }
       if(stage===4&&now>=hotAt){tap('Space');stage=5}
       if(stage===5&&hud().includes('喷淋已启动')){
         release('KeyW');startPress('Space');stage=6;edge=now+.768
       }
       if(stage===6&&now>=edge){release('Space');stage=7}
       if(stage===7&&now>=edge&&info().startsWith('送餐车')){
          tap('Space');edge=now+.265
       }
     }
     while(slip.hidden&&ticks<steps+(i===1?1500:182)){
       const half=frames.length?Math.min(1.8,.06*frames.at(-1)):0
       if(i===1)respond()
       else while(events[j]&&events[j][0]<=ticks+half){
         const [expected,code,down]=events[j++]
         if(i===0)trace.push([expected,Math.round(ticks*1000)/1000,Math.round(ticks),code,down,info(),document.querySelector('#hint').textContent])
         press(code,down)
         if(down)held.add(code);else held.delete(code)
       }
       const now=await next()
       const dt=now-last
       if(dt>40)stalls.push([Math.round(last-start),Math.round(dt)])
       frames.push(dt);last=now
       ticks+=Math.min(100,dt)*.12
       if(now-start>steps/120*1000+16000)throw Error('test interrupted')
     }
     for(const k of held)press(k,false)
     const ms=last-start,n=frames.length
     frames.sort((a,b)=>a-b)
     const round=v=>Math.round(v*10)/10
     return {viewport:[innerWidth,innerHeight],frames:n,duration:round(ms/1000),fps:round(n/(ms/1000)),
       p95:round(frames[Math.floor(n*.95)]),p99:round(frames[Math.floor(n*.99)]),
       slow:frames.filter(dt=>dt>50).length,worst:round(frames[n-1]),
       stalls,trace,keys:j,finished:!slip.hidden,stars:slip.hidden?'':[...slip.querySelectorAll('.lines span')].map(x=>x.textContent).join(''),
       title:(slip.hidden?document.querySelector('#info'):slip.querySelector('h2'))?.textContent}
   },{...recording,i})
   stats.push({stage:i+1,...result})
   console.log(JSON.stringify({...stats.at(-1),trace:undefined}))
   await writeFile(process.env.RESULT||'.cache/live.json',JSON.stringify(stats,null,2))
   await win.waitForTimeout(350)
   if(!result.stars||process.env.PICS)await win.screenshot({path:'.cache/live-end'+i+'.png'})
   for(let n=0;n<2&&!await win.locator('#menu').isVisible();n++)await win.keyboard.press('Escape')
   assert.ok(result.frames>30)
 }
 assert.deepEqual(net,[])
 assert.deepEqual(errors,[])
 await win.keyboard.press('Escape')
 await win.getByText('准备打烊？').waitFor()
 const closed=app.waitForEvent('close',{timeout:11000})
 await win.keyboard.press('Space').catch(()=>{})
 await closed
 if(process.env.REQUIRE_STARS)assert.ok(stats.every(s=>s.stars==='★★★'))
 console.log('Real-time run offline, clean exit · cleared',stats.filter(s=>s.stars.includes('★')).length,'of',stats.length)
}finally{await app.close().catch(()=>{})}
