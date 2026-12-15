import assert from 'node:assert/strict'
import {practice} from './practice.mjs'
import {lowRoute,highRoute} from './night-tea.mjs'

// Launch each order through the keyboard menu, then return to the day
// course. No position, trophy or timer writes during playback.
const {page,done}=await practice({size:[960,540],storage:{
  'jinri-guqing.cleared.v1':[0,1,2,3,4],
  'jinri-guqing.profile.v2':{options:{quality:2,muted:true}}
}})
try{
  for(const [route,bits] of [[lowRoute,5],[highRoute,7]]){
    const result=await page.evaluate(route=>{
      const tap=k=>{input(k);input(k,false)}
      qa.showMenu();qa.changeCourse(2)
      const previous=JSON.stringify(qa.records)
      tap('KeyE');tap('Space')
      const {player:p,view}=qa.stage
      if(!p.night)throw Error('Night order did not load')
      let next=0,petals=0,plates=0,landed=0,hatLift=0,grip=Infinity,peek=0
      const cat=view.scene.getObjectByName('night-cat')
      const hat=view.scene.getObjectByName('night-hat'),hand=view.scene.getObjectByName('hat-hand')
      const world=(m,x,y,z)=>m.localToWorld(m.position.clone().set(x,y,z))
      const widths=[]
      view.scene.traverse(m=>{
        if(m.name==='spring-cup')petals++
        if(m.name==='flower-plate')plates++
      })
      for(let i=0;i<3200&&qa.v.state==='play';i++){
        while(route[next]?.[0]===i){
          const [,code,down]=route[next++]
          input(code,down)
        }
        step()
        if(i%36===0||i>=336&&i<596&&i%12===0){
          render()
          if(i<164)peek=Math.max(peek,cat.position.y)
          if(i<324)widths.push(view.scene.getObjectByName('cup-petals').scale.x)
          if(p.stand?.type==='leaf')landed++
          if(i>=336&&i<596){
            hatLift=Math.max(hatLift,hat.position.y)
            if(hat.position.y<.81)
              grip=Math.min(grip,world(hand,.834,-.219,.638).distanceTo(world(hat,.481,.156,.157)))
          }
        }
      }
      render()
      const receipt=JSON.parse(localStorage.getItem('jinri-guqing.supper.v1'))?.[2]
      const summary={state:qa.v.state,gold:p.collected,misses:p.misses,bits:receipt?.bits,
        unchanged:previous===JSON.stringify(qa.records),petals,plates,landed,max:Math.max(...widths),hatLift,grip,peek}
      tap('Space');tap('Space');render()
      summary.day=!qa.stage.player.night&&!qa.stage.view.scene.getObjectByName('spring-cup')
      return summary
    },route)
    assert.equal(result.state,'end')
    assert.equal(result.bits,bits)
    assert.equal(result.misses,0)
    assert.equal(result.gold,bits===7?7:0)
    assert.equal(result.petals,3)
    assert.equal(result.plates,5)
    assert.equal(result.landed>0,bits===7)
    assert.equal(result.max===1,bits===7)
    assert.equal(result.hatLift>1.55,bits===7)
    assert.equal(result.grip<.008,bits===7)
    assert.ok(result.peek>.55)
    assert.ok(result.unchanged&&result.day)
    console.log('PASS · night tea',result)
  }
}finally{await done()}
