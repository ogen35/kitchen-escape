import * as T from '../vendor/three.module.min.js'

const {sin,cos,PI,abs,min,max}=Math
const clamp=t=>max(0,min(1,t))
const mix=(a,b,t)=>a+(b-a)*t
function smooth(t,a,b){const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}

// 两侧的扳片各占一小段管身。符号沿用平衡条，屏幕左为负，世界 X 为正。
export function rescueRun(from,to,prior){
 return {saved:prior?.saved||0,misses:prior?.misses||0,falls:prior?.falls||0,
  stations:[{side:-1,z:mix(from,to,.274)},{side:1,z:mix(from,to,.714)}],
  release:[-10,-10],progress:0,back:null,latest:null,taps:0}
}
export function rescueSide(r,p){
 const s=r?.stations[r.saved]
 if(!s||r.back||p.z<s.z-.113||p.z>s.z+.074)return 0
 return s.side
}
export function rescueCue(r,b,p){
 if(r.back)return ''
 const side=rescueSide(r,p)
 if(!side)return null
 const forecast=(b.lean+b.velocity*.143)*side
 if(forecast>.67)return side<0?'D':'A'
 const fresh=r.latest?.side===side&&b.age-r.latest.age<.59
 if(forecast<.295||!fresh&&forecast<.51)return side<0?'A':'D'
 return ''
}
export function stepBack(r,b,p,dt){
 const back=r.back
 if(!back)return false
 back.age+=dt
 const u=smooth(back.age,0,.737)
 p.z=mix(back.start,back.end,u)
 p.v=0;p.crawling=true
 b.lean=mix(back.lean,0,u);b.velocity=0
 if(u>=1){
  r.back=null;r.latest=null;b.phase=0;b.flash=0
  r.taps=b.taps
 }
 return true
}
// 需要主动按向勺子的一侧，并让前足在扳片上停留。油膜自己把虾推过去不计。
export function rescueStep(r,b,p,dt,time){
 const station=r.stations[r.saved]
 if(!station||r.back)return
 if(r.taps!==b.taps){
  r.taps=b.taps
  r.latest={side:b.flick,age:b.age}
 }
 const side=rescueSide(r,p)
 if(side&&b.lean*side>.284&&r.latest?.side===side&&b.age-r.latest.age<.62){
  r.progress=clamp(r.progress+dt/.068)
 }else r.progress=max(0,r.progress-dt/.118)
 if(r.progress>=1){
  r.release[r.saved++]=time;r.progress=0;r.latest=null
  b.velocity-=side*1.48
  return 'rescued'
 }
 if(p.z>station.z+.074){
  r.misses++;r.progress=0
  r.back={age:0,start:p.z,end:station.z-.194,lean:b.lean}
  return 'missed'
 }
}

/** The cups are attached to the pipe at the hinge, not to the camera. */
export function makeRescueRig(kit){
 const {pieces,put,box,rod,cyl,ell,ring3,paintActor,shrimpArt,S,x,y,tea}=kit
 const root=new T.Group()
 root.name='shrimp-rescue'
 const ink=0x193942,steel=0x699aa8,white=0xe5f4df,gold=0xffcc44,red=0xed552e
 const friends=[-1,1].map((side,i)=>{
  const s=-side,base=new T.Group(),hinge=new T.Group(),latch=new T.Group()
  root.add(base);base.add(hinge,latch)
  const buddy=shrimpArt(S.length*(i?.739:.784),i?0xbad761:0x71bafb)
  buddy.name='companion-'+i
  root.add(buddy)
  base.position.set(x,y,0)
  base.add(pieces(()=>{
   // 黄铜轴套和一条对着步足的红色扳片。
   rod(0,-.052,0,s*.059,-.033,0,.009,ink,9)
   rod(s*.056,-.037,-.036,s*.056,-.037,.036,.010,steel,12)
   for(const z of [-.037,.037])rod(s*.056,-.037,z-.003,s*.056,-.037,z+.003,.011,gold,12)
  },paintActor))
  hinge.position.set(s*.056,-.037,0)
  hinge.add(pieces(()=>{
   box(s*.054,.013,0,.111,.009,.019,steel)
   const rad=.054,h=.033,center=s*.086
   // 勺底留出真实间隙，压边朝上，外缘缠一圈釉白。
   cyl(center,.015,0,.026,.023,.005,ink,18)
   for(let i=0;i<14;i++){
    const a=i*2*PI/14
    rod(center+sin(a)*.021,.016,cos(a)*.021,center+sin(a)*rad,.015+h,cos(a)*rad,.0019,steel,6)
   }
   for(let i=1;i<=4;i++)ring3(center,.016+i*.0076,0,.021+i*.0084,.0019,steel,PI/2,0,0,20)
   ring3(center,.048,0,rad,.0049,ink,PI/2,0,0,24)
   ring3(center,.051,0,rad,.0033,white,PI/2,0,0,24)
   rod(center+s*.043,.045,0,center+s*.112,.061,0,.008,steel,9)
   rod(center+s*.081,.054,0,center+s*.147,.072,0,.0112,red,9)
   rod(center+s*.141,.07,0,center+s*.15,.072,0,.0117,ink,9)
   ell(center,.036,0,.043,.008,.043,0x214655)
  },paintActor))
  latch.position.set(s*.067,-.026,0)
  const lever=pieces(()=>{
   box(-s*.014,.009,-.016,.027,.012,.166,ink)
   box(-s*.014,.015,-.016,.025,.009,.161,red)
   for(const z of [-.086,.05])box(-s*.014,.018,z,.025,.005,.01,white)
   rod(0,-.005,0,0,.014,0,.007,gold,9)
   rod(-s*.021,.016,-.078,-s*.021,.016,.046,.005,gold,9)
  },paintActor)
  latch.add(lever)
  const flag=pieces(()=>{
   for(const d of [.003,0]){
    const sign=new T.Shape()
    sign.moveTo(.021+d*1.8,0);sign.lineTo(-.003-d,.017+d*1.9);sign.lineTo(-.003-d,.008+d)
    sign.lineTo(-.022-d,.008+d);sign.lineTo(-.022-d,-.008-d);sign.lineTo(-.003-d,-.008-d)
    sign.lineTo(-.003-d,-.017-d*1.9);sign.closePath()
    put(new T.ExtrudeGeometry(sign,{depth:d?.003:.006,bevelEnabled:false}),0,0,d?.0015:0,d?ink:gold)
   }
  },paintActor)
  flag.rotation.set(.56,s>0?0:PI,0)
  base.add(flag)
  return {s,base,hinge,latch,buddy,flag}
 })
 function animate(q,p,t){
  const r=q.rescue
  for(const [i,{s,base,hinge,latch,buddy,flag}] of friends.entries()){
   const station=r.stations[i],z=station.z
   const won=i<r.saved,age=t-r.release[i],launch=won?smooth(age,.069,.521):0
   const active=!won&&i===r.saved&&!!q.balance&&!!rescueSide(r,p)
   base.position.z=z
   const toss=won?smooth(age,0,.156)*(1-smooth(age,.208,.666)):0
   hinge.rotation.z=s*(.78*toss+(active?.022*sin(t*16):0))
   latch.rotation.z=s*(won?1.166*smooth(age,0,.134):.627*r.progress*(i===r.saved))
   flag.visible=active&&!r.back
   flag.position.set(s*(.067+.008*sin(14*t)),.054,0)
   const bounce=active?.005*(1+sin(20*t)):.0015*(1+sin(7*t+i))
   const from=hinge.localToWorld(new T.Vector3(s*.086,.043+bounce,0))
   let bx=x,bz=p.z-.079-i*.071,by=y
   let heading=0,air=won&&p.air
   if(q.slip||!q.flood&&!p.rail&&!p.toBulb){
    bz=z-.1;bx=x
   }else if(q.flood||p.toBulb||q.crossed&&!q.balance){
    // 离开油管，散成三角形。摆盘后错开半拍跃进同一盏茶。
    heading=p.yaw
    const narrow=q.flood&&p.x<6.51?smooth(p.y,.34,.82)*(1-smooth(p.y,2.53,2.70)):0
    const distance=mix(.062+i*.025,.043+i*.007,narrow),across=s*(.054-.006*narrow)
    bx=p.x-sin(heading)*distance+cos(heading)*across
    bz=p.z-cos(heading)*distance-sin(heading)*across
    // 小虾弹得低一些，过喷头时能看清前后两道弧线。
    by=p.y-(i?.031:.064)*smooth(p.y,y,y+.251)
    if(q.phase==='ride'){
     // 两个跟班看大虾起跳后才动身，分别向茶面左右两边落下。
     const age=q.ride-S.rideTime
     const u=clamp((age-.075-i*.108)/S.teaJump)
     const at=age<0?p.x:S.cartAt[0]+S.cartTravel+.33+1.50
     bx=mix(at-.064,tea.x+(i?-.062:-.004),u)
     bz=mix(S.cartAt[1]+s*.052,tea.z+(i?.03:-.064),u)
     by=mix(age<0?p.y:.94,tea.y+.012,u)+.813*u*(1-u)
     heading=mix(PI/2,i?-1.17:1.26,smooth(u,0,.88))
     air=u>.048&&u<.919
    }
   }
   buddy.position.set(mix(from.x,bx,launch),mix(from.y,by,launch)+.449*launch*(1-launch),mix(from.z,bz,launch))
   const look=s*PI*.5
   buddy.rotation.set(0,look+Math.atan2(sin(heading-look),cos(heading-look))*launch,
    s*(.553*toss+sin(PI*launch)*.49),'YXZ')
   buddy.animate(t+i*.31,0,active?.29+.19*sin(17*t):0,air||launch>.08&&launch<.89,won&&p.crawling)
  }
 }
 return {root,animate}
}
