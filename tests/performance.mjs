import {open} from './browser.mjs'
import {writeFile} from 'node:fs/promises'
const {page,done}=await open({size:[1920,1080],manual:false,hook:'get stage(){return stage},options,grade'})
const data=[]
try{
 console.log(await page.evaluate(()=>{
   const gl=qa.v.renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
   return dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'hardware unknown'
 }))
 for(let quality of (process.env.ALL?[0,1,2]:[1]))for(let i=0;i<5;i++){
  const r=await page.evaluate(async({i,quality})=>{
   qa.showMenu()
   qa.options.quality=quality;qa.grade()
   let s=performance.now()
   qa.changeCourse(i);qa.startCourse(i)
   let change=performance.now()-s
   const next=()=>new Promise(r=>requestAnimationFrame(r))
   for(let j=0;j<20;j++)await next()
   const frames=[]
   let first=await next(),last=first
   const memory=()=>performance.memory?.usedJSHeapSize
   while(last-first<2350&&frames.length<260){
    const now=await next()
    frames.push(now-last);last=now
   }
   frames.sort((a,b)=>a-b)
   const pct=k=>+(frames[Math.floor(frames.length*k)]).toFixed(2)
   const {render, memory:gpu}=qa.v.renderer.info
   return {quality,i,buildMs:Math.round(change),fps:Math.round(frames.length*1000/(last-first)),p50:pct(.5),p95:pct(.95),p99:pct(.99),MB:Math.round(memory()/1e6),triangles:render.triangles,calls:render.calls,geometries:gpu.geometries,textures:gpu.textures}
  },{i,quality})
  data.push(r);console.log(r)
 }
 await writeFile('.cache/perf.json',JSON.stringify(data,null,2))
}finally{await done()}
