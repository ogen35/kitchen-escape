import {practice} from './practice.mjs'
import assert from 'node:assert/strict'
const sizes=[[800,600],[900,500],[1024,768],[1280,720],[1366,768],[1920,1080],[2560,1080]]
const {page,course,done,shot}=await practice({size:sizes[0],storage:{'jinri-guqing.cleared.v1':[0,1,2,3,4]},
 hook:`get index(){return settingsIndex},get hasPrefs(){return !prefs.hidden},get entry(){return invitation},
 usePad,notify,grade`})
const failures=new Map()
let n=0,rects=0
async function check(label){
 const r=await page.evaluate(()=>{
   render()
   const visible=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetWidth>0&&e.offsetHeight>0)
   const names=e=>e.id||e.className||e.nodeName
   const top=qa.hasPrefs?'#prefs article,#prefs button':
      document.querySelector('#end:not([hidden])')?'#end article,#end button':
      qa.v.state==='menu'?'.bill,.dish,aside.paper,.shortcuts,#guide,#start,.instructions,aside p':
      '#balance,#way,#beat,#combo,#flash,#flight,#info,#hint,#struggle,#trick,.meter,.watch,#dead:not([hidden])'
   let errors=[]
   const nodes=visible(top)
   const bounds=nodes.map(e=>[e,e.getBoundingClientRect()])
   for(let i=0;i<bounds.length;i++){
     const [el,b]=bounds[i]
     const label=names(el),desc=label+' '+el.textContent.slice(0,25)
     if(b.left<-.8||b.right>innerWidth+.8||(b.top<-.8&&!el.matches('aside'))||b.bottom>innerHeight+.8)
       errors.push('outside '+desc+' '+[b.left,b.top,b.right,b.bottom].map(Math.round))
     if(!el.matches('aside,.bill,#beat,#flight')&&(el.scrollWidth-el.clientWidth>3||el.scrollHeight-el.clientHeight>4))
       errors.push('overflow '+desc+' '+(el.scrollWidth-el.clientWidth)+','+(el.scrollHeight-el.clientHeight))
     for(let j=0;j<i;j++){
       const [q,r]=bounds[j]
       if(el.contains(q)||q.contains(el))continue
       const dx=Math.min(b.right,r.right)-Math.max(b.left,r.left),dy=Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)
       if(dx>3&&dy>2)errors.push('overlap '+label+'/'+names(q)+' '+Math.round(dx)+'x'+Math.round(dy))
     }
   }
   return {errors,n:bounds.length}
 })
 n++;rects+=r.n
 for(const t of r.errors){
   const code=t.replace(/ -?[0-9][0-9,\-x]*$/,'')
   if(!failures.has(code)){
     failures.set(code,[label,t])
     if(process.env.PICS)await shot('fit'+failures.size)
   }
 }
}
const key=k=>page.keyboard.press(k)
const peek=()=>page.evaluate(()=>[qa.v.state,qa.v.selected,qa.index,qa.hasPrefs,qa.entry,qa.options.quality])
try{
 await page.addStyleTag({content:'*{transition:none!important;animation:none!important}'})
 await page.evaluate(()=>document.fonts.ready)
 await key('Tab');await key('Tab');await key('Enter')
 assert.deepEqual((await peek()).slice(0,2),['menu',1])
 await page.locator('#menu [data-act="KeyQ"]').focus()
 await key('Space')
 assert.equal((await peek())[3],true)
 assert.ok(await page.evaluate(()=>document.querySelector('#menu').inert))
 await page.locator('[data-setting="3"]').focus()
 await key('Enter')
 assert.equal((await peek())[5],2)
 await key('ArrowLeft')
 assert.equal((await peek())[5],1)
 await key('Escape')
 assert.equal((await peek())[3],false)
 await key('Enter')
 assert.equal((await peek())[0],'play')
 await key('Escape');await key('q')
 assert.ok(await page.evaluate(()=>document.querySelector('#end').inert))
 await key('Escape');await key('Escape')
 assert.equal((await peek())[0],'menu')
 console.log('Focus and modals: Tab, Enter, Space, arrow, pause, return OK')
 await page.evaluate(()=>{
   qa.options.reduce=true;qa.options.quality=0;qa.grade()
   window.press=(...keys)=>{for(const k of keys){input(k);input(k,false)}}
 })
 for(const size of sizes){
   const [width,height]=size
   await page.setViewportSize({width,height})
   for(let i=0;i<5;i++){
     await page.evaluate(i=>{qa.showMenu();qa.changeCourse(i)},i)
     await check(width+' menu '+i)
   }
   await page.evaluate(()=>press('KeyQ','KeyW','KeyW'))
   await check(width+' settings')
   await page.evaluate(()=>press('Escape','KeyT'))
   await check(width+' relay invitation')
   await page.evaluate(()=>press('Space','KeyP'))
   await check(width+' pause relay')
   await page.evaluate(()=>press('Escape'))
   for(let [i,ticks] of [[0,[1,288,803]],[1,[240,540,625,950,1190,1688,1920,2530,3000,3512]],
                          [2,[1,695,1730]],[3,[18,585,2514]],[4,[170,1142,3200,5705]]]){
     await course(i)
     for(const time of ticks){
       await page.evaluate(time=>{driver.advance(time);if(time===695)qa.notify('拿到七号桌金单　2 / 3',1.12)},time)
       await check(width+' play '+i+'/'+time)
     }
     await page.evaluate(()=>press('KeyP'))
     await check(width+' pause '+i)
     await page.evaluate(()=>{press('KeyP');driver.advance(14000)})
     await check(width+' end '+i)
   }
   await page.evaluate(()=>{qa.showMenu();qa.usePad(true);qa.options.help=true})
   await check(width+' controller')
   await page.evaluate(()=>{qa.usePad(false);qa.options.help=false})
   console.log(width+'×'+height,'total states',n,'rectangles',rects,'reported',failures.size)
 }
 if(failures.size)console.table([...failures.values()])
 assert.equal(failures.size,0)
}finally{await done()}
