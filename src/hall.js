import {actionMarks,dust,ribbons} from './acting.js'
import {hotelDetails,skyline} from './banquetDecor.js'
import {group,make,place,sign,world,lantern,windowFrame,rad,palette as P,ticket,blob,cartArt} from './art.js'
import {mirror,halo} from './light.js'
import {piglet} from './cast.js'
import {homecoming,finishZ} from './homecoming.js'
import {goal} from './banquet.js'
const {sin,cos,PI,min,max,abs}=Math
const segment=15,clamp01=t=>max(0,min(t,1))

function floor(b,area){
  const {box}=b
  const out=area===3
  box(0,-.239,0,out?10.659:22,.404,segment+.01,[0x874536,0x773431,0x195360,0x98422f][area])
  for(let j=-2;j<=2;j++)for(let i of [-1,0,1]){
    const color=out?(j%2?0x315d6b:0x376573):area===1?(j%2?0x875053:0x7b4248):
      area===2?(j%2?0x307d86:0x36828a):(j%2?0x266562:0x23605e)
    box(i*2.7,-.061,j*3,2.697,.114,2.983,color)
    if(out)for(let a=-1;a<=1;a++)box(i*2.7,.001,j*3+a*.959,2.7,.014,.032,0x183344)
  }
  for(let s of [-1,1]){
    box(s*4.139,-.017,0,.15,.054,segment,P.honey)
    box(s*3.923,-.009,0,.035,.046,segment,P.brass)
    for(let j=-3;j<=3;j++){
      box(s*1.35,.001,j*2.1,.045,.014,.78,0xf4c873)
      box(s*3.71,.003,j*2.1,.176,.022,.176,P.honey,0,PI*.25)
    }
  }
}
function banquetTable(b){
  b.cyl(0,.651,0,1.46,1.193,P.red,20,.911)
  b.cyl(0,1.216,0,1.64,.169,P.wood,20)
  b.cyl(0,1.32,0,1.688,.13,P.ivory,24)
  b.cyl(0,1.43,0,.745,.11,0x57ac98)
  for(let i=0;i<8;i++){
    const a=i*PI/4,x=sin(a),z=cos(a)
    b.cyl(x*1.224,1.418,z*1.224,.266,.093,P.milk,10,1.2)
    b.cyl(x*1.221,1.467,z*1.221,.139,.038,i%2?P.fire:P.leaf,8)
    b.box(x*1.99,.68,z*1.99,.838,1.378,.718,0x813428,0,a)
    b.box(x*2.189,1.312,z*2.189,.834,.967,.191,P.red,0,a)
    b.box(x*2.189,1.84,z*2.189,.89,.128,.212,P.honey,0,a)
  }
  b.cyl(0,1.786,0,.239,.679,P.jade,10,.647)
  for(let i=0;i<7;i++)b.ell(.32*sin(i*6.28/7),2.231+.23*cos(i*1.885),cos(i*6.28/7)*.32,.257,.255,.256,i%2?P.fire:0xff974d,0,0,0,8)
}
function section(area){
  const out=area===3
  const m=make(b=>{

    const {box,cyl,rod}=b
    if(!out){
      box(0,8.991,0,21.66,.35,segment,0x62282a)
      for(let k of [-1,0,1]){
        box(0,8.46,k*5,20,.656,.435,0x80251e)
        box(0,8.164,k*5,19,.061,.467,0xf6b04a)
      }
      for(let s of [-1,1]){
        box(s*3.75,8.512,0,.487,.566,15,0x9e452b)
        box(s*3.85,8.197,0,.232,.091,15,0xffca5b)
      }

    }
    for(let s of [-1,1]){
      if(!out)box(s*10.718,4,0,.437,9,segment,[0x18414a,0x79252c,0x1c454e][area])
      for(let k of [-1,1]){
        const z=k*3.75
        if(out){
          cyl(s*5.131,.536,z,.196,2.04,0x3e252b,8)
          rod(s*5.131,1.368,z+3.75,s*5.131,1.368,z-3.75,.097,P.brass)
          cyl(s*5.194,2.99,z,.091,5.94,0x562930)
          rod(s*5.17,5.93,z,s*3.748,5.93,z,.075,P.honey)
          lantern(b,s*4.136,4.824,z,.945)
          box(s*19.38,-1.44,z,28,.39,7.5,0x126074)
          for(let j=0;j<5;j++)box(s*(8+j*3.521),-1.214,z+1.37*sin(j*53),1.661,.03,.142,0x39aec1)
        }else{
          cyl(s*4.997,4.112,z,.354,8.758,[0x2b4e4d,0x932c22,0x205264][area],16)
          for(let h of [.346,1.042,6.52,7.08])cyl(s*4.997,h,z,.418,.188,P.brass,16)
          if(k===-1||area===1)lantern(b,s*4.435,5.85,z,area===1?1.15:1.24)
          b.at(s*10.419,4.4,z,-s*rad,()=>windowFrame(b,0,0,0,2.708,[0xfac994,0xffaf52,0x80caca][area]))
          if(area>0)b.at(s*7.747,0,z,0,()=>banquetTable(b))
          else{
            box(s*7.139,1.172,z,2.015,2.409,5.26,P.jade)
            box(s*7.139,2.395,z,2.17,.219,5.47,P.honey)

          }
        }
      }
      if(area===1)lantern(b,s*7.83,5.126,.32,1.79)
    }
  })
  return m
}
function coin(){
  return make(({cyl,ring,box})=>{
    cyl(0,0,0,.358,.093,0xf9a918,12,1,0,0,rad)
    ring(0,0,.046,.307,.036,0xffed83,0,0,0,12)
    box(0,0,.056,.248,.248,.047,0xd96e11,PI/4)
    box(0,0,.09,.161,.161,.031,0xfffc9d,PI/4)
  },false)
}
function bar(low){
  return make(({box,cyl})=>{
    if(low){
      box(0,.306,0,2.697,.459,.283,0xff610b)
      for(let i=-2;i<=2;i++)box(i*.54,.308,.159,.229,.49,.041,0xffed9e,-.42)
      box(0,.557,0,2.701,.041,.294,P.honey)
    }else{
      for(let i=-2;i<=2;i++){
        const z=.077*sin(i)
        box(i*.539,3.551,z,.541,2.096,.061,i%2?0x2159a4:0x174d85)
        box(i*.539,2.541,z+.034,.541,.084,.019,0x9bffff)
        box(i*.539,2.661,z+.035,.54,.031,.016,0x80efff)
      }
      box(0,4.578,0,2.703,.123,.306,P.brass)
      for(let s of [-1,1]){
        box(s*1.274,6.496,0,.028,3.814,.041,P.brass)
        box(s*.134,3.211,.155,.395,.12,.032,0xfff9a7,s*.704)
      }
    }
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
  const scenery=hotelDetails(scene),coast=skyline(port),finale=homecoming(port,company)
  const car=group(scene),pig=piglet(),shadow=blob(1.139,1.376)
  place(car,cartArt(),0,0,0,0,1.12);place(car,pig.root,0,1.355,-.134,PI,1.369)
  scene.add(shadow)
  const decks=[0,1,2,3].map(section),decksBase=[0,1,2,3].map(i=>make(b=>floor(b,i))),road=[]
  const glass=mirror(scene,{width:8.41,length:65,y:.022,alpha:.069,preload:port})
  for(let i=-1;i<=41;i++){
    const m=place(scene,decks[i<10?0:i<20?1:i<30?2:3].clone(),0,0,-i*segment)
    const plane=place(scene,decksBase[i<10?0:i<20?1:i<30?2:3].clone(),0,0,-i*segment)
    plane.userData.matte=true
    road.push(m,plane)
    for(let k of [-3.75,3.75])for(let s of [-1,1])halo(m,3.93*s,i<30?5.85:4.824,k+.49,4.4,0xff8431,.256)

  }
  const shapes={'o':coin(),'*':ticket(),X:cartArt(true),'_':bar(true),'^':bar(false)}
  const pieces=p.objects.map(({type,x,s})=>{
    const m=place(scene,shapes[type].clone(),x,0,-s,0,type==='*'?1.52:type==='X'?1.32:1)
    if(type==='X')place(m,sign('×',.561,.517,'#ab2517','#ffefe0'),0,.776,.927)
    return m
  })
  place(scene,pier(),0,0,-goal)
  place(scene,sign('金 海 码 头',4.92,1.34,'#79211a','#ffe18e'),0,6.55,-goal+.52)
  const fireworks=group(scene,0,0,-goal-36)
  for(let i=0;i<5;i++){
    place(fireworks,make(({rod})=>{
      for(let j=0;j<14;j++){
        const a=2*PI*j/14
        rod(cos(a)*.63,sin(a)*.63,0,cos(a),sin(a),0,.032,[0xffbe40,0x9dfff5,0xff4767][i%3],5)
      }
    },false),[6,-10,-4.37,13.52,1.23][i],5.5+(i*3.53)%4.49,-i*.67)
  }
  const marks=actionMarks(scene,5),kick=dust(scene),trails=ribbons(scene)
  function draw(t,menu,reduced,photo=false){
    const {s,x,y,tilt,done}=photo?{s:finishZ,x:0,y:0,tilt:0,done:4}:p
    finale(t,s,done,reduced,photo)
    const sea=min(1,max(0,(s-388)/56))
    const wedding=clamp01((s-89)/42)*clamp01((278-s)/52)
    scene.fog.color.setRGB(.047+.142*wedding-.031*sea,.073+.008*wedding,.089+.015*wedding+.076*sea)
    scene.background.copy(scene.fog.color)
    aim(x,-s-5);scenery(t,s);coast(s)
    for(let m of road){
      const delta=m.position.z+s
      m.visible=delta<15&&delta>-65
      if(m.visible)for(let h of m.children)if(h.isSprite)h.material.opacity=clamp01((delta+h.position.z+29)/19)*.247
    }
    for(let [i,o] of p.objects.entries()){
      const m=pieces[i]
      const knocked=o.hit>=0?(p.clock-o.hit)/.468:2
      m.visible=!photo&&(!o.used||knocked<1)&&o.s-s<57&&o.s-s>(o.type==="^"||o.type==="X"?-1.041:-3.2)
      if(!m.visible)continue
      if(o.type==='X'||o.type==='_'||o.type==='^'){
        m.position.set(o.x,0,-o.s);m.rotation.set(0,0,0)
        if(o.type==='^'&&p.crouch&&Math.abs(x-o.x)<2.16)m.position.y=.214*clamp01(1.89-Math.abs(o.s-s))
        if(knocked<1){
          const a=1-(1-knocked)**2,direction=o.x<x?-1:1
          if(o.type==='X'){
            m.position.z-=3.13*a;m.position.x+=direction*3.4*a
            m.position.y=(reduced?.12:1.72)*sin(PI*knocked)
            m.rotation.y=direction*a*(reduced?.45:3.151)
            m.rotation.z=direction*a*-.54
          }else if(o.type==='_')m.position.y=-.765*clamp01(a*3.46)
          else m.position.y=1.42*clamp01(a*3.36)
        }
      }
      if(o.type==='*'||o.type==='o'){
        m.position.y=1.234+.148*sin(t*3+i);m.rotation.y=sin(t*3+i*.25)*1.05
      }
    }
    fireworks.visible=s>565&&!reduced
    if(fireworks.visible)fireworks.children.forEach((m,i)=>{
      const k=(t*.54+i*.44)%1
      m.visible=k<.77;m.scale.setScalar(3.01*k);m.rotation.z=i+k*.46
    })
    const roll=-tilt*.096+(p.crash&&!reduced&&!photo?p.crash*.533:0)
    const lift=.824*Math.abs(sin(roll))
    car.position.set(x,y+lift+(done||reduced?0:.007*(1+sin(s*2.1))),-s)
    car.rotation.set(-.062*y,menu?PI+.684:done?PI*min(1,done*.791):-tilt*.235,roll)
    car.visible=true
    pig.pose(t,tilt,done?false:p.crouch,y)
    trails(x,y,-s,t,reduced||menu||done?0:p.boost*.621)
    shadow.position.set(x,.037,-s)
    shadow.material.opacity=.41/(1+y)
    const fit=max(1,1.5/camera.aspect)
    if(menu){
      camera.position.set(.58,3.12,5.519*fit)
      camera.lookAt(-1.37,1.761,.16)
    }else if(done){
      const a=clamp01(done/2.16),k=a*a*(3-2*a)
      camera.position.set(x*.5*(1-k),5.22-2.102*k,(7.17+1.295*k)*fit-s)
      camera.lookAt(.38*x,1.594+.026*k,-s-6.744*(1-k))
    }else{
      const wobble=reduced?0:sin(t*36)*max(0,p.inv-.94)*.38
      camera.position.set(.555*x,5.22+y*.224+wobble,7.17*fit-s)
      camera.lookAt(.38*x,1.594+y*.128,-s-6.744)
    }
    marks(x,y+2.15,.157-s,camera,reduced||menu||done?0:p.spark/.268,1.22,-1.537,3.074)
    kick(x,.119,-s+.519,reduced||done?0:1-p.land/.164,1.24,1.36)
  }
  return {scene,camera,draw,reflect(r,c,q){glass(r,c,p.done?0:q,-p.s-22)}}
}
