// Validate the assembled offline hand-off folder, including all manual links.
import {chromium} from 'playwright-core'
import {resolve,relative} from 'node:path'
import {stat,mkdir,readFile} from 'node:fs/promises'
import {pathToFileURL,fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const root=resolve(process.env.HANDOFF||'../../outputs')
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true})
const page=await browser.newPage()
const errors=[],external=[]
page.on('pageerror',e=>errors.push(String(e)))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
page.on('request',r=>{if(!r.url().startsWith('file:'))external.push(r.url())})
try{
 await mkdir('.cache',{recursive:true})
 await page.context().setOffline(true)
 await page.goto(pathToFileURL(resolve(root,'发行手册.html')).href)
 const checks=await page.evaluate(async()=>{
   const movie=document.querySelector('video')
   const problems=[]
   try{
    movie.muted=true
    await Promise.race([movie.play(),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),4000))])
    await new Promise(r=>setTimeout(r,410))
    if(movie.currentTime===0||movie.videoWidth!==1920||Math.abs(movie.duration-34.2)>.02)problems.push('movie dimensions/playback')
    movie.pause()
   }catch(e){problems.push(String(e))}
   const refs=[...document.querySelectorAll('a,link,img,video')].flatMap(n=>[n.href,n.src,n.poster]).filter(Boolean)
   const imgs=[...document.images].filter(i=>!i.naturalWidth)
   for(const i of imgs)problems.push(i.src)
   for(const a of document.links){
    if(a.hash&&!document.getElementById(a.hash.slice(1)))problems.push(a.hash)
   }
   return {problems,refs:[...new Set(refs)],imgs:document.images.length,video:movie.currentTime}
 })
 const missing=[]
 for(const ref of checks.refs){
   const p=fileURLToPath(ref)
   const rel=relative(root,p)
   assert(!rel.startsWith('..'))
   if(!(await stat(p).catch(()=>null)))missing.push(rel)
 }
 console.log('References',checks.refs.length,'images',checks.imgs,'playback',checks.video,'seconds')
 console.log({missing,problems:checks.problems,external,errors})
 for(const width of [1440,1024,920,720,390,320]){
  await page.setViewportSize({width,height:859})
  const over=await page.evaluate(()=>{
   for(const e of document.querySelectorAll('details'))e.open=true
   return Math.max(0,document.documentElement.scrollWidth-innerWidth)
  })
  assert.equal(over,0,'overflow at '+width)
  if(width===1440||width===390)await page.screenshot({path:'.cache/manual-'+width+'.png'})
 }
 assert.deepEqual(checks.problems,[])
 assert.deepEqual(external,[])
 assert.deepEqual(errors,[])
 if(!process.env.LAYOUT_ONLY){
  assert.deepEqual(missing,[])
  for(const name of ['试玩记录.html','SteamPipe说明.md','商店文案.md']){
   assert((await readFile('docs/'+name)).equals(await readFile(resolve(root,'Steamworks',name))),name)
  }
  assert((await readFile('docs/发行手册.html')).equals(await readFile(resolve(root,'发行手册.html'))))
 }
 console.log('PASS · manual offline, six widths, video and images'+(process.env.LAYOUT_ONLY?'':' and all local links'))
}finally{await browser.close()}
