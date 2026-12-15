import {poseCache} from './pose-cache.mjs'
// QA_DIR selects the output directory. Each image is a separate WebGL view of a
// live, keyboard-driven pose. Orbit cameras never change the gameplay camera.
import {practice} from './practice.mjs'
import {out} from './browser.mjs'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const range=(start,end,n)=>Array.from({length:n},(_,i)=>Math.round(start+i*(end-start)/(n-1)))
const plans=[
 {course:0,clip:'grip',name:'抓鱼',frames:[
   1,12,24,31,36,45,54,62,68,74,78,83,87,91,94,96,97,98,101,104,108,112,116,120,124,130,
   136,142,149,160,170,179,188,197,204,214,225,240,253,264,271,278,286,293,306,321,342,358,
   371,387,398,413,430,448],picks:[12,94,120,278],extra:[31,87,120,170,278,387]},
 {course:0,clip:'splash',name:'甩水',frames:range(84,270,32),picks:[96,108],extra:[132,156]},
 {course:0,clip:'table',name:'钻桌',frames:[...range(444,700,9),...range(930,1080,20),...range(1130,1240,10)],
   picks:[1017,1048],extra:[1020]},
 {course:1,clip:'oil',name:'白灼虾',frames:[
   ...range(1,223,5),...range(239,370,27),...range(376,559,10),...range(565,710,28),
   ...range(729,1550,20),...range(1580,1786,24),...range(1790,2170,11)],
   picks:[1,309,350,605,655,1660,1700,2015],extra:[260,312,585,618]}
]
const nearest=(frames,items)=>items.map(n=>frames.reduce((a,b)=>Math.abs(a-n)<Math.abs(b-n)?a:b))
const folder=resolve(out,'acting-orbit')
const results=[],movement=[],size=176
const fingerprint={}
for(const file of ['game.js','kitchen-splash.js']){
 const contents=await readFile(new URL('../src/'+file,import.meta.url))
 fingerprint[file]=createHash('sha256').update(contents).digest('hex')
}
for(const group of ['fish','shrimp','cook','hand'])await mkdir(resolve(folder,group),{recursive:true})
const hook='T,scene,C,G,HEAD,O,cutaway,stage6,gear(){stage6.update(time);for(const j of chefs)j.draw()}'
const {page,course,done}=await practice({size:[640,360],hook})
try{
 const saveLibrary=await poseCache(page,folder)
 await page.evaluate(size=>{
  const {T}=qa,renderer=qa.v.renderer
  const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.001,24)
  const target=new T.WebGLRenderTarget(size*8,size)
  target.texture.colorSpace=T.SRGBColorSpace
  const pixels=new Uint8Array(size*size*8*4)
  const canv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
  const tile=canv(size,size),ctx=tile.getContext('2d'),rgba=ctx.createImageData(size,size)
  const sheet={},group=new T.Group(),v=(...a)=>new T.Vector3(...a),p=v()
  stage.add(group)
  for(const l of qa.scene.children.filter(m=>m.isLight)){
   const light=l.clone()
   light.castShadow=false;stage.add(light)
   if(light.target)stage.add(light.target)
  }
  function overview(key,text,count){
   if(!sheet[key]){
    const canvas=canv(size*8+109,size*count+43),c=canvas.getContext('2d')
    c.fillStyle='#19393e';c.fillRect(0,0,canvas.width,canvas.height)
    c.font='bold 17px sans-serif';c.fillStyle='#fcf3d4'
    for(let i=0;i<8;i++)c.fillText(i*45+'°',109+i*size+size*.38,27)
    sheet[key]={canvas,c,y:43}
   }
   const s=sheet[key]
   s.c.font='16px sans-serif'
   text.split('/').forEach((part,i)=>s.c.fillText(part,10,s.y+size*.43+i*24))
   return s
  }
  window.sheets=()=>Object.fromEntries(Object.entries(sheet).map(([k,v])=>[k,v.canvas.toDataURL().split(',')[1]]))
  window.orbit=(key,label,elevation,pick,rows)=>{
   const {chefs,fish,holder,shrimpMode,run6}=qa.v
   const j=holder||chefs[+shrimpMode],limbs=j.limbs
   const roots=key==='hand'?[fish.mesh,limbs[1].hand,...(qa.gripped.cup?[limbs[0].hand]:[])]:
    key==='cook'?[j.body,j.skirt,j.head,fish.mesh,...limbs.flatMap(l=>[l.calf,l.thigh,l.shoe,l.sleeve,l.arm,l.hand])]:[fish.mesh]
   group.clear()
   const bounds=new T.Box3(),stats={vertices:0,invalid:0,pipeInMM:0,core:0},images=[]
   const brace=run6.balance?.brace||0
   const gripped=qa.gripped,inv=gripped?.rot.clone().invert()
   for(const root of roots){
    root.updateWorldMatrix(true,true)
    root.traverseVisible(m=>{
     if(!m.isMesh||m.material.depthWrite===false)return
     const avatar=new T.Mesh(m.geometry,m.material)
     avatar.matrix.copy(m.matrixWorld);avatar.matrixAutoUpdate=false;avatar.frustumCulled=false
     group.add(avatar)
     const a=m.geometry.getAttribute('position'),n=m.geometry.getAttribute('normal')
     for(let i=0;i<a.count;i++){
      p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld)
      if(!Number.isFinite(p.x+p.y+p.z)||n&&!Number.isFinite(n.getX(i)+n.getY(i)+n.getZ(i))){
       stats.invalid++;continue
      }
      stats.vertices++;bounds.expandByPoint(p)
      if(key==='shrimp'&&brace>.05){
       // Distances are to the nearest face of the actual 12-sided shaft.
       // Decorative collars, the oil film and the surfaces between vertices
       // are not included. Only the active brace is sampled here.
       const R=qa.O.width*.5,dx=p.x-qa.HEAD.x,dy=p.y-fish.y+R,sector=Math.PI/6
       const angle=Math.round(Math.atan2(dx,dy)/sector)*sector
       stats.pipeInMM=Math.max(stats.pipeInMM,1000*(R-dx*Math.sin(angle)-dy*Math.cos(angle)))
      }
      // The inner ellipsoid excludes the flexible skin and fins. A positive
      // count is a reason to inspect this grip, not a triangle collision test.
      if(key==='hand'&&gripped.curl>.97&&root===limbs[1].hand){
       p.sub(gripped.center).applyQuaternion(inv)
       if((p.x/.065)**2+(p.y/.044)**2+(p.z/.026)**2<1)stats.core++
      }
     }
    })
   }
   if(!stats.vertices)throw Error('No actor geometry at '+label)
   const [clip,frame]=label.split('/#')
   window.freezePose?.(key,clip,Number(frame),group)
   const center=bounds.getCenter(v()),span=bounds.getSize(v()).length()*1.074
   stats.span=span;stats.minY=bounds.min.y
   if(key==='fish'&&!holder&&!fish.air&&!fish.wait)stats.supportMM=(bounds.min.y-fish.y)*1000
   if(key==='shrimp'&&run6.phase==='pour'){
    const local=qa.stage6.bowl.worldToLocal(center.clone())
    stats.basinRadius= Math.hypot(local.x,local.z)
    stats.basinHeight=local.y
   }
   camera.left=camera.bottom=-span*.5;camera.right=camera.top=span*.5;camera.updateProjectionMatrix()
   const restore=[renderer.getRenderTarget(),renderer.getClearColor(new T.Color()),renderer.getClearAlpha(),
    renderer.autoClear,renderer.shadowMap.enabled,qa.cutaway.value.w]
   try{
    renderer.autoClear=false;renderer.shadowMap.enabled=false;qa.cutaway.value.w=0
    renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear()
    const b=elevation*Math.PI/180
    for(let i=0;i<8;i++){
     const a=i*Math.PI*.25
     camera.position.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(3.7).add(center)
     camera.lookAt(center)
     target.viewport.set(i*size,0,size,size);renderer.setRenderTarget(target)
     renderer.render(stage,camera)
    }
    renderer.readRenderTargetPixels(target,0,0,size*8,size,pixels)
   }finally{
    renderer.setRenderTarget(restore[0]);renderer.setClearColor(restore[1],restore[2])
    renderer.autoClear=restore[3];renderer.shadowMap.enabled=restore[4];qa.cutaway.value.w=restore[5]
   }
   const overviewRow=pick?overview(key,label,rows):null
   const angles=[]
   for(let i=0;i<8;i++){
    let lit=0,dark=0,area=0,edge=0
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
     const src=4*((size-1-y)*size*8+i*size+x),dst=4*(y*size+x),a=pixels[src+3]/255
     if(a>.14){
      area++
      if(!x||!y||x===size-1||y===size-1)edge++
      const luminance=.2126*pixels[src]+.7152*pixels[src+1]+.0722*pixels[src+2]
      lit+=luminance
      if(luminance<54)dark++
     }
     for(let c=0;c<3;c++)rgba.data[dst+c]=pixels[src+c]+(1-a)*[29,69,75][c]
     rgba.data[dst+3]=255
    }
    angles.push({yaw:i*45,area,edge,dark:dark/area,luma:lit/area})
    ctx.putImageData(rgba,0,0)
    if(overviewRow)overviewRow.c.drawImage(tile,109+i*size,overviewRow.y)
    images.push(tile.toDataURL().split(',')[1])
   }
   if(overviewRow)overviewRow.y+=size
   return {angles,images,stats,brace,state:fish.state,phase:shrimpMode?run6.phase:'fish',holder:holder?.id??null}
  }
  window.trace=(plan,to)=>{
   const rows=[]
   while(indexStep<to){
    const t=indexStep++
    if(plan==='splash'||plan==='grip'){
     if(t===0)input('KeyW')
     if(t===18)input('KeyW',false)
     if(plan==='splash'&&t===80){input('KeyF');input('KeyF',false)}
     step()
    }else{
     if(plan==='oil'&&t===1660){input('KeyF');input('KeyF',false)}
     driver.advance(t+1)
    }
    qa.gear()
    const {chefs,shrimpMode,holder}=qa.v
    const j=holder||chefs[+shrimpMode],anchor=[],record={clip:plan,tick:t+1,gap:0,maxStep:0}
    for(const l of j.limbs){
     for(const [link,end] of [[l.sleeve,l.arm.position],[l.arm,l.hand.localToWorld(v(0,0,-.064))],[l.calf,l.thigh.position]]){
      const endpoint=link.localToWorld(v(0,1,0))
      record.gap=Math.max(record.gap,endpoint.distanceTo(end))
      anchor.push(endpoint)
     }
    }
    if(prev)for(let i=0;i<anchor.length;i++){
     const d=anchor[i].distanceTo(prev[i])
     if(d>record.maxStep){record.maxStep=d;record.joint=['elbow','wrist','knee'][i%3]+(i<3?' L':' R')}
    }
    prev=anchor;rows.push(record)
   }
   render()
   return rows
  }
 },size)
 for(const plan of plans){
  await course(plan.course)
  await page.evaluate(()=>{window.indexStep=0;window.prev=null})
  const picks=nearest(plan.frames,plan.picks),extras=nearest(plan.frames,plan.extra)
  for(const [i,tick] of plan.frames.entries()){
   movement.push(...await page.evaluate(([clip,t])=>trace(clip,t),[plan.clip,tick]))
   const actor=plan.course?'shrimp':'fish',label=plan.name+'/#'+tick
   const groups=[actor]
   if(extras.includes(tick))groups.push('cook')
   if(plan.clip==='grip'&&[98,104,120,160,214,278,387,430].includes(tick))groups.push('hand')
   for(const group of groups){
    const elevation=group==='cook'?5:[14,24,-12,11][i%4]
    const args=[group,label,elevation,group!==actor||picks.includes(tick),group==='cook'?13:8]
    const {images,...row}=await page.evaluate(a=>orbit(...a),args)
    const id=plan.clip+'-'+String(tick).padStart(4,'0')
    await Promise.all(images.map((b,k)=>writeFile(resolve(folder,group,id+'-'+String(k*45).padStart(3,'0')+'.png'),Buffer.from(b,'base64'))))
    results.push({group,tick,id,elevation,...row})
   }
  }
  console.log(plan.clip,plan.frames.length,'poses')
 }
 const sheets=await page.evaluate(()=>sheets())
 for(const [name,data] of Object.entries(sheets))await writeFile(resolve(folder,name+'-overview.png'),Buffer.from(data,'base64'))
 const summary={fingerprint,size,groups:{},motion:{}}
 for(const group of ['fish','shrimp','cook','hand']){
  const rows=results.filter(r=>r.group===group),views=rows.flatMap(r=>r.angles)
  const count=views.length
  summary.groups[group]={poses:rows.length,count,invalid:rows.reduce((s,r)=>s+r.stats.invalid,0),
   clipped:views.filter(v=>v.edge>0).length,minPixels:Math.min(...views.map(v=>v.area)),
   dimmestMean:Math.min(...views.map(v=>v.luma)),mostDark:Math.max(...views.map(v=>v.dark))}
 }
 for(const {clip} of plans){
  const m=movement.filter(r=>r.clip===clip)
  summary.motion[clip]={peak:m.reduce((a,b)=>a.maxStep>b.maxStep?a:b),maxGap:Math.max(...m.map(r=>r.gap))}
 }
 summary.contacts={maxPipeInMM:Math.max(...results.map(r=>r.stats.pipeInMM)),
  fullBraces:results.filter(r=>r.group==='shrimp'&&r.brace>.99).length,
  gripCore:Math.max(...results.map(r=>r.stats.core)),
  minFloorMM:Math.min(...results.map(r=>r.stats.supportMM??Infinity)),
  maxFloorMM:Math.max(...results.map(r=>r.stats.supportMM??-Infinity))}
 for(const [file,data] of Object.entries({summary,poses:results,motion:movement})){
  await writeFile(resolve(folder,file+'.json'),JSON.stringify(data,null,file==='summary'?2:0)+'\n')
 }
 console.log(JSON.stringify(summary,null,2))
 for(const [name,group] of Object.entries(summary.groups)){
  if(name==='fish'||name==='shrimp')assert.equal(group.count,1000)
  assert.ok(!group.invalid&&!group.clipped&&group.minPixels>0,name)
 }
 for(const {maxGap,peak} of Object.values(summary.motion)){
  assert.ok(maxGap<1e-6)
  assert.ok(peak.maxStep<.12,'joint movement over 12 cm in one tick '+JSON.stringify(peak))
 }
 assert.ok(summary.contacts.fullBraces>2)
 assert.ok(summary.contacts.maxPipeInMM<.12)
 assert.ok(summary.contacts.gripCore===0)
 assert.ok(summary.contacts.minFloorMM>-.25&&summary.contacts.maxFloorMM<.25)
 console.log('PASS · eight views per pose, continuous limb endpoints, finite geometry and visible silhouettes')
 await saveLibrary()
}finally{await done()}
