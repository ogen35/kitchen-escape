import {make,place,group,rad,palette as P,lantern} from './art.js'
import {halo} from './light.js'
const {sin,cos,PI,abs,min,max}=Math
const jade=0x187478,celadon=0x75d9b1

// Watch the first jump from the windowsill. The cat stays behind the
// take-off point, clear of the bowl and the player's initial trajectory.
export function nightCat(parent,p){
  const root=group(parent,.313,1.094,-3.218)
  root.scale.setScalar(1.583)
  const fur=0xf28c3e,white=0xffe9c5,ink=0x402f32
  const body=place(root,make(({ell})=>{
    ell(-.175,0,-.065,.601,.311,.381,white)
    ell(-.392,.059,-.051,.402,.277,.359,fur)
    ell(.202,.014,.027,.274,.261,.279,white)
  }),0,.235)
  place(root,make(({ell})=>{
    for(const x of [.176,.454])ell(x,.083,.303,.155,.099,.128,white)
  }))
  const tail=place(root,make(({rod,ell})=>{
    rod(0,0,0,-.14,.036,.154,.119,fur,8)
    rod(-.14,.036,.154,.121,-.102,.333,.113,fur,8)
    ell(-.14,.036,.154,.116,.119,.115,fur)
    ell(.215,-.102,.334,.271,.091,.097,fur,.034,-.093)
    ell(.455,-.096,.359,.119,.076,.073,white)
  }),-.596,.181,.023)
  const head=place(root,make(({ell,cyl})=>{
    ell(0,0,0,.361,.298,.326,fur)
    for(const s of [-1,1]){
      cyl(.227*s,.25,0,.147,.297,fur,5,.098,-s*.384)
      ell(.079*s,-.103,.283,.123,.088,.066,white)
    }
    ell(0,-.062,.339,.043,.027,.023,0xa24d43)
  }),.312,.298,.056)
  head.name='night-cat'
  const eyes=place(head,make(({ell})=>{
    for(let s of [-1,1])ell(.137*s,0,.301,.039,.053,.021,ink,0,s*.297,0,8)
  }),0,.014)
  const ease=value=>{const a=min(1,max(0,value));return a*a*(3-2*a)}
  return (t,camera,reduced)=>{
    const watch=reduced?0:ease((p.x-.985)/1.93)
    const prick=sin(PI*watch),breath=reduced?0:sin(t*3.71)
    body.scale.y=1+.034*breath+.163*watch
    body.rotation.z=.122*watch
    tail.rotation.z=.328*prick+.043*breath
    head.position.y=.312+.003*breath+.248*watch+.067*prick
    head.rotation.y=.16+.825*watch
    head.rotation.x=.134-.336*watch
    head.rotation.z=-.064+.173*prick
    eyes.scale.y=.136+.864*ease(3.1*watch)
  }
}

// A thin floating saucer. The upper lip is the actual landing height.
export function flowerPlate(w){
  const r=w*.5
  return make(({cyl,ell,ring})=>{
    cyl(0,-.24,0,r*.476,.144,jade,20,1.315)
    cyl(0,-.132,0,r*.612,.156,0xad435c,28,1.57)
    for(let i=0;i<9;i++){
      const a=i*PI*2/9
      ell(.71*r*sin(a),-.137,.71*r*cos(a),r*.294,.131,r*.388,i%2?0xff6174:0xff968f,0,a,.067,9)
    }
    cyl(0,-.045,0,r*.849,.08,0xffc388,28)
    ring(0,-.027,0,r*.869,.038,0xffe49e)
    cyl(0,-.012,0,r*.648,.022,0xffbb50,24)
  })
}

// Steep the tea while both feet are on it. The same normalized charge
// drives the petals, steam and launch, so no second timer can drift.
export function springCup(scene,bed,steam,animate){
  const r=bed.w*.5
  const cup=place(scene,make(({cyl,ring,box})=>{
    cyl(0,-3.126,0,r*.513,3.471,0x113c49,24)
    cyl(0,-1.419,0,r*.741,.182,0x14606a,24,1.262)
    ring(0,-1.361,0,r*.892,.083,celadon)
    cyl(0,-1.253,0,r*.522,.214,jade,28)
    cyl(0,-.741,0,r*.507,.903,0x58bba6,32,1.817)
    cyl(0,-.216,0,r*.92,.186,celadon,32,1.066)
    ring(0,-.155,0,r*.97,.049,P.milk)
    cyl(0,-.061,0,r,.124,jade,32)
    cyl(0,-.037,0,r*.913,.081,0x379a89,32)
    ring(0,-.04,0,r*.969,.053,P.milk)
    for(let s of [-1,1])for(let i=0;i<2;i++)
      box(s*.166,-.619+i*.24,1.784+i*.225,.448,.082,.126,P.milk,-s*.557)
  }),bed.x,bed.h)
  cup.name='spring-cup'
  const flower=group(cup,0,-.046,-.24)
  flower.name='cup-petals'
  const petal=make(({ell})=>{
    ell(0,0,.752,.689,.109,.839,0xfa7180,0,0,-.041,9)
    ell(0,.027,.608,.415,.104,.591,0xffb087,0,0,-.02,9)
  })
  for(let i=0;i<9;i++)place(flower,petal.clone(),0,0,0,i*PI*2/9)
  place(flower,make(({cyl})=>cyl(0,.041,0,.47,.151,0xffc842,14)))
  const glow=halo(cup,0,.194,-.72,5.07,0xaaffdf,.351)
  const puffs=Array.from({length:4},()=>place(cup,steam.clone()))
  animate.push((p,reduced)=>{
    const ready=p.stand===bed?p.brew:0,elapsed=p.clock-bed.boiled
    const launch=elapsed>=0&&elapsed<1.2
    const phase=launch?min(1,2.6*(1.2-elapsed)):ready
    const open=.492+.508*phase
    flower.scale.set(open,.208+.035*phase,open)
    flower.position.y=-.017
    if(!reduced)flower.rotation.y=phase*.517
    const centre=launch?bed.boilX:ready?p.x-bed.x:0
    const jetX=max(-.79*r,min(.79*r,centre))*phase
    glow.position.x=jetX
    glow.material.opacity=.193+.375*phase
    for(const [i,m] of puffs.entries()){
      const a=launch?(elapsed-.067*i)/.889:(p.clock*.629+i*.25)%1
      m.visible=!reduced&&abs(bed.x-p.x)<15&&a>=0&&a<1
      if(!m.visible)continue
      const s=i%2?1:-1
      const lift=launch?6.45:.949+.85*ready
      const drift=launch?bed.drift*.417*a:0
      m.position.set(jetX+drift+s*(.591+sin(a*4+i)*.489),.067+a*lift,-.587-.224*i)
      m.scale.setScalar((launch?1.46:.571+.32*ready)*sin(PI*a))
    }
  })
  return cup
}

// Keep upper platforms over an uncluttered indigo wall. A round opening
// and reflected moon mark each of the sections where the paths rejoin.
export function midnightWall(b,kind){
  const {box,ell,cyl,ring}=b
  box(0,2,-5,12,21,.36,0x203958)
  box(0,-1.36,-3.179,12,4.691,3.282,0x173046)
  box(0,.997,-3.179,12,.14,3.282,0x326166)
  box(0,.971,-1.538,12,.104,.061,0xab7251)
  box(0,-3.71,0,12,.366,8.813,0x102941)
  if(kind==='window'){
    const z=-4.53
    lantern(b,4.604,5.113,-3.495,1.261,2.013)
    cyl(0,4.049,z,3.58,.173,0x416386,56,1,0,0,rad)
    cyl(1.253,4.607,z+.134,.847,.06,0xffe5aa,40,1,0,0,rad)
    ell(0,2.369,z+.309,3.146,.693,.078,0x287280,0,0,0,24)
    for(let i=0;i<3;i++)ell(1.229+.27*sin(i*4),2.179+.324*i,z+.492,.749-.161*i,.039,.037,0xf9cc85)
    for(let i=0;i<6;i++)box(-2.752+i*.653,3.262+.266*cos(i*2),z+.112,.665,1.007,.121,0x1d4058)
    ring(0,4.049,z+.186,3.565,.165,0x74302d,0,0,0,56)
    ring(0,4.049,z+.249,3.428,.046,0xc89a5b,0,0,0,56)
  }else if(kind==='fan'){
    cyl(-1.529,4.132,-4.58,1.886,.149,0x152e47,32,1,0,0,rad)
    ring(-1.529,4.132,-4.39,1.884,.081,0x375770,0)
  }else if(kind==='pass'){
    box(0,4.105,-4.642,10.17,6.236,.175,0x132d43)
    for(let s of [-1,1]){
      box(4.928*s,4.21,-4.18,.31,6.635,.38,0x863e35)
      box(s*4.49,6.71,-4.176,1.66,.279,.391,0x863e35,-s*.786)
    }
  }
  box(5.891,4.02,-4.18,.181,7.4,.353,0x152f48)
  box(0,7.775,-4.273,12,.385,.612,0x132b44)
}
