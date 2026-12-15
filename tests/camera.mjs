import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const {page,course,done}=await practice({size:[1280,720],hook:'V,C,dir,angle,goal,cover'})
try{
 for(let i=0;i<2;i++){
  await course(i)
  const report=await page.evaluate(i=>{
    let over=0,near=99,delta=0,prev,t=0,peak=0,side=0,looks=0
    const modes=new Set(),hints=[]
    while(qa.v.state==='play'&&t<6000){
      driver.advance(++t)
      qa.camera(1/120,qa.v.time)
      const {cam,fish:p}=qa.v
      modes.add(qa.query.viewMode||qa.v.run6.phase)
      if(qa.query.viewMode==='side')side++
      const head=qa.V(p.x,p.y+(i?.016:.055),p.z)
      const distance=head.distanceTo(cam.position)
      near=Math.min(near,distance)
      if(prev)delta=Math.max(delta,prev.distanceTo(cam.position))
      prev=cam.position.clone()
      const q=head.project(cam)
      if(!(q.z>=-1&&q.z<=1&&Math.abs(q.x)<.8&&Math.abs(q.y)<.8))over++
      peak=Math.max(peak,Math.abs(q.x),Math.abs(q.y))
      if(!i&&[441,473,525,566,590,717].includes(t)){
        render()
        const hint=document.querySelector('#hint').textContent
        hints.push([t,hint])
        if(t===441&&hint.includes('蓄力'))looks++
        if(t===473&&hint.includes('向左'))looks++
        if(t===525&&hint.includes('瞄准缺口'))looks++
        if(t===566&&hint.includes('松开空格'))looks++
        if(t===590&&!hint.includes('跳下案板'))looks++
        if(t===717&&hint.includes('A / D 瞄准'))looks++
      }
    }
    return {steps:t,over,near,delta,peak,looks,side,hints,modes:[...modes],stars:qa.records[i].bits}
  },i)
  console.log(i+1,'live camera samples',JSON.stringify(report))
  assert.equal(report.stars,7)
  assert.equal(report.over,0)
  if(!i){
   assert.ok(report.side>90)
   assert.ok(report.near>.75&&report.delta<.15)
   assert.equal(report.looks,6)
  }else{
   assert.ok(report.near>.125)
   assert.ok(report.modes.includes('ride'))
  }
 }
 // Vary the first direction by up to six display frames. Keep the
 // second charge held briefly through landing, even if we miss the basket.
 for(const turn of [32,34,36,38,40,42,43,44,46,48]){
  await course(0)
  const r=await page.evaluate(turn=>{
   step(450);input('Space');input('KeyA');step(turn);input('KeyA',false)
   step(120-turn);input('Space',false);step(94);input('Space');step(120)
   const p=qa.v.fish,amount=p.load
   input('Space',false);step(38)
   return [amount,p.air,p.x,p.z]
  },turn)
  assert.ok(r[0]>.96&&r[1]&&r[2]>3.43&&r[3]>1.3,JSON.stringify([turn,r]))
 }
 for(const delay of [0,4,16,32]){
  await course(0)
  const result=await page.evaluate(delay=>{
   input('KeyW');step(6);input('KeyW',false)
   let n=90
   while(qa.v.fish.air&&n--)step()
   step(delay)
   const p=qa.v.fish
   input('Space');input('Space',false)
   const waiting=!p.air&&p.queued>=0
   step(40-delay)
   return {waiting,jumped:p.air&&!p.small&&p.queued<0}
  },delay)
  assert.ok(result.waiting&&result.jumped,'buffer at '+delay+' ticks')
 }
 await course(0)
 assert.ok(await page.evaluate(()=>{
  input('KeyW');step(36);input('KeyW',false)
  input('Space');input('Space',false)
  if(qa.v.fish.queued<0)return false
  for(let i=0;i<2;i++){input('KeyP');input('KeyP',false)}
  step(40)
  return !qa.v.fish.air&&qa.v.fish.queued<0
 }))
 console.log('PASS · frustum, chase, camera clearance, hints and landing buffer')
}finally{await done()}
