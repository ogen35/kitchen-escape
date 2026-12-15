// Film the same input and camera, at fixed physics ticks, from two arbitrary
// local source checkouts. Capture the composed image, including readable HUD.
import {nightSetup} from './late-route.mjs'
import {practice} from './practice.mjs'
import {resolve,join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const late={dishes:0,lion:4,threePrawns:1,highTea:2,lowTea:2,catchTide:3}
const sequences={
 dishes:[0,[50,407],[467,779],[1120,1388],[1570,1790]],
 lion:[4,[276,645],[2050,2390],[6030,6570]],threePrawns:[1,[155,460],[500,835],[1020,1240]],highTea:[2,[0,710],[1080,1420],[1750,2180]],
 lowTea:[2,[0,710],[1080,1420],[1750,2180]],catchTide:[3,[5,350],[452,900],[2520,2910]],
 menuFish:[0,[0,435]],menuPrawn:[1,[0,435]],menuChick:[2,[0,435]],menuCrab:[3,[0,435]],menuPig:[4,[0,435]],
 grip:[0,[20,405]],under:[0,[910,1200]],release:[0,[50,367]],
 drain:[0,[1260,1542]],board:[0,[410,780]],pour:[1,[168,450]],toss:[1,[464,779]],
 pipe:[1,[1770,2081]],rain:[1,[3020,3400]],
 tea:[2,[1060,1300],[1704,2064]],roof:[2,[2775,3165]],
 dock:[3,[1795,2155],[2940,3190],[315,435]],
 aisle:[4,[1950,2190],[3205,3505]],harbor:[4,[4880,5200],[6640,6890]],
 gull:[3,[2070,2325]],gold:[4,[6550,6940]],receipt:[2,[1835,2075]],
 finale:[4,[7115,7580]],
 splash:[0,[5,210]],brace:[1,[1530,1875]],flap:[2,[375,625]],pull:[3,[30,235]],bell:[4,[350,745]]
}
const [root='.',dir='.cache/screening',...stills]=process.argv.slice(2)
const films=stills.length?stills:Object.keys(sequences)
const fps=Number(process.env.CAP_FPS||24),width=Number(process.env.CAP_WIDTH||960)
assert(120%fps===0)
const target=resolve(dir)
await mkdir(target,{recursive:true})
const {page,course,done}=await practice({root:resolve(root),size:[width,Math.round(width*9/16)],storage:{
 'jinri-guqing.profile.v2':{options:{quality:2}},'jinri-guqing.cleared.v1':[0,1,2,3,4]
}})
try{
 await page.evaluate(async()=>{
  await document.fonts.ready
  window.jumpTo=(tick,special)=>{
    const action={splash:80,brace:1620,flap:445,pull:68,bell:525}[special]
    if(action&&special!=='splash'){
      forward(Math.min(tick,action),2)
      if(tick>=action&&walked<=action){
        input('KeyF');input('KeyF',false)
        window.walked=action+1
      }
      if(tick>=action){
        while(window.walked<=tick){
          step();if(!qa.stage)qa.camera(1/120,qa.v.time)
          window.walked++
        }
      }
    }else if(!special)forward(tick,2)
    else{
      for(;window.walked<tick;window.walked++){
        const n=window.walked
        if(n===0)input('KeyW')
        if(n===action){input('KeyF');input('KeyF',false)}
        if(n===18)input('KeyW',false)
        if(special==='release'&&n>140&&n%13===0&&qa.v.holder){input('Space');input('Space',false)}
        step()
        qa.camera(1/120,qa.v.time)
      }
    }
    render()
    for(const a of document.getAnimations())if(a.effect.getTiming().iterations!==Infinity)a.finish()
    return {tick,phase:qa.v.run6.phase,state:qa.v.state,keys:driver.logs.length}
  }
 })
 for(const shot of films){
  const [i,...windows]=sequences[shot]
  const ff=spawn(process.env.FFMPEG||'ffmpeg',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-r',String(fps),'-vcodec','mjpeg','-i','pipe:0','-map_metadata','-1','-c:v','libx264','-threads','4','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart','-an',join(target,shot+'.mp4')],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const exit=once(ff,'exit'),log=[]
  try{
   for(const [a,b] of windows){
    const portrait=shot.startsWith('menu')
    if(portrait)await page.evaluate(i=>{qa.showMenu();qa.changeCourse(i);render()},i)
    else if(shot in late)await nightSetup(page,i,shot==='lowTea')
    else await course(i)
    await page.evaluate(()=>window.walked=0)
    for(let k=a;k<b;k+=120/fps){
     if(portrait)log.push(await page.evaluate(t=>{
       qa.frame(10000+t*1000/120)
       for(const a of document.getAnimations())if(a.effect.getTiming().iterations!==Infinity)a.finish()
       return {tick:t,state:qa.v.state}
     },k))
     else log.push(await page.evaluate(([t,s])=>jumpTo(t,s),[k,['grip','release','splash','brace','flap','pull','bell'].includes(shot)?shot:null]))
     assert.equal(log.at(-1).state,portrait?'menu':'play',shot+' stopped on '+k)
     const image=await page.screenshot({type:'jpeg',quality:95})
     if(!ff.stdin.write(image))await once(ff.stdin,'drain')
    }
   }
  }finally{ff.stdin.end()}
  assert.equal((await exit)[0],0)
  await writeFile(join(target,shot+'.json'),JSON.stringify(log))
  console.log(shot,log.length,'frames')
 }
}finally{await done()}
