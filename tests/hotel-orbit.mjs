import {poseCache} from './pose-cache.mjs'
// Opt-in WebGL audit. Run node tests/hotel-orbit.mjs [directory] [3|4|5].
// Each transparent PNG is an atlas. Its 25 rows are consecutive poses and
// its eight columns are azimuths, starting at the character's front.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {practice} from './practice.mjs'

const output=resolve(process.argv[2]||'.cache/hotel-orbit')
const select=Number(process.argv[3]||0)
const size=176,count=25,views=8
const roster=[
  {level:3,name:'hen',title:'点心档 · 小鸡',front:90,radius:1.18,centre:[0,.633,0],
    shots:[['助跑起跳',340,4,14,15],['二次扑翅',429,4,6,8,445],['蒸汽托举',1076,4,29,11],
      ['展翅滑翔',1844,4,-8,14],['落笼再起',1890,4,47,12]]},
  {level:4,name:'crab',title:'渔市 · 螃蟹',front:0,radius:1.24,centre:[0,.469,.128],
    shots:[['侧走推箱',44,3,17,13],['夹箱回拉',61,2,61,11,68],['绕箱转身',400,4,8,15],
      ['滑道推货',1811,4,42,18],['收钳过闸',2196,4,-7,21]]},
  {level:5,name:'pig',title:'宴会厅 · 乳猪',front:0,radius:1.43,centre:[0,.513,-.254],
    shots:[['变换车道',363,4,13,11],['按铃让道',514,4,-7,10,525],['越过横杆',1170,4,27,15],
      ['俯身过帘',2072,4,46,16],['抵达码头',7355,5,5,14]]}
]
assert.ok(!select||roster.some(r=>r.level===select))
await mkdir(output,{recursive:true})
const {page,course,done}=await practice({size:[960,540],storage:{
  'jinri-guqing.cleared.v1':[0,1,2,3,4],
  'jinri-guqing.profile.v2':{options:{quality:2,muted:true}}
}})
const png=(name,data)=>writeFile(join(output,name+'.png'),Buffer.from(data.split(',')[1],'base64'))
const json=(name,data)=>writeFile(join(output,name+'.json'),JSON.stringify(data,null,2)+'\n')
const summaries=[]
try{
 const saveLibrary=await poseCache(page,output)
  await page.evaluate(async({size,count,views})=>{
    const T=await import('/vendor/three.module.min.js')
    const gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
    gl.setSize(views*size,size,false);gl.autoClear=false;gl.setClearColor(0,0)
    const v=new T.Vector3(),cache=new WeakMap(),deg=Math.PI/180
    const round=n=>Math.round(n*10000)/10000
    const canvas=(width,height)=>{
      const c=document.createElement('canvas');c.width=width;c.height=height
      return c.getContext('2d',{willReadFrequently:true})
    }
    const sheet=canvas(size*views,size*count),gallery=canvas(164+size*views,95+size*5)
    // Static mesh data is shared across poses. Every posed vertex is then
    // transformed in actor-local space, independent of world travel.
    function points(g){
      if(cache.has(g))return cache.get(g)
      for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error('non-finite geometry')
      const p=g.attributes.position,seen=new Set(),data=[]
      for(let i=0;i<p.count;i++){
        const xyz=v.fromBufferAttribute(p,i).toArray(),key=xyz.join()
        if(!seen.has(key)){seen.add(key);data.push(...xyz)}
      }
      cache.set(g,data)
      return data
    }
    // Minimum vertex distance is a contact diagnostic only. Triangles
    // can intersect even while every pair of sampled vertices is apart.
    function nearest(a,b){
      let d=Infinity
      for(let i=0;i<a.length;i+=3)for(let j=0;j<b.length;j+=3){
        const x=a[i]-b[j],y=a[i+1]-b[j+1],z=a[i+2]-b[j+2]
        d=Math.min(d,x*x+y*y+z*z)
      }
      return round(Math.sqrt(d))
    }
    // Probe only the occupied solid box and the horizontal support planes.
    // These vertex probes are intentionally not a general triangle solver.
    function obstacles(body,player,scene,source,coords){
      let depth=-Infinity,part='',checked=0
      const probes=[]
      source.updateWorldMatrix(true,false)
      if(body==='crab')scene.traverseVisible(m=>{
        if(m.name!=='market-crate')return
        m.updateWorldMatrix(true,false)
        probes.push({matrix:m.matrixWorld.clone().invert().multiply(source.matrixWorld),inside:p=>{
          const x=Math.abs(p.x),z=Math.abs(p.z),y=p.y
          return Math.max(
            Math.min(.5825-x,.5825-z,y-.041,.767-y),
            Math.min(.5555-x,.61-z,y-.2065,.6395-y),
            Math.min(.609-x,.5555-z,y-.2065,.6395-y),
            Math.min(.6215-x,.617-z,y-.7,.836-y),
            Math.min(.211-x,.6395-z,y-.3875,.4985-y))
        }})
      })
      if(body==='hen'&&player.stand){
        probes.push({matrix:source.matrixWorld,inside:p=>player.stand.h-p.y})
      }
      if(body==='pig'){
        source.updateMatrix()
        probes.push({matrix:source.matrix,inside:p=>Math.min(.8064-Math.abs(p.x),.9296-Math.abs(p.z),1.35352-p.y)})
      }
      for(const {matrix,inside} of probes)for(const [key,mesh] of Object.entries(coords)){
        for(let j=0;j<mesh.length;j+=3){
          const d=inside(v.fromArray(mesh,j).applyMatrix4(matrix))
          checked++
          if(d>depth){depth=d;part=key}
        }
      }
      return {depth:round(Math.max(0,depth)),clearance:checked?round(-depth):null,part,checked}
    }
    function measure(actor,body,previous){
      const coords={},links={}
      let bottom=Infinity,step=0,part='',vertices=0
      actor.updateMatrixWorld(true)
      actor.traverseVisible(m=>{
        if(!m.matrixWorld.elements.every(Number.isFinite))throw Error('non-finite transform '+m.name)
        if(!m.geometry)return
        const source=points(m.geometry),key=m.name||'elbows',old=previous?.[key]
        const xyz=coords[key]=new Float32Array(source.length)
        for(let i=0;i<source.length;i+=3){
          v.fromArray(source,i).applyMatrix4(m.matrixWorld)
          if(!Number.isFinite(v.x+v.y+v.z))throw Error('non-finite vertex '+key)
          v.toArray(xyz,i)
          bottom=Math.min(bottom,v.y)
          vertices++
          if(old){
            const d=(v.x-old[i])**2+(v.y-old[i+1])**2+(v.z-old[i+2])**2
            if(d>step){step=d;part=key}
          }
        }
      })
      for(const [name,mesh] of Object.entries(coords)){
        if(name===body)continue
        const parent=name.startsWith('tip')?'pinch'+name.at(-1):name.startsWith('henEye')?'henHead':body
        links[name]=nearest(mesh,coords[parent])
        if(name.startsWith('pinch')&&coords.elbows)links[name]=Math.min(links[name],nearest(mesh,coords.elbows))
      }
      return {coords,data:{vertices,bottom:round(bottom),maxLocalStep:round(Math.sqrt(step)),part,links}}
    }
    // Alpha threshold removes multisampling fringes. A disjoint silhouette
    // merits a closer look in the atlas, even if the gap is a single pixel.
    const n=size+2,mask=new Uint8Array(n*n),fifo=new Uint32Array(n*n)
    const neighbours=[-n-1,-n,-n+1,-1,1,n-1,n,n+1]
    function silhouette(data,column,previous){
      let pixels=0,dark=0,edge=0,xsum=0,ysum=0,luma=0
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const j=4*(y*views*size+column*size+x)
        if(data[j+3]<128)continue
        mask[(y+1)*n+x+1]=1
        const y8=.2126*data[j]+.7152*data[j+1]+.0722*data[j+2]
        dark+=Number(y8<40);luma+=y8
        edge+=Number(!x||!y||x===size-1||y===size-1)
        xsum+=x;ysum+=y;pixels++
      }
      if(!pixels)throw Error('empty render')
      let largest=0,second=0,islands=0
      for(let at=n+1;at<mask.length-n;at++){
        if(!mask[at])continue
        mask[at]=0;fifo[0]=at
        let len=1
        for(let i=0;i<len;i++){
          const p=fifo[i]
          for(const off of neighbours)if(mask[p+off]){
            mask[p+off]=0;fifo[len++]=p+off
          }
        }
        if(len>largest){second=largest;largest=len}else second=Math.max(second,len)
        if(len>=6)islands++
      }
      const cx=round(xsum/pixels),cy=round(ysum/pixels)
      return {pixels,edge,islands,second,detached:pixels-largest,dark:round(dark/pixels),luma:round(luma/pixels),
        cx,cy,shift:previous?round(Math.hypot(cx-previous.cx,cy-previous.cy)):0}
    }
    function title(r){
      gallery.fillStyle='#14333b';gallery.fillRect(0,0,gallery.canvas.width,gallery.canvas.height)
      gallery.fillStyle='#f6e9cc';gallery.font='bold 24px Microsoft YaHei, sans-serif'
      gallery.fillText(r.title,20,39)
      gallery.font='17px Microsoft YaHei, sans-serif'
      gallery.fillText('实机姿态环拍    /    每个动作 25 个姿态 × 8 个方向    /    共 1,000 帧',292,39)
      for(let i=0;i<views;i++)gallery.fillText(45*i+'°',164+(i+.39)*size,76)
    }
    window.orbit=(r,index)=>{
      const [label,start,increment,pitch,pick,key]=r.shots[index]
      if(!index)title(r)
      const {player,view}=qa.stage,scene=new T.Scene()
      // Reuse the venue lighting and actual mesh materials, with a
      // transparent background and no overlapping decor or vehicles.
      for(const l of view.scene.children)if(l.isLight){
        const light=l.clone()
        if(l.isDirectionalLight)light.position.sub(l.target.position)
        scene.add(light)
      }
      const cameras=Array.from({length:views},(_,column)=>{
        const {radius:h}=r,camera=new T.OrthographicCamera(-h,h,h,-h,.1,30)
        const a=(r.front+column*45)*deg,b=pitch*deg
        camera.position.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(6).add(v.fromArray(r.centre))
        camera.lookAt(...r.centre)
        return camera
      })
      const rows=[]
      sheet.clearRect(0,0,views*size,count*size)
      let prev=null,prevRot=null,elapsed=0
      for(let i=0;i<count;i++){
        const tick=start+i*increment
        if(key&&tick>=key){
          if(!elapsed){
            forward(key,2);input('KeyF');input('KeyF',false)
            if(!(player.flourish||player.pulling||player.bell))throw Error('missed action '+label)
            elapsed=key
          }
          step(tick-elapsed);elapsed=tick
        }else forward(tick,2)
        render()
        const source=view.scene.getObjectByName(r.name).parent
        const rotation=source.quaternion.clone()
        const rootDegrees=prevRot?round(rotation.angleTo(prevRot)/deg):0
        prevRot=rotation
        const actor=source.clone(true)
        actor.position.set(0,0,0);actor.rotation.set(0,0,0);actor.scale.setScalar(1)
        scene.add(actor)
        const {coords,data}=measure(actor,r.name,prev)
        data.probe=obstacles(r.name,player,view.scene,source,coords)
        // Keep the squeeze in the gate even though each row is framed at
        // the same centre and world yaw is removed to compare azimuths.
        actor.scale.copy(source.scale).divideScalar(source.scale.y)
        prev=coords
        window.freezePose?.(r.name,label,tick,actor)
        gl.clear()
        for(const [j,c] of cameras.entries()){
          gl.setViewport(size*j,0,size,size)
          gl.render(scene,c)
        }
        scene.remove(actor)
        sheet.drawImage(gl.domElement,0,i*size)
        const strip=sheet.getImageData(0,i*size,views*size,size).data
        const samples=cameras.map((_,j)=>silhouette(strip,j,rows.at(-1)?.samples[j]))
        const {flourish,pulling,bell,jet,glide,crouch,stand,busy,bonk,done,s,x,y,tilt,ending,facing}=player
        rows.push({tick,pitch,rootDegrees,flourish,pulling,bell,jet,glide,crouch,stand:stand?.id,busy,bonk,done,
          s,x,y,tilt,ending,facing,scale:source.scale.toArray(),...data,samples})
      }
      if(gl.getContext().getError()!==0)throw Error('WebGL error')
      const y=91+size*index
      gallery.fillStyle='#ffe4b1';gallery.font='bold 21px Microsoft YaHei, sans-serif';gallery.fillText(label,20,y+80)
      gallery.fillStyle='#c0e5d9';gallery.font='15px Microsoft YaHei, sans-serif'
      gallery.fillText('t '+rows[pick].tick+'    '+pitch+'°',20,y+111)
      for(let j=0;j<views;j++){
        gallery.fillStyle=(j+index)%2?'#39455f':'#455574'
        gallery.fillRect(164+size*j,y,size-1,size-1)
      }
      gallery.drawImage(sheet.canvas,0,pick*size,views*size,size,164,y,views*size,size)
      return {rows,sheet:sheet.canvas.toDataURL(),gallery:index===4?gallery.canvas.toDataURL():null}
    }
  },{size,count,views})
  for(const r of roster.filter(r=>!select||r.level===select)){
    const poses=[]
    for(const [index,shot] of r.shots.entries()){
      await course(r.level-1)
      const run=await page.evaluate(([r,i])=>orbit(r,i),[r,index])
      const atlas=r.name+'-'+(index+1)
      await png(atlas,run.sheet)
      if(run.gallery)await png(r.name+'-overview',run.gallery)
      poses.push(...run.rows.map((row,i)=>({atlas,row:i,...row})))
      console.log(atlas,shot[0],run.rows.length*views,'renders')
    }
    const samples=poses.flatMap(p=>p.samples)
    const summary={character:r.name,poses:poses.length,renders:samples.length,
      clipped:samples.filter(s=>s.edge).length,disconnected:samples.filter(s=>s.islands>1).length,
      largestDetachedPx:Math.max(...samples.map(s=>s.second)),darkMax:Math.max(...samples.map(s=>s.dark)),
      minMeanLuma:Math.min(...samples.map(s=>s.luma)),largestCentroidShiftPx:Math.max(...samples.map(s=>s.shift)),
      largestVertexStep:Math.max(...poses.map(p=>p.maxLocalStep)),largestRootTurn:Math.max(...poses.map(p=>p.rootDegrees)),
      probeMax:Math.max(...poses.map(p=>p.probe.depth)),probeChecks:poses.reduce((n,p)=>n+p.probe.checked,0),
      minLocalY:Math.min(...poses.map(p=>p.bottom)),maxLinkDistance:Math.max(...poses.flatMap(p=>Object.values(p.links)))}
    console.log(summary)
    summaries.push(summary)
    await json(r.name,{summary,settings:{...r,size,count,views},poses})
    assert.equal(samples.length,1000)
    assert.equal(summary.clipped,0)
    assert.equal(summary.disconnected,0)
    assert.equal(summary.probeMax,0)
    assert.ok(summary.largestVertexStep<.5&&summary.largestRootTurn<55)
    assert.ok(summary.maxLinkDistance<.13)
    assert.ok(summary.minMeanLuma>40&&summary.probeChecks>0)
  }
  if(!select)await json('index',{
    run:'node tests/hotel-orbit.mjs <directory>',
    renderer:await page.evaluate(()=>navigator.userAgent),
    total:summaries.reduce((n,r)=>n+r.renders,0),
    methods:{
      playback:'Keyboard replay at 120 Hz. shots = [label, first tick, tick increment, pitch in degrees, overview row, optional F tick].',
      image:'Each <character>-<1..5>.png atlas has 25 rows and eight columns of 176px square cells. Row and column indices start at zero. Each column advances 45 degrees from front. See <character>-overview.png for selected poses and <character>.json for all readings.',
      isolation:'Three.js orthographic WebGL renders of the posed rig under scene lighting. World translation, rotation and uniform scale removed. Occluding scenery and vehicle excluded.',
      silhouette:'Alpha >= 128, 8-connected islands of at least six pixels. Edge counts touching the frame. dark = fraction below 40/255 in Rec.709 weighted RGB. Luma is in 0..255.',
      steps:'Per adjacent row in each action. Actor-local vertex displacement in model units, root quaternion angle in degrees, centroid shift in pixels. Link distance is nearest vertex distance to parent, an approximate joint check.',
      probes:'Signed clearance of sampled vertices from support plane while standing, from crate body and approximate side rails, or from the trolley tray. Positive depth denotes intrusion. Four decimal places in scene units. Checks count vertex and obstacle pairs.',
      limits:'Finite attributes, transforms and WebGL status checked during capture. Bounds are regression guards. Sampling cannot rule out every collision, detached surface, occlusion or issue between consecutive rows.'
    },
    summaries
  })
 await saveLibrary()
}finally{await done()}
