import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const src=resolve(process.argv[2]||'dist/Exhibit.html')
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--enable-unsafe-swiftshader']})
const errors=[]
await mkdir('.cache',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1380,height:851}})
 page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)})
 page.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}})
 await page.context().setOffline(true)
 await page.goto(pathToFileURL(src).href)
 await page.locator('#loading').waitFor({state:'hidden',timeout:9000})
 const two=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
 const shot=async key=>{await two();await page.screenshot({path:'.cache/ex-'+key+'.png',fullPage:true})}
 const act=async s=>{await page.locator(s).click();await two()}
 await shot('main')
 let total=0,views=0
 for(let i=0;i<7;i++){
   await act('nav button:nth-child('+(1+i)+')')
   await shot(i)
   const n=await page.locator('#actions button').count()
   for(let j=0;j<n;j++){
     await act('#actions button:nth-child('+(1+j)+')')
     const readings=await page.evaluate(()=>{
       const cv=document.querySelector('#view'),p=document.createElement('canvas')
       p.width=64;p.height=64
       const c=p.getContext('2d');c.drawImage(cv,0,0,64,64)
       const alpha=c.getImageData(0,0,64,64).data.filter((v,k)=>k%4===3&&v>120).length
       const tiles=Array.from(document.querySelectorAll('.rail canvas')).map(c=>c.getContext('2d').getImageData(0,0,192,192).data.filter((v,k)=>k%4===3&&v>120).length)
       return {alpha,tiles,total:(+document.querySelector('#scrub').max)+1}
     })
     const where=i+'-'+j+' '+JSON.stringify(readings)
     assert.ok(readings.alpha>20,where);assert.ok(readings.tiles.every(n=>n>146),where)
     total+=readings.total;views+=readings.tiles.length
     await page.keyboard.press('ArrowLeft')
     await two()
     assert.equal(await page.locator('#scrub').inputValue(),String(readings.total-1))
   }
 }
 assert.equal(total,646)
 await act('#wire');await shot('wire');await act('#shade');await shot('shade')
 await act('#home');await act('nav button:first-child');await act('#palette button:nth-child(2)')
 await act('.rail button:nth-child(3)')
 await act('#play');await page.waitForTimeout(350);await act('#play')
 assert.notEqual(await page.locator('#scrub').inputValue(),'0')
 await act('#spin');await page.waitForTimeout(230);await act('#spin')
 const [file]=await Promise.all([page.waitForEvent('download',{timeout:6000}),act('#snap')])
 await file.saveAs('.cache/ex-print.png')
 const png=await readFile('.cache/ex-print.png')
 assert.equal(png.readUInt32BE(20),1600)
 await act('#explain');await act('#close')
 for(const [width,height] of [[1280,720],[990,615],[768,920],[390,844]]){
   await page.setViewportSize({width,height});await shot(width)
   const w=await page.evaluate(()=>document.body.scrollWidth)
   assert.ok(w<=width+1,'overflow '+w+' / '+width)
 }
 assert.deepEqual(errors,[])
 console.log('PASS · '+total+' stored poses, '+views+' preview angles checked, replay, palette, print, resize')
}finally{await browser.close()}
