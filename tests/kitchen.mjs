import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const {course,page,done}=await practice({size:[1280,720],hook:`
  C,S,O,HEAD,TEA,oilEnd,enterOil,tapOil,balanceTick,
  set previousGrabs(n){count=n},get grabCost(){return need},
  mute(){ sound.ctx={state:'running',resume:async()=>{},suspend:async()=>{}};sound.engine={cue(){},mix(){},open(){},close(){}} },
  sample(){if(!holder)fish.pose(time,false);if(shrimpMode)panRack.animate(time);stage6.update(time)
    for(const j of chefs)j.draw()
    camera(1/120,time)
  }`})
try{
 await page.evaluate(()=>{
  qa.mute()
  window.tap=k=>{input(k);input(k,false)}
  window.fresh=()=>{for(const k of ['KeyW','KeyA','KeyD','Space','KeyS'])input(k,false);qa.startCourse(qa.v.selected)}
  window.seek=(pred,end=4200)=>{
   let n=0
   while(!pred()&&qa.v.state==='play'&&n<end){step();n++}
   return !!pred()
  }
  window.verify=(ok,msg)=>{if(!ok)throw Error(msg+' at '+qa.v.time+'s')}
 })
 await course(0)
 const sight=await page.evaluate(()=>{
  let approach=3,largestJump=0,prev
  input('KeyW')
  for(let i=0;i<150&&!qa.gripped;i++){
    if(i===18)input('KeyW',false)
    step();qa.sample()
    const {cam,fish}=qa.v
    const range=cam.position.distanceTo(fish.mesh.position)
    approach=Math.min(approach,range)
    if(prev)largestJump=Math.max(largestJump,cam.position.distanceTo(prev))
    prev=cam.position.clone()
  }
  verify(qa.gripped,'no grab')
  let near=3,far=0
  for(let i=0;i<310;i++){
    qa.sample()
    const d=qa.v.cam.position.distanceTo(qa.gripped.center)
    if(i>=25){near=Math.min(d,near);far=Math.max(d,far)}
    step()
  }
  step(75)
  verify(qa.v.state==='end'&&qa.next===null,'unattended player must lose')
  tap('Space')
  verify(qa.v.state==='play'&&qa.v.time===0&&!qa.gripped,'restart failed')
  return {approach,largestJump,near,far}
 })
 console.log('Grab camera range (m)',sight)
 assert.ok(sight.approach>.9&&sight.largestJump<.11)
 assert.ok(sight.near>.48&&sight.far<1)
 const successes=await page.evaluate(()=>{
  let seed=8192
  Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32)
  let n=0
  for(let j=0;j<80;j++){
    fresh()
    qa.options.help=j%2===0
    input('KeyW');step(18);input('KeyW',false)
    verify(seek(()=>qa.gripped,150),'failed grab')
    step(j%25)
    if(qa.options.help){
     input('Space');verify(seek(()=>!qa.gripped,340),'hold-to-escape');input('Space',false)
    }else{
     for(let t=0;t<19&&qa.gripped;t++){tap('Space');step(17)}
    }
    verify(qa.v.state==='play'&&!qa.gripped&&qa.v.fish.air,'mash failed')
    step(200)
    const {x,y,z}=qa.v.fish
    verify([x,y,z].every(Number.isFinite)&&x>=0&&x<=qa.C.room[0]&&z>=0&&z<=qa.C.room[1]&&y>=0,'out of bounds')
    n++
  }
  qa.options.help=false
  return n
 })
 console.log('Escapes, standard and hold assist',successes)
 const late=await page.evaluate(()=>{
  const goals=[]
  for(let n of [0,1,2,6,12,40]){
    fresh();qa.options.help=true;qa.previousGrabs=n
    input('KeyW');step(18);input('KeyW',false)
    verify(seek(()=>qa.gripped,150),'missed grab')
    goals.push(qa.grabCost)
    step(60)
    input('Space');verify(seek(()=>!qa.gripped,291),'assist could not escape a late grab')
    input('Space',false)
    verify(qa.v.state==='play'&&qa.v.fish.air,'late escape failed')
  }
  qa.options.help=false
  return goals
 })
 console.log('Grab progress with 0, 1, 2, 6, 12 and 40 prior catches',late)
 assert.deepEqual(late,[100,130,160,160,160,160])
 await course(1)
 const poses=await page.evaluate(()=>{
  const q=qa.v.run6
  let lo=2,hi=0,gap=1,warm=0
  for(let j=0;j<4370;j++){
   driver.advance(j)
   if(j<646){
    qa.sample()
    for(const limb of qa.v.chefs[1].limbs){
     const size=limb.arm.scale.y+limb.sleeve.scale.y
     lo=Math.min(lo,size);hi=Math.max(hi,size)
    }
   }
   const p=qa.v.fish
   if(p.toBulb&&Math.hypot(p.x-qa.HEAD.x,p.z-qa.HEAD.z)<.105)gap=Math.min(gap,2.6625-p.y-.021)
   if(q.contact>0)warm=Math.max(warm,q.contact)
   if(qa.v.state==='end')break
  }
  const p=qa.v.fish
  verify(qa.next===2&&q.perfect>0,'wok and full escape')
  verify(Math.hypot(p.x-qa.TEA.x,p.z-qa.TEA.z)<.002,'missed teacup')
  verify(warm>1.47,'sprinkler timing')
  return {lo,hi,gap,warm}
 })
 console.log('Pour arm range (m), clearance and time at the bulb',poses)
 assert.ok(poses.lo>.57&&poses.hi<.7&&poses.gap>=-.001)
 await course(1)
 const checkpoints=await page.evaluate(()=>{
   const states=[]
   for(let i=1;i<=4;i++){
     fresh();setup(1)
     while(qa.passed<i&&driver.index<4100&&qa.v.state==='play')driver.advance(driver.index+1)
     verify(qa.passed===i,'checkpoint not reached '+i)
     const start=qa.v.time
     tap('KeyP');tap('Backspace')
     const {fish:p,run6:q}=qa.v
     verify(qa.passed===i&&qa.v.state==='play'&&qa.v.time===start&&!qa.gripped&&!q.balance,'checkpoint lost')
     verify(p.y===qa.S.pipeY&&p.heat<100,'unsafe recovery')
     for(let k of ['KeyA','KeyD','KeyW','Space'])input(k,false)
     states.push([i,p.heat,p.x,p.z])
     if(i<3){
      input('KeyW')
      verify(seek(()=>!!q.balance,910),'cannot get on oil pipe')
      verify(seek(()=>q.slip,1070),'idle player did not slip')
      tap('Backspace');input('KeyW',false)
      verify(qa.passed===2&&!qa.v.run6.slip,'slip did not clear')
     }else if(i===3){
      input('Space')
      verify(seek(()=>p.heat>=80,99),'held contact boost')
      input('Space',false)
      verify(seek(()=>q.flood,265),'did not trip sprinkler')
     }else{
      input('KeyW')
      verify(seek(()=>qa.boarding(p),1000),'no path to cart from checkpoint')
      input('KeyW',false)
      for(let j=0;j<48&&q.phase!=='ride';j++){
       if(qa.boarding(p))tap('Space')
       step(18)
      }
      verify(q.phase==='ride','could not board')
     }
   }
   return states
 })
 console.log('Four checkpoints, fallbacks and alternate paths',checkpoints)
 await course(1)
 const pass=await page.evaluate(()=>{
   fresh();step(1850)
   verify(qa.v.state==='end'&&qa.next===null,'ignored stove must overheat')
   const data=[]
   for(const lag of [-24,-12,0,12,24,36]){
     fresh();input('Space');step(627+lag);input('Space',false)
     const loaded=seek(()=>qa.passed===1,960)
     data.push([lag,loaded,qa.v.run6.perfect])
   }
   return data
 })
 console.log('Wok input timing (ticks from centre, reached steam, perfect count)',pass)
 assert.ok(pass.filter(r=>r[1]).length>=3)
 await course(1)
 const table=await page.evaluate(()=>{
   let seed=435285433
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const rows=[]
   for(const latency of [100,150,180,200,225,250,275,300,325,350,400,530]){
    let passed=0
    for(let k=0;k<100;k++){
      const {fish:p,run6:q}=qa.v
      Object.assign(q,{crossed:false,slip:null,phase:'free'});qa.enterOil(p)
      const b=q.balance;p.heat=50
      let pending=null,wait=0,n=0
      while(q.balance&&!b.coast&&n++<1700){
        const cue=qa.oilCue(b)
        if(!pending&&cue&&wait<=0){pending=cue;wait=Math.round(latency*(.83+rand()*.34)*.12)}
        if(pending&&wait<=0){qa.tapOil(b,pending==='A'?-1:1);pending=null;wait=11}
        wait--
        qa.balanceTick(p,1/120,{KeyW:k%2===0})
      }
      if(b.coast)passed++
    }
    rows.push([latency,passed])
   }
   return rows
 })
 console.log('Simulated response times, ms and passes per 100',JSON.stringify(table))
 assert.ok(table[3][1]>91&&table[5][1]>67&&table.at(-1)[1]<12)
 console.log('PASS · kitchen input, poses, clearances, flood, recovery and oil')
}finally{await done()}
