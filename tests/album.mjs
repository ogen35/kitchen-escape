import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
import {stat} from 'node:fs/promises'
const {course,page,done,shot}=await practice({size:[1280,720],hook:'album,',storage:{'jinri-guqing.cleared.v1':[0,1,2,3,4]}})
const act=(key)=>page.keyboard.press(key)
const loaded=async()=>page.evaluate(async()=>{
  await document.fonts.ready
  for (const a of document.getAnimations())if(a.effect.getTiming().iterations!==Infinity)a.finish()
  const po=document.querySelector('#album img')
  if(po)await po.decode()
})
const fKey='jinri-guqing.snap.v1.'
async function waitCount(n){
 await page.waitForFunction(n=>qa.album.count===n,n,{polling:40,timeout:6000})
}
async function check(){
 const result=await page.evaluate(()=>{
   const targets=[...document.querySelectorAll('#album .jacket,#album button,#album .print,#album p,#album h2,#album .snapTitle')]
   return targets.filter(e=>{
     const {x,y,right,bottom}=e.getBoundingClientRect()
     return x<-.5||y<-.5||right>innerWidth+.5||bottom>innerHeight+.5||e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2
   }).map(e=>e.className+' '+e.textContent.slice(0,20))
 })
 assert.deepEqual(result,[])
}
async function run(i){
 await page.evaluate(i=>{
   if(i===0){
    input('KeyW')
    for(let n=0;n<80;n++){
      if(n===18)input('KeyW',false)
      step();qa.camera(1/120,qa.v.time)
    }
   }else forward([0,1620,445,68,525][i],2)
   render()
   input(i===3?'Space':'KeyF');input(i===3?'Space':'KeyF',false)
   for(let n=0;n<56;n+=2){
     step(2);if(!qa.stage)qa.camera(2/120,qa.v.time)
     render()
   }
 },i)
}
try{
 await act('c');await loaded();await check();await shot('book-empty')
 for(let i=0;i<5;i++){
   assert.equal(await page.locator('.leaf[aria-pressed="true"] i').textContent(),String(i+1).padStart(2,'0'))
   await act('ArrowRight')
 }
 await act('Escape')
 for(let i=0;i<5;i++){
   await course(i);await run(i);await waitCount(i+1)
   const len=await page.evaluate(k=>localStorage.getItem(k)?.length,fKey+i)
   assert.ok(len>13000&&len<320000,'negative '+i+' '+len)
   await page.evaluate(()=>qa.showMenu())
   await act('c');await loaded();await check();await shot('book'+i)
   const [save]=await Promise.all([page.waitForEvent('download',{timeout:4000}),act('h')])
   const path='.cache/snap'+i+'.png'
   await save.saveAs(path)
   assert.ok((await stat(path)).size>120000)
   await act('Escape')
 }
 console.log('PASS · five original 960×540 captures · five 1600×1200 postcards')
 const before=await page.evaluate(k=>localStorage.getItem(k),fKey+2)
 await page.reload()
 await page.waitForFunction(()=>window.qa?.album?.count===5,undefined,{polling:50,timeout:9000})
 await act('c')
 for(const [width,height] of [[800,600],[900,500],[1280,720],[1440,900],[1920,1080],[2560,1080]]){
   await page.setViewportSize({width,height})
   for(let i=0;i<5;i++){
     await act('ArrowRight');await loaded();await check()
   }
 }
 await page.locator('[data-act="Leaf2"]').click()
 await page.locator('#album .shoot').click()
 assert.equal(await page.evaluate(()=>qa.v.selected),2)
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),fKey+2),before)
 await act('p');await act('Escape');await act('c')
 assert.equal(await page.locator('#album .leaf').count(),5)
 await act('Escape')
 assert.equal(await page.evaluate(()=>document.querySelector('#menu').inert),false)
 console.log('PASS · 30 open photo layouts · reload, retake cancelled, original preserved')
}finally{await done()}
