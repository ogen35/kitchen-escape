import {lionGates} from './lion.js'
import {actionMarks,dust,ribbons} from './acting.js'
import {hotelDetails,skyline} from './banquetDecor.js'
import {group,make,place,sign,world,lantern,windowFrame,rad,palette as P,ticket,blob,cartArt} from './art.js'
import {mirror,halo} from './light.js'
import {piglet} from './cast.js'
import {serviceBell,trolley,paradeCart,curtain,passCurtain,pigReactions} from './roomService.js'
import {homecoming,finishZ,salute} from './homecoming.js'
import {goal} from './banquet.js'
import {parades,hasWings} from './ferry.js'
const {sin,cos,PI,min,max,abs}=Math
const segment=15,clamp01=t=>max(0,min(t,1))

function floor(b,area,night=false,bay=false){
  const {box}=b,out=area===3
  const cloth=(night?[0x27516b,0x843442,0x19505b,0x294c5b]:[0x25716c,0x964748,0x27808a,0x37616a])[area]
  box(0,-.236,0,out?(bay?14.599:10.659):22,.404,segment,[0x835646,0x7a3731,0x255365,0x87432d][area])
  box(0,-.061,0,8.182,.114,segment,cloth)
  if(out)for(let j=-2;j<=2;j++)box(0,0,j*3,8.182,.012,.036,0x214453)
  for(let s of [-1,1]){
    box(s*4.121,-.017,0,.135,.054,segment,0xe8a856)
    for(let j=-2;j<=2;j++)box(s*1.35,.001,j*3,.064,.016,1.139,0xe2b56c)
  }
}
function banquetTable(b){
  b.cyl(0,.685,0,1.583,1.337,0x852b27,24,.904)
  b.cyl(0,1.281,0,1.63,.194,0xf7cf8e,24)
  b.cyl(0,1.408,0,1.668,.091,P.milk,24)
  b.cyl(0,1.481,0,.752,.086,0x449384)
  for(let i of [1,3,6]){
    const a=i*PI/4,x=sin(a),z=cos(a)
    b.cyl(x*1.268,1.485,z*1.268,.271,.064,P.milk,10,1.22)
    b.box(x*1.989,.679,z*1.989,.875,1.369,.786,0x913e2d,0,a)
    b.box(x*2.176,1.312,z*2.176,.878,.936,.191,P.red,0,a)
    b.box(x*2.176,1.787,z*2.176,.89,.107,.202,0xe3a34d,0,a)
  }
}
function section(area,bay=false){
  return make(b=>{
    const {box,cyl,rod}=b
    if(area<3){
      box(0,8.99,0,21.76,.352,segment,[0x59372e,0x692626,0x263e4b][area])
      box(0,8.476,-4.61,21.76,.709,.711,area===2?0x285564:0x863725)
    }
    for(let side of [-1,1]){
      if(area===3){
        const x=side*(bay?7.136:5.166)
        rod(x,1.222,-7.5,x,1.222,7.5,.088,0xd49049)
        cyl(x,.421,3.863,.163,2.025,0x5c2f32,9)
        cyl(x,2.834,-3.859,.116,5.976,0x592733,9)
        rod(x,5.741,-3.859,side*3.812,5.741,-3.859,.096,0xd98639)
        lantern(b,side*4.083,4.612,-3.859,1.085,1.035)
        box(side*19.357,-1.421,0,28.015,.393,15,0x246d7a)
        for(let j=0;j<7;j++){
          const u=sin(j*61.27+side)
          box(side*(8.156+j*2.719),-1.211,5.39*u,1.813+u,.017,.137,0x4a9d9d)
        }
        continue
      }
      if(area<2){
        box(side*10.719,4,0,.437,9,segment,area?0x802f2c:0x1e5e5c)
        b.at(side*10.392,4.379,1.433,-side*rad,()=>windowFrame(b,0,0,0,3.325,area?0xffbd67:0xf2c480))
      }else{
        box(side*10.66,.576,0,.357,1.167,segment,0x164459)
        rod(side*10.619,1.219,-7.5,side*10.619,1.219,7.5,.112,P.brass)
        box(side*21.115,-1.447,0,21.443,.367,segment,0x26627a)
      }
      const x=side*5.185
      if(!bay){
        cyl(x,4.206,-4.61,.341,8.861,[0x214c4c,0x962e21,0x21495c][area],16)
        for(const h of [.566,7.063])cyl(x,h,-4.61,.397,.232,P.brass)
      }else cyl(x,7.857,-4.61,.121,1.224,P.brass,8)
      box(x,7.241,-4.61,1.721,.442,.613,area===2?0x16384a:0x78322b)
      lantern(b,side*4.348,5.941,-4.611,area===1?1.533:1.165,area===1?.853:1.116)
      if(area===0){
        const kiosk=side*(bay?8.285:7.846)
        box(kiosk,.955,1.836,2.457,1.941,5.91,0x164d4e)
        box(kiosk,1.964,1.836,2.641,.197,6.011,0xd69549)
      }else{
        b.at(side*(bay?8.587:7.737),0,1.836,-side*rad,()=>banquetTable(b),bay?.89:1)
      }
    }
  })
}
function coin(){
  return make(({cyl,ring,box})=>{
    cyl(0,0,0,.358,.093,0xf9a918,12,1,0,0,rad)
    ring(0,0,.046,.307,.036,0xffed83,0,0,0,12)
    box(0,0,.056,.248,.248,.047,0xd96e11,PI/4)
    box(0,0,.09,.161,.161,.031,0xfffc9d,PI/4)
  },false)
}
function bar(){
  return make(({box})=>{
    box(0,.306,0,2.697,.459,.283,0xff610b)
    for(const s of [-1,1]){
      box(s*1.037,.308,.159,.233,.457,.04,0xffda88,-.322)
      box(s*.166,.31,.153,.418,.105,.035,0xfffaac,-s*.566)
    }
    box(0,.557,0,2.701,.041,.294,P.honey)
  })
}
function pier(){
  return make(b=>{
    b.box(0,-.386,-12,16,.688,28,0x682f29)
    for(let s of [-1,1]){
      b.cyl(s*4.91,4,0,.374,8.472,P.fire)
      for(let h of [.48,6.36])b.cyl(s*4.91,h,0,.457,.335,P.honey)

    }
    b.box(0,6.96,0,12,.66,.86,P.red)
    b.box(0,7.85,0,13,.369,2.858,P.ink)
    b.box(0,8.22,0,11.5,.482,2,P.jade)
    b.box(0,8.579,0,10,.294,1.319,P.honey)
  })
}
export function hallView(p,company){
  const {scene,camera,aim}=world({sky:0x163353,haze:0x7e4955,near:18,far:54,ambient:1.542,light:1.576,bounce:0x89c3f5,range:16})
  const port=group(scene)
  const scenery=hotelDetails(scene,p.night),coast=skyline(port),finale=homecoming(port,company)
  const car=group(scene),pig=piglet(),shadow=blob(1.139,1.376)
  place(car,cartArt(),0,0,0,0,1.12);place(car,pig.root,0,1.355,-.134,PI,1.369)
  const bell=serviceBell(car),react=pigReactions(car,pig.root)
  scene.add(shadow)
  car.name='pig-carriage'
  const decks=[0,1,2,3].map(i=>section(i)),decksBase=[0,1,2,3].map(i=>make(b=>floor(b,i,p.night))),road=[]
  const wings=p.night&&[0,1,2,3].map(i=>section(i,true))
  const landing=p.night&&make(b=>floor(b,3,true,true))
  const glass=mirror(scene,{width:8.41,length:65,y:.022,alpha:.069,preload:port})
  for(let i=-1;i<=41;i++){
    const bay=p.night&&hasWings(i*segment),area=i<10?0:i<20?1:i<30?2:3
    const m=place(scene,(bay?wings:decks)[area].clone(),0,0,-i*segment)
    const plane=place(scene,(bay&&area===3?landing:decksBase[area]).clone(),0,0,-i*segment)
    if(bay&&area===3)place(m,make(({rod})=>{
      for(const k of [-1,1])if(!hasWings((i+k)*segment))
        for(const s of [-1,1])rod(s*5.166,1.222,-k*7.5,s*7.136,1.222,-k*7.5,.088,0xd49049)
    }))
    plane.userData.matte=true
    road.push(m,plane)
    for(let s of [-1,1])halo(m,4.175*s,i<30?5.92:4.652,i<30?-4.21:-3.512,4.827,0xff8d35,.318)

  }
  const shapes={'o':coin(),'*':ticket(),X:cartArt(true),'_':bar(),'^':curtain()}
  const lions=p.night?lionGates(scene):null
  const escort=p.night&&paradeCart()
  const pieces=p.objects.map(o=>{
    if(o.type==='L')return lions(o)
    const {type,x,s}=o
    const wing=p.night&&type==='X'&&parades.includes(s)
    const m=place(scene,(wing?escort:shapes[type]).clone(),x,0,-s,0,type==='*'?1.52:type==='X'?1.32:1)
    if(type==='^')m.userData.row=s
    return {m,wing,dispatch:type==='X'?trolley(m,o,p.objects):null}
  })
  place(scene,pier(),0,0,-goal)
  place(scene,sign('金 海 码 头',4.92,1.34,'#79211a','#ffe18e'),0,6.55,-goal+.52)
  const fireworks=salute(port)
  const marks=actionMarks(scene,5),kick=dust(scene),trails=ribbons(scene)
  function draw(t,menu,reduced,photo=false){
    const {s,x,y,tilt,done}=photo?{s:finishZ,x:0,y:0,tilt:0,done:4}:p
    const glance=finale(t,s,done,reduced,photo)
    const sea=min(1,max(0,(s-258)/59))
    const wedding=clamp01((s-89)/42)*clamp01((278-s)/52)
    scene.fog.color.setRGB(.047+.142*wedding-.031*sea,.073+.008*wedding,.089+.015*wedding+.076*sea)
    if(p.night)scene.fog.color.setRGB(.024+.097*wedding,.059-.013*wedding,.115+.051*sea)
    scene.background.copy(scene.fog.color)
    const ringing=menu||done?0:(p.bell||0)
    const fit=max(1,1.5/camera.aspect),chase=8.794*fit
    aim(x,-s-5);scenery(t,s,x,reduced,camera,ringing);coast(s)
    for(let m of road){
      const delta=m.position.z+s
      m.visible=delta<15&&delta>-65
      if(m.visible)for(let h of m.children)if(h.isSprite)h.material.opacity=clamp01((delta+h.position.z+29)/19)*.247
    }
    let contact=-8
    for(let [i,o] of p.objects.entries()){
      if(o.type==='L'){pieces[i].wake(p,reduced,photo);continue}
      const {m,wing,dispatch}=pieces[i]
      if(o.type==='^'){
        m.visible=!photo&&o.s-s<57&&o.s-s> -7.69
        if(m.visible)contact=max(contact,passCurtain(m,o,p,reduced))
        continue
      }
      const knocked=o.hit>=0?(p.clock-o.hit)/.468:2
      const serving=o.type==='X'&&o.served>=0&&p.clock>=o.served&&(wing||p.clock-o.served<.7)
      // The rear camera still sees a cart for several metres once the pig
      // has passed it. Cull behind the lens, including narrow viewports.
      m.visible=!photo&&(!o.used||knocked<1||serving)&&o.s-s<57&&o.s-s> -chase-1.65
      if(!m.visible)continue
      if(o.type==='X'||o.type==='_'){
        m.position.set(o.x,0,-o.s);m.rotation.set(0,0,0)
        if(dispatch)dispatch(p.clock,x,reduced,serving)
        if(knocked<1){
          const a=1-(1-knocked)**2,direction=o.x<x?-1:1
          if(o.type==='X'){
            m.position.z-=3.13*a;m.position.x+=direction*3.4*a
            m.position.y=(reduced?.12:1.72)*sin(PI*knocked)
            m.rotation.y=direction*a*(reduced?.45:3.151)
            m.rotation.z=direction*a*-.54
          }else m.position.y=-.765*clamp01(a*3.46)
        }
      }
      if(o.type==='*'||o.type==='o'){
        m.position.y=1.234+.148*sin(t*3+i);m.rotation.y=sin(t*3+i*.25)*1.05
      }
    }
    fireworks(t,s,done,reduced,photo)
    const roll=-tilt*.096+(p.crash&&!reduced&&!photo?p.crash*.533:0)
    const lift=.824*Math.abs(sin(roll))
    car.position.set(x,y+lift+(done||reduced?0:.007*(1+sin(s*2.1))),-s)
    car.rotation.set(-.062*y,menu?PI+.684:done?PI*min(1,done*.791):-tilt*.235,roll)
    car.visible=true
    bell(ringing,reduced)
    pig.root.rotation.y=PI+glance
    pig.pose(t,tilt,done?false:p.crouch,y,reduced||done?0:p.land,reduced?0:ringing,abs(glance)*1.588)
    react(reduced||menu||done?-8:contact,reduced||p.crouch?0:ringing)
    trails(x,y,-s,t,reduced||menu||done?0:p.boost*.621)
    shadow.position.set(x,.037,-s)
    shadow.material.opacity=.41/(1+y)
    if(menu){
      camera.position.set(.58,3.12,5.519*fit)
      camera.lookAt(-1.37,1.761,.16)
    }else if(done){
      const a=clamp01(done/2.16),k=a*a*(3-2*a)
      camera.position.set(x*.5*(1-k),5.46-2.342*k,(8.794-.329*k)*fit-s)
      camera.lookAt(.38*x,1.29+.33*k,-s-6.1*(1-k))
    }else{
      const wobble=reduced?0:sin(t*36)*max(0,p.inv-.94)*.38
      camera.position.set(.555*x,5.46+y*.224+wobble,chase-s)
      camera.lookAt(.38*x,1.29+y*.128,-s-6.1)
    }
    marks(x,y+2.15,.157-s,camera,reduced||menu||done?0:p.spark/.268,1.22,-1.537,3.074)
    kick(x,.119,-s+.519,reduced||done?0:1-p.land/.164,1.24,1.36)
  }
  return {scene,camera,draw,reflect(r,c,q){glass(r,c,p.done?0:q,-p.s-22)}}
}
