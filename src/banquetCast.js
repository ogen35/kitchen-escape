import {group,make,place,blob,palette as P} from './art.js'
import {actionMarks} from './acting.js'
import {parades} from './ferry.js'
const {sin,min,max,PI}=Math
const clamp=x=>max(0,min(1,x))
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}
const skin=0xefab71,hair=0x342530,cream=0xf2deb7

function face(b,id){
  b.ell(0,.241,.027,.293,.368,.318,skin)
  b.ell(0,.398,-.086,.309,.271,.309,hair)
  b.ell(0,.247,-.151,.287,.311,.195,hair)
  b.ell(0,.244,.326,.067,.07,.077,skin)
  for(let i of [-1,1]){
    b.ell(i*.269,.226,.012,.057,.092,.061,skin)
    b.ell(i*.108,.311,.322,.023,.03,.029,hair)
  }
  if(id===0){
    b.cyl(0,.613,-.012,.327,.187,cream,12)
    b.cyl(0,.878,-.014,.307,.386,cream,12,1.181)
    b.cyl(0,.599,-.012,.332,.072,0xcd6733,12)
  }else if(id===1)b.ell(0,.591,-.201,.188,.199,.187,hair)
  else{
    b.ell(-.089,.138,.316,.102,.041,.054,hair,.193)
    b.ell(.089,.138,.316,.102,.041,.054,hair,-.193)
  }
}

// Three independently animated waiters are recycled along the corridor.
// The prop's flight is tied to approach distance so it stays in shot when
// a player eases off the accelerator or pauses in the middle of service.
export function waiter(scene,id,night=false){
  const root=group(scene)
  root.name='banquet-waiter'
  const shirt=id?0x32635c:cream
  const legs=[-1,1].map(side=>place(root,make(({rod,ell})=>{
    rod(0,.066,0,0,-.876,.048,.145,0x1c3340,9)
    ell(0,-.879,.106,.157,.111,.251,0x182633)
  }),side*.176,.991))
  const waist=place(root,make(b=>{
    b.cyl(0,.617,0,.367,.526,shirt,10,.974)
    b.ell(0,.841,0,.404,.206,.363,shirt)
    b.cyl(0,.98,0,.161,.309,skin,10)
    b.cyl(0,.978,0,.233,.1,0xab3220,10,.94)
    b.cyl(0,.142,0,.42,.461,id?0x882922:0x206358,12,.957)
    for(let s of [-1,1])b.box(.093*s,.909,.319,.172,.113,.141,0xe34a22,s*.341)
  }),0,.963)
  const head=place(waist,make(b=>face(b,id)),0,1.058)
  const arm=s=>place(waist,make(({rod,ell})=>{
    rod(0,0,0,s*.126,-.437,.305,.138,shirt,9)
    rod(s*.126,-.437,.305,s*.116,-.221,.689,.116,cream,9)
    ell(s*.116,-.212,.71,.118,.111,.132,skin)
  }),s*.324,.854,.014)
  const left=arm(-1),right=arm(1)
  const dish=place(left,make(b=>{
    b.cyl(0,0,0,.601,.071,0xffe6b3,24)
    b.cyl(0,.051,0,.553,.072,0x5c9392,24)
    b.cyl(0,.113,0,.403,.061,0xf6d49b,24,1.094)
    for(let i=-1;i<2;i++){
      b.ell(.171*i,.184,0,.122,.093,.122,0xe67028)
      b.ell(.183*i,.256,0,.053,.058,.056,0x86b249)
    }
  }),-.116,-.092,.756)
  const lid=place(dish,make(b=>{
    b.cyl(0,.071,0,.469,.141,0x97baba,20,.956)
    b.cyl(0,.201,0,.449,.125,0x97baba,20,.814)
    b.cyl(0,.309,0,.366,.094,0x97baba,20,.665)
    b.cyl(0,.374,0,.244,.045,0x97baba,20,.334)
    b.cyl(0,.021,0,.492,.051,0xe1c089,20)
    b.cyl(0,.411,0,.076,.101,0xbd8443,9)
    b.ell(0,.48,0,.117,.084,.117,0xffc669)
  }),0,.109)
  lid.name='flying-cloche'
  const shadow=blob(.562,.407)
  root.add(shadow);shadow.position.y=.037
  const marks=actionMarks(scene,3)
  return (s,x,t,reduced,camera,bell)=>{
    const index=3*Math.round((s/15-id)/3)+id,distance=index*15-s
    root.visible=index>=0&&index<30&&distance<21.9&&distance> -6
    if(!root.visible){marks(0,0,0,camera,0);return}
    const side=index%2?1:-1
    let z=-index*15-.694
    if(night)for(const row of parades)if(Math.abs(row+z)<3.6)
      z=-row+Math.sign(row+z)*3.6
    const near=clamp(.739+.132*x*side)
    const a=(12-distance)/8.533,peek=smooth((a+.223)*3.577)
    const call=reduced?0:sin(PI*clamp(bell/.68))
    const retreat=reduced?0:max(.854*call,near*(smooth(a*3.86)-smooth((a-.941)*2.82)))
    const flight=reduced||index%4===1?0:clamp((a-.122)/.724)
    const arc=4*flight*(1-flight)
    const catchLid=sin(PI*clamp((a-.84)/.279))
    const step=reduced?0:sin(PI*clamp(a*3.86))
    const wobble=sin(t*4+index)
    root.position.set(side*(5.462+.607*retreat),.014,z)
    root.rotation.y=-side*(.939-.319*peek)
    root.scale.setScalar(1.173)
    waist.rotation.x=.089-.275*retreat+.068*catchLid
    waist.rotation.z=-side*(.112*retreat+.027*wobble)
    waist.position.y=.963-.128*catchLid+.036*step
    head.rotation.y=side*(.468*peek-.167)
    head.rotation.x=.236+.057*wobble-.437*arc
    const holding=side>0?left:right,waving=side>0?right:left
    if(dish.parent!==holding)holding.add(dish)
    dish.position.x=-side*.126
    holding.rotation.x=-.085-.391*retreat+.1*catchLid
    holding.rotation.z=0
    waving.rotation.x=-.116-.642*retreat
    waving.rotation.z=side*(.191+1.106*retreat+call*(.702+.26*sin(bell*22)))
    dish.rotation.x=-waist.rotation.x-holding.rotation.x
    dish.rotation.z=-waist.rotation.z
    lid.position.y=.112+arc*(.685+.812*near)
    lid.rotation.z=side*.679*sin(PI*flight)
    for(let i=0;i<2;i++){
      const swing=i===0?1:-1
      legs[i].rotation.z=swing*.156*step
      legs[i].position.y=.991+max(0,swing*step)*.124
    }
    marks(root.position.x,2.891,z,camera,reduced?0:bell>0?1-bell/.68:(a-.04)/.412,.731,-.894,1.82)
  }
}

// One diner at each table notices the rushing cart. The others keep eating.
export function dinnerGuest(b,id){
  const coat=[0x256561,0x323644,0xac4530,0xd48834][id%4]
  b.cyl(0,.461,0,.37,.893,coat,10,.958)
  b.ell(0,.861,0,.415,.204,.356,coat)
  b.cyl(0,.977,0,.141,.282,skin)
  b.at(0,1.104,0,0,()=>face(b,id%2+1))
  for(let s of [-1,1]){
    b.rod(.305*s,.84,0,.439*s,.494,.242,.117,coat)
    b.rod(.439*s,.494,.242,.287*s,.593,.651,.101,skin)
    b.ell(.287*s,.593,.651,.108,.094,.125,skin)
  }
}
