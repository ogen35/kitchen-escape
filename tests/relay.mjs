import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const profile='jinri-guqing.profile.v2'
const {page,shot,done}=await practice({size:[1280,720],storage:{'jinri-guqing.cleared.v1':[0,1,2,3,4]},
 hook:'get relay(){return relay},get entry(){return invitation},relayRecord,get assisted(){return assisted}'})
const send=(...codes)=>page.evaluate(codes=>{
  for(const k of codes){input(k);input(k,false)}
  render()
},codes)
const snap=async name=>{
 if(!process.env.PICS)return
 await page.waitForTimeout(320)
 await shot(name)
}
const peek=()=>page.evaluate(()=>{
 const {state,selected,time}=qa.v
 return {state,selected,time,assisted:qa.assisted,relay:qa.relay,record:qa.relayRecord}
})
const finish=async i=>page.evaluate(i=>{
 setup(i);driver.advance(14000)
 if(qa.v.state!=='end')throw new Error('course '+i+' stuck')
 render()
},i)
try{
 await snap('unlocked')
 await send('KeyT')
 assert.equal(await page.evaluate(()=>qa.entry),true)
 await snap('invitation')
 await send('Escape','KeyT','Space')
 assert.equal((await peek()).relay.restarts,0)
 await page.evaluate(()=>step(300))
 await send('KeyP');const t=await peek()
 await page.evaluate(()=>step(960))
 assert.equal((await peek()).time,t.time)
 await send('KeyP','KeyR')
 assert.ok(Math.abs((await peek()).relay.debt-2.5)<1e-8)
 await page.evaluate(()=>{input('KeyW');step(18);input('KeyW',false);step(540);render()})
 assert.equal((await peek()).state,'end')
 await send('Space')
 assert.equal((await peek()).relay.restarts,2)
 await snap('runLive')
 for(let i=0;i<5;i++){
  if(i)await send('Space')
  await finish(i)
  const z=await peek()
  assert.deepEqual(z.relay.bits,Array(i+1).fill(7))
  if(!i){
    assert.ok(z.relay.splits[0]>18)
    await send('KeyR')
    assert.equal((await peek()).state,'end')
  }
 }
 await send('Space')
 assert.match(await page.locator('#end').innerText(),/满星出逃/)
 await snap('runReceipt')
 const p=await peek()
 assert.equal(p.record.sweep,1)
 assert.equal(p.record.wins,1)
 assert.equal(p.relay.best,true)
 await send('KeyG')
 assert.equal((await peek()).state,'photo')
 await send('Space','KeyT','Space')
 for(let i=0;i<5;i++){
  if(i)await send('Space')
  await finish(i)
 }
 await send('Space')
 const b=await peek()
 assert.equal(b.record.sweep,2)
 assert.equal(b.relay.best,true)
 assert.ok(p.record.splits[0]>b.record.splits[0]+6)
 await send('KeyT','Space','KeyP','KeyQ','KeyW','KeyW','KeyD','KeyD','Escape','KeyP')
 let data=await peek()
 assert.equal(data.relay.assisted,true)
 assert.equal(data.assisted,true)
 for(let i=0;i<5;i++){
   if(i)await send('Space')
   await finish(i)
 }
 await send('Space')
 assert.match(await page.locator('#end').innerText(),/舒缓完赛/)
 data=await peek()
 assert.equal(data.record.wins,3);assert.equal(data.record.sweep,2)
 assert.equal(data.relay.best,false)
 assert.deepEqual(data.record.splits,b.record.splits)
 await send('Space','KeyT','Space','Escape','Escape')
 assert.equal((await peek()).state,'menu');assert.equal((await peek()).relay,null)
 const stored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).relay,profile)
 assert.deepEqual(stored,data.record)
 console.log('PASS · relay · death, restart, pause, 3 complete runs, PB, assist and exit',stored)
}finally{await done()}
