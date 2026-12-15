import assert from 'node:assert/strict'
import test from 'node:test'
import {Banquet,lane} from '../src/banquet.js'
import {parades,paradeTime} from '../src/ferry.js'
import {lionGates} from '../src/lion.js'
import {group} from '../src/art.js'
import {curtain,passCurtain} from '../src/roomService.js'
import {padText} from '../src/pad.js'

const io={help:()=>false,checkpoint(){},collect(){},sound(){},notify(){}}

test('The cloth keeps both keyboard and pad prompts until the rear axle passes',()=>{
  const p=new Banquet(io,true)
  p.speed=11.19
  p.s=555.01;p.target=1;p.x=lane
  assert.equal(p.bellRow(),583)
  assert.match(p.read().title,/按住 S/)
  assert.match(padText(p.read().title),/↓/)
  p.press('KeyS')
  for(let i=0;i<100&&p.s<563.8;i++){
    p.tick(1/120,{KeyS:true})
    assert.ok(p.curtainPrompt())
    assert.doesNotMatch(p.read().title,/鸣铃|跳/)
    if(p.s<562.68)assert.equal(p.read().title,'保持俯身')
  }
  p.s=564
  assert.equal(p.curtainPrompt(),undefined)
  assert.match(padText(p.read().title),/Ｘ/)
  assert.ok(p.trick())
  p.reset()
  p.speed=11.19;p.crouch=true
  for(const s of [527.96,528.11,528.55,529.64,530.33]){
    p.s=s;assert.doesNotMatch(p.read().title,/跳/)
  }
  p.s=531.01;assert.match(p.read().title,/跳/)
})

test('A curtain touches the ears before it folds, then clears the camera',()=>{
  const o={s:167,x:0,hit:-1},p={s:0,x:0,crouch:true,clock:0}
  const panel=curtain(),other=panel.clone()
  const lower=panel.children[0].children[0]
  const y=()=>lower.localToWorld(lower.position.clone().set(0,-1.489,0)).y
  for(const d of [-3,-1,-.24]){
    p.s=o.s+d
    passCurtain(panel,o,p,false)
    assert.ok(Math.abs(y()-2.199)<.001)
  }
  p.s=167.12;passCurtain(panel,o,p,false)
  assert.ok(y()>2.199&&y()<2.27)
  assert.notEqual(lower.geometry,other.children[0].children[0].geometry)
  p.s=168.02;passCurtain(panel,o,p,false)
  assert.ok(y()>2.69)
  p.s=172.72;passCurtain(panel,o,p,false)
  assert.ok(panel.position.y>3&&y()>5.5)
  p.s=166.22;passCurtain(panel,o,p,true)
  assert.equal(lower.rotation.x,0)
  assert.ok(Math.abs(y()-2.199)<.001)
})

test('Near and far rings keep all eight gates open, with one eye leading',()=>{
  const p=new Banquet(io,true)
  const gate=lionGates(group())
  for(const row of parades){
    const o=p.objects.find(o=>o.s===row&&o.type==='L')
    const view=gate(o),head=view.m.getObjectByName('wake-lion')
    const eyes=head.children.filter(m=>m.name==='lion-eye')
    for(const x of [-lane,0,lane])for(const lead of [6.601,14.2,27.99]){
      p.reset();p.s=row-lead;p.x=x;p.target=x/lane
      view.wake(p,false,false)
      assert.equal(eyes.filter(m=>m.visible).length,0)
      assert.ok(p.trick())
      p.clock=.198*o.tempo;view.wake(p,false,false)
      assert.equal(eyes.filter(m=>m.visible).length,1)
      assert.ok(head.position.y<1.76)
      assert.ok(Math.abs(head.rotation.z)>.28)
      p.s=row-2.23;p.clock=(lead-2.23)/11.19
      assert.ok(paradeTime(o,p.clock)>.829)
      for(const reduced of [false,true]){
        view.wake(p,reduced,false)
        assert.ok(head.position.y>5.6)
        if(reduced)assert.equal(Math.abs(head.rotation.z),0)
      }
      p.s=row+4;p.clock=(lead+4)/11.19
      view.wake(p,false,false)
      assert.ok(head.position.y>7.25)
    }
  }
})
