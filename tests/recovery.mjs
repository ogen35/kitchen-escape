// Lose and restore a real browser GL context. Keep the level and current
// puzzle intact without running gameplay while the graphics driver is lost.
import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const {page,course,done}=await practice({size:[960,540],hook:'get lost(){return interrupted}'})
try{
 for(const i of [0,1,2,3,4]){
   await course(i)
   const before=await page.evaluate(i=>{
     driver.advance([522,617,458,1148,1303][i]);render()
     window.ext=qa.v.renderer.getContext().getExtension('WEBGL_lose_context')
     if(!ext)throw Error('WEBGL_lose_context not supported on this machine')
     ext.loseContext()
     return qa.v.time
   },i)
   await page.waitForFunction(()=>qa.lost,undefined,{polling:20,timeout:5000})
   assert.ok(await page.locator('#loading').isVisible())
   await page.keyboard.press('r')
   await page.keyboard.press('Space')
   assert.deepEqual(await page.evaluate(()=>[qa.v.state,qa.v.time]),['pause',before])
   await page.evaluate(()=>ext.restoreContext())
   await page.waitForFunction(()=>!qa.lost,undefined,{polling:30,timeout:6000})
   assert.ok(await page.locator('#loading').isHidden())
   assert.equal(await page.evaluate(()=>{render();return qa.v.state}),'pause')
   await page.keyboard.press('p')
   const r=await page.evaluate(()=>{
      step(5);render()
      const gl=qa.v.renderer.getContext()
      gl.finish()
      return [qa.v.state,qa.v.selected,qa.v.time,gl.getError(),qa.v.renderer.info.render.calls]
   })
   assert.equal(r[0],'play');assert.equal(r[1],i);assert.ok(r[2]>before)
   assert.equal(r[3],0);assert.ok(r[4]>10)
   console.log(i+1,'restored draw calls',r[4])
 }
 console.log('PASS · GPU context loss, in-session recovery, pause and resume')
}finally{await done()}
