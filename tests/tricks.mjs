// Hold, repeat, pause, recover, restart, and use a standard controller.
// Drive normal keyboard and navigator paths without moving the characters.
import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const {course,page,done,shot}=await practice({size:[960,540],
  hook:'get stamp(){return lastMove}, get spray(){return splash},canMove,moveWait,',
  storage:{'jinri-guqing.cleared.v1':[0,1,2,3,4]}})
try{
  await page.evaluate(()=>{
    const pad=window.virtualPad={axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false})),
      connected:true,mapping:'standard',index:0,id:'simulation'}
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]})
    window.tap=k=>{input(k);input(k,false)}
    window.fire=(n,use)=>{
      if(use){pad.buttons[n].pressed=true;render()}
      else{input(n?'KeyF':'Space');render()}
    }
    window.letGo=(n,use)=>{
      if(use){pad.buttons[n].pressed=false;render()}
      else{input(n?'KeyF':'Space',false);render()}
    }
  })
  for(const use of [false,true]){
    for(let i=0;i<5;i++){
      await course(i)
      const r=await page.evaluate(([i,use])=>{
        const icon=document.querySelector('#trick')
        const b=i===3?0:2
        if(i!==0) {
          tap('KeyF')
          if(qa.stamp>-1)throw Error('unearned action '+i)
          forward([0,1620,445,68,525][i],2)
        }else{
          input('KeyW');step(18);input('KeyW',false);step(62)
        }
        render()
        const p=qa.stage?.player
        const initial=p?.q
        const items=p?.objects?.map(o=>({...o}))
        const before={ready:qa.canMove(),stamp:qa.stamp,active:!icon.hidden}
        tap('KeyP');tap('KeyF')
        if(qa.v.state!=='pause'||qa.stamp>-1)throw Error('move during pause')
        tap('KeyP')
        fire(b,use)
        const start=qa.stamp
        const badge=[icon.firstElementChild.textContent,!icon.hidden,icon.classList.contains('used')]
        step(11);render()
        if(start!==qa.stamp)throw Error('held repeat')
        letGo(b,use)
        fire(b,use);letGo(b,use)
        const unchanged=qa.stamp===start
        let value
        switch(i){
          case 0:value=qa.spray?.targets.length>0&&qa.v.chefs.some(c=>c.soaked);break
          case 1:{
            const v=qa.v.run6.balance
            value=v.hold>.59&&v.brace>.8&&Math.abs(v.lean)<.18
            step(110)
            value=value&&v.hold===0&&v.brace===0&&qa.moveWait()>0
            break
          }
          case 2:value=p.vy>4&&!p.wingReady&&p.flourish>0;break
          case 3:{
            value=p.q.at===49&&p.q.boxes.includes(initial.at)&&p.pulling
            step(30);tap('KeyZ');step(18)
            value=value&&JSON.stringify(p.q)===JSON.stringify(initial)&&!p.pulling
            break
          }
          case 4:{
            const left=p.objects.filter((o,n)=>o.used&&!items[n].used&&o.type==='X')
            value=left.length===2&&left[0].s===left[1].s&&qa.moveWait()>4.5
            break
          }
        }
        return {before,badge,start,value:!!value,unchanged}
      },[i,use])
      const why=JSON.stringify([use,i,r])
      assert.ok(r.before.ready&&r.before.stamp<0&&r.start>0&&r.unchanged,why)
      assert.deepEqual(r.badge,[use?(i===3?'Ａ':'Ｘ'):(i===3?'空格':'F'),true,true],why)
      assert.equal(r.value,true,why)
      await shot('abilities-'+i+(use?'-pad':''))
      assert.equal(await page.evaluate(()=>{tap('KeyR');render();return qa.stamp<0&&!qa.spray&&qa.moveWait()===0}),true,why)
    }
    console.log('PASS · '+(use?'controller':'keyboard')+' 5 actions · unavailable, paused, repeated, cooldown and restart')
  }
}finally{await done()}
