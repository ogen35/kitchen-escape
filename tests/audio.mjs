// Render the real mixer graph offline. No microphone, speaker capture or
// alteration of the system volume. Count only the high-heat warning bursts.
import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const {page,done,course}=await practice({size:[960,540],hook:'makeKitchenAudio,sound,S'})
try{
 await course(1)
 const result=await page.evaluate(async()=>{
   let t=0,pump
   const sr=48000,duration=4
   const ctx=new OfflineAudioContext(2,sr*duration,sr)
   const clock=new Proxy(ctx,{get(target,k){
     if(k==='currentTime')return t
     if(k==='state')return 'running'
     const val=target[k]
     return typeof val==='function'?val.bind(target):val
   }})
   const bursts=[]
   const connect=AudioBufferSourceNode.prototype.connect
   AudioBufferSourceNode.prototype.connect=function(node,...args){
     if(node.type==='bandpass'&&node.frequency.value===4650)bursts.push(Math.round(t*1000))
     return connect.call(this,node,...args)
   }
   const orig=window.setInterval
   try{
     const mixer=qa.makeKitchenAudio(clock)
     window.setInterval=fn=>{pump=fn;return 0}
     try{mixer.open('reset')}finally{window.setInterval=orig}
     for(let i=0;i<100;i++){
       t=i*.04
       qa.v.fish.heat=i<10?qa.S.tremor-1:i<35?qa.S.tremor:qa.S.maxHeat-1
       if(i===45)mixer.cue('pan',80)
       if(i===60){qa.options.muted=true;mixer.mix()}
       if(i===72)mixer.cue('page',1)
       if(i===80){qa.options.muted=false;qa.options.music=false;mixer.mix()}
       if(i===86)mixer.cue('ticket',1)
       pump()
     }
     const pcm=await ctx.startRendering()
     const stats=(a,b)=>[0,1].map(c=>{
       let max=0,power=0
       const data=pcm.getChannelData(c).subarray(Math.round(a*sr),Math.round(b*sr))
       for(let v of data){
         if(!Number.isFinite(v))throw Error('invalid PCM')
         max=Math.max(max,Math.abs(v));power+=v*v
       }
       return {max,rms:Math.sqrt(power/data.length)}
     })
     return {bursts,playing:stats(0,2.4),mute:stats(2.91,3.18),fx:stats(3.43,4)}
   }finally{AudioBufferSourceNode.prototype.connect=connect}
 })
 console.log(result)
 for(const c of [...result.playing,...result.fx]){
   assert(c.rms>.0003&&c.max<1,'audible stereo below full scale')
 }
 assert.ok(result.mute.every(c=>c.max<1e-6),'mute also silences actions')
 assert.deepEqual(result.bursts.filter(t=>t<1400),[400,840,1280])
 const hot=result.bursts.filter(t=>t>=1800)
 assert.ok(hot.length>14&&hot.length<22)
 for(let i=1;i<hot.length;i++)assert.ok(hot[i]-hot[i-1]>=100&&hot[i]-hot[i-1]<=140)
 console.log('PASS · stereo, mute, effects with music off, warning rhythm changes with heat')
}finally{await done()}
