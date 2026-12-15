import {chromium} from 'playwright-core'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const file=resolve(process.env.TEST_FEEDBACK||'docs/试玩记录.html')
const app=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'})
try{
 const p=await app.newPage({acceptDownloads:true})
 const net=[],errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())})
 await p.context().setOffline(true)
 await p.goto(pathToFileURL(file).href)
 await mkdir('.cache',{recursive:true})
 await p.locator('#save').click()
 assert.match(await p.locator('#note').innerText(),/至少/)
 const rows=p.locator('#rooms .row')
 assert.equal(await rows.count(),5)
 for(let i=0;i<5;i++){
   const menu=rows.nth(i).locator('select')
   assert.ok(await menu.nth(1).isDisabled())
   for(let [j,n] of [i%2?1:2,2+i%3,1+i,5-i].entries())await menu.nth(j).selectOption(String(n))
 }
 const unsafe='<img src=x onerror=alert(1)>'
 await p.locator('[name="bug"]').fill('码头 '+unsafe)
 const wait=p.waitForEvent('download')
 await p.locator('#save').click()
 const f=await wait
 const buf=await readFile(await f.path())
 const data=JSON.parse(buf)
 assert.deepEqual(data.courses[2],{progress:2,scores:[4,3,3]})
 await p.locator('#review').click()
 const entry=(name,text)=>({name,mimeType:'application/json',buffer:Buffer.from(text)})
 await p.locator('#files').setInputFiles([entry('valid.json',buf),entry('bad.json','{'),entry('unknown.json','{}')])
 await p.locator('tbody tr').first().waitFor()
 assert.match(await p.locator('#imported').innerText(),/读入 1 份，跳过 2 份/)
 assert.equal(await p.locator('#voices img').count(),0)
 assert.ok((await p.locator('#voices').textContent()).includes(unsafe))
 assert.equal(await p.locator('tbody tr').nth(2).locator('td').nth(3).textContent(),'4.0 / 1')
 let position=0
 for(const w of [375,768,1280]){
   await p.setViewportSize({width:w,height:830})
   for(let mode of ['play','review']){
     await p.locator('#'+mode).click()
     if(process.env.PICS)await p.screenshot({path:'.cache/feedback'+position+'.png'})
     position++
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+w)
   }
 }
 assert.deepEqual(net,[])
 assert.deepEqual(errors,[])
 console.log('PASS · local feedback download, summary, safe text, malformed input, responsive views')
}finally{await app.close()}
