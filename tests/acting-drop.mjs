// Regression for the non-jumping sprinkler exit. Walk to the prep table,
// wait, then charge (ordinary) or keep walking with both companions (night).
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {out} from './browser.mjs'
import {practice} from './practice.mjs'
import {shrimpNightRoute} from './acting-night-route.mjs'

const {page,course,done,shot}=await practice({size:[1024,576],hook:'V,island,',
 storage:{'jinri-guqing.cleared.v1':[0,1,2,3,4]}})
const results={}
try{
 for(const mode of ['walk-jump','walk-trio']){
  const night=mode==='walk-trio'
  if(!night)await course(1)
  await page.evaluate(({night,route})=>{
   window.tap=k=>{input(k);input(k,false)}
   if(night){
    qa.showMenu();qa.changeCourse(1);render()
    tap('KeyE');tap('Space')
    window.driver=eval('('+route+')')()
    while(!qa.v.run6.flood&&qa.v.state==='play'&&driver.index<3400)forward(driver.index+1)
    input('KeyW',false)
   }else{
    // First attempt is a real miss. Leave the needle unattended, then use
    // the normal checkpoint and tap the visible key cues on the retry.
    const wait=ms=>step(Math.round(ms*.12))
    wait(490);input('Space');wait(4785);input('Space',false)
    wait(1150);input('KeyW');wait(7640);input('KeyW',false)
    for(let i=0;i<480&&!qa.v.run6.slip;i++)step()
    if(!qa.v.run6.slip)throw Error('expected an oil slip before the retry')
    tap('Backspace');input('KeyW')
    for(let i=0;i<2400&&!qa.v.run6.balance?.coast;i++){
     const b=qa.v.run6.balance
     if(b&&i%19===0){
      const key=qa.oilCue(b)
      if(key)tap('Key'+key)
     }
     step()
    }
    wait(1450);input('KeyW',false);wait(2460)
    input('Space');wait(400);input('Space',false);wait(3000)
   }
   if(!qa.v.run6.flood)throw Error('sprinkler did not start')
   render();input('KeyW')
   window.walkRows=[]
   window.advanceWalk=to=>{
    while(walkRows.length<to){
     const index=walkRows.length
     if(!night){
      if(index===221)input('KeyW',false)
      if(index===375)input('Space')
      if(index===501)input('Space',false)
     }
     step();qa.camera(1/120,qa.v.time)
     const {fish:p,cam}=qa.v
     const head=qa.V(p.x,p.y+.016,p.z)
     const view=head.clone().project(cam),eye=cam.position
     const prev=walkRows.at(-1)
     walkRows.push({tick:index+1,actor:[p.x,p.y,p.z],eye:eye.toArray(),
      table:!p.air&&Math.abs(p.y-qa.island[4])<1e-6,
      aim:p.load,horizontal:Math.hypot(eye.x-p.x,eye.z-p.z),
      offset:Math.max(Math.abs(view.x),Math.abs(view.y)),
      step:prev?eye.distanceTo(qa.V(...prev.eye)):0})
    }
   }
  },{night,route:shrimpNightRoute.toString()})
  for(const tick of [176,204,234,264,272,332,375,445,500,535,563,600,639]){
   await page.evaluate(n=>advanceWalk(n),tick)
   await shot(mode+'-'+tick)
  }
  const rows=await page.evaluate(()=>walkRows)
  const table=rows.filter(r=>r.table)
  const stats={
   tableFrames:table.length,
   closestHorizontal:Math.min(...table.map(r=>r.horizontal)),
   peakTableOffset:Math.max(...table.map(r=>r.offset)),
   peakStep:Math.max(...rows.slice(155).map(r=>r.step))
  }
  console.log(mode,stats)
  assert.ok(stats.tableFrames>190)
  assert.ok(stats.closestHorizontal>.112,'overhead snap on the prep table')
  assert.ok(stats.peakTableOffset<.55,'lost the shrimp at the bottom of the frame')
  assert.ok(stats.peakStep<.13,'camera moved more than 13 cm in a single 120 Hz tick')
  if(!night)assert.ok(rows[499].aim>.95)
  assert.equal(rows.at(-1).actor[1],0)
  const prompts=[]
  for(let i=1;i<=3;i++){
   const label=await page.evaluate(()=>{
    for(let n=0;!qa.boarding(qa.v.fish)&&n<1200;n++){step();qa.camera(1/120,qa.v.time)}
    input('KeyW',false);render()
    return document.querySelector('#info').textContent
   })
   assert.ok(label.includes(i+' / 3'),label)
   prompts.push(label)
   if(!night)await shot('cart-hop-'+i)
   await page.evaluate(()=>{tap('Space');step()})
  }
  assert.deepEqual(await page.evaluate(()=>{step(880);return [qa.v.state,qa.v.run6.phase]}),['end','ride'])
  results[mode]={stats,prompts,rows}
 }
 await writeFile(resolve(out,'acting-drop.json'),JSON.stringify(results))
 console.log('PASS · direct sprinkler exits, prep-table framing and all three cart prompts')
}finally{await done()}
