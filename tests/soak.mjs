import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const {page,done}=await practice({size:[960,540],storage:{
 'jinri-guqing.cleared.v1':[0,1,2,3,4],
 'jinri-guqing.profile.v2':{options:{reduce:true,muted:true,quality:0}}
},hook:'arc,arcLimit,grade,dishes3D,get pauseKeys(){return physical.size}'})
const loops=Number(process.env.LOOPS||12)
try{
 await page.evaluate(()=>{
   window.tap=k=>{input(k);input(k,false)}
   window.assert=(cond,msg)=>{if(!cond)throw Error(msg)}
   const arc=qa.arc.geometry
   window.cycle=()=>{
     for(let i=0;i<5;i++){
       qa.showMenu()
       qa.changeCourse(i);render()
       tap('Space');render()
       assert(qa.v.selected===i&&qa.v.state==='play','wrong stage')
       if(i===0||i===1){
         if(i)step(395);else step(430)
         input('Space')
         for(let j=0;j<7;j++){
           step(14);render()
           assert(qa.arc.visible&&qa.arc.geometry===arc,'arc lifetime')
           assert(arc.drawRange.count>=2&&arc.drawRange.count<=qa.arcLimit,'invalid buffer size')
           assert(arc.attributes.lineDistance.getX(arc.drawRange.count-1)>0,'missing trajectory')
         }
         input('Space',false)
       }else{tap('KeyD');tap('Space');step(30)}
       render()
       const t=qa.v.time
       tap('KeyP');step(200);render()
       assert(qa.v.state==='pause'&&t===qa.v.time,'pause drift')
       tap('KeyR');render()
       assert(qa.v.time===0&&qa.v.state==='play','retry leaked clock')
       assert(!qa.arc.visible||!!qa.stage,'stale trajectory')
       tap('Escape');tap('Escape')
       assert(qa.v.state==='menu'&&qa.pauseKeys===0,'sticky keys')
     }
     tap('KeyG');render();tap('KeyG');render()
     assert(qa.v.state==='menu','photo')
     assert(qa.dishes3D.size===3,'rebuilding levels')
     const gl=qa.v.renderer.getContext()
     gl.finish()
     assert(gl.getError()===gl.NO_ERROR,'WebGL error')
     return {...qa.v.renderer.info.memory,programs:qa.v.renderer.info.programs.length,nodes:document.querySelectorAll('*').length}
   }
 })
 const start=await page.evaluate(()=>cycle())
 console.log('Warm',start)
 for(let i=0;i<loops;i++){
   const r=await page.evaluate(()=>cycle())
   assert.deepEqual(r,start)
   if(i%5===4||i===loops-1)console.log((i+1)*5,'restarts',r)
 }
 for(const i of [0,1,2,3,4]){
   await page.evaluate(i=>{
    qa.changeCourse(i);tap('Space');input('KeyW');input('Space');step(38);render()
    window.dispatchEvent(new Event('blur'))
    const t=qa.v.time
    assert(qa.v.state==='pause'&&!qa.pauseKeys,'focus lost')
    window.dispatchEvent(new Event('focus'));step(120)
    assert(t===qa.v.time&&qa.v.state==='pause','resumed on refocus')
    tap('KeyP');step(3);render()
    assert(!qa.v.keys.Space&&!qa.v.keys.KeyW,'stuck buttons')
    tap('Escape');tap('Escape')
   },i)
 }
 console.log('PASS · stable GPU resources, restarts, blur and held input')
}finally{await done()}
