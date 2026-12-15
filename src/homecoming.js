import {make,place,group,rad,palette as P,lantern,blob} from './art.js'
import {halo} from './light.js'
import {chicken,crab} from './cast.js'
import {goal} from './banquet.js'
const {sin,cos,PI,max,min}=Math
export const finishZ=goal+16
const up=x=>{const n=max(0,min(1,x));return n*n*(3-2*n)}
const roost=2.711,bowl=2.049
const lights=[-5.61,-3.83,-1.08,1.08,3.83,5.61],wire=x=>5.059+.0225*x*x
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
    for(let i=-5;i<=5;i++){
      const l=i*1.14-.57,r=l+1.14
      rod(l,wire(l),-3.931,r,wire(r),-3.931,.021,0x302a2e,6)
      if(i===0||Math.abs(i)===4)cyl(i*1.14,wire(i*1.14)-.114,-3.931,.073,.199,0xffcc78,8)
    }
    for(const x of lights)lantern(b,x,wire(x)-.618,-3.931,.745,.84)
  })
}

// Let the sparks answer the jumps. The two outer bursts flare over open
// water, and the last one fits between the centre lanterns. The whole sky
// settles before the group holds the final pose.
export function salute(scene){
  const sky=group(scene,0,0,-goal-36)
  const bursts=[
    [-17.47,6.298,.995,0xffd464],[17.163,6.737,1.342,0x95f4ff],
    [-16.032,6.821,1.817,0xff8263],[16.812,6.432,2.236,0xffd464],
    [0,5.733,2.532,0x95f4ff]
  ].map(([x,y,start,color],i)=>{
    const rays=make(({rod})=>{
      for(let j=0;j<13;j++){
        const angle=j*2*PI/13+i*.27,u=cos(angle),v=sin(angle)
        rod(.59*u,.59*v,0,u,v,0,.032,color,5)
      }
    },false)
    rays.material=rays.material.clone()
    rays.material.transparent=true;rays.material.depthWrite=false;rays.material.fog=false
    place(sky,rays,x,y,-.21*i)
    return {rays,x,y,start}
  })
  return (t,s,done,reduced,photo)=>{
    sky.visible=!reduced&&s>565
    if(!sky.visible)return
    for(const {rays,x,y,start} of bursts){
      const u=photo||!done?((t+start*1.64)%2.48)/.758:(done-start)/.758
      rays.visible=u>=0&&u<1
      if(!rays.visible)continue
      rays.position.y=y+.672*u-1.36*u*u
      rays.scale.setScalar((x?1.859:1.347)*(1-(1-u)**2))
      rays.material.opacity=(photo||!done?.54:.924)*(1-up((u-.352)/.648))
    }
  }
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
function splash(tub){
  const ripple=place(tub,make(({ring})=>ring(0,0,0,.783,.027,0xcffff8,rad,0,0,26),false),0,.644)
  ripple.name='landing-ripple'
  const drop=make(({ell})=>ell(0,0,0,.052,.104,.051,0x80ffff,.209,0,0,8),false)
  const droplets=[-1,1,-1,1].map(()=>place(tub,drop.clone()))
  return elapsed=>{
    const u=elapsed/.48
    ripple.visible=u>=0&&u<1
    if(ripple.visible)ripple.scale.set(.259+.741*u,1-u,.259+.741*u)
    for(const [i,m] of droplets.entries()){
      const a=elapsed/(i<2?.379:.267),side=i%2?1:-1
      m.visible=a>0&&a<1
      if(!m.visible)continue
      m.position.set(side*((i<2?.416:.563)+.271*a),
        .65+4*a*(1-a)*(i<2?.472:.237),.139+.248*a)
      m.rotation.z=side*1.391*(a-.56)
      m.scale.setScalar(1-a*a)
    }
  }
}
export function homecoming(scene,company){
  const deck=place(scene,backdrop(),0,.018,-finishZ)
  const groupPhoto=group(scene,0,0,-finishZ)
  const bird=chicken(),pal=crab()
  const fish=company.fishArt(1.557),shrimp=company.shrimpArt(1.296)
  const basketArt=basket(),tubArt=tub(),lamps=[]
  for(const x of lights){
    lamps.push(halo(deck,x,wire(x)-.618,-3.472,2.12,0xff9630,.41))
  }
  const perches=[]
  for(const s of [-1,1]){
    const back=place(groupPhoto,basketArt.clone(),s*roost,0,-.358)
    const front=place(groupPhoto,tubArt.clone(),s*bowl,.01,1.388)
    const a=blob(.914,.894),b=blob(.814,.79)
    back.add(a);front.add(b);a.position.y=.031;b.position.y=.02
    const foot=blob(.506,.31),ring=blob(.67,.179)
    back.add(foot);foot.position.y=1.175
    front.add(ring);ring.position.y=.623
    foot.material.opacity=.245;ring.material.opacity=.221
    perches.push(back,front)
  }
  const hen=place(groupPhoto,bird.root,-roost,1.167,-.358,-.391,1.158)
  const friend=place(groupPhoto,pal.root,roost,1.167,-.358,-.121,1.227)
  const leftSplash=splash(perches[1]),rightSplash=splash(perches[3])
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
    if(!groupPhoto.visible)return 0
    const a=photo?5:elapsed
    crew.forEach((m,i)=>{m.visible=company.cleared.has(i)})
    perches[0].visible=hen.visible;perches[2].visible=friend.visible
    perches[1].visible=fish.visible;perches[3].visible=shrimp.visible
    for(const [i,lamp] of lamps.entries()){
      lamp.material.opacity=.35+.061*sin(i+t*3.25)
    }
    const pop=(n,k=0)=>reduced?0:sin(PI*up((a-n)/.591))*(k||.5)
    const swim=.026*sin(t*3.5),hop=pop(1.114),claws=pop(1.286,1)
    const dodge=shrimp.visible?pop(2.116,1):0
    bird.pose(t+1.073,0,hop>.06,false,0,false)
    pal.pose(t,.127,false,0,0,0,claws+.361*dodge,.525*dodge)
    hen.position.y=1.17+hop
    friend.position.y=1.17+.364*claws+.279*dodge
    friend.rotation.z=-.126*dodge
    // A tail flick sends each swimmer up. Turn into the dive before the
    // landing ripple and give the pig a beat to look across at each splash.
    const leap=n=>reduced?0:max(0,min(1,(a-n)/.583))
    const left=leap(1.632),right=leap(2.046)
    const fin=4*left*(1-left),tail=4*right*(1-right)
    fish.position.set(-bowl-.064*fin,.47+swim+.512*fin,1.385)
    fish.rotation.set(-.024-.066*sin(t*3.5)-.483*sin(2*PI*left),1.14+.14*sin(t*2.81),.077,'YXZ')
    fish.pose(t,.134*fin,.097+.268*fin,1,.684+.164*sin(t*3.74)-.379*fin)
    shrimp.position.set(bowl+.014-.052*tail,.579-swim+.457*tail,1.397)
    shrimp.rotation.set(.119+.119*cos(t*3.51)+.293*sin(2*PI*right),1.966+.12*sin(t*2.27),0,'YXZ')
    shrimp.animate(t,45,.127+.527*tail,false,false,.186*tail,.319*tail)
    leftSplash(reduced?-1:a-2.215)
    rightSplash(reduced?-1:a-2.629)
    for(const [i,m] of slips.entries()){
      const k=(a-1.025-.019*(i%11))*.519
      m.visible=!reduced&&k>0&&k<1
      if(!m.visible)continue
      const b=sin(k*PI)
      m.position.set((i%2?1:-1)*(3.84-2.76*sin(i*42.874)*k),.226+b*(2.412+2.916*(i%6)/6),-.44+sin(i*2.836))
      m.rotation.set(i+9.63*k,i*.642,9.776*k+i)
    }
    return (shrimp.visible?pop(2.279,.599):0)-(fish.visible?pop(1.696,.599):0)
  }
}
