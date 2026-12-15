import {open} from './browser.mjs'
import assert from 'node:assert/strict'
import {rooms,layout,solve} from '../src/wharf.js'
import {fishPlan,flightJumps,flightWait,playerRoute} from './routes.mjs'
const paths=rooms.map((_,i)=>{const m=layout(i);return solve(m,m.start,true)})
const hook='oilCue,onCollar,boarding,get passed(){return passed},get next(){return nextCourse},get stage(){return stage},get records(){return records},still(){frame(last)}'
const {page,shot,done}=await open({hook,size:[1280,720]})
try{
 await page.evaluate(({src,scripts})=>{
   window.setup=i=>window.driver=eval('('+src+')')(i,scripts)
   window.render=()=>qa.still()
 },{src:playerRoute.toString(),scripts:{fishPlan,flightJumps,flightWait,paths}})
 const snapshots=[[548,1000],[620,1790,2950,3510],[693,1196,1850,2578],[850,1960,2678],[1051,1890,3398,6755,7690]]
 for(let i=0;i<5;i++){
   if(process.env.SINGLE!==undefined){
     if(i!==Number(process.env.SINGLE))continue
     await page.evaluate(i=>qa.changeCourse(i),i)
   }
   await page.keyboard.press('Space')
   await page.evaluate(i=>{setup(i)},i)
   if(process.env.PICS)for(const t of snapshots[i]){
     await page.evaluate(t=>driver.advance(t),t)
     await shot('route'+i+'-'+t)
   }
   const report=await page.evaluate(i=>{
     driver.advance(14000);render()
     const {state,selected,time,fish:p}=qa.v,u=qa.stage?.player
     return {i,selected,state,time:+time.toFixed(3),stars:qa.records[selected].bits,events:driver.logs.length,
       pos:u?[u.x,u.y,u.s,u.point,u.dents,u.misses,u.collected]:[p.x,p.y,p.z],
       bill:document.querySelector('#end').textContent}
   },i)
   console.log(JSON.stringify(report))
   assert.equal(report.selected,i)
   assert.equal(report.state,'end')
   assert.equal(report.stars,7)
   if(i===2||i===4)assert.equal(report.pos[5],0)
   if(i===4)assert.equal(report.pos[4],0)
 }
 if(process.env.SINGLE===undefined){
   await page.keyboard.press('Space')
   assert.match(await page.locator('#end').innerText(),/15 \/ 15/)
   await page.keyboard.press('Space')
   assert.equal(await page.evaluate(()=>qa.v.state),'menu')
   await page.reload()
   await page.waitForFunction(()=>!!window.qa,undefined,{polling:60})
   assert.equal(await page.evaluate(()=>qa.v.cleared.size),5)
   assert.deepEqual(await page.evaluate(()=>qa.records.map(r=>r.bits)),[7,7,7,7,7])
   console.log('PASS · 5 / 5 courses, 15 / 15 stars, persisted across reload')
 }
}finally{await done()}
