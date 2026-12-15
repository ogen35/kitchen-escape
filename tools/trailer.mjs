// Each take advances the original scene by two 120 Hz simulation ticks.
// Use node tools/trailer.mjs on Windows with Chrome and ffmpeg in PATH.
// Set TAKE=0,1 for replacement takes, or TAKE=audio / TAKE=mux to reuse frames.
import {practice} from '../tests/practice.mjs'
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const fps=60,sr=48000
// course, first physics frame, seconds, special opening
const shots=[
 [0,42,2,true],[0,494,2],[0,925,1.5],
 [1,201,1.5],[1,463,2],[1,1766,2],[1,4074,1.5],
 [2,1060,2],[2,1704,3],
 [3,1800,3],[3,2952,2],
 [4,1160,1.5],[4,1968,2],[4,4940,2],[4,6640,2],[4,7210,2]
]
const duration=shots.reduce((a,b)=>a+b[2],0)
if(duration!==32)throw Error('16 bars required, got '+duration)
const path=resolve('.cache/trailer')
const dir=resolve(process.env.MEDIA||'.cache/Steamworks'),bin=process.env.FFMPEG||'ffmpeg'
const job=process.env.TAKE,frames=duration*fps
await mkdir(path,{recursive:true});await mkdir(dir,{recursive:true})
const part=i=>resolve(path,'fx'+i+'.json')
const frame=i=>resolve(path,String(i).padStart(5,'0')+'.jpg')
const wave=resolve(path,'score.raw')
const hook=`C,sound,makeKitchenAudio,
  record(){
   window.effects=[]
   sound.ctx={state:'running',resume:()=>Promise.resolve(),suspend:()=>Promise.resolve()}
   sound.engine={open(){},close(){},mix(){},cue(id,v){effects.push([time,id,v])}}
  }`
if(job!=='mux'){
 const {course,page,done}=await practice({size:[1920,1080],hook,
   storage:{'jinri-guqing.profile.v2':{options:{quality:2}},'jinri-guqing.cleared.v1':[0,1,2,3,4]}})
 try{
  await page.evaluate(async()=>{
    await document.fonts.ready
    qa.record()
    window.caughtFrame=0
    window.catchUp=to=>{
      while(caughtFrame<to){
        if(caughtFrame===0)input('KeyW')
        if(caughtFrame===18)input('KeyW',false)
        if(caughtFrame>=119&&caughtFrame%14===7&&qa.v.holder){input('Space');input('Space',false)}
        step();qa.camera(1/120,qa.v.time);caughtFrame++
      }
    }
  })
  let start=0
  for(const [n,[i,from,seconds,caught]] of shots.entries()){
    const count=seconds*fps,begin=start;start+=count
    if(job&&!job.split(',').includes(String(n)))continue
    await course(i)
    await page.evaluate(({from,caught})=>{
      if(caught)catchUp(from)
      else forward(from,2)
      window.effects=[]
    },{from,caught})
    for(let t=0;t<count;t++){
      await page.evaluate(({at,caught})=>{
        if(caught)catchUp(at)
        else forward(at,2)
        if(qa.v.state!=='play')throw Error('Unexpected end at frame '+at)
        render()
        // Solve the HUD's CSS transition on the same virtual clock.
        for(const a of document.getAnimations())if(a.effect.getTiming().iterations!==Infinity)a.finish()
      },{at:from+2*t,caught})
      await page.screenshot({path:frame(begin+t),type:'jpeg',quality:97,timeout:30000})
    }
    const fx=await page.evaluate(()=>effects)
    await writeFile(part(n),JSON.stringify(fx.map(([t,id,v])=>[t-from/120+begin/fps,id,v])))
    console.log('Take',n+1,'of',shots.length,'course',i+1,'captured',start,'/',frames,'frames,',fx.length,'cues')
  }
  const events=[]
  for(let i=0;i<shots.length;i++){
    try{events.push(...JSON.parse(await readFile(part(i),'utf8')))}
    catch{if(job&&job!=='audio')process.exitCode=1;else throw Error('Missing take '+i)}
  }
  if(!process.exitCode){
   await page.evaluate(async({events,duration,sr})=>{
    // This is a single performance of the score with recorded gameplay cues,
    // rendered offline in stereo. Do not record any output from other apps.
    qa.showMenu()
    const ctx=new OfflineAudioContext(2,Math.round(sr*(duration+2.2)),sr)
    let t=0,pump
    const virtual=new Proxy(ctx,{get(target,k){
       if(k==='currentTime')return t
       if(k==='state')return 'running'
       const val=target[k]
       return typeof val==='function'?val.bind(target):val
    }})
    Object.assign(qa.C.audio,{tempo:120,music:1.24,signals:.87,effects:.81,kitchen:.41,duck:.62})
    const engine=qa.makeKitchenAudio(virtual)
    const si=window.setInterval
    window.setInterval=cb=>{pump=cb;return 0}
    try{engine.open('menu')}finally{window.setInterval=si}
    const schedule=[]
    for(let n=0;n<duration*24;n++)schedule.push([n/24,'pump'])
    for(const [when,id,gain] of events){
      if(['ticket','alarm6','mutter','rain6','foot'].includes(id))continue
      schedule.push([Math.max(0,when),id,gain])
    }
    schedule.push([.002,'ticket',1],[5.51,'page',1],[12.52,'page',1],[17.51,'page',1],[22.51,'page',1])
    for(const [at,id,v=1] of schedule.sort((a,b)=>a[0]-b[0])){
      t=at
      if(id==='pump')pump()
      else engine.cue(id,v)
    }
    t=duration-.017
    const timer=window.setTimeout
    window.setTimeout=()=>0
    try{engine.close('win')}finally{window.setTimeout=timer}
    const mix=await ctx.startRendering()
    const channels=[mix.getChannelData(0),mix.getChannelData(1)]
    window.stereo=new Float32Array(mix.length*2)
    for(let n=0;n<mix.length;n++)for(let j=0;j<2;j++)stereo[2*n+j]=channels[j][n]
   },{events,duration,sr})
   const chunks=[]
   for(let start=0;start<sr*(duration+2.2)*2;start+=81920){
    const data=await page.evaluate(start=>{
      const part=new Uint8Array(stereo.buffer,start*4,Math.min(81920*4,stereo.byteLength-start*4))
      let text=''
      for(let k=0;k<part.length;k+=16384)text+=String.fromCharCode(...part.subarray(k,k+16384))
      return btoa(text)
    },start)
    chunks.push(Buffer.from(data,'base64'))
   }
   await writeFile(wave,Buffer.concat(chunks))
   console.log('Original score and gameplay SFX',events.length,'events')
  }
 }finally{await done()}
}
if(!process.exitCode&&!process.env.NO_MUX){
 await stat(frame(frames-1))
 const encode=spawn(bin,['-hide_banner','-loglevel','error','-y',
   '-framerate','60','-i',resolve(path,'%05d.jpg'),
   '-framerate','60','-loop','1','-t','2.2','-i',resolve(dir,'EndCard.png'),
   '-f','f32le','-ar','48000','-ac','2','-i',wave,
   '-filter_complex',
   '[0:v]scale=1920:1080:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1[v];'+
   '[1:v]scale=1920:1080:out_color_matrix=bt709,format=yuv420p,setsar=1[card];'+
   '[v][card]concat=n=2:v=1:a=0,fade=t=out:st=33.9:d=0.3[video];'+
   '[2:a]loudnorm=I=-15:TP=-1.2:LRA=9,aresample=48000,afade=t=out:st=33.72:d=0.48[audio]',
   '-map','[video]','-map','[audio]','-c:v','libx264','-preset','medium','-threads','8','-tune','animation',
   '-pix_fmt','yuv420p','-b:v','20M','-maxrate','32M','-bufsize','46M','-g','120','-r','60',
   '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-ar','48000','-ac','2','-b:a','192k',
   '-movflags','+faststart','-metadata','title=今日沽清 · 后厨大逃亡',resolve(dir,'Gameplay.mp4')],
   {stdio:'inherit',windowsHide:true})
 const [code]=await once(encode,'close')
 if(code)throw Error('ffmpeg returned '+code)
 await writeFile(resolve(dir,'TrailerPreview.jpg'),await readFile(frame(966)))
 console.log('Wrote',resolve(dir,'Gameplay.mp4'))
}
