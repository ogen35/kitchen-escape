import {_electron as electron, chromium} from 'playwright-core'
import {mkdtemp,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const exe=resolve(process.env.TEST_ROOT||'dist/KitchenEscape','KitchenEscape.exe')
await mkdir('.cache',{recursive:true})
const profile=await mkdtemp(resolve('.cache/smoke-')),errors=[],network=[]
async function smoke(page,label){
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,410))})
  page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())})
  await page.context().setOffline(true)
  await page.locator('.dish').first().waitFor({timeout:16000})
  assert.equal(await page.locator('.dish').count(),5)
  assert.deepEqual(await page.evaluate(async()=>{
    await document.fonts.ready
    return [...document.fonts].map(f=>f.status)
  }),['loaded','loaded'])
  assert.equal(await page.evaluate(()=>('qa' in window)),false)
  const press=key=>page.keyboard.press(key)
  for(let i=0;i<5;i++){
    const title=await page.locator('.dish.chosen b').textContent()
    await press('Space')
    await page.locator('#status').waitFor()
    await page.waitForTimeout(390)
    assert.ok(await page.locator('#watch').textContent()!=='00:00.0')
    await press('p')
    await page.locator('#end').waitFor()
    assert.match(await page.locator('#end').textContent(),/继续出逃/)
    await press('p')
    await press('r')
    await press('Escape')
    await press('Escape')
    await page.locator('#menu').waitFor()
    console.log(label,i+1,title,'start / pause / restart / return OK')
    await press('d')
  }
  await press('q')
  await press('a')
  await press('s')
  await press('s')
  await press('d')
  await press('Escape')
  await press('m')
  assert.match(await page.locator('#audioLabel').textContent(),/关/)
  if(label==='win'){
    assert.equal(await page.evaluate(()=>!!window.kitchenDesktop),true)
    await press('Escape')
    await page.getByText('准备打烊？').waitFor()
    await press('Escape')
    await press('F11')
    await page.waitForTimeout(550)
    await press('q')
    assert.match(await page.locator('.row').last().innerText(),/开/)
    await press('F11')
    await page.waitForTimeout(450)
    assert.match(await page.locator('.row').last().innerText(),/关/)
    await press('Escape')
  }
  await page.screenshot({path:'.cache/smoke-'+label+'.png'})
}
async function launch(){
 return electron.launch({executablePath:exe,args:['--user-data-dir='+profile,'--disable-background-networking'],timeout:20000})
}
let app
try{
 app=await launch()
 const page=await app.firstWindow()
 await smoke(page,'win')
 await app.close()
 app=await launch()
 const next=await app.firstWindow()
 await next.locator('.dish').first().waitFor({timeout:13000})
 assert.match(await next.locator('#audioLabel').textContent(),/关/)
 assert.match(await next.locator('#musicLabel').textContent(),/关/)
 await next.keyboard.press('q')
 assert.match(await next.locator('.row').first().innerText(),/75%/)
 console.log('Preferences retained on native restart')
}finally{await app?.close()}
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-gpu','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 await page.context().setOffline(true)
 await page.goto(pathToFileURL(resolve(process.env.TEST_WEB||'dist/KitchenEscape.html')).href)
 await smoke(page,'web')
}finally{await browser.close()}
assert.deepEqual(network,[]);assert.deepEqual(errors,[])
console.log('PASS · Windows and file:// · no external requests')
