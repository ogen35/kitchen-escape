// Recovery paths for 一盘三虾. Only taps, held controls and the simulation clock
// drive the game. No checkpoint, actor or rescue state is written by the test.
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {practice} from './practice.mjs'
import {out} from './browser.mjs'
import {shrimpNightRoute} from './acting-night-route.mjs'

const {page,done,shot}=await practice({size:[1024,576],storage:{
 'jinri-guqing.cleared.v1':[0,1,2,3,4],
 'jinri-guqing.profile.v2':{options:{muted:true}}
}})
const branches=[]
try{
 const initial=await page.evaluate(src=>{
  window.route=eval('('+src+')')
  window.tap=k=>{input(k);input(k,false)}
  window.releaseKeys=()=>{for(const k of ['KeyA','KeyD','KeyW','Space'])input(k,false)}
  window.programs=()=>qa.v.renderer.info.programs.length
  window.view=()=>{
   const {run6:q,fish:p,state}=qa.v,r=q.rescue
   const rig=qa.level2.root.getObjectByName('shrimp-rescue')
   return {state,checkpoint:qa.passed,stats:r&&[r.saved,r.misses,r.falls],back:!!r?.back,stage:q.phase,
    wet:q.flood,hold:q.balance?.hold||0,slip:!!q.slip,z:p.z,visible:!!rig?.visible}
  }
  qa.showMenu();qa.changeCourse(1);render()
  const before=programs()
  tap('KeyE');tap('Space');render()
  const first=view()
  step(900)
  return {before,first,idle:view()}
 },shrimpNightRoute.toString())
 assert.equal(initial.first.state,'play')
 assert.equal(initial.first.visible,true)
 assert.deepEqual(initial.first.stats,[0,0,0])
 assert.deepEqual(initial.first,initial.idle,'waiting at the entry must not start the oil an inch early')

 // Each miss is forced by keeping the needle near center, the correct strategy
 // on the regular route but intentionally insufficient to operate a latch.
 const scenarios=[
  ['miss-left',262,0],['miss-right',565,1],['skip-back',565,1],
  ['fall-early',220,0],['fall-middle',430,1],['fall-late',725,2],['fall-caught',430,1],
  ['miss-fall',565,1],['brace',295,0],['after-left',322,1],['after-right',674,2],
  ['coast',903,2],['collar',1150,2],['sprinkler',1710,2],['ride',2225,2]
 ]
 for(const [name,index,saved] of scenarios){
  const miss=name.startsWith('miss')||name==='skip-back'
  const fall=name.startsWith('fall')||name==='miss-fall'
  const retry=fall||!miss&&name!=='brace'||name==='skip-back'
  const check=await page.evaluate(({name,index,miss,fall,saved})=>{
   releaseKeys();tap('KeyR');render()
   const start=view(),driver=route()
   driver.advance(index)
   let rollback,held,paused
   if(miss){
    for(let i=0;i<400&&qa.v.run6.balance&&!qa.v.run6.rescue.back&&qa.v.run6.rescue.saved===saved;i++){
     const b=qa.v.run6.balance,k=b.lean+b.velocity*.175
     if(i%16===0&&Math.abs(k)>.28)tap(k>0?'KeyA':'KeyD')
     step()
    }
    rollback=view()
    if(fall)step(91)
   }
   if(fall){
    for(let i=0;i<130&&qa.v.run6.balance;i++){
     if(i%11===0)tap('KeyD')
     step()
    }
    if(name==='fall-caught'){releaseKeys();step(1400)}
   }
   if(name==='brace'){
    const z=view().z
    tap('KeyF');step(19)
    held={before:z,after:view()}
    releaseKeys();tap('KeyP')
    const one=view()
    step(240)
    paused=[one,view()]
    tap('KeyP');step(51)
   }
   releaseKeys();render()
   return {start,rollback,held,paused,before:view()}
  },{name,index,miss,fall,saved})
  assert.deepEqual(check.start.stats,[0,0,0],name+' restart counters')
  if(miss){
   assert.equal(check.rollback.back,true,name+' rewind')
   assert.deepEqual(check.rollback.stats,[saved,1,0],name+' missed exactly one side')
  }
  assert.deepEqual(check.before.stats,[saved,+miss,+fall],name)
  if(name==='fall-caught')assert.equal(check.before.state,'end')
  if(name==='brace'){
   assert.equal(check.held.after.z,check.held.before)
   assert.ok(check.held.after.hold>0)
   assert.equal(check.paused[0].state,'pause')
   assert.deepEqual(...check.paused)
  }
  if(['miss-left','miss-right','brace','fall-caught'].includes(name))await shot('acting-'+name)
  const after=await page.evaluate(({name,retry})=>{
   if(retry)tap(name==='fall-caught'?'Space':'Backspace')
   render()
   return view()
  },{name,retry})
  assert.equal(after.state,'play')
  assert.deepEqual(after.stats,check.before.stats,name+' checkpoint counters')
  assert.equal(after.checkpoint,check.before.checkpoint,name+' lost checkpoint')
  if(retry)assert.ok(!after.back&&!after.slip)
  if(name==='after-left'||name==='after-right')await shot('acting-retry-'+saved)
  const finish=await page.evaluate(()=>{
   const d=route(),events=[]
   while(qa.v.state==='play'&&d.index<3800){
    const n=view().stats[0]
    d.advance(d.index+1)
    if(view().stats[0]!==n)events.push(view().stats[0])
   }
   render()
   const stars=[...document.querySelectorAll('#end .lines span')].map(s=>s.textContent==='★')
   return {ticks:d.index,events,stars,final:view(),next:qa.next,programs:programs()}
  })
  assert.equal(finish.next,'menu',name+' did not escape')
  assert.deepEqual(finish.events,[1,2].slice(saved),name+' duplicated a rescued shrimp')
  assert.deepEqual(finish.final.stats,[2,+miss,+fall],name)
  assert.deepEqual(finish.stars,[true,!miss,!fall],name+' current ticket awards the wrong stars')
  branches.push({name,...check,after,finish})
 }
 const sweep=await page.evaluate(()=>[8,12,16,21,24,28,34,40].map(period=>{
  releaseKeys();tap('KeyR')
  const d=route(period);d.advance(3600)
  return {period,ticks:d.index,stats:view().stats,next:qa.next}
 }))
 for(const row of sweep){
  assert.equal(row.next,'menu','input spacing '+row.period)
  assert.deepEqual(row.stats,[2,0,0])
 }
 const ordinary=await page.evaluate(()=>{
  releaseKeys();tap('Space');render();tap('Space');render()
  return {stage:view().stage,visible:view().visible,rescue:!!qa.v.run6.rescue,
   programs:programs(),gl:qa.v.renderer.getContext().getError()}
 })
 assert.equal(ordinary.visible,false)
 assert.equal(ordinary.rescue,false)
 assert.equal(ordinary.stage,'basin')
 assert.equal(ordinary.gl,0)
 assert.equal(ordinary.programs,initial.before,'new shader programs after the kitchen menu preview')
 await writeFile(resolve(out,'acting-night.json'),JSON.stringify({initial,branches,sweep,ordinary},null,2))
 console.log('PASS · '+branches.length+' recovery branches, '+sweep.length+' input intervals, unique rescues and independent ticket stars')
}finally{await done()}
