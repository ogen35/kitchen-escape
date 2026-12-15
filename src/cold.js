import {actionMarks,dust} from './acting.js'
import {makeHarbor} from './harbor.js'
import {group,make,place,sign,world,lantern,rad,palette as P,ticket,blob} from './art.js'
import {mirror,halo} from './light.js'
import {crab} from './cast.js'
import {layout,loaded} from './wharf.js'
const {sin,cos,PI,abs,max,min}=Math
const cell=1.44
const coord=(map,i)=>[(i%map.w-map.w/2+.5)*cell,(Math.floor(i/map.w)-map.h/2+.5)*cell]
const lift=.034
function crateArt(){
  return make(({box,rod,ell})=>{
    box(0,.432,0,1.123,.842,1.124,0x8b4520)
    for(let s of [-1,1]){
      for(let j of [-1,0,1]){
        box(0,.495+j*.25,s*.561,1.172,.21,.038,0xdc8137)
        box(.561*s,.495+j*.25,0,.043,.21,1.173,0xbb5826)
      }
      for(let k of [-1,1]){
        box(.51*s,.468,.512*k,.156,.909,.154,0xffae42)
        box(.548*s,.84,.544*k,.121,.209,.121,0x63352a)
      }
      for(let h of [.132,.881]){
        box(0,h,.54*s,1.197,.117,.134,0xffae56)
        box(.54*s,h,0,.126,.117,1.197,0xffc566)
      }
      box(0,.522,.598*s,.563,.337,.036,P.red)
      box(0,.522,.627*s,.17,.17,.016,P.milk,PI*.25)
    }
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      box((i-1)*.302,.866+.06*sin(i+j),.3*(j-1),.326,.254,.301,(i+j)%2?0xa2edff:0xd6feff,.28*sin(i*j),i-j,.31*cos(i))
    }
    for(let s of [-1,1])box(.288*s,1.071,0,.068,.045,1.129,0xec6930)
  })
}
function barrier(){
  return make(({box,cyl})=>{
    box(0,.29,0,1.426,.562,1.42,0x174054)
    box(0,.54,0,1.424,.062,1.42,0x53849a)
    box(0,.584,0,1.36,.039,1.351,0x264b62)
    for(let i of [-1,1]){
      box(.674*i,.621,0,.034,.022,1.242,0x559aaf)
      box(.5*i,.467,.717,.188,.11,.047,0xe6a044)
    }
    for(let i of [-1,1]){
      box(0,.308,.717*i,.869,.15,.041,0x082d43)
      for(let j of [-1,1])cyl(.558*i,.604,.561*j,.053,.05,0x9fdce4,6)
    }
    for(let i=-1;i<=1;i++)box(i*.18,.615,0,.067,.017,.442,0x163e4e)
  })
}
function gate(){
  return make(({box})=>{
    box(0,.564,0,1.36,1.177,.242,0xc43825)
    for(let j=0;j<6;j++)box(0,.122+j*.184,.119,1.389,.034,.038,0xff9761)
    box(0,.647,.156,.442,.463,.061,P.milk)
    box(0,.647,.191,.358,.099,.029,P.fire)
  })
}
function pad(){
  return make(({cyl,box,ring})=>{
    cyl(0,.032,0,.571,.068,0xff9e26,8)
    ring(0,.077,0,.487,.029,P.milk,rad,0,0,8)
    box(0,.079,0,.541,.022,.541,0xffeed2,0,PI*.25)
    box(0,.102,0,.314,.023,.314,0xff841e,0,PI*.25)
  },false)
}
function makeRoom(map){
  const root=group(),plates=[],boxes=[],[ex,ez]=coord(map,map.exit)
  const deck=make(b=>{
    const {box}=b
    box(0,-.42,0,map.w*cell+.095,.721,map.h*cell+.088,0x0a2a41)
    for(let [i,type] of [...map.cells].entries()){
      const [x,z]=coord(map,i),ice=type==='~'
      box(x,-.126,z,1.408,.24,1.408,ice?0x50dcff:i%2?0x5b91a6:0x6c9baa)
      if(type!=='#')for(let dx of [-.608,.608])for(let dz of [-.608,.608])box(x+dx,.003,z+dz,.048,.028,.048,0x9bc5c4)
      if(ice)for(let a of [-.3,0,.3])box(x+a,.013,z,.055,.018,.868,0xbffbff,0,.488)
      if(type==='E')for(let a of [-1,1])box(x+a*.192,.023,z,.506,.039,.098,0x82ffba,0,-a*.62)
    }
    for(let s of [-1,1]){
      box(ex+s*.698,.729,ez,.145,1.547,.478,P.honey)
      box(ex+s*.702,.777,ez+.251,.069,1.289,.059,0xff7152)
    }
  })
  deck.userData.matte=true;root.add(deck)
  const solid=barrier(),crate=crateArt(),front=[]
  for(let [i,type] of [...map.cells].entries()){
    const [x,z]=coord(map,i)
    if(type==='#'){const m=place(root,solid.clone(),x,0,z);if(i>=map.cells.length-map.w)front.push(m)}
    if(type==='o')boxes.push(place(root,crate.clone(),x,0,z))
    if(type==='+')plates.push({m:place(root,pad(),x,0,z),on:place(root,make(({box})=>box(0,.024,0,1.387,.072,1.387,0x47ffb1),false),x,0,z)})
  }
  const gold=place(root,ticket()),[gx,gz]=coord(map,map.gold)
  gold.position.set(gx,.582,gz)
  const shutter=place(root,gate(),ex,0,ez)
  const light=halo(root,ex,.648,ez+.301,3.277,0x42ffae,.674)
  const arrow=place(root,make(({box})=>{
    for(let s of [-1,1])box(.157*s,.125,0,.436,.047,.095,0xfaffaf,0,-s*.71)
  },false))
  const seals=plates.map((m,i)=>{
    const [x,z]=coord(map,map.scales[i])
    return place(root,make(({box,ring})=>{
      ring(0,0,0,.384,.047,0x43ffb5,rad,0,0,12)
      box(.058,.019,0,.458,.031,.097,0x74ffbe,0,.809)
      box(-.157,.018,.084,.26,.037,.096,0x78ffc1,0,-.775)
    },false),x,1.248,z)
  })
  const info=place(root,sign('出　口',1.84,.572,'#134640','#9dffba'),ex,1.52,ez-.471)
  info.rotation.x=-.65
  return {root,plates,boxes,gold,shutter,front,light,arrow,seals}
}
function decor(b){
  const {box,rod,cyl,ell}=b
  box(0,-1.27,0,60,.094,58,0x0c4565)
  for(let i=0;i<120;i++){
    const x=sin(378*i)*15,z=cos(23*i)*11
    box(x,-1.217,z,.5+.329*cos(i),.016,.065,i%3?0x22758c:0x64a7ac)
  }
  for(let s of [-1,1]){
    for(let z=-11;z<9;z+=4){
      box(s*9.131,-.36,z,2.048,1.069,3.979,0x37586e)
      box(s*9.131,.199,z,1.946,.052,3.926,0x477285)
      for(let j=0;j<7;j++)box(s*8.36,.24,z-1.63+j*.537,.464,.035,.126,0xffc141,0,.66)
      cyl(s*9.996,.368,z+1.73,.154,1.406,P.red)
      rod(s*9.996,1,z-2.34,s*9.996,1,z+1.73,.041,P.honey)
    }
    cyl(10.221*s,1.3,-7.641,.148,5.247,P.ink)
    lantern(b,8.414*s,3.227,-7.61,1.22)
    rod(s*10.24,3.74,-7.61,s*7.21,3.74,-7.61,.067,0xc1884e)
  }
  for(let i=-4;i<=4;i++){
    let x=i*2.666
    box(x,.134,-10.366,2.52,2.534,2.575,i%2?0x236675:0x992d33)
    for(let j=-3;j<=3;j++)box(x+j*.309,.2,-9.048,.112,2.303,.073,i%2?0x318ca0:0xd44b31)
    box(x,1.436,-10.239,2.54,.069,2.457,0x49748b)
  }
}
export function coldView(p){
  const {scene,camera,aim}=world({sky:0x0d2439,haze:0x387191,near:22,far:43,ambient:1.5,light:1.421,sun:0xffdcaa,bounce:0x71c8ff})
  const hero=crab(),shadow=blob(.672,.51),marks=actionMarks(scene,4),kick=dust(scene)
  const dock=place(scene,make(decor));dock.userData.matte=true
  const glass=mirror(scene,{width:12.82,length:9.92,zone:1,y:.006,alpha:.054,preload:scene})
  scene.add(hero.root,shadow)
  const scenery=makeHarbor(scene)
  const rooms=[]
  let room
  function draw(t,menu,reduced){
    if(room!==rooms[p.point]||!room){
      if(room)room.root.visible=false
      room=rooms[p.point]??=makeRoom(layout(p.point))
      scene.add(room.root);room.root.visible=true
    }
    scenery(t,p.point,menu)
    aim(.18,0)
    for(const m of room.front)m.visible=!menu
    const {map,q,old}=p,step=p.busy/p.duration,ease=step*step*(3-2*step),wave=sin(step*PI)
    function animate(m,i,j,h){
      const [x,z]=coord(map,i),[u,v]=coord(map,j)
      m.position.set(x+(u-x)*ease,h,z+(v-z)*ease)
    }
    animate(hero.root,q.at,old.at,lift+wave*.107)
    const push=old.boxes.includes(q.at)
    const active=push&&step>0
    const angle=active?[ -rad,rad,PI,0 ][p.facing]:[-.061,.061,0,0][p.facing]
    hero.root.rotation.y=menu?.412:angle
    const reach=active?Math.min(1,Math.min(step,1-step)*6):0
    hero.pose(t,wave,reach)
    shadow.position.set(hero.root.position.x,.021,hero.root.position.z)
    room.boxes.forEach((m,i)=>animate(m,q.boxes[i],old.boxes[i],lift))
    room.plates.forEach(({m,on},i)=>{
      m.visible=!(on.visible=q.boxes.includes(map.scales[i]))
      if(m.visible)m.rotation.y=reduced?0:t*.47
    })
    room.shutter.position.y=loaded(map,q)?-1.374:0
    room.seals.forEach((m,i)=>m.visible=room.plates[i].on.visible&&!p.busy)
    room.light.visible=loaded(map,q)
    room.arrow.visible=p.advice!==null&&p.advice>=0
    if(room.arrow.visible){
      const [x,z]=coord(map,q.at+map.dirs[p.advice])
      room.arrow.position.set(x,1.233+.123*sin(t*4.93),z)
      room.arrow.rotation.y=[rad,-rad,0,2*rad][p.advice]
    }
    room.gold.visible=map.gold>=0&&!(p.collected&p.bit)
    room.gold.rotation.y=sin(t*1.6)*.7;room.gold.rotation.x=-.68;room.gold.position.y=(q.boxes.includes(map.gold)?1.691:.685)+.07*sin(t*3.25)
    const fit=Math.max(1,1.47/camera.aspect)
    if(menu){
      const x=hero.root.position.x,z=hero.root.position.z
      camera.position.set(x+.47,1.64,z+3.025*fit)
      camera.lookAt(x-.908,.468,z+.166)
    }else{
      const size=fit*(map.h===8?1.116:1)
      camera.position.set(0,16.84*size,10.442*size)
      camera.lookAt(0,.118,.57)
    }
    marks(hero.root.position.x,.79,hero.root.position.z,camera,reduced||menu?0:p.bonk/.12,.811)
    kick(hero.root.position.x,.154,hero.root.position.z,reduced||!active?0:1-step,.943,.873)
  }
  return {scene,camera,draw,reflect(r,c,q,menu){glass(r,c,q,0,menu)}}
}
