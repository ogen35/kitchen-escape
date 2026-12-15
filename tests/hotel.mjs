import assert from 'node:assert/strict'
import {practice} from './practice.mjs'

// Play the same keyboard route as the capture tools. Sample the visible pose
// after a real render, including the gap between the reaction and the catch.
const {course,page,done}=await practice({size:[960,540],storage:{'jinri-guqing.cleared.v1':[0,1,2,3,4]}})
try{
  await course(2)
  const tea=await page.evaluate(()=>{
    const {view,player}=qa.stage
    const records=[]
    for(let i=0;i<=3140;i+=10){
      forward(i)
      if(!(i>=1080&&i<=1280||i>=1790&&i<=2040||i===3020||i===3140))continue
      render()
      const props=[]
      view.scene.traverseVisible(m=>{
        if(m.name==='flying-bun'||m.name==='tipping-teapot')props.push([m.name,m.position.y,m.rotation.z])
      })
      const hatch=view.scene.getObjectByName('sky-hatch')
      const pot=view.scene.getObjectByName('tipping-teapot')
      const hand=view.scene.getObjectByName('teapot-hand')
      const gaze=view.scene.getObjectByName('tea-cook-gaze').rotation.y
      const bead=view.scene.getObjectByName('tea-drop')
      const lid=view.scene.getObjectByName('bowl-lid')
      const tea=view.scene.getObjectByName('blooming-tea')
      const world=(m,x,y,z)=>m.localToWorld(m.position.clone().set(x,y,z))
      const error=world(pot,.521,.396,-.105).distanceTo(world(hand,.834,-.219,.638))
      records.push({tick:i,props,opening:hatch.children.at(-1).position.x,error,gaze,
        drop:bead.visible?bead.position.y:0,lid:lid.position.y,bloom:tea.visible&&tea.scale.y})
    }
    return {records,gold:player.collected,misses:player.misses}
  })
  const toss=tea.records.flatMap(r=>r.props.filter(x=>x[0]==='flying-bun').map(x=>x[1]))
  assert.ok(Math.max(...toss)>1.3&&toss[0]<.2&&toss.at(-1)<.2)
  assert.ok(tea.records.some(r=>r.props.some(x=>x[0]==='tipping-teapot'&&x[2]>.95)))
  assert.ok(tea.records.some(r=>r.error<.01&&r.gaze<-.7))
  assert.ok(tea.records.some(r=>r.tick>=1980&&r.error>1&&r.gaze>1.2))
  const spill=tea.records.filter(r=>r.drop>0),lift=tea.records.find(r=>r.lid>.7)
  assert.ok(spill.length>2&&spill[0].drop>spill.at(-1).drop)
  assert.ok(lift.tick>spill.at(-1).tick&&tea.records.find(r=>r.bloom>=1).tick>lift.tick)
  assert.ok(tea.records.at(-1).opening>tea.records.at(-2).opening)
  assert.deepEqual([tea.gold,tea.misses],[7,0])
  console.log('PASS · steamer toss and catch, teapot recovery, opening hatch')
  await course(3)
  const dock=await page.evaluate(()=>{
    const {view,player}=qa.stage
    const samples=[1800,1884,1908,2126,2148,2152,2190,2220,2255].map(tick=>{
      forward(tick)
      render()
      let gate,fish,birds=[],crates=[]
      view.scene.traverseVisible(m=>{
        if(m.name==='market-gate')gate=m.position.y
        if(m.name==='market-crate')crates.push(m.position.x)
        if(m.name==='harbour-gull')birds.push(m.position.y)
        if(m.name==='stolen-fish')fish=m.position.y
      })
      return {tick,gate,birds,crates,fish}
    })
    const leaving=[2255,2275,2290,2325].map(tick=>{
      forward(tick);render()
      const actor=view.scene.getObjectByName('porter-crab')
      const shadow=view.scene.getObjectByName('crab-shadow')
      return {alive:actor.visible,scale:actor.scale.x,dim:shadow.material.opacity,visible:shadow.visible}
    })
    forward(5000)
    return {samples,leaving,gold:player.collected,moves:player.moves,misses:player.misses}
  })
  const [start,pushing,stopped,inFlight,opened,...exit]=dock.samples
  assert.ok(start.crates[0]<pushing.crates[0]&&pushing.crates[0]<stopped.crates[0])
  assert.equal(inFlight.gate,0)
  assert.ok([opened,...exit].every(s=>s.gate < -1))
  assert.ok(exit.at(-1).birds.every(y=>y>start.birds[0]+.5))
  assert.ok(exit.at(-1).fish>start.fish+1)
  assert.ok(dock.leaving[0].scale>dock.leaving[1].scale)
  assert.ok(dock.leaving[1].dim>dock.leaving[2].dim)
  assert.ok(!dock.leaving[3].alive&&!dock.leaving[3].visible)
  assert.deepEqual([dock.gold,dock.moves,dock.misses],[7,123,0])
  console.log('PASS · sliding crates, gate stays open on the exit walk, gulls scatter')
  await course(4)
  const banquet=await page.evaluate(()=>{
    const {view,player}=qa.stage
    let waiters=0,peak=0
    for(let tick=1050;tick<1300;tick+=12){
      forward(tick);render()
      view.scene.traverseVisible(m=>{
        if(m.name==='banquet-waiter')waiters++
        if(m.name==='flying-cloche')peak=Math.max(peak,m.position.y)
      })
    }
    const cloth=[2120,2140,2160,2195].map(tick=>{
      forward(tick);render()
      const row=view.scene.children.filter(m=>m.visible&&m.name==='blue-curtain'&&m.userData.row===167)
      return row.map(m=>({y:m.position.y,curl:m.children[0].children[0].rotation.x}))
    })
    const carts=[[428,5140],[428,5185],[575,6730],[575,6780]].map(([row,tick])=>{
      forward(tick);render()
      const cars=view.scene.children.filter(m=>m.visible&&m.name==='service-cart'&&m.userData.row===row)
      return cars.map(m=>m.localToWorld(m.position.clone().set(0,1.743,0)).project(view.camera).y)
    })
    const reunion=[7395,7436,7464,7497,7566].map(tick=>{
      forward(tick);render()
      const splash=[]
      view.scene.traverseVisible(m=>{
        if(m.name==='landing-ripple')splash.push(Math.sign(m.parent.position.x))
      })
      const yaw=view.scene.getObjectByName('pig').parent.rotation.y-Math.PI
      return {splash,yaw}
    })
    forward(8500);render()
    return {waiters,peak,cloth,carts,reunion,gold:player.collected,coins:player.coins,dents:player.dents,state:qa.v.state}
  })
  assert.ok(banquet.waiters>0&&banquet.peak>.7)
  assert.ok(banquet.cloth.every(r=>r.length===3))
  assert.ok(banquet.cloth[1][1].curl>banquet.cloth[1][0].curl)
  assert.ok(banquet.cloth[3].every(m=>m.y>3))
  for(const [i,row] of banquet.carts.entries()){
    assert.equal(row.length,2)
    assert.ok(row.every(y=>i%2?y< -1:y> -1))
  }
  assert.ok(banquet.reunion[0].yaw<-.25&&banquet.reunion[2].yaw>.25)
  assert.deepEqual(banquet.reunion[1].splash,[-1])
  assert.deepEqual(banquet.reunion[3].splash,[1])
  assert.deepEqual(banquet.reunion.at(-1),{yaw:0,splash:[]})
  assert.deepEqual([banquet.gold,banquet.coins,banquet.dents,banquet.state],[7,46,0,'end'])
  console.log('PASS · aisle service, cloche toss and clean finish')

  // Exercise the binding and the simulation in the same frame. A captured
  // keyboard route would normally issue more inputs, so coast from here.
  async function trick(i,start,ticks){
    await course(i)
    return page.evaluate(({start,ticks})=>{
      forward(start);render()
      const {view,player:p}=qa.stage
      input('KeyF');input('KeyF',false)
      let prev=0
      return ticks.map(tick=>{
        if(tick>prev)step(tick-prev)
        prev=tick;render()
        const s={tick,feathers:[],carts:[],pulling:p.pulling,at:p.q?.at}
        view.scene.traverseVisible(m=>{
          if(m.name==='loose-feather')s.feathers.push(m.position.x)
          if(m.name==='pinchR')s.grip=m.position.z
          if(m.name==='market-crate')s.cargo=m.position.z
          if(m.name==='bell-button')s.button=m.position.y
          if(m.name==='service-cart'&&m.userData.row===48)s.carts.push(m.position.x)
        })
        return s
      })
    },{start,ticks})
  }
  const flap=await trick(2,445,[0,16,68,160])
  assert.deepEqual(flap.map(s=>s.feathers.length),[0,3,3,0])
  assert.ok(flap[2].feathers[0]<flap[1].feathers[0])
  const [pinch,pull,rest]=await trick(3,68,[0,16,36])
  assert.ok(pull.pulling&&pull.grip>pinch.grip+.25&&rest.grip===pinch.grip)
  assert.ok(pinch.cargo<pull.cargo&&pull.cargo<rest.cargo&&rest.at===49)
  const undo=await page.evaluate(()=>{
    input('KeyZ');input('KeyZ',false);step(20);render()
    const {player:p}=qa.stage
    return [p.q.at,p.q.boxes[0],p.pulling]
  })
  assert.deepEqual(undo,[40,31,false])
  const ring=await trick(4,525,[0,10,24,40,58,85])
  assert.ok(ring[1].button<ring[0].button-.06)
  for(let i=1;i<=4;i++){
    const [l,r]=ring[i].carts,[a,b]=ring[i-1].carts
    assert.ok(l<a&&r>b&&r-l>=2.7)
  }
  assert.ok(ring[4].carts.every(x=>Math.abs(x)>4.9))
  assert.equal(ring[5].carts.length,0)
  console.log('PASS · F flap, crab pull and undo, service bell clears paired carts')
}finally{await done()}
