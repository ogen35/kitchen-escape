import {group,make,place,rad,blob,palette as P} from './art.js'
import {ease,bellDelay} from './cargo.js'
import {Vector3} from '../vendor/three.module.min.js'
const {sin,PI,max,min}=Math
const clamp=u=>min(1,max(0,u))

// One fish, two independent grips. The forked tail stays visible even from
// the overhead camera when the birds tug in opposite directions.
function mackerel({ell}){
  ell(0,0,.092,.261,.162,.543,0x177eab)
  ell(-.084,.087,.087,.143,.106,.43,0x8fe4eb)
  for(const s of [-1,1])ell(.123*s,0,-.563,.09,.068,.244,0xf6783a,0,-s*.634)
  ell(.118,.149,.341,.08,.047,.087,P.milk)
  ell(.132,.191,.351,.047,.029,.053,P.deep)
}
function gull(parent){
  const root=place(parent,make(({ell,cyl})=>{
    ell(0,.364,-.041,.293,.279,.532,0xfff9df)
    ell(0,.61,.324,.233,.241,.248,0xfff9e9)
    ell(0,.411,-.527,.166,.066,.241,0x254350)
    cyl(0,.605,.641,.106,.397,0xf88d17,8,.211,0,0,rad)
    for(const s of [-1,1])ell(s*.14,.723,.471,.045,.051,.046,P.deep)
  }))
  root.name='harbour-gull'
  root.scale.setScalar(1.19)
  const wings=[],legs=[]
  for(const s of [-1,1]){
    wings.push(place(root,make(({ell})=>{
      ell(s*.239,.016,-.069,.382,.081,.181,0xc0ced0,0,s*.151)
      ell(s*.676,.023,-.218,.307,.049,.097,0x1d3a4d,0,s*.454)
    }),s*.168,.427,-.031))
    legs.push(place(root,make(({rod,ell})=>{
      rod(0,0,0,0,-.224,-.052,.032,0xe57319)
      ell(0,-.212,.013,.079,.038,.14,0xff901d)
    }),s*.116,.225,-.026))
  }
  const tip=new Vector3(),toe=new Vector3()
  function grip(point,yaw,dip){
    root.rotation.set(dip,yaw,0,'YXZ')
    tip.set(0,.605,.802).multiplyScalar(root.scale.x).applyQuaternion(root.quaternion)
    root.position.copy(point).sub(tip)
    toe.set(0,.035,0).applyQuaternion(root.quaternion)
    root.position.y=max(.162-toe.y,root.position.y)
  }
  function flap(wing,speed,wriggle){
    for(let i=0;i<2;i++){
      const s=2*i-1,w=wings[i]
      w.rotation.set(0,s*1.209*(1-wing),s*(-.158+wing*speed),'YXZ')
      w.scale.x=.594+.406*wing
      legs[i].rotation.x=wriggle*s
      legs[i].rotation.z=.283*s*wing
    }
  }
  return {root,grip,flap}
}
function landing(parent,night){
  const deck=place(parent,make(({box,cyl,rod})=>{
    box(0,-.539,0,2.319,1.117,7.614,0x50392d)
    for(let i=-3;i<=3;i++)box(0,.085,1.083*i,2.319,.165,1.065,night?0x895e44:0xa47650)
    for(const s of [-1,1]){
      cyl(.856*s,.218,3.432,.142,.469,0x563c2b)
      cyl(.856*s,.476,3.432,.152,.057,0xbc905a)
    }
    rod(-.693,.106,-3.119,-.693,1.423,-3.119,.074,P.ink)
    rod(-.693,1.412,-3.119,.023,1.412,-3.119,.072,P.ink)
    box(0,.229,.041,1.462,.131,1.836,0x266b73)
    box(0,.309,.041,1.296,.062,1.691,0xb1d6c7)
  }))
  const bell=place(deck,make(({cyl,ell})=>{
    cyl(0,-.308,0,.311,.493,0xc68531,12,.448)
    cyl(0,-.532,0,.363,.088,0xf1c663)
    ell(0,-.617,0,.109,.124,.109,P.ink)
  }),0,1.368,-3.119)
  bell.name='market-bell'
  const peal=place(deck,make(({rod})=>{
    for(const s of [-1,1]){
      rod(.455*s,.119,.104,.747*s,.136,.29,.037,P.ivory)
      rod(.527*s,.166,-.109,.817*s,.181,-.208,.039,P.ivory)
    }
  },false),0,.967,-3.019)
  return t=>{
    const hit=t>0&&t<.52
    bell.rotation.z=hit?.966*sin(t*29)*(1-t/.52):0
    peal.visible=t>0&&t<.217
    if(peal.visible)peal.scale.setScalar(.468+.927*sin(PI*t/.217))
  }
}
export function marketGulls(scene,night){
  const pier=group(scene),ring=landing(pier,night)
  const fish=place(pier,make(mackerel)),rivals=[gull(pier),gull(pier)]
  const shadows=[blob(.408,.673),blob(.408,.673)]
  for(const shadow of shadows){pier.add(shadow);shadow.position.y=.18}
  fish.name='stolen-fish'
  const contact=new Vector3(),crown=new Vector3()
  return (t,point,clock,cargo,reduced)=>{
    const side=point%2?1:-1
    pier.position.x=side*8.021
    pier.scale.x=side
    const m=cargo.last
    const age=reduced?-1:clock-cargo.openAt-bellDelay
    const jerk=m&&!reduced&&m.kind!=='undo'?sin(PI*ease((clock-m.start)/.422)):0
    const pull=m?.kind==='pull'
    const winner=pull!==night?0:1
    const pop=clamp((age-.104)/.516),slap=sin(PI*ease((age-.572)/.204))
    const exit=ease((age-1.048)/.727)
    const strain=ease((age+.093)/.189)
    const tug=m&&m.from[0]+m.from[1]<m.to[0]+m.to[1]?1:-1
    const heave=(jerk*tug*.328+.051*sin(t*3.86))*(1-strain)
    ring(age)
    fish.visible=exit<1
    fish.position.set(-.14*heave,.778+.222*strain,heave)
    fish.rotation.set(0,.417-.153*strain+.377*heave,.039*sin(t*4.46)*(1-strain),'YXZ')
    for(let i=0;i<2;i++){
      const {root,grip,flap}=rivals[i],s=i*2-1,win=i===winner
      const yaw=(i?PI:0)+fish.rotation.y
      // Pin each bill to its end of the fish until the bell startles them.
      contact.set(0,0,i?.539:-.598).applyQuaternion(fish.quaternion).add(fish.position)
      grip(contact,yaw,.131-.2*strain)
      const wing=ease((age-.031)/.169),jump=ease(pop)
      const flapBeat=age>0?sin(age*27+i*2.191):0
      root.visible=win?exit<1:true
      if(age<=0){
        flap((s===tug?.111:.404)*jerk,.767,.536*jerk)
      }else if(win){
        // A loud victory flap, followed by the weight of an unexpected hat.
        const wheel=ease((pop-.211)/.717)
        root.position.x-=.647*wheel
        root.position.y+=1.226*jump+.081*flapBeat*wing-.298*slap+.942*exit
        root.position.z+=s*(.423*jump+5.941*exit)
        root.rotation.y+=(i?1.304:-1.725)*wheel
        root.rotation.x+=.337*slap-.167*jump
        root.rotation.z=-.375*slap
        flap(wing,flapBeat*.832,.469*wing)
      }else{
        // The loser lands on its back. Let the feet run before it gets up.
        const roll=ease((age-.105)/.626),rise=ease((age-1.222)/.462)
        const flop=roll-rise
        root.position.x+=.436*roll
        root.position.z-=s*.445*roll
        root.position.y+=.991*flop+1.283*sin(PI*roll)+.51*sin(PI*rise)
        root.rotation.x-=PI*flop
        root.rotation.y+=.345*roll
        flap(wing*(1-rise),flapBeat*.65,flapBeat*flop*1.284)
      }
      const shadow=shadows[i]
      shadow.visible=root.visible&&(!win||exit<.28)
      shadow.position.x=root.position.x
      shadow.position.z=root.position.z
      shadow.material.opacity=.243-.131*jump
    }
    if(pop>0){
      const bird=rivals[winner].root
      crown.set(0,.918,.351).multiplyScalar(bird.scale.x).applyQuaternion(bird.quaternion).add(bird.position)
      fish.position.lerp(crown,pop)
      fish.position.y+=1.856*4*pop*(1-pop)
      fish.rotation.y+=(PI*2+rad-fish.rotation.y)*ease(pop)
      fish.rotation.z+=.414*sin(PI*pop)-.584*slap
    }
  }
}
