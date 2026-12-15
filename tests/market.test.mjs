import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Wharf,layout,move,solve,loaded} from '../src/wharf.js'
import {solveShift} from '../src/claws.js'
import {stampDelay,lightDelay,bellDelay} from '../src/cargo.js'
const keys=['KeyA','KeyD','KeyW','KeyS']
const dt=1/120
function dock(night=false){
  const cues=[],receipts=[]
  let won=false
  const p=new Wharf({
    sound(id,v){cues.push({id,v,t:p.clock})},
    collect(value){receipts.push(value)},
    win(){won=true},notify(){},checkpoint(){}
  },night)
  function tick(n=1){
    for(let k=0;k<n&&!won;k++)p.tick(dt,{})
  }
  return {p,cues,receipts,tick,get won(){return won}}
}
const location=(map,id)=>[id%map.w,Math.floor(id/map.w)]

test('Ice keeps moving as the crab turns. The stamp, gate light and bell follow in order',()=>{
  const {p,tick,cues}=dock()
  p.point=3;p.restore()
  const [,b]=p.map.start.boxes
  p.q={...p.q,at:b+1,boxes:[p.map.scales[0],b]}
  p.press('KeyA')
  assert.equal(p.busy,.215)
  assert.equal(p.q.at,b)
  assert.ok(loaded(p.map,p.q))
  assert.deepEqual(p.q.boxes,p.map.scales)
  const m=p.cargo.last
  assert.ok(m.ice&&m.on)
  const id=p.q.boxes[1]
  const x=()=>p.cargo.crate(1,id,p.clock)[0]
  p.press('KeyD')
  tick(25)
  assert.equal(p.q.at,b)
  tick()
  assert.equal(p.q.at,b+1)
  assert.ok(x()>id%p.map.w)
  const sliding=x()
  tick(6)
  assert.ok(x()<sliding)
  assert.match(p.read().resource,/1 \/ 2/)
  while(p.clock<m.at)tick()
  assert.equal(x(),id%p.map.w)
  assert.ok(cues.some(c=>c.id==='pan'&&c.t>=m.at))
  while(p.clock<m.at+stampDelay)tick()
  assert.match(p.read().resource,/2 \/ 2/)
  assert.doesNotMatch(p.read().hint,/闸门已开/)
  while(p.clock<m.at+lightDelay)tick()
  assert.match(p.read().hint,/闸门已开/)
  assert.equal(cues.filter(c=>c.id==='cart6').length,0)
  while(p.clock<m.at+bellDelay)tick()
  assert.equal(cues.filter(c=>c.id==='cart6').length,1)
})

test('Undo samples the live position and cancels pending impacts, including repeated undo',()=>{
  for(const elapsed of [1,3,9,16,23,27,37,47]){
    const {p,tick,cues}=dock()
    p.point=3;p.restore()
    const [a,b]=p.map.start.boxes
    p.q={...p.q,at:a-1,boxes:[a,p.map.scales[1]]}
    p.press('KeyD');tick(elapsed)
    const before=p.cargo.crate(0,p.q.boxes[0],p.clock)
    const feet=p.cargo.crab(p)
    p.press('KeyZ')
    assert.deepEqual(p.cargo.crate(0,a,p.clock),before)
    assert.deepEqual(p.cargo.crab(p),feet)
    tick(140)
    assert.ok(!loaded(p.map,p.q))
    assert.equal(p.cargo.openAt,Infinity)
    assert.deepEqual(p.cargo.crate(0,a,p.clock),location(p.map,a))
    assert.ok(!cues.some(c=>c.id==='cart6'||c.id==='flop'))
    p.press('KeyD');tick(6);p.restore();tick(140)
    assert.equal(p.cargo.last,null)
    assert.deepEqual(p.q.boxes,[a,b])
    assert.ok(!cues.some(c=>c.id==='cart6'||c.id==='flop'))
  }
  const {p,tick,cues}=dock()
  p.press('KeyW');p.press('KeyW');p.press('KeyA')
  tick(29)
  p.press('KeyZ');tick(3);p.press('KeyZ')
  tick(150)
  assert.deepEqual(p.q,p.map.start)
  assert.deepEqual(p.cargo.crab(p),location(p.map,p.map.start.at))
  assert.equal(p.queue.length,0)
  assert.ok(!cues.some(c=>c.id==='pan'||c.id==='cart6'))
})

test('Rapid push and pull routes keep the original input locks and all ten rooms',()=>{
  for(const night of [false,true]){
    const sim=dock(night),{p,tick,receipts}=sim
    let actions=0
    for(let room=0;room<5;room++){
      const map=layout(room,night)
      const path=night?solveShift(map,move,map.start,true):solve(map,map.start,true)
      assert.equal(p.point,room)
      for(const d of path){
        if(d===4)assert.ok(p.trick())
        else p.press(keys[d])
        assert.equal(p.busy,d===4?.265:p.old.boxes.includes(p.q.at)?.215:.126)
        actions++
        while(p.busy){
          tick()
          const points=[p.cargo.crab(p),...p.q.boxes.map((id,i)=>p.cargo.crate(i,id,p.clock))]
          assert.ok(points.flat().every(Number.isFinite))
        }
        assert.deepEqual(p.cargo.crab(p),location(p.map,p.q.at))
      }
      while(p.ending&&!sim.won)tick()
    }
    assert.ok(sim.won)
    assert.equal(actions,night?98:123)
    assert.deepEqual(receipts,[1,3,7])
  }
})
