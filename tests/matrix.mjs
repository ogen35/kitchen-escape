// 40 x 25 distinct input combinations per scenario. These are sensitivity
// maps for individual actions, not synthetic reviews or completion rates.
// Run node tests/matrix.mjs [json path] [optional levels, e.g. 125].
import {practice} from './practice.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import assert from 'node:assert/strict'
const dest=resolve(process.argv[2]||'.cache/windows.json')
const only=process.argv[3]||'12345'
const {page,done}=await practice({size:[848,477],hook:'get ducks(){return returns},get active(){return pranks},',
 storage:{'jinri-guqing.cleared.v1':[0,1,2,3,4],
 'jinri-guqing.profile.v2':{options:{muted:true,quality:0}}}})
const sets=[]
try{
 await page.evaluate(()=>{
   // The tests cover physics and commands only. Do not queue 5000 sets of
   // Web Audio events on a clock that is running much faster than real time.
   window.AudioContext=undefined
   const tap=window.tap=k=>{input(k);input(k,false)}
   window.when=(i,help)=>{
     qa.showMenu();qa.changeCourse(i);qa.options.help=help
     if(i!==2)tap('KeyE')
     tap('Space');render()
   }
   window.trial=(i,x,y)=>{
     const ok=(k,msg)=>{if(!k)throw Error([i,x,y,msg].join('/'))}
     tap('KeyR')
     const {fish,keys}=qa.v,p=qa.stage?.player
     ok(qa.v.state==='play'&&qa.v.time===0,'retry')
     let result=0
     if(i===0){
       // Viewpoint and launch stay fixed. Sweep all charge times and F times.
       ok(qa.active&&!qa.ducks.done,'stale dish')
       const length=81+x
       input('Space');step(length);input('Space',false)
       const fall=Math.ceil(Math.sqrt(8*(.15+.45*length/120)/9.8)*120)
       step(fall-12+4*y);tap('KeyF');step(84)
       ok(qa.ducks.done<=1,'multiple')
       result=qa.ducks.done
     }else if(i===1){
       // Check the two directions shown by the HUD on each beat.
       input('KeyW')
       const stride=10+y
       for(let j=0;j<838;j++){
         const q=qa.v.run6,b=q.balance
         if(q.slip||q.rescue.back||q.rescue.saved===2||q.rescue.falls)break
         if(b&&j>=x&&(j-x)%stride===0){
           const cue=qa.oilCue(b)
           if(cue)tap('Key'+cue)
         }
         step()
       }
       input('KeyW',false)
       const r=qa.v.run6.rescue
       result=+(r.saved===2&&!r.misses&&!r.falls)
     }else if(i===2){
       input('KeyD');step(37+x)
       input('Space')
       for(let t=0;t<181;t++){
         if(t===y*5+1)input('Space',false)
         step()
         if(p.stand&&p.stand.id!==0){result=1;break}
         if(p.fall||p.misses)break
       }
       input('Space',false);input('KeyD',false)
     }else if(i===3){
       // 1000 different five-move patterns with quick turns, pulls and
       // repeated taps. Drain the queue, undo every committed move.
       const before=JSON.stringify(p.q),total=x+40*y
       let n=total
       for(let k=0;k<5;k++){
         const speed=5+((total*29+k*17)%31)
         tap(['KeyA','KeyD','KeyW','KeyS'][n%4]);n>>=2
         step(speed)
         if((n+k)%4===0){tap('Space');step(2)}
       }
       step(113)
       ok(!p.busy&&!p.ending&&!p.queue.length,'latched')
       ok(new Set([p.q.at,...p.q.boxes]).size===p.q.boxes.length+1,'overlap')
       const count=p.history.length
       for(let j=0;j<count;j++){tap('KeyZ');step(22)}
       result=+(JSON.stringify(p.q)===before&&!p.busy&&!p.history.length&&!p.queue.length)
       ok(result,'undo did not restore')
     }else{
       step(6*x);input('KeyW')
       let waited=0
       while(!p.canTrick()&&waited++<780)step()
       ok(p.canTrick(),'missed bell')
       step(y*10)
       const announced=p.canTrick()
       tap('KeyF');input('KeyW',false);step(10)
       result=+(p.rung.size===1)
       ok(announced===!!result,'bell prompt and result disagree')
       ok(!result||p.objects.filter(o=>o.s===41&&o.used).length===3,'split row')
     }
     for(const src of [p||fish,...(p?[]:qa.v.chefs)])for(const [k,v] of Object.entries(src)){
       if(typeof v==='number')ok(Number.isFinite(v),'invalid '+k)
     }
     ok(qa.v.state==='play','unexpected state')
     return result
   }
 })
 await mkdir(dirname(dest),{recursive:true})
 const names=['盘子','救虾','首跳','撤步','醒狮']
 for(const help of [false,true])for(let i=0;i<5;i++){
   if(!only.includes(String(i+1)))continue
   await page.evaluate(([i,h])=>when(i,h),[i,help])
   const rows=[]
   for(let row=0;row<25;row++){
     rows.push(await page.evaluate(([i,y])=>Array.from({length:40},(_,x)=>trial(i,x,y)).join(''),[i,row]))
   }
   const total=rows.join('').length,score=rows.join('').split('1').length-1
   assert.equal(total,1000);assert.ok(score>0)
   const item={i,help,name:names[i],score,total,rows}
   sets.push(item)
   console.log(i+1,names[i],help?'舒缓':'普通',score+'/'+total)
   await writeFile(dest,JSON.stringify(sets,null,2))
 }
 console.log('PASS · '+sets.length*1000+' varied command trials, no failed invariants')
}finally{await done()}
