// 游戏原有鱼形徽标，用 Canvas 在各个图标尺寸上独立栅格化。
import { chromium } from 'playwright-core'
import {writeFile} from 'node:fs/promises'
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'})
try{
 const page=await browser.newPage()
 const icons=[]
 for(const n of [16,24,32,48,64,128,184,256,512]){
   const url=await page.evaluate(n=>{
    const c=document.createElement('canvas');c.width=c.height=n
    const g=c.getContext('2d');g.scale(n/128,n/128)
    if(n===184){g.fillStyle='#0d323b';g.fillRect(0,0,128,128)}
    const path=(d,col)=>{g.fillStyle=col;g.fill(new Path2D(d))}
    path('M 23 0 H105 Q128 0 128 23 V105 Q128 128 105 128 H23 Q0 128 0 105 V23 Q0 0 23 0','#0d323b')
    if(n>=48){g.lineWidth=2;g.strokeStyle='#daac63';g.beginPath();g.roundRect(6,6,116,116,18);g.stroke()}
    path('M59 60 L73 24 L93 54 L113 63 L108 82 L90 90 L68 108 L61 85 L45 75 L15 98 L15 37 Z','#ff622b')
    path('M31 67 Q70 19 115 66 Q79 111 31 67','#ffedb9')
    path('M31 67 L73 47 L55 72 L74 90 Z','#ffba46')
    path('M39 67 L77 63 L54 77 Z','#ff5723')
    g.fillStyle='#0d323b';g.beginPath();g.arc(91,60,8.95,0,2*Math.PI);g.fill()
    g.fillStyle='white';g.beginPath();g.arc(93,57,2.7,0,2*Math.PI);g.fill()
    return n===184?c.toDataURL('image/jpeg',.975):c.toDataURL()
   },n)
   const raw=Buffer.from(url.split(',')[1],'base64')
   if(n===512)await writeFile('desktop/kitchen.png',raw)
   else if(n===184)await writeFile('desktop/community.jpg',raw)
   else icons.push({n,raw})
 }
 const head=Buffer.alloc(6+16*icons.length)
 head.writeUInt16LE(1,2);head.writeUInt16LE(icons.length,4)
 let offset=head.length
 for(const [i,{n,raw}] of icons.entries()){
   const a=6+i*16;head[a]=head[a+1]=n%256
   head.writeUInt16LE(1,a+4);head.writeUInt16LE(32,a+6)
   head.writeUInt32LE(raw.length,a+8);head.writeUInt32LE(offset,a+12)
   offset+=raw.length
 }
 await writeFile('desktop/kitchen.ico',Buffer.concat([head,...icons.map(i=>i.raw)]))
}finally{await browser.close()}
