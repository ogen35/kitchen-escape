import {chromium} from 'playwright-core'
import {readFile,stat,mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve,dirname} from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'})
const file=resolve(process.env.TEST_VDF||'tools/SteamConfig.html')
try{
 const page=await browser.newPage({acceptDownloads:true,viewport:{width:1480,height:880}})
 const net=[],errors=[]
 page.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())})
 page.on('pageerror',e=>errors.push(e))
 await page.context().setOffline(true)
 await page.goto(pathToFileURL(file).href)
 const save=page.locator('#save')
 assert.ok(await save.isDisabled())
 for(const [a,b] of [['',''],['480','481'],['0','1001'],['12b','13'],['-1','45'],['1000','1000'],['400','012'],['4294967296','43'],['12345678901','20'],['845','<script>']]){
   await page.fill('#app',a)
   await page.fill('#depot',b)
   assert.ok(await save.isDisabled(),a+' / '+b)
 }
 await page.fill('#app','1000')
 await page.fill('#depot','1001')
 assert.equal(await page.inputValue('#mode'),'preview')
 await mkdir('.cache',{recursive:true})
 for(const mode of ['preview','upload']){
   await page.selectOption('#mode',mode)
   const promised=page.waitForEvent('download')
   await save.click()
   const transfer=await promised
   assert.equal(transfer.suggestedFilename(),'app_build_1000_'+mode+'.vdf')
   const vdf=await readFile(await transfer.path(),'utf8')
   assert.equal(vdf,await page.locator('#vdf').textContent())
   assert.equal(vdf.includes('"Preview" "1"'),mode==='preview')
   assert.ok(!/SetLive|password|SteamCMD|login/i.test(vdf))
   assert.match(vdf,/"AppID" "1000"/);assert.match(vdf,/"1001"\s+{\s+"FileMapping"/)
   assert.match(vdf,/"LocalPath" "\*"[\s\S]+"DepotPath" "\."[\s\S]+"Recursive" "1"/)
   const rel=/"ContentRoot" "(.+)"/.exec(vdf)[1]
   assert.equal(rel,'..\\KitchenEscape\\')
   assert.equal(vdf.split('{').length,vdf.split('}').length)
   if(process.env.TEST_VDF){
     const root=resolve(dirname(file),rel)
     for(const f of ['KitchenEscape.exe','resources/app.asar','LICENSE.fonts.txt'])assert.ok((await stat(resolve(root,f))).size>0)
   }
 }
 assert.deepEqual(net,[]);assert.deepEqual(errors,[])
 console.log('PASS · SteamPipe, ten rejected inputs and two matching VDF downloads · no upload')
}finally{await browser.close()}
