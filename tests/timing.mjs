import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const {page,course,done}=await practice({size:[800,450],hook:`advanceThrough,get stamp(){return steppedTo},
 mute(){sound.ctx={state:'running',resume:async()=>{},suspend:async()=>{}};sound.engine={cue(){},mix(){},open(){},close(){}}}`})
try{
 await course(0)
 const result=await page.evaluate(()=>{
   qa.mute()
   driver.advance(1800)
   const keys=driver.logs
   const replay=hz=>{
     const tick=1/120,base=qa.stamp
     // Replays run faster than wall time. Keep both browser clocks on the simulated timeline.
     let wall=base
     Object.defineProperty(performance,'now',{configurable:true,value:()=>wall})
     qa.startCourse(0)
     const actual=[]
     let j=0,prev=0,frame=0,peak=0
     while(qa.v.state==='play'&&prev<15){
       // Vary frame intervals, send inputs between frames on the same timeline.
       // An interval may straddle a step boundary by a few tenths of a ms.
       const now=(++frame)/hz+.00083*Math.sin(frame*.79)
       while(keys[j]&&keys[j][0]/120+.00039*Math.sin(keys[j][0]*3)<=now){
          const [t,code,down]=keys[j++]
          const timeStamp=base+1000*t/120+.39*Math.sin(t*3)
          wall=timeStamp+.05
          qa.keyboard({type:down?'keydown':'keyup',code,isTrusted:true,timeStamp,preventDefault(){}})
          actual.push([t,Math.round(qa.v.time*120)])
       }
       wall=base+1000*now
       qa.advanceThrough(wall)
       prev=now
       if(qa.v.state==='play')peak=Math.max(peak,Math.abs(now-qa.v.time))
     }
     for(let k of ['Space','KeyA','KeyD','KeyW'])input(k,false)
     const ok=qa.v.state==='end'&&qa.next===1
     delete performance.now
     return {hz,worstTickError:peak/tick,realigned:actual.filter(([a,b])=>a!==b).length,actual:actual.length,win:ok}
   }
   return [30,45,60,75,90,100,120,144,165,240].map(replay)
 })
 for(let row of result){
   assert.ok(row.worstTickError<=.500001)
   {
     assert.equal(row.realigned,0,row.hz+' Hz')
     assert.equal(row.actual,19)
     assert.ok(row.win)
   }
 }
 console.table(result)
 console.log('PASS · max simulation timing error was within half a physics tick')
}finally{await done()}
