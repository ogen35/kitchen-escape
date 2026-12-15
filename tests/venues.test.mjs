import test from 'node:test'
import assert from 'node:assert/strict'
import {Flight} from '../src/flight.js'
import {Banquet,goal,lane} from '../src/banquet.js'
import {Wharf,rooms,layout,move,loaded,solve} from '../src/wharf.js'
import {flightJumps,flightWait,playerRoute} from './routes.mjs'

const dt=1/120
function sink(assist=false){
 const io={wins:0,points:[],items:[],last:'',help:()=>assist,
   sound(){},win(){this.wins++},collect(k){this.items.push(k)},
   checkpoint(n){this.points.push(n)},notify(s){this.last=s}}
 return io
}
function run(i,Stage){
 const io=sink(),p=new Stage(io),keys={}
 globalThis.qa={v:{keys,get state(){return io.wins?'end':'play'}},stage:{player:p}}
 globalThis.input=(k,d=true)=>{keys[k]=d;if(d)p.press(k)}
 globalThis.step=()=>p.tick(dt,keys)
 try{
   const paths=rooms.map((r,i)=>solve(layout(i),undefined,true))
   playerRoute(i,{flightWait,flightJumps,paths}).advance(15000)
 }finally{for(const k of ['qa','input','step'])delete globalThis[k]}
 assert.equal(io.wins,1)
 assert.equal(p.misses,0)
 assert.equal(p.collected,7)
 assert.deepEqual(io.items,[1,3,7])
 assert.deepEqual(io.points,i===3?[1,2,3,4]:[1,2,3])
 return p
}
test('All five cold rooms have valid edges, solvable gates and a collectable route',()=>{
 let moves=0
 for(let i=0;i<rooms.length;i++){
   const m=layout(i)
   assert.ok(rooms[i].every(row=>row.length===m.w&&row.startsWith('#')&&row.endsWith('#')))
   assert.equal(m.start.boxes.length,m.scales.length)
   const fast=solve(m),all=solve(m,m.start,true)
   assert.ok(fast.length<=all.length)
   let q=m.start
   const state=JSON.stringify(q)
   for(const step of all){
     const prev=JSON.stringify(q)
     const old=q;q=move(m,q,step)
     assert.equal(prev,JSON.stringify(old))
     assert.ok(q)
     assert.equal(q.boxes.length,new Set(q.boxes).size)
     assert.ok(!q.boxes.includes(q.at)&&!q.boxes.includes(m.exit))
     if(q.at===m.exit)assert.ok(loaded(m,q))
   }
   assert.equal(JSON.stringify(m.start),state)
   assert.equal(q.at,m.exit)
   if(m.gold>=0)assert.ok(q.got)
   moves+=all.length
 }
 assert.equal(moves,123)
})
test('An unbalanced scale locks the gate and a jam prompts undo',()=>{
 const m=layout(0),p=new Wharf(sink())
 assert.equal(move(m,{...m.start,at:m.exit+m.w},2),null)
 p.q={...p.q,boxes:[m.w+1]}
 p.press('KeyH')
 assert.equal(p.advice,-1)
 assert.match(p.read().hint,/撤步/)
 p.restore();p.press('KeyH');assert.equal(p.advice,2)
})
test('Ice keeps cargo sliding until a scale, with the crab at the origin of the box',()=>{
 const m=layout(3),q=m.start
 const [a,b]=q.boxes
 const right=move(m,{...q,at:a-1},1)
 const left=move(m,{...q,at:b+1},0)
 assert.equal(right.at,a);assert.equal(left.at,b)
 assert.ok(m.scales.includes(right.boxes[0])&&m.scales.includes(left.boxes[1]))
})
test('Undo while pushing clears the pending direction and restores the state',()=>{
 const p=new Wharf(sink())
 p.press('KeyW');p.press('KeyW');p.press('KeyA')
 for(let j=0;j<19;j++)p.tick(dt,{})
 assert.ok(loaded(p.map,p.q))
 p.press('KeyZ')
 for(let j=0;j<100;j++)p.tick(dt,{KeyW:true})
 assert.ok(!loaded(p.map,p.q))
 assert.equal(p.moves,2)
 assert.equal(p.history.length,1)
 p.press('KeyZ')
 assert.deepEqual(p.q,p.map.start)
})
test('A receipt is awarded once, even when rewinding a push or restoring the room',()=>{
 const io=sink(),p=new Wharf(io)
 p.point=1;p.restore()
 for(const d of solve(p.map,p.q,true)){
   p.attempt(d)
   if(p.collected)break
 }
 assert.equal(p.collected,1);p.press('KeyZ');p.restore()
 assert.equal(p.q.got,true)
 for(const d of solve(p.map,p.q,true))p.attempt(d)
 assert.deepEqual(io.items,[1])
})
test('Wharf full route, zero hints and all three receipts',()=>{
 const p=run(3,Wharf)
 assert.equal(p.moves,123);assert.equal(p.hints,0)
 assert.ok(p.clock<90)
})
test('Glide, buffer and coyote time work at edges',()=>{
 const p=new Flight(sink())
 while(p.stand)p.tick(dt,{KeyD:true})
 for(let j=0;j<6;j++)p.tick(dt,{KeyD:true})
 p.press('Space');p.tick(dt,{KeyD:true})
 assert.ok(p.vy>6)
 while(p.vy>0)p.tick(dt,{KeyD:true,Space:true})
 p.tick(dt,{Space:true});assert.ok(p.glide)
 p.reset();p.stand=null;p.y=.08;p.vy=-2;p.grace=0
 p.press('Space')
 for(let j=0;j<7;j++)p.tick(dt,{})
 assert.ok(p.y>.04&&p.vy>7)
})
test('Catch a small miss on a basket edge but never enter a wicker wall',()=>{
 for(const d of [.12,.81]){
   const p=new Flight(sink()),b=p.beds[1]
   p.x=b.x-b.w*.5-.165;p.stand=null;p.vy=-1;p.vx=5.5;p.y=b.h-d;p.grace=0
   p.tick(dt,{KeyD:true})
   if(d<.32){
     assert.equal(p.stand,b);assert.ok(p.flap>0)
   }else{
     assert.ok(!p.stand&&p.x<b.x-b.w*.5-.153)
   }
 }
})
test('Lid collision returns to the last checkpoint, assist catches the jump',()=>{
 for(const assist of [false,true]){
   const io=sink(assist),p=new Flight(io)
   p.clock=2.91;p.x=p.lids[0].x;p.stand=p.beds[5];p.point=1;p.collected=1
   p.tick(dt,{})
   if(assist){assert.equal(p.misses,0);assert.ok(p.vy>0)}
   else{
     assert.equal(p.misses,1)
     for(let j=0;j<95;j++)p.tick(dt,{})
     assert.equal(p.x,26.4);assert.equal(p.collected,1)
   }
 }
})
test('Steam boosts height and assist glides without a held button',()=>{
 const p=new Flight(sink(true))
 p.stand=null;p.x=p.fans[0][0];p.y=.8;p.tick(dt,{})
 assert.ok(p.jet&&p.vy>0)
 p.x=9;p.stand=null;p.vy=-8;p.tick(dt,{})
 assert.ok(p.glide&&p.vy>=-1.66)
})
test('Flight full route, no falls and all three receipts',()=>{
 assert.ok(run(2,Flight).clock<36)
})
test('Banquet switches cues according to the target lane and previews the next actionable hazard',()=>{
 const p=new Banquet(sink())
 p.s=332;p.speed=10;p.x=lane;p.target=1
 assert.match(p.read().title,/换道/)
 p.press('KeyA');assert.ok(p.read().cue);assert.match(p.read().title,/跳/)
 p.target=-1;p.s=343.9
 assert.match(p.read().title,/布帘/)
})
test('A shield absorbs one crash and cannot be farmed by restoring a checkpoint',()=>{
 const p=new Banquet(sink())
 p.streak=7;p.s=11.7;p.tick(dt,{})
 assert.equal(p.shield,true);assert.equal(p.coins,1)
 p.s=31.77;p.tick(dt,{})
 assert.equal(p.blocks,1);assert.equal(p.shield,false);assert.equal(p.life,3)
 p.restore();p.s=11.7;p.tick(dt,{})
 assert.equal(p.coins,1)
 p.s=31.77;p.tick(dt,{})
 assert.equal(p.life,2);assert.equal(p.dents,1)
})
test('Banquet jump, duck and exact reset after a broken wheel',()=>{
 for(const [s,k] of [[99,'Space'],[167,'KeyS']]){
   const p=new Banquet(sink())
   p.s=s-2;p.speed=7;p.press(k)
   for(let j=0;j<59;j++)p.tick(dt,{[k]:true})
   assert.equal(p.life,3)
 }
 const p=new Banquet(sink())
 p.s=166.9;p.point=1;p.life=1;p.tick(dt,{})
 assert.equal(p.misses,1);assert.ok(p.crash)
 for(let j=0;j<110;j++)p.tick(dt,{})
 assert.equal(p.life,3);assert.ok(p.s>=148&&p.s<149)
})
test('Banquet full sprint, no collisions and all three receipts',()=>{
 const p=run(4,Banquet)
 assert.ok(p.s>goal&&p.clock<68)
 assert.equal(p.dents+p.blocks,0)
 assert.equal(p.coins,46)
})
test('Seeded mixed inputs and mid-action restores keep physics finite',()=>{
 let seed=12349
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32)
 for(const Stage of [Wharf,Banquet,Flight]){
   const io=sink(),p=new Stage(io),keys={}
   for(let t=0;t<25000;t++){
     if(t%9===0){
       const k=['KeyW','KeyD','KeyS','KeyA','Space','KeyZ'][Math.floor(6*r())]
       keys[k]=!keys[k];if(keys[k])p.press(k)
     }
     p.tick(dt,keys)
     if(t%3911===0)p.restore()
     if(t%37)continue
     for(const [k,v] of Object.entries(p))if(typeof v==='number')assert.ok(Number.isFinite(v),k)
     if(p instanceof Wharf)assert.ok(p.q.at>=0&&p.q.at<p.map.cells.length&&!p.q.boxes.includes(p.q.at))
     if(p instanceof Flight)assert.ok(p.x>=-2.35&&p.x<135)
     if(p instanceof Banquet)assert.ok(Math.abs(p.x)<=lane+.01&&p.life>=0)
   }
 }
})
