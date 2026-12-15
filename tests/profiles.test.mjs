import test from 'node:test'
import assert from 'node:assert/strict'
import {Pad,padText} from '../src/pad.js'
let serial=0
const key='jinri-guqing.profile.v2',old='jinri-guqing.cleared.v1'
async function load(data={},fail=false){
  globalThis.localStorage={
    getItem(k){if(fail)throw Error('storage disabled');return data[k]??null},
    setItem(k,v){if(fail)throw Error('storage disabled');data[k]=v}
  }
  return await import('../src/service.js?case='+ ++serial)
}
test('Legacy clears migrate only distinct integer level IDs',async()=>{
 const data={[old]:'[0,-1,1,7,null,"3",1,1.2]'}
 const g=await load(data)
 assert.deepEqual([...g.cleared],[0,1])
 assert.deepEqual(g.records.map(r=>r.bits),[1,1,0,0,0])
 g.award(2,79,false,false)
 const b=await load(data)
 assert.equal(b.cleared.size,3);assert.equal(b.records[2].best,79)
 assert.deepEqual(JSON.parse(data[old]),[0,1,2])
})
test('Broken saved values cannot become achievements, times, or configuration',async()=>{
 const g=await load({[key]:JSON.stringify({options:{volume:-1,music:'off',quality:'Ultra',help:0,reduce:true},
   records:[{bits:2,best:21},{bits:99},{bits:7,best:'0',wins:-35}],relay:{wins:1.2,splits:[2,3,4,5]}}),[old]:'broken'})
 assert.deepEqual(g.options,{volume:80,music:true,muted:false,quality:1,help:false,reduce:true})
 assert.deepEqual(g.records[2],{bits:7,best:0,wins:1})
 assert.deepEqual([...g.cleared],[2])
 assert.deepEqual(g.relayRecord,{wins:0,sweep:0,splits:[]})
 const b=await load({[key]:'{bad'})
 assert.equal(b.cleared.size,0)
})
test('No storage access still allows a full play session',async()=>{
 const g=await load({},true)
 for(let i=0;i<5;i++)g.award(i,20,true,false)
 assert.equal(g.cleared.size,5);assert.equal(g.canSave,false)
})
test('Normal stars merge with special stars from assist, never replacing the PB',async()=>{
 const g=await load()
 for(let i=0;i<5;i++){
   const target=g.courses[i][5]
   const r=g.award(i,target,false,false)
   assert.deepEqual(r,{newBest:true,bits:5})
   assert.deepEqual(g.award(i,target-10,true,true),{newBest:false,bits:3})
   g.award(i,target+1,false,false)
   assert.equal(g.records[i].best,target)
   assert.equal(g.marks(g.records[i].bits),3)
   assert.ok(g.stats(i).includes('满星'))
 }
 assert.equal(g.clock(3*60+25.79999),'03:25.7')
 assert.equal(g.clock(3599.989),'59:59.9')
 assert.equal(g.clock(3600),'60:00.0')
})
test('Relay refuses out of order, double submission and assisted record changes',async()=>{
 const g=await load(),r=new g.Relay()
 r.submit(1,78,7);assert.equal(r.splits.length,0)
 r.restart(6);r.restart(8)
 for(let i=0;i<5;i++)r.submit(i,21,7)
 assert.equal(r.clock(),119)
 assert.equal(r.best,true);assert.equal(r.finished,true)
 r.submit(4,21,7)
 const b=new g.Relay(true)
 for(let i=0;i<5;i++)b.submit(i,15,3)
 assert.ok(!b.best)
 assert.deepEqual(g.relayRecord,{wins:2,sweep:1,splits:[35,21,21,21,21]})
 const c=new g.Relay()
 c.submit(0,28,7);assert.equal(c.delta(),'快 7.0 秒')
})
test('Standard controller ignores jitter, releases once and has a neutral gate on blur',()=>{
 const events=[],p=new Pad((k,d)=>events.push(k+(d?'+':'-')),()=>events.push('OUT'))
 const pad={id:1,index:0,connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
 const poll=(x,mode='play')=>{pad.axes[0]=x;p.poll([pad],mode)}
 poll(.34);poll(.8);poll(.49);poll(.6);poll(.23);poll(0)
 assert.deepEqual(events,['KeyD+','KeyD-'])
 pad.buttons[2].pressed=true;poll(0);poll(0,'menu')
 pad.buttons[2].pressed=false;poll(0,'menu')
 assert.deepEqual(events.slice(2),['KeyZ+','KeyZ-'])
 p.suspend();poll(.93);poll(.97);poll(0)
 assert.equal(events.length,4)
 poll(-.8);pad.connected=false;poll(0)
 assert.deepEqual(events.slice(4),['KeyA+','OUT'])
 assert.equal(padText('按住空格，W / S 调角度，退格键重试'),'按住Ａ，↑ / ↓ 调角度，LB重试')
})
