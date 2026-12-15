import test from 'node:test'
import assert from 'node:assert/strict'
import {Banquet} from '../src/banquet.js'
import {nightRun,parades} from '../src/ferry.js'
import {ferryRoute} from './night-ferry.mjs'
const services=help=>({help:()=>help,checkpoint(){},sound(){},collect(){},notify(){}})
test('Eight lion gates leave room to ring, and are introduced between the checkpoint lines',()=>{
  assert.deepEqual(parades,[41,116,193,273,353,423,503,583])
  assert.ok(nightRun.every(([s,row],i)=>row.length===3&&(!i||nightRun[i-1][0]<s)))
  const p=new Banquet(services(false),true)
  assert.equal(p.canTrick(),false)
  for(const s of parades){
    for(const d of [27.96,19.39,6.63]){
      p.reset();p.s=s-d
      assert.equal(p.bellRow(),s)
      const before=p.objects.map(o=>o.used)
      assert.equal(p.trick(),true)
      assert.equal(p.trick(),false)
      assert.equal(p.rung.size,1)
      assert.ok(p.objects.every((o,i)=>o.s===s?o.used&&o.served===0:o.used===before[i]))
      p.restore()
      assert.ok(p.objects.filter(o=>o.s===s).every(o=>!o.used&&o.served===-1))
    }
    p.reset();p.s=s-6.59
    assert.equal(p.canTrick(),false)
  }
})
test('Night ferry in real time and relaxed tempo, with a medal for every lantern',()=>{
 for(const help of [false,true]){
  const v={keys:{},state:'play'},p=new Banquet({...services(help),win(){v.state='end'}},true)
  globalThis.qa={v,stage:{player:p}}
  globalThis.input=(key,down=true)=>{v.keys[key]=down;if(down)key==='KeyF'?p.trick():p.press(key)}
  globalThis.step=()=>p.tick(1/120,v.keys)
  try{
    const route=ferryRoute();route.advance(13500)
    assert.equal(v.state,'end')
    assert.deepEqual([p.collected,p.rung.size,p.dents,p.blocks,p.misses],[7,8,0,0,0])
    assert.ok(p.coins>=36)
  } finally { for(const k of ['qa','input','step'])delete globalThis[k] }
 }
})
test('Missing a call spends at most one shield or life and never awards a ring',()=>{
 for(const lane of [0,-1,1])for(const guard of [false,true]){
  const p=new Banquet(services(false),true)
  p.s=35;p.speed=8;p.x=2.7*lane;p.target=lane;p.shield=guard
  for(let j=0;j<165;j++)p.tick(1/120,{})
  assert.deepEqual([p.rung.size,p.dents,p.blocks,p.life],[0,guard?0:1,guard?1:0,guard?3:2])
  assert.ok(p.s>42&&p.objects.filter(o=>o.s===41).every(o=>o.used))
 }
})
