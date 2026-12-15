import {craft} from './studio.js'
import {group,place,make} from './art.js'
const {sin,cos,abs,PI,max,min}=Math
function pair(parent,name,x,y,z){
  return [-1,1].map(s=>place(parent,craft(name+(s<0?'L':'R')),s*x,y,z))
}
function blink(eyes,t){
  const phase=t%4.32
  for(const e of eyes)e.scale.y=phase>2.43&&phase<2.562?.133:1
}
// Low support points change when a foot swings or the pig ducks. Include
// the front hooves as well as the sole, using each unique vertex once.
function contactHeight(m){
  const v=m.geometry.attributes.position,points=new Map()
  for(let i=0;i<v.count;i++){
    const p=[v.getX(i),v.getY(i),v.getZ(i)]
    points.set(p.join(),p)
  }
  const vertices=[...points.values()]
  return ()=>{
    m.updateMatrix()
    const a=m.matrix.elements
    let low=Infinity
    for(const [x,y,z] of vertices)low=min(low,x*a[1]+y*a[5]+z*a[9])
    return -low
  }
}
const approach=(from,to,limit)=>from+max(-limit,min(limit,to-from))
export function chicken(){
  const root=group(),body=place(root,craft('hen'),0,.551),head=place(body,craft('henHead'),.259,.328)
  const eyes=[-1,1].map(s=>place(head,craft(s<0?'henEyeL':'henEyeR'),.141,.037,s*.292))
  const wings=[-1,1].map(s=>place(body,craft(s<0?'wingL':'wingR'),-.046,.077,.305*s))
  const feet=[-1,1].map(s=>place(root,craft(s<0?'footL':'footR'),.041*s,.26,.12*s))
  const support=feet.map(contactHeight)
  let last=-1
  function pose(t,run,air,glide,land,jet,vy=0,effort=0){
    const dt=last<0||t<last?1:t-last
    last=t
    const beat=run*3.36,step=sin(beat),charge=land/.145,bob=.018*sin(t*3.62)
    body.position.y=.551+bob+(air?0:.051*abs(step))-.087*charge
    const pitch=jet?.266:glide?-.137:air?.065+.022*max(-7,min(8,vy)):0
    const cycle=1-effort/.42
    const flap=effort>0?min(1,cycle*8,(1-cycle)*4):0
    body.rotation.z=approach(body.rotation.z,air?pitch+.188*flap:step*.036-.103*charge,dt*5.741)
    head.rotation.z=.043*sin(t*3.6)-.054*step+(jet?.174:glide?.107:0)+.093*flap
    head.position.x=.259+.043*step+(glide?.109:0)
    head.position.y=.328+(jet?.049:0)-.054*charge
    blink(eyes,t)
    for(let i=0;i<2;i++){
      const s=i*2-1
      const ordinary=glide?-.536+.119*sin(t*8):air?-.257+.924*sin(t*(jet?23:16)):1.006-.42*charge+.039*sin(t*4)
      const wing=wings[i].rotation
      wing.x=approach(wing.x,s*((1-flap)*ordinary-flap*(.312+1.071*cos((cycle-.151)*7.726))),dt*14.342)
      wing.y=approach(wing.y,s*((glide?-.639:air?-.32:-.41)+.211*flap),dt*5.127)
      // Toe contact is derived from the same walk phase as the body.
      const swing=air?(glide?-1.174:-.518)+s*(.331+.244*sin(t*16)):step*.56*s
      feet[i].rotation.z=approach(feet[i].rotation.z,swing,dt*13.227)
      const floor=support[i]()
      feet[i].position.y=air?max(.241,floor):floor+max(0,s*sin(beat))*.043
      feet[i].position.x=approach(feet[i].position.x,s*.046+max(0,-cos(beat))*s*.028-(air?.128:0),dt*2.913)
    }
  }
  return {root,pose}
}

export function crab(){
  const root=group(),body=place(root,craft('crab'),0,.313)
  const legs=pair(root,'step',.292,.241,0),eyes=pair(body,'crabEye',.172,.313,.211)
  const arms=pair(body,'pinch',.32,.006,.081)
  const elbows=place(body,make(({rod})=>{
    for(const s of [-1,1])rod(.254*s,0,.099,.445*s,.031,.561,.081,0xd74224,8)
  }))
  const tips=arms.map((a,i)=>place(a,craft(i?'tipR':'tipL'),i?.126:-.126,.172,.219))
  function pose(t,walk,push,overhead=0,bonk=0,pull=0,salute=0,tuck=0){
    const reach=Number(push)
    const glance=overhead*(1-reach)
    body.position.z=.037*reach-.072*bonk-.126*pull
    body.position.y=.313+.011*sin(t*4.1)+walk*.026+.084*glance+.057*bonk+.036*pull
    body.rotation.x=-.382*glance+.123*reach-.284*pull
    body.rotation.z=.024*sin(t*3.9)+walk*.044*sin(t*24)
    elbows.visible=reach>0
    elbows.scale.z=.221+.286*reach+.493*pull
    blink(eyes,t+.67)
    for(let i=0;i<2;i++){
      const s=i*2-1,phase=sin(t*29)*s
      eyes[i].rotation.x=-.416*glance
      eyes[i].scale.x=eyes[i].scale.z=1+.21*glance
      eyes[i].scale.y*=1+.21*glance
      eyes[i].position.x=s*(.172+.029*glance)
      legs[i].position.y=.241+walk*max(0,.091*phase)
      legs[i].rotation.y=walk*.216*phase
      legs[i].position.z=walk*.038*phase-.053*pull
      arms[i].rotation.order='YXZ'
      arms[i].position.z=.081+.134*reach+.33*pull
      arms[i].position.x=s*(.32-.049*reach+.079*pull-.054*tuck-.046*walk*glance)
      arms[i].rotation.x=(1-reach)*.141*sin(t*3+i)+reach*.742+.717*glance+.258*pull-.819*salute
      arms[i].rotation.y=s*(-.349*reach+.717*pull-.791*tuck)
      arms[i].rotation.z=s*(.043+.094*walk*sin(t*21))*(1-reach)
      tips[i].rotation.z=s*((.164+.199*sin(t*4.8+i*.95))*(1-reach)-.488*pull+.245*salute-.42*tuck)
    }
  }
  return {root,pose}
}

export function piglet(){
  const root=group(),body=place(root,craft('pig'))
  const eyes=pair(body,'pigEye',.242,.638,.45),ears=pair(body,'ear',.289,.819,.026)
  const scarf=place(body,craft('silk'),-.112,.35,-.507)
  const support=contactHeight(body)
  let crouching=0,last=-1
  function pose(t,tilt,duck,jump,landing=0,bell=0,perk=0){
    const dt=t<last||last<0?1:min(.1,t-last)
    last=t
    crouching+=max(-dt*7.8,min(dt*16,Number(duck)-crouching))
    const chime=sin(PI*bell/.68)*sin((.68-bell)*25)
    body.rotation.z=tilt*-.112+.016*sin(t*4)+.074*chime
    const compress=sin(PI*min(1,landing/.164))
    body.rotation.x=.416*crouching+jump*.071+.017*sin(t*6)+.133*perk
    body.scale.y=1+.015*sin(t*5)-.453*crouching-.108*compress
    body.position.z=-.228*crouching
    body.position.y=support()
    blink(eyes,t)
    scarf.rotation.x=.107+.137*sin(t*13)-.21*crouching+.224*jump
    scarf.rotation.y=.121-.608*tilt+.154*sin(t*8.5)
    for(let i=0;i<2;i++){
      ears[i].rotation.x=-.146-.088*sin(t*9+i*.723)-.237*jump-.51*crouching
      ears[i].rotation.z=(i?1:-1)*(-.46-.072*sin(t*6.7+i)+.228*jump-.23*compress+.393*chime+.331*perk)-tilt*.397
    }
  }
  return {root,pose}
}
