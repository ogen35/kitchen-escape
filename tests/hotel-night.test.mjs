import test from 'node:test'
import assert from 'node:assert/strict'
import {Flight} from '../src/flight.js'
import {lowRoute,highRoute} from './night-tea.mjs'

function run(route,limit=3200,assisted=false){
  const keys={},io={points:[],slips:[],wins:0,help:()=>assisted,sound(){},notify(){},
    checkpoint(i){this.points.push(i)},collect(m){this.slips.push(m)},win(){this.wins++}}
  const p=new Flight(io,true),landed=new Set(),boosts=[],rims=[]
  let next=0
  for(let i=0;i<limit&&!io.wins;i++){
    while(route[next]?.[0]===i){
      const [,key,down]=route[next++]
      assert.notEqual(keys[key]??false,down)
      keys[key]=down
      if(!down)continue
      if(key==='KeyF')assert.ok(p.trick(),'second beat at '+i)
      else p.press(key)
    }
    const cup=p.stand,oldX=p.x
    p.tick(1/120,keys)
    if(cup?.boiled===p.clock)boosts.push(cup.x)
    if(p.stand?.type==='leaf')landed.add(p.stand.x)
    if(p.stand?.type==='rim'&&cup!==p.stand)rims.push(p.stand.x)
    assert.ok(Math.abs(p.x-oldX)<=8/120+1e-6,'horizontal jump at tick '+i)
    assert.ok(Number.isFinite(p.x+p.y+p.vx+p.vy))
  }
  return {p,io,boosts,rims,landed:[...landed]}
}
for(const [route,high] of [[lowRoute,false],[highRoute,true]]){
  test('Night tea · '+(high?'flower path and three receipts':'lower baskets without an extra beat'),()=>{
    const {p,io,landed,boosts}=run(route)
    assert.equal(io.wins,1)
    assert.equal(p.misses,0)
    assert.deepEqual(io.points,[1,2,3])
    assert.deepEqual(io.slips,high?[1,3,7]:[])
    assert.deepEqual(landed,high?[13.83,39.82,46.46,71.66,78.42]:[])
    assert.deepEqual(boosts,high?[6.32,32.61,64.09]:[])
    const eased=run(route,3200,true)
    assert.equal(eased.io.wins,1)
    assert.equal(eased.p.misses,0)
    assert.deepEqual(eased.io.slips,io.slips)
  })
}
test('Night tea · missed third beat lands on the lid and rejoins the path',()=>{
  const skip=highRoute.filter(([tick])=>tick!==1472&&tick!==1474)
  const {p,io,rims}=run(skip)
  assert.deepEqual(rims,[78.11])
  assert.equal(io.wins,1)
  assert.equal(p.misses,0)
  assert.equal(p.collected,3)
})
test('Night tea · restoring clears the kettle but keeps the earned receipts',()=>{
  const {p}=run(highRoute,1008)
  assert.equal(p.point,1)
  assert.equal(p.collected,3)
  p.restore()
  assert.equal(p.stand,p.steps[1])
  assert.equal(p.brew,0)
  assert.ok(p.beds.filter(b=>b.type==='cup').every(b=>b.boiled<0))
  assert.equal(p.collected,3)
  p.reset()
  assert.equal(p.collected,0)
  assert.equal(p.stand,p.steps[0])
  const day=new Flight(p.io)
  assert.ok(!day.night&&day.beds.every(b=>!['cup','leaf'].includes(b.type)))
  assert.equal(day.fans.length,5)
})
