import * as T from '../vendor/three.module.min.js'
import {cameo} from '../src/souvenir.js'
import {enamel} from '../src/light.js'

const by=s=>document.querySelector(s),num=i=>String(i).padStart(2,'0')
const {sin,cos,max,min,round,abs,PI}=Math,deg=PI/180
const entries=[
 ['fish','鲈鱼','清蒸鲈鱼','只要我躺得够平，师傅就会相信我是昨天那一条。','看金色背线如何沿脊骨弯过去，案板上甩尾的前一拍，尾扇会先往回收。',-65,12,0,0],
 ['shrimp','白虾','白灼虾','慢一点下锅，快一点上车。今天还得捎上两个朋友。','转到侧面，对比跳出锅沿和抱紧管道时触须、腹节与尾扇的方向。',-53,10,1,12],
 ['hen','小鸡','白切鸡','他以为在蒸早茶，我以为在搭顺风车。','从正前看两只翅膀收放的先后，再切到侧面找脚尖离开蒸笼的一帧。',145,12,1,7],
 ['crab','青蟹','避风塘炒蟹','横着走能推冰箱，倒着走才能把它救出来。','从斜上方看钳尖的开合。箱子已从展柜移走，留出空间看发力的动作。',30,18,1,12],
 ['pig','小猪','金牌乳猪','船快开了。借过，车上有五位客人！','俯身和转向时，围巾比头晚半拍。推车与幕帘已隐藏，能直接检查脚底。',-35,11,1,12],
 ['cook','师傅','师傅的手艺','明明端来五道菜。怎么只有我一个人下班？','看看夹肘、弯腕和托住食材的姿势。这里只保留厨师和食材，部分动作只取一个姿态。',126,4,0,3],
 ['hand','手部','托鱼特写','手指收拢之前，鱼已经在打下一跳的主意。','转到掌心，查看食指、拇指和鱼背之间的距离。可用右键拖动平移。',207,12,0,4]
]
const chef='<svg viewBox="0 0 180 128"><path d="M36 123Q44 83 93 81T157 123" fill="#fff5d1"/><path fill="#137a78" d="M63 90h9v14h44V90h9v33H63Z"/><path d="M57 53h70v21a35 31 0 0 1-70 0" fill="#ef9c68"/><path fill="#fff7dd" d="M55 62V48a19 18 0 1 1 8-33Q90-11 117 16a20 19 0 1 1 10 32v14Z"/><path d="M55 45h72" stroke="#d4c3ae" stroke-width="4"/><g fill="#173839"><circle cx="76" cy="74" r="5"/><circle cx="108" cy="74" r="5"/><path d="M64 91Q91 70 117 91Q109 101 91 91Q74 101 64 91Z"/></g></svg>'
const palm='<svg viewBox="0 0 180 128"><path fill="none" stroke="#f6ad74" stroke-width="18" stroke-linecap="round" d="M54 96L27 68M65 87L47 39M79 83L69 17M96 89L99 16M115 95L125 24M132 96L149 57"/><path fill="#eb925b" d="M49 91Q102 60 140 89Q115 142 71 118Z"/><path d="M58 61l70-19 24 26-80 16-34-15 14-14" fill="#ffce64"/><circle cx="124" cy="57" r="5" fill="#143637"/></svg>'
const studio=by('#desk'),cv=by('#view'),scrub=by('#scrub'),nav=by('nav'),rail=by('.rail')
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.02,300)
const holder=new T.Group()
scene.add(holder)
const sky=new T.HemisphereLight(0xfffce1,0x83c9ca,1.85),lamp=new T.DirectionalLight(0xffeac0,2.27)
lamp.position.set(-.53,1,.77)
const edge=new T.DirectionalLight(0x9ee8ff,1.33)
edge.position.set(.35,.6,-1)
scene.add(lamp,edge,sky)
const geom=new Map(),mats=new Map(),bodies=new Map(),box=new T.Box3()
const line=new T.MeshBasicMaterial({wireframe:true,color:0x80efd8})
const darkInk=new T.MeshBasicMaterial({color:0x153238,side:T.DoubleSide})
const stencil=new T.MeshBasicMaterial({color:0xffe9b1,side:T.DoubleSide})
let i=0,index=0,slot=0,what,poses,actions,frame,gl,wire=false,shade=false,spin=false,play=false,yaw=0,pitch=0,zoom=1,dx=0,dy=0
let invalid=true,reroll=true,nextStep=0,time=0,drag=null
const pause=()=>{play=false;by('#play').textContent='▶ 播放'}
const check=(el,on)=>el.setAttribute('aria-pressed',!!on)
const toBytes=b=>{const a=atob(b),u=new Uint8Array(a.length);for(let j=0;j<a.length;j++)u[j]=a.charCodeAt(j);return u}
async function collect(text,key){
 const stream=new Blob([toBytes(text)]).stream().pipeThrough(new DecompressionStream('gzip'))
 const data=await new Response(stream).json()
 const buffers=data.buffers.map((s,j)=>new ({Float32Array,Uint16Array,Uint32Array})[data.types[j]](toBytes(s).buffer))
 for(const f of data.poses){
   if(f.who==='shrimp')f.action=f.tick<370?'倾盆入锅':f.tick<729?'起锅弹跳':f.tick<1555?'登上油管':f.tick<1810?'环抱油管':'过接头'
   if(f.who==='cook'&&f.action==='白灼虾')f.action='翻锅'
   if(f.who==='hand')f.action='收拢手指'
   if(!bodies.has(f.who))bodies.set(f.who,new Map())
   const map=bodies.get(f.who)
   if(!map.has(f.action))map.set(f.action,[])
   map.get(f.action).push({...f,buffers,key})
 }
}
function meshFor([data,matrix,paint,name]){
 const id=frame.key+':'+data
 if(!geom.has(id)){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(frame.buffers[data[0]],3))
   if(data[1]!==-1)g.setAttribute('color',new T.BufferAttribute(frame.buffers[data[1]],3))
   if(data[2]!==-1)g.setIndex(new T.BufferAttribute(frame.buffers[data[2]],1))
   g.computeVertexNormals();geom.set(id,g)
 }
 const tone=paint.join(',')+'/'+(data[1]!==-1)
 if(!mats.has(tone)){
   const opts={color:new T.Color().fromArray(paint),vertexColors:data[1]!==-1,opacity:paint[3],transparent:paint[3]<1,side:paint[4]}
   const m=paint[5]?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial({...opts,flatShading:true})
   if(!paint[5])enamel(m,true)
   mats.set(tone,m)
 }
 const mesh=new T.Mesh(geom.get(id),mats.get(tone))
 mesh.matrix.fromArray(matrix);mesh.matrixAutoUpdate=false;mesh.name=name
 return mesh
}
function cameraAt(w,h,a,b,scale,panX=0,panY=0){
 const ar=w/h,h2=1.32/(min(ar,1)*scale)
 camera.left=-h2*ar;camera.right=h2*ar;camera.top=h2;camera.bottom=-h2
 camera.position.set(sin(a)*cos(b),sin(b),cos(a)*cos(b)).multiplyScalar(7)
 camera.lookAt(0,0,0);camera.translateX(panX*h2);camera.translateY(panY*h2);camera.updateProjectionMatrix()
}
function pose(n){
 index=(n+poses.length)%poses.length
 frame=poses[index]
 holder.clear();holder.position.setScalar(0);holder.scale.setScalar(1)
 holder.add(...frame.list.map(meshFor))
 box.setFromObject(holder,true)
 const c=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
 const scale=2.145/max(size.x,size.y,size.z)
 holder.scale.setScalar(scale);holder.position.copy(c).multiplyScalar(-scale)
 holder.updateMatrixWorld(true)
 by('#pos').textContent=num(index+1)+' / '+num(poses.length)
 scrub.value=index
 by('#out').innerHTML=entries[i][1]+'　/　'+frame.action+'<em>物理帧　'+String(frame.tick).padStart(4,'0')+'</em>'
 invalid=reroll=true
}
function stopSpin(){spin=false;check(by('#spin'),false)}
function reset(){
 stopSpin()
 yaw=entries[i][5];pitch=entries[i][6];zoom=1;dx=dy=0;invalid=true
}
function loadAction(j,k=0){
 pause()
 slot=j;poses=actions.get([...actions.keys()][j])
 ;[...by('#actions').children].forEach((e,n)=>check(e,n===j))
 by('#play').disabled=poses.length===1
 scrub.max=poses.length-1
 pose(min(k,poses.length-1))
}
function select(n){
 i=n
 const [key,title,heading,story,how,a,b,j,k]=entries[i]
 what=key;actions=bodies.get(key)
 by('#id').textContent='金海大酒店　·　'+num(i+1)+' / 07'
 by('#name').textContent=heading
 by('#story').textContent=story
 by('#watch').textContent=how
 by('#actions').replaceChildren()
 let total=0
 for(const [j,label] of [...actions.keys()].entries()){
   const e=document.createElement('button')
   e.textContent=label;e.onclick=()=>loadAction(j)
   by('#actions').append(e)
   total+=actions.get(label).length
 }
 by('#count').textContent=(total*8).toLocaleString('en-US')+' 张环拍'
 by('#sample').textContent=total+' 个姿态 × 8 个方向'
 ;[...nav.children].forEach((e,n)=>e.setAttribute('aria-current',i===n))
 reset();loadAction(j,k)
}
function update(ts){
 const dt=min(68,ts-time)
 time=ts
 if(play&&ts>=nextStep){pose(index+1);nextStep=ts+(poses.length>10?103:288)}
 if(spin){yaw+=dt*.027;invalid=true}
 if(invalid){
   const width=cv.clientWidth,height=cv.clientHeight
   const dpr=min(devicePixelRatio||1,2.2,2400/max(width,height))
   const w=max(1,round(width*dpr)),h=max(1,round(height*dpr))
   if(cv.width!==w||cv.height!==h)gl.setSize(w,h,false)
   gl.setScissorTest(false)
   const angle=((round(yaw)%360)+360)%360
   by('#angles').innerHTML='<b>'+angle+'°</b><span>仰俯 '+round(pitch)+'°</span>'
   scene.overrideMaterial=wire?line:shade?(studio.classList.contains('pale')?darkInk:stencil):null
   const base=i===2?90:0
   for(const [j,e] of [...rail.children].entries())check(e,round((angle-base+360)/45)%8===j)
   if(reroll){
     const tile=min(192,w,h)
     gl.setViewport(0,0,tile,tile)
     for(const [j,el] of [...rail.children].entries()){
       const a=base+j*45,small=el.firstChild,ctx=small.getContext('2d')
       cameraAt(1,1,a*deg,13*deg,.92)
       gl.render(scene,camera)
       ctx.clearRect(0,0,192,192);ctx.drawImage(cv,0,h-tile,tile,tile,0,0,192,192)
       el.lastChild.textContent=(a%360)+'°'
     }
   }
   gl.setViewport(0,0,w,h);cameraAt(w,h,yaw*deg,pitch*deg,zoom,dx,dy);gl.render(scene,camera)
   invalid=reroll=false
 }
 requestAnimationFrame(update)
}

function modes(w,s){
 wire=w;shade=s;check(by('#wire'),w);check(by('#shade'),s);reroll=invalid=true
}
function theme(el){
 studio.className=el.dataset.theme
 for(const e of by('#palette').children)check(e,e===el)
 invalid=reroll=true
}
function keys(){
 for(const [j,m] of entries.entries()){
   const b=document.createElement('button')
   b.innerHTML=(j<5?cameo(j):j===5?chef:palm)+'<span><b>'+num(j+1)+'</b>'+m[1]+'</span>'
   b.onclick=()=>select(j);nav.append(b)
 }
 for(let j=0;j<8;j++){
   const el=document.createElement('button')
   el.innerHTML='<canvas width="192" height="192" aria-hidden="true"></canvas><span></span>'
   el.onclick=()=>{reset();yaw=(i===2?90:0)+j*45;pitch=13;invalid=true}
   rail.append(el)
 }
 const advance=byStep=>{pause();pose(index+byStep)}
 by('#next').onclick=()=>advance(1);by('#back').onclick=()=>advance(-1)
 scrub.oninput=()=>{pause();pose(+scrub.value)}
 by('#play').onclick=()=>{
   if(play)return pause()
   play=true;by('#play').textContent='Ⅱ 暂停';nextStep=0
 }
 by('#spin').onclick=()=>{spin=!spin;check(by('#spin'),spin)}
 by('#wire').onclick=()=>modes(!wire,false)
 by('#shade').onclick=()=>modes(false,!shade)
 by('#home').onclick=()=>{pause();modes(false,false);reset()}
 by('#expand').onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()}catch{by('#expand').textContent='F11 全屏'}
 }
 document.onfullscreenchange=()=>{by('#expand').textContent=document.fullscreenElement?'退出全屏':'全屏'}
 by('#snap').onclick=()=>{
   const target=document.createElement('a')
   target.download='金海留影-'+entries[i][1]+'-'+frame.action+'-'+frame.tick+'.png'
   const h=1600,w=round(h*cv.width/cv.height)
   gl.setSize(w,h,false);gl.setViewport(0,0,w,h)
   cameraAt(w,h,yaw*deg,pitch*deg,zoom,dx,dy)
   gl.render(scene,camera)
   target.href=cv.toDataURL('image/png');target.click()
   invalid=true
 }
 for(const el of by('#palette').children)el.onclick=()=>theme(el)
 by('#explain').onclick=()=>{pause();stopSpin();by('dialog').showModal()}
 by('#close').onclick=()=>by('dialog').close()
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey||by('dialog').open)return
   const handlers={ArrowLeft:()=>advance(-1),ArrowRight:()=>advance(1),KeyA:()=>{yaw-=15;stopSpin()},KeyD:()=>{yaw+=15;stopSpin()},Space:()=>by('#play').click(),Home:reset}
   const fn=handlers[e.code]
   if(!fn)return
   if(e.code==='Space'&&e.target.matches('button:focus-visible'))return
   e.preventDefault()
   if(!e.repeat||e.code!=='Space')fn()
   invalid=true
 })
 cv.oncontextmenu=e=>e.preventDefault()
 cv.onpointerdown=e=>{
   stopSpin();cv.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,move:e.button===2||e.shiftKey}
 }
 cv.onpointermove=e=>{
   if(!drag)return
   const x=e.clientX-drag.x,y=e.clientY-drag.y
   if(drag.move){dx-=2*x/cv.clientHeight;dy+=2*y/cv.clientHeight}
   else{yaw-=.46*x;pitch=max(-89,min(89,pitch+.38*y))}
   drag.x=e.clientX;drag.y=e.clientY;invalid=true
 }
 cv.onlostpointercapture=()=>{drag=null}
 cv.onwheel=e=>{
   e.preventDefault()
   zoom=min(6,max(.55,zoom*Math.exp(-.001*e.deltaY)));invalid=true
 }
 new ResizeObserver(()=>{invalid=reroll=true}).observe(studio)
}
async function start(){
 gl=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true})
 gl.setClearColor(0,0)
 await Promise.all(archive.map(collect))
 keys();modes(false,false);theme(by('#palette').firstElementChild)
 select(4)
 by('#loading').hidden=true
 requestAnimationFrame(update)
}
start().catch(err=>{by('#loading').textContent='无法开灯，请在支持 WebGL 2 的新版浏览器里打开。';console.error(err)})
