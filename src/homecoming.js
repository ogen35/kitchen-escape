import {make,place,group,rad,palette as P,lantern,blob} from './art.js'
import {halo} from './light.js'
import {chicken,crab} from './cast.js'
import {goal} from './banquet.js'
const {sin,cos,PI,max,min}=Math
export const finishZ=goal+16
const up=x=>{const n=max(0,min(1,x));return n*n*(3-2*n)}
// All five original puppets share the same scene and light. No second copies of
// the physics objects enter the simulation. The camera can revisit this pier.
function backdrop(){
  return make(b=>{
    const {box,cyl,rod}=b
    for(let i=-10;i<=7;i++){
      box(0,-.064,i*1.271,15.94,.109,1.246,i%2?0x874d36:0x925039)
    }
    for(const s of [-1,1]){
      for(let k=0;k<4;k++){
        const z=-5.636+.96*k
        cyl(s*6.338,.486,z,.178,1.096,0x422b29,10)
        cyl(s*6.338,1.077,z,.209,.118,P.honey,10)
      }
      cyl(6.267*s,3.051,-3.891,.066,6.14,P.red)
      rod(s*6.212,1.36,-3.96,s*5.74,.207,-3.96,.069,P.honey)
      for(let i=0;i<3;i++){
        const x=(5.739+(i===1?.979:i===2?.466:0))*s,z=-2.061,top=i===2?.921:0
        box(x,.463+top,z,.95,.911,.99,0xaf702f)
        for(let h of [.136,.746])box(x,h+top,z,.976,.12,1.048,0xd48841)
      }
      // Starboard & port tethers.
      for(let k=0;k<3;k++)b.ring(s*4.363,.082+.109*k,-1.693,.431+k*.064,.057,0xebaa5b)
    }
    const y=x=>4.324+.044*x*x
    for(let i=-5;i<=5;i++){
      rod(i*1.145-.58,y(i*1.145-.58),-3.931,i*1.145+.58,y(i*1.145+.58),-3.931,.021,0x302a2e,6)
      if(i%2!==0)lantern(b,i*1.145,y(i*1.145)-.551,-3.931,.745,.797)
      else cyl(i*1.145,y(i*1.145)-.114,-3.931,.073,.174,0xffcc78,8)
    }
  })
}
function basket(){
  return make(({cyl,ring})=>{
    cyl(0,.58,0,.889,1.145,0xbe6735,18)
    for(let k of [.137,.562,1.066])cyl(0,k,0,.924,.118,0x8a4028,18)
    cyl(0,1.116,0,.905,.094,0xe69a4a,18)
    ring(0,1.153,0,.878,.048,0xfcc154)
  })
}
function tub(){
  return make(({cyl,ring,rod})=>{
    cyl(0,.315,0,.735,.606,0x227c85,20,1.206)
    ring(0,.59,0,.875,.05,0xd6f6e9)
    ring(0,.133,0,.777,.022,0x5ab6b8)
    cyl(0,.607,0,.819,.021,0x5ecbd5,24)
    for(const s of [-1,1]){
      rod(.087*s,.625,.529,.457*s,.625,.472,.012,0xfffed1,6)
      rod(.138*s,.625,-.425,.375*s,.625,-.347,.012,0xfffed1,6)
    }
    for(let s of [-1,1])rod(s*.838,.487,-.157,s*.838,.487,.157,.058,0x154f66)
  })
}
export function homecoming(scene,company){
  const deck=place(scene,backdrop(),0,.018,-finishZ)
  const groupPhoto=group(scene,0,0,-finishZ)
  const bird=chicken(),pal=crab()
  const fish=company.fishArt(1.557),shrimp=company.shrimpArt(1.296)
  const basketArt=basket(),tubArt=tub(),lamps=[]
  for(const x of [-5.725,-3.435,-1.145,1.145,3.435,5.725]){
    lamps.push(halo(deck,x,3.776+x*x*.044,-3.472,2.12,0xff9630,.41))
  }
  const perches=[]
  for(const s of [-1,1]){
    const back=place(groupPhoto,basketArt.clone(),s*2.245,0,-.358)
    const front=place(groupPhoto,tubArt.clone(),s*1.946,.01,1.388)
    const a=blob(.914,.894),b=blob(.814,.79)
    back.add(a);front.add(b);a.position.y=.031;b.position.y=.02
    const foot=blob(.506,.31),ring=blob(.67,.179)
    back.add(foot);foot.position.y=1.175
    front.add(ring);ring.position.y=.623
    foot.material.opacity=.245;ring.material.opacity=.221
    perches.push(back,front)
  }
  const hen=place(groupPhoto,bird.root,-2.245,1.167,-.358,-.391,1.158)
  const friend=place(groupPhoto,pal.root,2.245,1.167,-.358,-.121,1.227)
  groupPhoto.add(fish,shrimp)
  const crew=[fish,shrimp,hen,friend]
  // A brief, sparse burst, then let the pose read cleanly.
  const slips=[]
  for(let i=0;i<4;i++){
    const tag=make(({box})=>box(0,0,0,.076,.157,.014,[0xffd379,0xff754a,0xfff7d9,0x82eddb][i]),false)
    for(let j=0;j<9;j++)slips.push(place(groupPhoto,tag.clone()))
  }
  return (t,s,elapsed,reduced,photo=false)=>{
    deck.visible=groupPhoto.visible=s>goal-34||photo
    if(!groupPhoto.visible)return
    const a=photo?5:elapsed
    crew.forEach((m,i)=>{m.visible=company.cleared.has(i)})
    perches[0].visible=hen.visible;perches[2].visible=friend.visible
    perches[1].visible=fish.visible;perches[3].visible=shrimp.visible
    for(const [i,lamp] of lamps.entries()){
      lamp.material.opacity=.35+.061*sin(i+t*3.25)
    }
    const pop=(n,k=0)=>reduced?0:sin(PI*up((a-n)/.591))*(k||.5)
    const swim=.026*sin(t*3.5)
    bird.pose(t,0,pop(1.19)>.06,false,0,false)
    pal.pose(t,.127,false)
    hen.position.y=1.17+pop(1.19)
    friend.position.y=1.17+pop(1.345,.382)
    fish.position.set(-1.946,.47+swim+pop(1.624,.517),1.385)
    fish.rotation.set(-.024-.066*sin(t*3.5),1.14+.14*sin(t*2.81),.077)
    fish.pose(t,0,.089,1,.684+.164*sin(t*3.74))
    shrimp.position.set(1.96,.579-swim+pop(1.84,.498),1.397)
    shrimp.rotation.set(.119+.119*cos(t*3.51),1.966+.12*sin(t*2.27),0)
    shrimp.animate(t,45,.127,false,false)
    for(const [i,m] of slips.entries()){
      const k=(a-1.025-.019*(i%11))*.519
      m.visible=!reduced&&k>0&&k<1
      if(!m.visible)continue
      const b=sin(k*PI)
      m.position.set((i%2?1:-1)*(3.84-2.76*sin(i*42.874)*k),.226+b*(2.412+2.916*(i%6)/6),-.44+sin(i*2.836))
      m.rotation.set(i+9.63*k,i*.642,9.776*k+i)
    }
  }
}
