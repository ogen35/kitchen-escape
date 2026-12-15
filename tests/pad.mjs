import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const {page,shot,done}=await practice({size:[1024,640],hook:'controller,pollInput,get usingPad(){return usingPad}'})
try{
 await page.evaluate(()=>{
   const device={index:0,id:'Test controller',connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false})),mapping:'standard'}
   Object.defineProperty(navigator,'getGamepads',{value:()=>[device.connected?device:null]})
   window.device=device
   const ids={Space:0,Escape:1,KeyG:2,KeyT:3,KeyZ:2,KeyH:3,Backspace:4,KeyQ:5,KeyM:6,KeyN:7,KeyR:8,KeyP:9,KeyW:12,KeyS:13,KeyA:14,KeyD:15}
   window.input=(k,down=true)=>{
     if(!(k in ids))throw new Error(k)
     device.buttons[ids[k]].pressed=down
     qa.pollInput()
   }
   window.tap=k=>{input(k);input(k,false)}
 })
 const run=async(...keys)=>page.evaluate(keys=>{keys.forEach(tap);render();return qa.v.state},keys)
 await run('KeyD','KeyA')
 assert.equal(await page.evaluate(()=>qa.usingPad),true)
 assert.match(await page.locator('#start').innerText(),/Ａ/)
 assert.match(await page.locator('#guide').innerText(),/←/)
 if(process.env.PICS)await shot('padMenu')
 await run('KeyQ','KeyD')
 assert.equal(await page.evaluate(()=>qa.options.volume),85)
 await run('Escape')
 for(let i=0;i<5;i++){
   assert.equal(await run('Space'),'play')
   assert.equal(await page.evaluate(()=>qa.v.selected),i)
   if(i===1){
    await page.evaluate(i=>{setup(i);forward(1580)},i)
    await page.evaluate(()=>render())
    assert.match(await page.locator('#balance').innerText(),/←/)
    if(process.env.PICS)await shot('padOil')
   }
   if(i===3){
    await run('KeyW','KeyZ','KeyH')
    assert.equal(await page.evaluate(()=>qa.stage.player.history.length),0)
    assert.match(await page.locator('#hint').innerText(),/Ｙ/)
    await run('KeyR')
   }
   const bits=await page.evaluate(i=>{
    if(i!==1)setup(i)
    driver.advance(14000)
    render()
    if(qa.v.state!=='end')throw Error('Stuck '+i)
    return qa.records[i].bits
   },i)
   assert.equal(bits,7)
 }
 assert.equal(await run('Space','KeyG'),'photo')
 assert.equal(await run('Escape','Space','KeyT','Space'),'play')
 assert.equal(await page.evaluate(()=>{device.axes[0]=-.7;render();return qa.v.keys.KeyA}),true)
 assert.equal(await page.evaluate(()=>{device.axes[0]=-.4;render();return qa.v.keys.KeyA}),true)
 assert.equal(await page.evaluate(()=>{device.axes[0]=-.15;render();return qa.v.keys.KeyA}),false)
 await page.evaluate(()=>{input('Space');device.connected=false;render()})
 assert.equal(await page.evaluate(()=>qa.v.state),'pause')
 await page.keyboard.press('Escape')
 await page.evaluate(()=>render())
 assert.match(await page.locator('#start').innerText(),/空格/)
 assert.match(await page.locator('#guide').innerText(),/A \/ D/)
 console.log('PASS · virtual standard controller, 15 / 15, hints, undo, relay, stick, disconnect and keyboard fallback')
}finally{await done()}
