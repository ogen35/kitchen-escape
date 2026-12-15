import {actionMarks} from './acting.js'
import {makeHarbor} from './harbor.js'
import {group,make,place,sign,world,rad,palette as P,ticket,blob} from './art.js'
import {mirror,halo} from './light.js'
import {crab} from './cast.js'
import {ease as smooth,stampDelay,lightDelay} from './cargo.js'
const {sin,cos,PI,max,min}=Math
const cell=1.44
const coord=(map,i)=>[(i%map.w-map.w/2+.5)*cell,(Math.floor(i/map.w)-map.h/2+.5)*cell]
const at=(mesh,map,[i,j],h)=>mesh.position.set((i-map.w/2+.5)*cell,h,(j-map.h/2+.5)*cell)
const lift=.025
function crateArt(){
  return make(({box})=>{
    box(0,.404,0,1.165,.726,1.165,0x944d2d)
    for(let s of [-1,1]){
      box(0,.423,.59*s,1.111,.433,.04,0xd48339)
      box(.589*s,.423,0,.04,.433,1.111,0xb46430)
      box(.561*s,.768,0,.121,.136,1.234,0xffc978)
      box(0,.768,.553*s,1.117,.136,.125,0xffc978)
    }
    box(0,.811,0,.998,.092,.998,0xda803c)
    // A matching ivory brand on the crate and the plate.
    box(0,.869,0,.537,.036,.537,0xfff0cc,0,PI*.25)
    box(0,.895,0,.271,.029,.271,0xba5c2a,0,PI*.25)
    for(let s of [-1,1])box(0,.443,.615*s,.422,.111,.049,0x873b2a)
  })
}
function lockers(b,map){
  // One grouped silhouette for connected cabinets. Keep the seams on
  // walkable cells where they tell the player exactly how far a push goes.
  const {box}=b,w=map.w,h=map.h
  const wall=(i,j)=>i>=0&&i<w&&j>=0&&j<h&&map.cells[j*w+i]==='#'
  for(let j=0;j<h;j++){
    for(let i=0;i<w;){
      if(!wall(i,j)){i++;continue}
      let end=i+1
      while(end<w&&wall(end,j))end++
      const [left,z]=coord(map,j*w+i)
      const count=end-i,x=left+(count-1)*cell/2,width=count*cell
      const rim=j===0||j===h-1||i===0||i===w-1
      const sill=j===h-1?.198:.486
      box(x,sill*.5-.004,z,width,sill,cell,0x113548)
      box(x,sill+.027,z,width,.081,cell,rim?0x20475a:0x2f5b6a)
      if(!rim){
        box(x,.56,z-.546,width-.131,.036,.075,0x487689)
        box(x,.586,z+.316,.531,.055,.094,0x173e55)
        box(x,.288,z+.725,.593,.124,.045,0x103446)
      }
      i=end
    }
  }
  for(let s of [-1,1]){
    const x=s*(w*cell/2-.267)
    box(x,.571,-cell/2,.088,.043,(h-1)*cell-.52,0x477f84)
    for(let k of [-1,1]){
      const z=k*(h*cell/2-.31),y=k>0?.298:.586
      box(x,y,z,.238,.078,.247,0xe7ac53)
      box(x-.379*s,y-.022,z,.677,.039,.079,0x477f84)
    }
  }
}
function gate(){
  return make(({box})=>{
    box(0,.564,0,1.36,1.177,.242,0x863934)
    for(let j=0;j<4;j++)box(0,.122+j*.272,.119,1.389,.034,.038,0xc46a45)
    box(0,.647,.156,.442,.463,.061,P.milk)
    box(0,.647,.191,.358,.099,.029,P.fire)
  })
}
function pad(){
  return make(({cyl,box,ring})=>{
    cyl(0,.024,0,.646,.058,0x895530,8)
    cyl(0,.074,0,.621,.052,0xff9926,8)
    ring(0,.101,0,.545,.028,P.milk,rad,0,0,8)
    box(0,.107,0,.562,.022,.562,0xfff1cf,0,PI*.25)
    box(0,.127,0,.289,.023,.289,0xe6791f,0,PI*.25)
  },false)
}
function makeRoom(map,night){
  const root=group(),plates=[],boxes=[],shadows=[],[ex,ez]=coord(map,map.exit)
  const deck=make(b=>{
    const {box}=b
    box(0,-.42,0,map.w*cell+.095,.721,map.h*cell+.088,0x133e50)
    box(0,-.162,0,map.w*cell,.297,map.h*cell,night?0x427486:0x739e9e)
    for(let [i,type] of [...map.cells].entries()){
      const [x,z]=coord(map,i),ice=type==='~'
      if(type==='#')continue
      box(x,-.126,z,1.417,.24,1.417,ice?(night?0x53c2ed:0x54cbea):(night?0x75a4b3:0xaccec3))
      if(ice){
        box(x-.106,.011,z,.123,.018,.753,0xabedf0,0,.512)
        box(x+.143,.011,z,.055,.018,.493,0xb6f1f2,0,.512)
      }
    }
    for(let s of [-1,1]){
      box(ex+s*.698,.729,ez,.145,1.547,.478,P.honey)
      box(ex+s*.702,.777,ez+.251,.069,1.289,.059,0xc77a32)
    }
  })
  deck.userData.matte=true;root.add(deck)
  const solid=make(b=>lockers(b,map)),crate=crateArt()
  root.add(solid)
  for(let [i,type] of [...map.cells].entries()){
    const [x,z]=coord(map,i)
    if(type==='o'){
      const cargo=place(root,crate.clone(),x,0,z)
      cargo.name='market-crate'
      boxes.push(cargo)
      const dark=place(root,make(({box})=>box(0,0,0,1.296,.009,1.288,0x174752),false))
      dark.material=dark.material.clone()
      Object.assign(dark.material,{transparent:true,depthWrite:false,opacity:.312})
      shadows.push(dark)
    }
    if(type==='+')plates.push({m:place(root,pad(),x,0,z),on:place(root,make(({box})=>box(0,.024,0,1.399,.067,1.399,0x47ffb1),false),x,0,z)})
  }
  const gold=place(root,ticket()),[gx,gz]=coord(map,map.gold)
  gold.position.set(gx,.582,gz)
  const shutter=place(root,gate(),ex,0,ez)
  shutter.name='market-gate'
  const light=halo(root,ex,.648,ez+.301,3.277,0x42ffae,.674)
  const arrow=place(root,make(({box})=>{
    for(let s of [-1,1])box(.157*s,.125,0,.436,.047,.095,0xfaffaf,0,-s*.71)
  },false))
  const seals=plates.map((m,i)=>{
    const [x,z]=coord(map,map.scales[i])
    return place(root,make(({box,cyl})=>{
      cyl(0,0,0,.419,.059,0x106653,24)
      box(.082,.052,0,.477,.032,.107,0x95ffca,0,.809)
      box(-.157,.052,.084,.26,.037,.107,0x95ffca,0,-.775)
    },false),x,1.082,z)
  })
  const info=place(root,sign('出　口',1.84,.572,'#12373f','#d2e9e2'),ex,1.52,ez-.471)
  info.rotation.x=-.65
  const lamps=place(root,make(({box})=>{
    for(const s of [-1,1]){
      box(s*.702,.777,.27,.109,1.298,.081,0x6bffaf)
      box(s*.192,.023,0,.506,.039,.098,0x82ffba,0,-s*.62)
    }
  },false),ex,0,ez)
  lamps.name='market-lights'
  for(const seal of seals)seal.name='market-stamp'
  return {root,plates,boxes,shadows,gold,shutter,solid,light,arrow,seals,lamps}
}
// White scoring follows the runners on the crate. Keep it on the floor and
// within the travelled cells, so it never suggests a second usable lane.
function runners(scene){
  const wake=place(scene,make(({box})=>{
    for(const s of [-1,1]){
      box(s*.383,0,-.549,.062,.011,1.079,0xf5ffff)
      box(s*.486,0,-.281,.029,.014,.541,0xb8fdf9)
    }
  },false))
  const spray=place(scene,make(({ell})=>{
    for(const s of [-1,1]){
      ell(.569*s,0,-.051,.069,.064,.143,0xfffcdf,0,s*.477)
      ell(.749*s,.016,-.173,.048,.052,.081,0xfffcdf,0,s*.644)
    }
  },false))
  return (m,box,t,reduced)=>{
    wake.visible=spray.visible=false
    if(!m||reduced||t>m.at+.13)return
    const dx=m.to[0]-m.from[0],dz=m.to[1]-m.from[1]
    const angle=Math.atan2(dx,dz)
    if(m.ice){
      const length=1.88*smooth((t-m.start-.074)/.117)*(1-smooth((t-m.at+.024)/.139))
      wake.visible=length>.01
      wake.rotation.y=angle
      wake.position.set(box.position.x-.528*sin(angle),.034,box.position.z-.528*cos(angle))
      wake.scale.z=length
    }
    const kick=(t-m.start-.027)/.167
    if(kick>0&&kick<1&&m.kind!=='undo'){
      spray.visible=true
      spray.rotation.y=angle
      const r=.932+kick*.683
      spray.position.set(box.position.x-r*sin(angle),.065+.091*sin(kick*PI),box.position.z-r*cos(angle))
      spray.scale.set(1+.323*kick,1-kick*kick,1-kick*kick)
    }
  }
}
function porter(){
  const hero=crab(),part=name=>hero.root.getObjectByName(name)
  const shell=part('crab'),eyes=['L','R'].map(s=>part('crabEye'+s))
  const arms=['L','R'].map(s=>part('pinch'+s)),feet=['L','R'].map(s=>part('step'+s))
  const tips=['L','R'].map(s=>part('tip'+s))
  // In the overhead view the stalks carry the expression. The claws keep
  // their original reach. Widen the stance and brace the last pair of feet.
  function pose(t,walk,reach,pull,effort,slip,bonk,tuck,menu){
    hero.pose(t,walk,reach,menu?0:1,bonk,pull,0,tuck)
    if(menu)return
    shell.rotation.x-=.125*effort+.203*slip
    shell.position.y+=.067*slip-.024*effort
    shell.rotation.z+=.051*effort*sin(t*67)
    for(let i=0;i<2;i++){
      const s=2*i-1
      const eye=eyes[i],k=1+.147*(1-tuck)
      eye.scale.x*=k;eye.scale.z*=k
      eye.scale.y*=k*(1-.407*effort+.245*slip)
      eye.rotation.x-=.281*effort
      eye.position.x+=s*(.023*reach+.019*slip)
      arms[i].position.x+=s*(.052*reach+.049*slip)
      arms[i].rotation.z+=s*(.164*effort-.417*slip)
      tips[i].rotation.z-=s*.413*effort
      feet[i].position.z-=.103*effort+.075*slip
      feet[i].rotation.y+=s*(.25*effort+.178*slip)
    }
  }
  return {root:hero.root,pose}
}
export function coldView(p){
  const {scene,camera,aim}=world({sky:0x0d2439,haze:0x387191,near:22,far:43,ambient:1.5,light:1.421,sun:0xffdcaa,bounce:0x71c8ff})
  const hero=porter(),shadow=blob(.672,.51),marks=actionMarks(scene,4),kick=runners(scene)
  const glass=mirror(scene,{width:12.82,length:9.92,zone:1,y:.006,alpha:.054,preload:scene})
  scene.add(hero.root,shadow)
  hero.root.name='porter-crab'
  const scenery=makeHarbor(scene,p.night)
  const rooms=[]
  let room,last=-1
  shadow.name='crab-shadow'
  function draw(t,menu,reduced){
    if(room!==rooms[p.point]||!room){
      if(room)room.root.visible=false
      last=-1
      room=rooms[p.point]??=makeRoom(p.map,p.night)
      scene.add(room.root);room.root.visible=true
    }
    aim(.18,0)
    room.solid.visible=!menu
    const {map,q,cargo,clock}=p,step=p.busy/p.duration,wave=sin(step*PI)
    const pulling=cargo.actor?.kind==='pull'&&step>0
    const push=cargo.actor?.kind==='push'&&step>0
    const active=push||pulling
    const ice=push&&cargo.actor.ice
    const phase=1-step
    at(hero.root,map,cargo.crab(p),lift+wave*(active?.013:.071))
    const beside=map.dirs.findIndex(d=>q.boxes.includes(q.at+d))
    const ahead=q.boxes.includes(q.at+map.dirs[p.facing])
    const turn=[-rad,rad,PI,0][active||ahead||beside<0||p.ending?p.facing:beside]
    const facing=[-.152,.152,0,0][p.facing]
    const leaving=p.ending>0?.85-p.ending:0
    const tuck=smooth(leaving/.202),through=smooth((leaving-.104)/.323)
    // Look toward a crate on approach. An abrupt 180° turn during the
    // first few frames of every push otherwise makes the arms jump.
    const near=beside>=0
    const target=menu?.412:(active||near||leaving?turn:facing)
    const age=p.clock-last
    const change=target-hero.root.rotation.y
    const angle=Math.atan2(sin(change),cos(change)),limit=age*19
    if(last<0||age<0||age>.216||menu)hero.root.rotation.y=target
    else hero.root.rotation.y+=max(-limit,min(limit,angle))
    last=p.clock
    const linedUp=smooth((cos(turn-hero.root.rotation.y)-.838)/.162)
    const reach=active?linedUp*smooth(phase/.293)*(1-smooth((phase-(ice?.52:.696))/(ice?.369:.304))):0
    const effort=reduced?0:reach*(1-smooth((phase-.439)/.357))
    const slip=!reduced&&ice?sin(PI*smooth((phase-.528)/.472)):0
    hero.root.visible=through<1
    hero.root.position.z-=through*1.363
    hero.root.position.y-=through*.936
    hero.root.scale.setScalar(menu?1:1.137-.297*tuck)
    const fold=menu?0:sin(2*hero.root.rotation.y)**2
    hero.root.scale.x*=1-.117*fold
    hero.root.scale.z*=1-.117*fold
    hero.root.scale.x*=1-.192*tuck+.034*effort
    hero.root.scale.z*=1-((pulling?.07:.086)+.353*Math.abs(sin(turn-hero.root.rotation.y)))*reach
    hero.root.rotation.x=.353*tuck
    hero.pose(t,wave,reach,pulling?reach:0,effort,slip,p.bonk/.12,tuck,menu)
    shadow.position.set(hero.root.position.x,.021,hero.root.position.z)
    shadow.visible=hero.root.visible
    shadow.material.opacity=.384*(1-through)
    shadow.scale.set(.761*(1-.36*tuck),.517*(1-.29*tuck),1)
    room.boxes.forEach((m,i)=>{
      const motion=cargo.loads[i],id=q.boxes[i],age=cargo.age(i,id,clock)
      const on=map.scales.includes(id)
      const stop=reduced||!on||!motion?0:sin(PI*smooth((age+.09)/.113))
      const press=reduced||!on||!motion?0:sin(PI*smooth((age+.024)/.167))
      at(m,map,cargo.crate(i,id,clock),lift+.097*stop-.025*press)
      room.shadows[i].position.set(m.position.x+.111,.027,m.position.z+.073)
      const rock=(motion?.ice?.092:.055)*stop-.046*press
      m.rotation.z=motion?-rock*Math.sign(motion.to[0]-motion.from[0]):0
      m.rotation.x=motion?rock*Math.sign(motion.to[1]-motion.from[1]):0
      if(motion&&motion===cargo.last)kick(motion,m,clock,reduced)
    })
    if(!cargo.last)kick(null)
    const openAge=clock-cargo.openAt
    scenery(t,p.point,menu,reduced,map,cargo,clock)
    room.plates.forEach(({m,on},i)=>{
      const id=map.scales[i],index=q.boxes.indexOf(id)
      const age=index<0?-Infinity:cargo.age(index,id,clock)
      m.position.y=-.088*smooth((age+.103)/.103)
      m.visible=!(on.visible=age>=0)
      const seal=room.seals[i]
      seal.visible=age>=stampDelay
      const stamp=reduced?1:smooth((age-stampDelay)/.094)
      seal.scale.setScalar(max(.001,stamp+.347*sin(PI*stamp)))
    })
    const progress=reduced?Number(clock>=cargo.strikeAt):smooth((clock-cargo.strikeAt)/.055)
    room.shutter.position.y=progress?-1.374*progress:0
    room.light.visible=room.lamps.visible=openAge>=lightDelay
    room.light.material.opacity=(.674-.539*tuck)*(reduced?1:smooth((openAge-lightDelay)/.11))
    room.arrow.visible=p.advice!==null&&p.advice>=0&&p.advice<4
    if(room.arrow.visible){
      const [x,z]=coord(map,q.at+map.dirs[p.advice])
      room.arrow.position.set(x,1.233+.123*sin(t*4.93),z)
      room.arrow.rotation.y=[rad,-rad,0,2*rad][p.advice]
    }
    room.gold.visible=map.gold>=0&&!(p.collected&p.bit)
    room.gold.rotation.y=sin(t*1.6)*.7;room.gold.rotation.x=-.68;room.gold.position.y=(q.boxes.includes(map.gold)?1.691:.685)+.07*sin(t*3.25)
    const fit=Math.max(1,1.51/camera.aspect)
    if(menu){
      const x=hero.root.position.x,z=hero.root.position.z
      camera.position.set(x+.47,1.64,z+3.025*fit)
      camera.lookAt(x-.908,.468,z+.166)
    }else{
      const size=fit*(map.h===8?.956:.846)
      camera.position.set(0,16.373*size,10.985*size)
      camera.lookAt(0,.118,.381)
    }
    marks(hero.root.position.x,.79,hero.root.position.z,camera,reduced||menu?0:p.bonk/.12,.811)
  }
  return {scene,camera,draw,reflect(r,c,q,menu){glass(r,c,q,0,menu)}}
}
