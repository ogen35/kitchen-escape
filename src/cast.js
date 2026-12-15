import {craft} from './studio.js'
import {group,place} from './art.js'
const {sin,cos,abs,PI,max,min}=Math
function pair(parent,name,x,y,z){
  return [-1,1].map(s=>place(parent,craft(name+(s<0?'L':'R')),s*x,y,z))
}
function blink(eyes,t){
  const phase=t%4.32
  for(const e of eyes)e.scale.y=phase>2.43&&phase<2.562?.133:1
}
export function chicken(){
  const root=group(),body=place(root,craft('hen'),0,.551),head=place(body,craft('henHead'),.259,.328)
  const eyes=[-1,1].map(s=>place(head,craft(s<0?'henEyeL':'henEyeR'),.141,.037,s*.292))
  const wings=[-1,1].map(s=>place(body,craft(s<0?'wingL':'wingR'),-.046,.077,.305*s))
  const feet=[-1,1].map(s=>place(root,craft(s<0?'footL':'footR'),.041*s,.26,.12*s))
  function pose(t,run,air,glide,land,jet){
    const beat=run*3.36,step=sin(beat),charge=land/.145,bob=.018*sin(t*3.62)
    body.position.y=.551+bob+(air?0:.051*abs(step))-.087*charge
    body.rotation.z=air?.123:step*.036
    head.rotation.z=.043*sin(t*3.6)-.054*step+(jet?.141:0)
    head.position.x=.259+.043*step
    blink(eyes,t)
    for(let i=0;i<2;i++){
      const s=i*2-1
      wings[i].rotation.x=s*(glide?-.19+.118*sin(t*9):air?-.02+.76*sin(t*(jet?25:16)):1.006-.176*charge+.039*sin(t*4))
      wings[i].rotation.y=s*(glide?-.1:air?-.036:-.41)
      // Toe contact is derived from the same walk phase as the body.
      const swing=air?-.91+s*.19:step*.56*s
      feet[i].rotation.z=swing
      feet[i].position.y=air?.302:.231*cos(swing)+max(0,-.165*sin(swing),.052*sin(swing))+.032+max(0,s*sin(beat))*.043
      feet[i].position.x=s*.046+max(.0,-cos(beat))*s*.028
    }
  }
  return {root,pose}
}

export function crab(){
  const root=group(),body=place(root,craft('crab'),0,.313)
  const legs=pair(root,'step',.292,.241,0),eyes=pair(body,'crabEye',.172,.313,.211)
  const arms=pair(body,'pinch',.32,.006,.081)
  const tips=arms.map((a,i)=>place(a,craft(i?'tipR':'tipL'),i?.126:-.126,.172,.219))
  function pose(t,walk,push){
    const reach=Number(push)
    body.position.z=.037*reach
    body.position.y=.313+.011*sin(t*4.1)+walk*.026
    body.rotation.z=.024*sin(t*3.9)+walk*.044*sin(t*24)
    blink(eyes,t+.67)
    for(let i=0;i<2;i++){
      const s=i*2-1,phase=sin(t*29)*s
      legs[i].position.y=.241+walk*max(0,.091*phase)
      legs[i].rotation.y=walk*.216*phase
      legs[i].position.z=walk*.038*phase
      arms[i].rotation.order='YXZ'
      arms[i].position.z=.081+.188*reach
      arms[i].position.x=s*(.32-.049*reach)
      arms[i].rotation.x=(1-reach)*.141*sin(t*3+i)+reach*.834
      arms[i].rotation.y=-s*.349*reach
      arms[i].rotation.z=s*(.043+.094*walk*sin(t*21))*(1-reach)
      tips[i].rotation.z=s*(.164+.199*sin(t*4.8+i*.95))*(1-reach)
    }
  }
  return {root,pose}
}

export function piglet(){
  const root=group(),body=place(root,craft('pig'))
  const eyes=pair(body,'pigEye',.242,.638,.45),ears=pair(body,'ear',.289,.819,.026)
  const scarf=place(body,craft('silk'),-.112,.35,-.507)
  // A toe stays on the tray while the pig leans into corners or ducks.
  // Only the actual contact vertices are needed, never the high body hull.
  const toes=[],v=body.geometry.attributes.position
  for(let i=0;i<v.count;i++)if(v.getY(i)<.14)toes.push([v.getX(i),v.getY(i),v.getZ(i)])
  let crouching=0,last=-1
  function pose(t,tilt,duck,jump){
    const dt=t<last||last<0?1:min(.1,t-last)
    last=t
    crouching+=max(-dt*7.8,min(dt*16,Number(duck)-crouching))
    body.rotation.z=tilt*-.112+.016*sin(t*4)
    body.rotation.x=.416*crouching+jump*.035+.017*sin(t*6)
    body.scale.y=1+.015*sin(t*5)-.453*crouching
    body.position.z=-.228*crouching
    body.updateMatrix()
    const m=body.matrix.elements
    let sole=Infinity
    for(const [x,y,z] of toes)sole=min(sole,x*m[1]+y*m[5]+z*m[9])
    body.position.y=-sole
    blink(eyes,t)
    scarf.rotation.x=.063+.097*sin(t*13)-.21*crouching
    scarf.rotation.y=.108-.418*tilt+.114*sin(t*8.5)
    for(let i=0;i<2;i++){
      ears[i].rotation.x=-.146-.058*sin(t*9+i*.723)-.142*jump-.51*crouching
      ears[i].rotation.z=(i?1:-1)*(-.46-.072*sin(t*6.7+i)+.084*jump)-tilt*.27
    }
  }
  return {root,pose}
}
