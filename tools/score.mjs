// Replay controller input through the live mixer in a 48 kHz offline context.
// node tools/score.mjs [out-dir] [source-root] [menu,fish,...]
// SCORE_STEM=music|effects|room, SCORE_HELP=1, SCORE_SECONDS=12,
// SCORE_STALL=1 (inject a long scheduler frame once a second).
// Each WAV is stereo IEEE float. The JSON retains original cue times and gains.
import {practice} from '../tests/practice.mjs'
import {fishNightRoute} from '../tests/night-fish.mjs'
import {shrimpNightRoute} from '../tests/acting-night-route.mjs'
import {highRoute,lowRoute} from '../tests/night-tea.mjs'
import {ferryRoute} from '../tests/night-ferry.mjs'
import {solveShift,shifts} from '../src/claws.js'
import {layout,move} from '../src/wharf.js'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
const [out='.cache/sound',root=process.env.QA_SOURCE,filter]=process.argv.slice(2)
const sr=48000,stem=process.env.SCORE_STEM||'mix',help=process.env.SCORE_HELP==='1'
const maxDuration=Number(process.env.SCORE_SECONDS)||0,stall=process.env.SCORE_STALL==='1'
const tasks={
 menu:[0,38],fish:[0,25],caught:[0,8],shrimp:[1,60],tea:[2,38],crab:[3,105],pig:[4,84],
 ducks:[0,23,fishNightRoute],rescue:[1,32,shrimpNightRoute],high:[2,38,highRoute],
 low:[2,38,lowRoute],pier:[3,105,'crab'],lion:[4,84,ferryRoute],lose:[0,9]
}
const names=filter?filter.split(','):Object.keys(tasks)
if(!['music','effects','room','mix'].includes(stem)||names.some(n=>!tasks[n]))throw Error('Bad score stem or take')
const walks=shifts.map((_,i)=>{const m=layout(i,true);return solveShift(m,move,m.start,true)})
await mkdir(out,{recursive:true})
const {page,done}=await practice({size:[640,360],root:root?resolve(root):undefined,
 hook:'sound,makeKitchenAudio,C,get late(){return night}',
 storage:{'jinri-guqing.cleared.v1':[0,1,2,3,4]}})
try{
 for(const name of names){
  const [i,seconds,route]=tasks[name]
  const length=Math.min(seconds,maxDuration||Infinity)/(help?.8:1)
  const info=await page.evaluate(async({i,name,sr,seconds,route,walks,stem,help,stall})=>{
   const {sound,options,C}=qa
   // Avoid any live AudioContext, including when entering an extra course.
   sound.ctx={state:'running',suspend:async()=>{},resume:async()=>{}}
   sound.engine={open(){},mix(){},close(){},cue(){}}
   qa.showMenu()
   Object.assign(options,{help,music:stem==='music'||stem==='mix'})
   // Reset the kitchen listener too. Some older builds still place
   // ambient sources in that room during the later courses.
   if(!window.listenerStart)window.listenerStart=qa.v.cam.matrixWorld.clone()
   qa.v.cam.matrixWorld.copy(window.listenerStart)
   qa.changeCourse(i)
   if(route){
    input('KeyE');input('KeyE',false);input('Space');input('Space',false)
    if(!qa.late)throw Error('Expected night route')
   }else if(name!=='menu'){qa.startCourse(i);setup(i)}
   if(Array.isArray(route)){
    let index=0,j=0
    window.driver={advance(to){
     while(index<to&&qa.v.state==='play'){
      while(route[j]?.[0]===index){input(route[j][1],route[j][2]);j++}
      step();index++
     }
    }}
   }else if(route==='crab'){
    let room=-1,j=0,index=0
    const p=qa.stage.player
    window.driver={advance(to){
     while(index<to&&qa.v.state==='play'){
      if(p.point!==room){room=p.point;j=0}
      if(!p.ending&&!p.busy&&j<walks[room].length){
       let k=['KeyA','KeyD','KeyW','KeyS','Space'][walks[room][j++]]
       input(k);input(k,false)
      }
      step();index++
     }
    }}
   }else if(route)window.driver=eval('('+route+')')()
   const ctx=new OfflineAudioContext(2,Math.ceil(sr*seconds),sr)
   let t=0,next=0,interval=0,pump
   const clock=new Proxy(ctx,{get(target,k){
    if(k==='currentTime')return t
    if(k==='state')return 'running'
    const val=target[k]
    return typeof val==='function'?val.bind(target):val
   }})
   const prev={...C.audio},events=[]
   if(stem!=='mix'){
    if(stem!=='room')C.audio.kitchen=0
    if(stem!=='effects'){C.audio.effects=0;C.audio.signals=0}
   }
   const engine=qa.makeKitchenAudio(clock),saved={setInterval,clearInterval,setTimeout}
   let end=seconds,rendering,boundary=1
   try{
    // Retired buses must not disconnect until the offline render completes.
    window.setInterval=(fn,ms)=>{pump=fn;interval=ms/1000;next=t+interval;return -1}
    window.clearInterval=id=>{if(id===-1)pump=null;else saved.clearInterval.call(window,id)}
    window.setTimeout=()=>0
    sound.engine={...engine,
     cue(id,v,p){events.push([+t.toFixed(5),id,v]);engine.cue(id,v,p)},
     close(id){end=Math.min(seconds,t+2.05);events.push([+t.toFixed(5),id]);engine.close(id)}
    }
    engine.open(name==='menu'?'menu':'reset')
    const rate=120*(help?.8:1)
    for(let tick=0;tick/rate<end;tick++){
     const at=tick/rate
     while(pump&&next<=at){
      t=next;pump();next+=stall&&next%1<interval?.33:interval
     }
     // Avoid connecting an entire minute of oscillators at once. Chromium
     // rounds the pause down to the previous 128-frame render quantum.
     if(at>=boundary&&boundary<seconds){
      const paused=ctx.suspend(boundary++)
      if(!rendering)rendering=ctx.startRendering()
      else await ctx.resume()
      await paused
     }
     t=at
     if(qa.v.state!=='play')continue
     if(name==='caught'||name==='lose'){
      if(!tick)input('KeyW')
      if(tick===18)input('KeyW',false)
      if(name==='caught'&&tick>=119&&tick%14===7&&qa.v.holder){input('Space');input('Space',false)}
      step()
     }else driver.advance(tick+1)
     if(i<2&&tick%2)qa.camera(1/60,qa.v.time)
    }
   }finally{
    Object.assign(window,saved)
    Object.assign(C.audio,prev)
   }
   if(rendering)await ctx.resume()
   const pcm=await (rendering||ctx.startRendering()),frames=Math.min(pcm.length,Math.round(sr*end))
   const left=pcm.getChannelData(0),right=pcm.getChannelData(1)
   let peak=0,power=0,side=0
   window.samples=new Float32Array(frames*2)
   for(let j=0;j<frames;j++){
    const l=left[j],r=right[j]
    samples[j*2]=l;samples[j*2+1]=r
    peak=Math.max(peak,Math.abs(l),Math.abs(r))
    power+=l*l+r*r;side+=(l-r)**2
   }
   if(!Number.isFinite(power))throw Error('Invalid PCM')
   return {name,stem,help,stall,sr,frames,peak,rms:Math.sqrt(power/(frames*2)),
    side:Math.sqrt(side/(frames*4)),volume:options.volume,state:qa.v.state,events}
  },{i,name,sr,seconds:length,route:typeof route==='function'?route.toString():route,walks,stem,help,stall})
  const header=Buffer.alloc(56),bytes=info.frames*8
  header.write('RIFF');header.writeUInt32LE(bytes+48,4);header.write('WAVEfmt ',8)
  header.writeUInt32LE(16,16);header.writeUInt16LE(3,20);header.writeUInt16LE(2,22)
  header.writeUInt32LE(sr,24);header.writeUInt32LE(sr*8,28);header.writeUInt16LE(8,32)
  header.writeUInt16LE(32,34);header.write('fact',36);header.writeUInt32LE(4,40)
  header.writeUInt32LE(info.frames,44);header.write('data',48);header.writeUInt32LE(bytes,52)
  const parts=[header]
  for(let offset=0;offset<bytes;offset+=1048576){
   const b64=await page.evaluate(offset=>{
    const u=new Uint8Array(samples.buffer,offset,Math.min(1048576,samples.byteLength-offset))
    let s=''
    for(let j=0;j<u.length;j+=16384)s+=String.fromCharCode(...u.subarray(j,j+16384))
    return btoa(s)
   },offset)
   parts.push(Buffer.from(b64,'base64'))
  }
  await page.evaluate(()=>delete window.samples)
  const base=resolve(out,name)
  await writeFile(base+'.wav',Buffer.concat(parts))
  await writeFile(base+'.json',JSON.stringify(info,null,1)+'\n')
  const db=x=>(20*Math.log10(x)).toFixed(2)
  console.log(name,(info.frames/sr).toFixed(2)+'s',info.state,info.events.length,'cues',db(info.peak),'peak',db(info.rms),'rms')
 }
}finally{await done()}

