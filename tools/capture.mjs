// Gameplay stills: unchanged HUD, original cameras, input replay at 120 Hz.
// The wide library hero uses the unlocked pier photo scene as a separate asset.
import {practice} from '../tests/practice.mjs'
import {mkdir} from 'node:fs/promises'
import {resolve,dirname} from 'node:path'
const output=resolve(process.env.MEDIA||'.cache/Steamworks')
const dir=resolve(output,'Screenshots')
const gallery=[
 [0,530,'01-Board'],[0,1085,'02-Chase'],
 [1,282,'04-Pour'],[1,602,'05-Wok'],[1,1967,'06-Pipeline'],
 [2,1171,'07-Moon'],[2,1854,'08-Steam'],
 [3,1912,'09-Ice'],[3,2598,'10-Harbour'],
 [4,3234,'11-Banquet'],[4,5050,'12-AtDusk'],[4,5631,'13-Wharf']
]
await mkdir(dir,{recursive:true})
const {page,course,advance,done}=await practice({
 size:[1920,1080],storage:{'jinri-guqing.profile.v2':{options:{quality:2}},'jinri-guqing.cleared.v1':[0,1,2,3,4]}})
try{
 await page.evaluate(()=>document.fonts.ready)
 if(!process.env.PHOTO_ONLY){
  let dish=-1
  for(const [i,t,name] of gallery){
    if(dish!==i){await course(i);dish=i}
    await advance(t)
    await page.evaluate(()=>render())
    await page.waitForTimeout(142)
    await page.screenshot({path:resolve(dir,name+'.png')})
  }
  await course(0)
  await page.evaluate(()=>{
    input('KeyW')
    for(let i=0;i<229;i++){
      if(i===18)input('KeyW',false)
      step();qa.camera(1/120,qa.v.time)
    }
    if(!qa.gripped)throw Error('Missed grab')
    render()
  })
  await page.waitForTimeout(160)
  await page.screenshot({path:resolve(dir,'03-Caught.png')})
 }
 await page.evaluate(()=>{qa.showMenu();input('KeyG');input('KeyG',false);render()})
 await page.waitForTimeout(4150)
 const atelier=resolve(dirname(output),'Atelier')
 await mkdir(atelier,{recursive:true})
 await page.evaluate(()=>qa.frame(3725))
 await page.screenshot({path:resolve(atelier,'AfterHours.png')})
 await page.setViewportSize({width:3840,height:1240})
 await page.waitForTimeout(120)
 await page.evaluate(()=>{
    qa.v.renderer.setPixelRatio(1.32)
    qa.v.renderer.setSize(innerWidth,innerHeight)
    qa.frame(3725)
 })
 await mkdir(resolve(output,'Library'),{recursive:true})
 await page.screenshot({path:resolve(output,'Library/Hero.png')})
 console.log('Gameplay stills 1920×1080, library hero 3840×1240 and unlocked photo mode')
}finally{await done()}
