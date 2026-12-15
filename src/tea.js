import * as T from '../vendor/three.module.min.js'
import {actionMarks,dust} from './acting.js'
import {buildTeaRoom,skyHatch} from './teaHouse.js'
import {flowerPlate,springCup} from './teaNight.js'
import {iron,nickel} from './props.js'
import {halo} from './light.js'
import {make,place,sign,world,blob,rad,palette as P,ticket} from './art.js'
import {chicken} from './cast.js'
const {sin,cos,PI,abs,max,min}=Math
// Ease off the forward look while the tray comes back down and as the
// drop lands. Camera travel stays positive and no game clock is paused.
function reactionLead(x,night){
  const ease=(a,b)=>T.MathUtils.smoothstep(x,a,b)
  if(night)return 2.28*(ease(14.3,20.72)-ease(23.86,29.9))
    +2.26*(ease(78.11,84.85)-ease(88.47,94.9))
  return 2.95*(ease(32.81,39.2)-ease(42.35,48.64))
    +2.16*(ease(66.05,71.72)-ease(74.31,81.642))
}

function basket(w,special){
  const r=w*.5
  return make(b=>{
    const {cyl,ring,box,rod}=b
    cyl(0,-.442,0,r,.824,0xc4833e,32)
    for(let [y,col] of [[-.042,0xffcb67],[-.178,0xa25523],[-.69,0xc37a30],[-.79,0xffbf5d]]){
      cyl(0,y,0,r+.038,.088,col,32)
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4
      box(sin(a)*r,-.42,cos(a)*r,.138,.54,.07,0x9c5629,0,a)
    }
    ring(0,-.069,0,r,.062,0xffc36a,rad,0,0,32)
    cyl(0,-.047,0,r*.936,.09,0xefbb68,32)
    for(let i of [-1,1])box(i*r*.622,.002,0,.026,.009,r*1.321,0xe5a659)
    if(!special){
      cyl(0,-4,0,r*.923,6.3,0x8b4d28,32)
      for(let i=0;i<6;i++){
        cyl(0,-1.416-i*.98,0,r*.959,.84,0xbf773c,32)
        cyl(0,-.976-i*.98,0,r*.965,.087,0xab612e,32)
      }
    }else{
      for(let s of [-1,1]){
        rod(s*r*.85,-.53,-.6,s*r*.85,10,-.6,.045,0x55423c)
        ring(s*r*.85,-.36,-.6,.17,.035,P.honey,0)
      }
    }
  })
}
function steamBed(){
  return make(({cyl,ring,box})=>{
    cyl(0,-1.45,0,1.12,.71,P.jade,24)
    cyl(0,-2.473,0,.832,1.86,iron,24)
    for(let k=0;k<4;k++){
      cyl(0,-1.87-k*.397,0,.916,.109,k===0?P.brass:nickel,24)
      for(let s of [-1,1])box(s*.76,-2.584,0,.163,1.35,.448,nickel)
    }
    for(let i=0;i<9;i++){
      const a=i*.268-1.06
      box(.845*sin(a),-2.074,.845*cos(a),.066,.217,.067,0x93fff2,0,a)
    }
    box(0,-2.936,.801,.69,.428,.269,P.ink)
    for(let s of [-1,1])cyl(s*.134,-2.918,.974,.096,.112,s>0?P.fire:P.honey,9,1,0,0,rad)
    ring(0,-1.09,0,1.12,.092,P.honey)
    cyl(0,-1.14,0,1.061,.117,0xa8fff5,24)
    for(let i=0;i<3;i++)for(let s of [-1,1])box(.173*s,-1.46+.2*i,1.119,.466,.089,.04,0xb9faff,-s*.602)
  })
}
function lid(short){
  return make(({cyl,ring,rod,box})=>{
    cyl(0,.19,0,1.214,.38,P.red,32,.84)
    cyl(0,.39,0,1.02,.037,0xc74724,32)
    ring(0,.06,0,1.206,.063,0xfb7927)
    ring(0,.33,0,1.056,.045,P.honey)
    if(short)rod(0,.55,0,0,.55,-4.922,.074,0x653e2a,10)
    else cyl(0,4.63,0,.074,8.5,0x653e2a,10)
    for(let s of [-1,1])rod(s*.41,.4,0,s*.234,.61,0,.089,P.brass)
    rod(-.29,.598,0,.29,.598,0,.086,P.honey)
    for(let i=-2;i<3;i++)for(let s of [-1,1])box(.36*i+.073*s,.199,Math.sqrt(1.145**2-(.36*i)**2),.19,.056,.076,P.milk,s*.61)
  })
}
function steamCloud(){
  // A single filled outline keeps the curls translucent without dark seams
  // where multiple transparent spheres used to overlap.
  const s=new T.Shape()
  s.moveTo(-.27,-.24)
  s.bezierCurveTo(-.602,-.244,-.604,.167,-.334,.176)
  s.bezierCurveTo(-.283,.604,.332,.472,.297,.112)
  s.bezierCurveTo(.672,.159,.537,-.331,.219,-.241)
  s.bezierCurveTo(.028,-.203,-.053,-.497,-.112,-.627)
  s.bezierCurveTo(-.181,-.43,-.079,-.266,-.27,-.24)
  return new T.Mesh(new T.ShapeGeometry(s,6),new T.MeshBasicMaterial({
    color:0xe5fff4,transparent:true,opacity:.248,depthWrite:false
  }))
}
// Feather origins are kept in room coordinates. Once released they drift
// back into the steam instead of following the moving character.
function looseFeathers(scene){
  const shape=make(({ell,rod})=>{
    ell(0,.059,0,.084,.193,.056,0xffe9b6,-.179,0,0,9)
    ell(.043,.147,0,.057,.143,.032,0xfff6da,-.394,0,0,9)
    rod(-.042,-.214,0,.025,.095,.024,.012,0xffc478,6)
  },false)
  const plume=Array.from({length:3},()=>place(scene,shape.clone()))
  for(const m of plume)m.name='loose-feather'
  let start=-10,x=0,y=0,face=1
  return (p,reduced)=>{
    if(p.fall||p.caught||p.clock<start||reduced)start=-10
    if(p.flourish>0&&!reduced&&!p.fall&&!p.caught){
      const age=.42-p.flourish
      if(abs(start-(p.clock-age))>.055){
        start=p.clock-age
        face=p.face;x=p.x-p.vx*age;y=p.y-p.vy*age+.594
      }
    }
    for(const [i,m] of plume.entries()){
      const a=(p.clock-start-i*.046)/(.923+i*.136)
      m.visible=a>0&&a<1
      if(!m.visible)continue
      const drift=1-(1-a)**3
      m.position.set(x-face*(.273+(1.253-.843*i)*drift+.18*sin(8*a+i)),
        y+(.504+.665*i)*sin(PI*min(1,a*1.383))-.956*a,.259+.26*i)
      m.rotation.set(.411*sin(i+8*a),3.141*a+i,face*(i+5.763*a+sin(9*a+i)))
      m.scale.setScalar(min(1,a*11,(1-a)*3.1))
    }
  }
}
export function teaView(p){
  const {scene,camera,aim}=world(p.night?
    {sky:0x203958,haze:0x274266,near:13.42,far:36,ambient:1.467,light:1.808,bounce:0x80abff}:
    {sky:0x254752,haze:0x487575,near:12.2,far:36,ambient:1.553,light:1.83,bounce:0x80d9e6})
  const bird=chicken(),shadow=blob(.638,.329),marks=actionMarks(scene,5),kick=dust(scene)
  scene.add(bird.root,shadow)
  const steam=steamCloud()
  const teaRoom=buildTeaRoom(scene,p)
  const feathers=looseFeathers(scene)
  const cups=[]
  const meshes=p.beds.map(b=>{
    if(b.type==='cup')return springCup(scene,b,steam,cups)
    if(b.type==='leaf'){
      const m=place(scene,flowerPlate(b.w),b.x,b.h)
      m.name='flower-plate'
      return m
    }
    const m=place(scene,basket(b.w,!!b.a),b.x,b.h,0)
    if(b.type==='step'){
      const stake=make(({cyl,box})=>{
        cyl(0,1.04,0,.034,2.12,P.brass)
        box(.38,1.65,0,.815,.58,.047,P.red)
        box(.426,1.65,.051,.309,.309,.031,P.honey,PI*.25)
        box(.411,1.65,.094,.159,.159,.028,P.fire,PI*.25)
      })
      place(m,stake,-1.48,0,-.74)
      const label='第'+['一','二','三','四'][p.steps.indexOf(b)]+'笼'
      if(p.night)place(m,sign(label,1.063,.429,'#9c3423','#ffda8b'),-1.01,.992,-.685)
      else place(m,sign(label,1.62,.5,'#9c3423','#ffda8b'),0,-.429,b.w/2+.077)
    }
    if(!b.a&&!b.type&&b.id%4!==3&&b.id!==5&&b.id!==6&&!p.night){
      const dumplings=make(({ell,cyl,box,rod})=>{
        for(let k=0;k<3;k++){
          const x=(k-1)*.546,z=-b.w*.268+.12*abs(k-1)
          ell(x,.043,z,.331,.034,.318,0x3e9e61,0,k,.012,9)
          if(b.id%3===0){
            ell(x,.181,z,.293,.167,.244,P.ivory)
            for(let i=0;i<8;i++){
              const a=i*PI/4
              ell(x+.088*sin(a),.313,z+.088*cos(a),.047,.063,.091,0xffdda3,0,a,.29,8)
            }
            cyl(x,.338,z,.051,.032,P.fire,7)
          }else if(b.id%3===1){
            cyl(x,.21,z,.191,.324,0xf4a634,9,1.123)
            for(let i=0;i<8;i++)box(x+.186*sin(i*PI/4),.219,z+.186*cos(i*PI/4),.097,.276,.091,0xffc952,.15,i*PI/4)
            ell(x,.357,z,.176,.069,.174,0xc86721)
            for(let j=-1;j<2;j++)ell(x+j*.068,.405,z+.042*(j%2),.052,.053,.051,0xff6633,0,0,0,7)
          }else{
            ell(x,.192,z,.239,.186,.188,0xf5ddc7,0,-.45)
            for(let j=-2;j<=2;j++)ell(x+j*.063,.312,z+j*.035,.047,.083,.073,0xffe4db,.196*j,-.45,0,7)
            rod(x-.181,.167,z+.102,x+.149,.205,z+.153,.033,0xf38a44,7)
          }
        }
      })
      m.add(dumplings)
    }
    return m
  })
  const puffs=[],arrows=[]
  for(const [x,cap] of p.fans){
    const vent=place(scene,steamBed(),x)
    halo(vent,0,-.462,0,3.72,0x71fff1,.379)
    const up=place(vent,make(({box})=>{
      for(let i=0;i<2;i++)for(let s of [-1,1])box(.172*s,.285+i*.425,.132,.432,.085,.05,0x96e9dc,-s*.625)
    },false))
    arrows.push({up,x})
    const mist=steam.clone()
    mist.material=steam.material.clone()
    for(let i=0;i<5;i++){
      puffs.push({m:place(scene,mist.clone()),x,cap,i})
    }
  }
  const covers=p.lids.map(l=>({
    m:place(scene,lid(l.rim),l.x),
    warn:place(scene,make(({ring})=>ring(0,0,0,1.187,.068,0xff4717),false),l.x,l.y+.035)
  }))
  const slips=p.slips.map(([x,y])=>place(scene,ticket(),x,y,.02))
  const hatch=skyHatch(scene,p.night)
  function draw(t,menu,reduced){
    const {x,y}=p
    for(const [i,b] of p.beds.entries())meshes[i].position.y=b.h
    for(const animate of cups)animate(p,reduced)
    for(const {up,x:jet} of arrows){
      up.position.y=-.63
      up.scale.setScalar(1-T.MathUtils.smoothstep((x-jet)*p.face,-2.4,-.9))
    }
    for(const {m,x,cap,i} of puffs){
      m.visible=abs(x-p.x)<15
      if(!m.visible)continue
      if(i===0)m.material.opacity=.268*(1-.935*T.MathUtils.smoothstep((p.x-x)*p.face,-.053,1.69))
      const a=((reduced?0:t)*.724+i*.2)%1
      const side=i%2?1:-1,swell=p.jet&&abs(x-p.x)<1.2?1.125:1
      m.position.set(x+side*(.19+.356*a+.13*sin(a*9+i)),-1+a*(cap+1.15),-.46-.215*cos(i))
      m.rotation.z=-side*(.219+.136*sin(i+a*6))
      m.scale.setScalar((.589+.689*a)*min(1,12*a,4*(1-a))*swell)
    }
    for(let [i,l] of p.lids.entries()){
      const {m,warn}=covers[i]
      m.position.y=l.h+(l.warn&&!reduced&&(!l.rim||p.stand!==l.rim)?.063*sin(t*42):0)
      // The red warning belongs to the landing surface in front of us.
      // Keep it on through the entire collision interval, even on a turn.
      warn.visible=(l.warn||l.danger)&&((x-l.x)*p.face<2.42||!!l.rim&&p.stand===l.rim)
      warn.scale.setScalar(l.warn&&!reduced?.86+.14*cos(t*12):1)
    }
    slips.forEach((m,i)=>{
      m.visible=!(p.collected&1<<i);m.rotation.y=.66*sin(t*2);m.position.y=p.slips[i][1]+.106*sin(t*4+i)
    })
    bird.root.visible=!p.caught
    bird.root.position.set(x,y,0);bird.root.rotation.y=menu?-.804+.116*sin(t*1.8):p.face<0?PI+.132:-.132
    const effort=menu||reduced?0:(p.flourish||0)
    bird.pose(t,p.run,!p.stand||p.flap>0,p.glide,p.land,p.jet,p.vy,effort)
    feathers(p,reduced||menu)
    const b=p.stand?.type==='rim'?p.stand:p.beds.findLast(b=>abs(x-b.x)<b.w*.5&&b.h<=y+.08)
    shadow.visible=!!b&&!p.caught
    if(b){shadow.position.set(x,b.h+.024,0);shadow.material.opacity=.32/(1+max(0,y-b.h))}
    aim(x,0)
    const fit=max(1,1.52/camera.aspect)
    if(menu){
      camera.position.set(1.24,1.29,3.32*fit)
      camera.lookAt(-.984,.69,.246)
    }else{
      const hold=reduced?0:reactionLead(x,p.night)
      const height=1.34+min(2.78,max(-.34,y-1.01)*.65)
      const beat=reduced?0:max(hold*.316,T.MathUtils.smoothstep(x,61.3,68.88)-T.MathUtils.smoothstep(x,73.68,81))
      const first=reduced?0:T.MathUtils.smoothstep(x,14.24,17.12)-T.MathUtils.smoothstep(x,23.33,27.84)
      const k=p.night?2.086+min(4.453,max(-.34,y-.73)*.73):height+beat*(3.48-height)+.639*first
      const ahead=min(2.47-hold,127.4-x)
      camera.position.set(x+ahead-.7,k+2.75,(p.night?11.812:10.38)*fit)
      camera.lookAt(x+ahead,k,.01)
    }
    teaRoom(x,t,camera,reduced)
    hatch(x)
    kick(x,y+.059,.159,reduced?0:p.caught?1-p.fall/.64:1-p.land/.145,.883,p.caught?2.15:.79)
    marks(x,y+.891,.21,camera,menu||reduced?0:p.fall?1-p.fall/.64:0,.771,-.81,1.62)
  }
  return {scene,camera,draw}
}
