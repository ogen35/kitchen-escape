import { chromium } from 'playwright-core'
import { readFile, mkdir } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

export const base = fileURLToPath(new URL('../',import.meta.url)), out = resolve(base, process.env.QA_DIR || '.cache')
export async function open({root=process.env.QA_SOURCE?resolve(process.env.QA_SOURCE):base,size=[1366,768],manual=true,hook='',storage={}}={}){
  await mkdir(out,{recursive:true})
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome', headless:true,
    args:['--enable-gpu','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
  const page=await browser.newPage({viewport:{width:size[0],height:size[1]}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e);console.error(e.stack)})
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,700))})
  const ext='\nwindow.qa={get v(){return {state,selected,time,shrimpMode,run6,fish,keys,chefs,holder,renderer,cam,cleared,acc}},tick,frame,keyboard,changeCourse,startCourse,showMenu,reset,'+hook+'};'
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url())
    const file = url.hostname==='kitchen.local'?decodeURIComponent(url.pathname.slice(1))||'index.html':'vendor/three.module.min.js'
    const name=resolve(root,file)
    if(!name.startsWith(resolve(root)+sep))return route.abort()
    const type=file.split('.').pop()
    let body=await readFile(name)
    if(file==='index.html')body=body.toString().replace('</script></body>',ext+'</script></body>')
    if(file==='src/game.js')body=body.toString()+ext
    await route.fulfill({contentType:({js:'text/javascript',css:'text/css',html:'text/html',jpg:'image/jpeg',woff2:'font/woff2'})[type]+'; charset=utf-8',body})
  })
  await page.addInitScript(({manual,storage})=>{
    if(manual){
      window.requestAnimationFrame=fn=>{window.draw=fn;return 1}
      // In manually stepped tests only step() advances the simulation.
      // Keep Playwright's keyboard presses on that same stopped timeline.
      for(const type of ['keydown','keyup'])window.addEventListener(type,ev=>{
        Object.defineProperty(ev,'timeStamp',{value:0})
      },true)
    }
    for(const [k,v] of Object.entries(storage))localStorage.setItem(k,JSON.stringify(v))
  },{manual,storage})
  try {
    await page.goto('http://kitchen.local/',{waitUntil:'load'})
    await page.waitForFunction(()=>!!window.qa,undefined,{polling:50,timeout:20000})
    if(manual)await page.evaluate(()=>{
      window.input=(code,down=true)=>qa.keyboard({code,type:down?'keydown':'keyup',preventDefault(){}})
      window.step=(n=1)=>{for(let i=0;i<n&&qa.v.state==='play';i++)qa.tick(1/120)}
      window.render=()=>{draw(performance.now())}
      render()
    })
  } catch(e) { await browser.close();throw e }
  async function shot(name){
    if(manual)await page.evaluate(()=>render())
    await page.screenshot({path:resolve(out,name+'.png'),timeout:30000})
  }
  const done=async()=>{await browser.close();assert.equal(errors.length,0)}
  return {browser,page,errors,shot,done}
}
