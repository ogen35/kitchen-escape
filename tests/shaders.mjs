// Watch the actual renderer during the first playthrough after menu previews.
// This guards the final jump, the sprinkler and changing reflection quality.
// Test shader creation rather than failing on machine-dependent wall times.
import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const {page,done}=await practice({size:[1024,576],storage:{
 'jinri-guqing.cleared.v1':[0,1,2,3,4],
 'jinri-guqing.profile.v2':{options:{quality:0,muted:true}}
},hook:'grade'})
try{
 for(const i of [0,1,2,3,4]){
  const r=await page.evaluate(i=>{
   const renderer=qa.v.renderer,gl=renderer.getContext()
   const programs=()=>renderer.info.programs
   qa.showMenu();qa.changeCourse(i)
   for(const q of [0,1,2,1]){
    qa.options.quality=q;qa.grade();render()
   }
   const first=programs().length
   qa.startCourse(i);setup(i);render()
   let n=0,frames=1,late=[]
   for(;qa.v.state==='play'&&n<16000;){
    n+=i===4&&qa.stage.player.s>578&&qa.stage.player.s<588?3:36
    const old=programs().length
    forward(n);render();frames++
    for(const p of programs().slice(old))late.push([n,p.type])
   }
   gl.finish()
   return {first,after:programs().length,late,frames,err:gl.getError(),cleared:qa.next!==null}
  },i)
  console.log('course',i+1,r)
  assert.equal(r.err,0)
  assert.equal(r.cleared,true)
  assert.equal(r.first,r.after)
 }
 console.log('PASS · five routes after quality changes, no new shader programs during play')
}finally{await done()}
