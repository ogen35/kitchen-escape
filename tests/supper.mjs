import {fishNightRoute} from './night-fish.mjs'
// Only visible hotkeys and simulation ticks enter bonus play.
// Plans are never shipped with the game.
import {highRoute,lowRoute} from './night-tea.mjs'
import {ferryRoute} from './night-ferry.mjs'
import {shrimpNightRoute} from './acting-night-route.mjs'
import {practice} from './practice.mjs'
import {solveShift,shifts} from '../src/claws.js'
import {layout,move} from '../src/wharf.js'
import assert from 'node:assert/strict'
const bonusKey='jinri-guqing.supper.v1'
const walk=shifts.map((_,i)=>{const m=layout(i,true);return solveShift(m,move,m.start,true)})
const {page,shot,done}=await practice({hook:'get late(){return night},',storage:{'jinri-guqing.cleared.v1':[0,1,2,3,4]}})
const wait=async()=>page.evaluate(async()=>{
  render()
  for(const a of document.getAnimations())if(a.effect.getTiming().iterations!==Infinity)a.finish()
  await document.fonts.ready
})
const press=k=>page.keyboard.press(k)
async function begin(i){
  await page.evaluate(i=>{qa.showMenu();qa.changeCourse(i);render()},i)
  await wait();await shot('night-entry-'+i)
  await press('e');await wait();await shot('night-bill-'+i)
  assert.match(await page.locator('#end').innerText(),/夜宵加单/)
  await press('Escape')
  assert.equal(await page.locator('#menu').isVisible(),true)
  await page.locator('#supperKey').click()
  await press('Space');await wait();await shot('night-start-'+i)
  assert.deepEqual(await page.evaluate(()=>[qa.late,qa.v.state,qa.v.selected]),[true,'play',i])
  await press('p');await wait();await shot('night-paused-'+i)
  await press('p');await press('r')
  assert.equal(await page.evaluate(()=>qa.late&&qa.v.state==='play'),true)
}
async function finish(i){
 await wait();await shot('night-win-'+i)
 const out=await page.evaluate(([k,i])=>({state:qa.v.state,bits:JSON.parse(localStorage.getItem(k)||'[]')?.[i]?.bits,ledger:qa.records[i].bits}),[bonusKey,i])
 assert.deepEqual(out,{state:'end',bits:7,ledger:1})
 await press('Space');assert.equal(await page.evaluate(()=>!qa.late&&qa.v.state==='menu'),true)
 await press('Space');assert.equal(await page.evaluate(()=>!qa.late&&qa.v.state==='play'),true)
}
try{
 await begin(0)
 const sc=await page.evaluate(source=>{
   const drive=eval('('+source+')')()
   while(drive.index<1910&&qa.v.state==='play'){
     drive.advance(drive.index+10)
     qa.camera(10/120,qa.v.time)
     if(drive.index%100===0)render()
   }
   return [drive.index,qa.caught]
 },fishNightRoute.toString())
 assert.deepEqual(sc,[1791,0])
 await finish(0)
 console.log('PASS · three ducks, no catches, full night order')
 await begin(1)
 await page.evaluate(source=>{window.driveNight=eval('('+source+')')()},shrimpNightRoute.toString())
 for(const t of [46,284,327,466,624,697,859,1175,1560,1797,2700]){
   await page.evaluate(t=>{while(driveNight.index<t&&qa.v.state==='play'){driveNight.advance(Math.min(t,driveNight.index+4));qa.camera(4/120,qa.v.time)}},t)
   await shot('night-rail-'+t)
 }
 await finish(1)
 console.log('PASS · night shrimp twins, no falls, no missed catches')
 for(const [route,suffix,expected] of [[lowRoute,'low',1],[highRoute,'high',7]]){
  await begin(2)
  const result=await page.evaluate(route=>{
    let j=0
    for(let i=0;i<5500&&qa.v.state==='play';i++){
      while(route[j]?.[0]===i){input(route[j][1],route[j][2]);j++}
      step();if(i%18===0)render()
    }
    return [qa.v.state,qa.stage.player.collected,qa.stage.player.misses]
  },route)
  assert.deepEqual(result,['end',expected===1?0:7,0])
  if(suffix==='high')await finish(2)
  else await press('Space')
 }
 console.log('PASS · high and low routes, night tea')
 await begin(4)
 const journey=await page.evaluate(source=>{
   const drive=eval('('+source+')')(),p=qa.stage.player
   const prev=[]
   while(qa.v.state==='play'&&drive.index<10000){
     drive.advance(drive.index+13);render()
     const {scene,camera}=qa.stage.view
     for(const g of scene.children)if(g.name==='lion-arch'&&g.visible){
       const dist=g.userData.row-p.s
       if(dist< -4&&dist> -10){
         const height=g.getObjectByName('wake-lion').position.y
         prev.push(height-camera.position.y)
       }
     }
   }
   return [p.dents,p.blocks,p.collected,p.rung.size,Math.min(...prev),prev.length]
 },ferryRoute.toString())
 assert.deepEqual(journey.slice(0,4),[0,0,7,8]);assert.ok(journey[4]>1.77&&journey[5]>=28,JSON.stringify(journey))
 await finish(4)
 console.log('PASS · eight night lions and clear camera path',journey)
 await begin(3)
 for(let [i,path] of walk.entries()){
   const {moves,point}=await page.evaluate(path=>{
     const p=qa.stage.player
     for(const d of path){
       const k=['KeyA','KeyD','KeyW','KeyS','Space'][d]
       if(p.ending||p.busy)throw Error('unexpected lock')
       input(k);input(k,false)
       if(!p.busy)throw Error('rejected '+k+' point '+p.point+' at '+p.q.at+' after '+p.moves)
       step(7);render()
       while(p.busy)step(2)
     }
     while(p.ending&&qa.v.state==='play')step(5)
     render()
     return {moves:p.moves,point:p.point}
   },path)
   assert.equal(point,Math.min(i+1,4));assert.equal(moves,walk.slice(0,i+1).flat().length)
   await shot('night-pier-'+(i+1))
 }
 await finish(3)
 console.log('PASS · night market 5 rooms, '+walk.flat().length+' moves, 3 tickets, no changes to the regular ledger')
}finally{await done()}
