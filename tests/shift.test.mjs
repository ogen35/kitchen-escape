import {test} from 'node:test'
import assert from 'node:assert/strict'
import {layout,Wharf,move,loaded} from '../src/wharf.js'
import {solveShift,pullDirection,tug,shifts} from '../src/claws.js'
const keys=['KeyA','KeyD','KeyW','KeyS']
const order=()=>shifts.map((_,i)=>{const m=layout(i,true);return solveShift(m,move,m.start,true)})
test('Every extra dock requires the claws, can take its ticket, and has a zero-waste exit',()=>{
  let steps=0,tugs=0,slides=0
  for(const [i,route] of order().entries()){
    const m=layout(i,true)
    assert.ok(shifts[i].every(s=>s.length===m.w))
    assert.equal(m.start.boxes.length,m.scales.length)
    assert.equal(solveShift(m,move,m.start,false,1,false),null)
    let q=m.start,face=1
    for(let d of route){
      const next=d===4?tug(m,q,face):move(m,q,d)
      face=d===4?pullDirection(m,q,face):d
      if(d===4)tugs++
      assert.ok(next)
      if(next.boxes.some((b,j)=>Math.abs(b-q.boxes[j])>0&&![1,m.w].includes(Math.abs(b-q.boxes[j]))))slides++
      assert.ok(!next.boxes.includes(next.at))
      q=next;steps++
    }
    assert.equal(q.at,m.exit)
    assert.equal(loaded(m,q),true)
    if(m.gold>=0)assert.equal(q.got,true)
  }
  assert.ok(steps<=140&&tugs>=5&&slides>0,'steps '+steps+' pulls '+tugs+' slides '+slides)
})
test('Late shift simulation agrees with hints and can undo and repeat pulls',()=>{
  let won=0
  const shell={checkpoint(){},collect(){},notify(){},sound(){},win(){won++}}
  const p=new Wharf(shell,true)
  const clock=(n=1)=>{while(n--&&!won)p.tick(1/120,{})}
  p.press('KeyH');assert.equal(p.advice,4)
  assert.match(p.read().hint,/空格回拉/)
  assert.ok(p.trick());clock(38)
  p.press('KeyZ');clock(21)
  assert.deepEqual(p.q,p.map.start)
  for(const path of order()){
    for(const d of path){
      if(d===4)assert.ok(p.trick());else p.press(keys[d])
      while(p.busy)clock()
    }
    while(p.ending&&!won)clock()
  }
  assert.equal(won,1);assert.equal(p.collected,7)
})
