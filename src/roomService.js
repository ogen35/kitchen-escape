import {group,make,place,sign,blob,rad,palette as P} from './art.js'
import {enamel} from './light.js'
import {paradeTime} from './ferry.js'

const {min,max,sin,cos,abs,PI}=Math
const clamp=x=>max(0,min(1,x))
const ease=x=>{const u=clamp(x);return u*u*(3-2*u)}

// At the lion gates the service carts turn their casters across the aisle.
// Keep the wheels and cloche separate so the heavy cover can bounce, then
// settle back onto its own plate after the chassis stops in the wings.
export function paradeCart(){
  const cart=make(({box,cyl,ell,rod,ring})=>{
    for(const side of [-1,1]){
      for(const k of [-1,1]){
        cyl(.705*side,.859,.762*k,.053,1.052,P.brass,9)
        ell(.705*side,1.392,.762*k,.085,.094,.086,P.honey)
      }
      rod(-.705,1.392,.762*side,.705,1.392,.762*side,.051,P.brass)
      box(0,.779,.82*side,1.39,.503,.039,P.jade)
    }
    for(const y of [.423,1.094]){
      box(0,y,0,1.539,.138,1.741,P.ink)
      box(0,y+.043,0,1.575,.071,1.78,P.honey)
      box(0,y+.088,0,1.44,.062,1.663,P.jade)
    }
    cyl(0,1.247,0,.638,.139,P.ivory,24,1.098)
    ring(0,1.312,0,.671,.023,P.brass)
    for(let j=0;j<5;j++){
      const x=.305*cos(j*PI*.4),z=.305*sin(j*PI*.4)
      ell(x,1.436,z,.18,.162,.18,0xff8717)
      ell(x,1.587,z,.09,.031,.051,P.leaf,.371)
    }
  })
  const hood=place(cart,make(({ell,ring})=>{
    ell(0,.002,0,.602,.567,.602,0xa6c6cb)
    ring(0,.043,0,.599,.039,0xffdeb4)
    ell(0,.609,0,.111,.11,.109,P.honey)
  }),0,1.324)
  // The cover is a dome. Leave the underside open when it comes off.
  const v=hood.geometry.attributes.position
  for(let i=0;i<v.count;i++)if(v.getY(i)<0)v.setY(i,0)
  hood.name='dancing-cloche'
  const wheel=make(({cyl,ell})=>{
    cyl(0,0,0,.207,.124,P.deep,12,1,rad)
    for(const k of [-1,1]){
      cyl(k*.063,0,0,.108,.036,P.brass,12,1,rad)
      ell(k*.086,.077,0,.018,.041,.041,P.ivory,0,0,0,7)
    }
  })
  for(const k of [-1,1])for(const s of [-1,1]){
    const caster=place(cart,wheel.clone(),.67*k,.211,.731*s)
    caster.name='swivel-wheel'
  }
  return cart
}

function rollAside(m,o,shade){
  const wheels=m.children.filter(c=>c.name==='swivel-wheel')
  const hood=m.getObjectByName('dancing-cloche')
  const side=Math.sign(o.x)
  return (clock,x,reduced,serving)=>{
    shade.visible=o.hit<0
    const age=serving?paradeTime(o,clock)-(side===o.first?0:.125):-1
    const turn=ease((age-.113)/.145)
    const travel=ease((age-.254)/.451)
    const stop=ease((age-.705)/.204)
    const offset=5.086-Math.abs(o.x)
    const yaw=reduced?0:side*.107*sin(PI*travel)
    m.position.x=o.x+side*travel*offset
    m.rotation.y=yaw
    for(const wheel of wheels)
      wheel.rotation.set(travel*offset/(.207*m.scale.x),side*(rad*turn-.352*stop)-yaw,0,'YXZ')
    const jump=n=>{const u=clamp(n);return 4*u*(1-u)}
    const pop=reduced?0:jump((age-.661)/.428)+.173*jump((age-1.089)/.162)
    hood.position.y=1.324+.593*pop
    hood.rotation.z=-side*.261*pop
    hood.position.x=side*.116*pop
  }
}

// With the pig crouched, the tips of the ears are 2.20 m above the road.
// The freely hanging hem reaches just that height.
const topFold=.89,hem=1.489
export function curtain(){
  const rail=make(({box})=>{
    box(0,4.578,0,2.703,.123,.306,P.brass)
    for(const s of [-1,1])box(s*1.274,6.496,0,.028,3.814,.041,P.brass)
  })
  rail.name='blue-curtain'
  const fold=(height,hem)=>make(({box})=>{
    for(let i=-2;i<=2;i++){
      const z=.071*sin(i)
      box(i*.539,-height*.5,z,.541,height+.008,.062,i%2?0x2159a4:0x174d85)
      if(hem){
        box(i*.539,.042-height,z+.034,.541,.084,.019,0x9bffff)
        box(i*.539,.162-height,z+.035,.54,.031,.016,0x80efff)
      }
    }
    if(hem)for(const s of [-1,1])box(s*.134,.712-height,.115,.395,.12,.032,0xfff9a7,s*.704)
  })
  const top=place(rail,fold(topFold,false),0,4.578)
  place(top,fold(hem,true),0,-topFold)
  return rail
}

export function passCurtain(m,o,p,reduced){
  const d=p.s-o.s
  // Keep the struck panel fixed when the player immediately changes lanes.
  if(d<.615||m.userData.brushed===undefined){
    m.userData.brushed=p.crouch?1-ease((abs(p.x-o.x)-.864)/1.213):0
  }
  const struck=o.hit>=0,contact=struck?1:m.userData.brushed
  const travel=struck?max(d,(p.clock-o.hit)*12-.713):d
  const top=m.children[0],bottom=top.children[0]
  // Contact begins at the backswept ears, 16 cm ahead of the axle.
  // Carry the cloth along before swinging it up. Only the touched panel
  // curls forward, the neighbours follow as the camera goes underneath.
  const drag=travel+(struck?1.642:.164)
  const push=contact*sin(rad*clamp(drag/1.858))
  const breeze=ease((travel-1.12)/3.34)
  const curl=max(push,breeze)
  top.rotation.x=reduced?0:.537*max(contact*ease((drag-.327)/1.76),breeze)
  bottom.rotation.x=reduced?0:.887*curl-.306*contact*ease((drag-1.62)/1.09)
  m.position.y=3.918*ease((travel-1.171)/4.62)+(reduced?1.021*curl:0)
  // Two local creases roll over the ears before the full hem swings.
  const ripple=reduced?0:contact*sin(PI*clamp(drag/1.486))
  if(ripple>0&&!m.userData.seam){
    bottom.geometry=bottom.geometry.clone()
    m.userData.seam=bottom.geometry.attributes.position.array.slice()
  }
  if(m.userData.seam&&(ripple>0||m.userData.flex)){
    const points=bottom.geometry.attributes.position,rest=m.userData.seam
    for(let i=0;i<points.count;i++){
      const x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2]
      const lift=ripple*ease(-y/hem)*max(0,1-abs(abs(x)-.79)*1.861)
      points.setXYZ(i,x,y+.162*lift,z-.188*lift)
    }
    points.needsUpdate=true;m.userData.flex=ripple
  }
  return m.userData.brushed>.275&&!struck?d:-8
}

// The ears spring back separately. The long scarf keeps fluttering even
// when the player stands up or changes lanes on the far side of the cloth.
export function pigReactions(cart,root){
  const scarf=root.getObjectByName('silk')
  const ears=['earL','earR'].map(name=>root.getObjectByName(name))
  const button=cart.getObjectByName('bell-button')
  const edge=scarf.position.clone().set(-.131,.068,-.493).normalize()
  const target=edge.clone(),aim=scarf.quaternion.clone()
  return (d,ringing)=>{
    scarf.rotation.z=0
    if(ringing>0){
      // Swing the lower edge across the actual plunger in the pig's local
      // coordinates. It still reaches the button when the trolley banks.
      const age=.68-ringing
      const strike=ease(age/.071)*(1-ease((age-.112)/.151))
      const swing=sin(PI*ease((age-.123)/.456))
      scarf.rotation.x+=swing*.777
      scarf.rotation.y+=swing*.493
      if(strike>0){
        button.localToWorld(target.set(0,.127,0))
        scarf.parent.worldToLocal(target).sub(scarf.position).normalize()
        scarf.quaternion.slerp(aim.setFromUnitVectors(edge,target),strike)
      }
    }
    if(d<-.27)return
    const pulse=(a,width)=>sin(PI*ease((d-a)/width))
    for(let i=0;i<2;i++){
      const lag=i*.127
      const flat=pulse(-.27+lag,.991),perk=pulse(.639+lag,1.916)
      ears[i].rotation.z+=(i?-1:1)*(.441*flat-.588*perk)
      ears[i].rotation.x+=.194*flat-.318*perk
    }
    const whip=pulse(.918,3.887)
    scarf.rotation.x+=.92*whip-.181*pulse(4.641,1.582)
    scarf.rotation.y+=.603*whip
  }
}

// The brass bell, plunger and painted sound waves ride the same trolley.
export function serviceBell(cart){
  const bell=group(cart,.791,1.597,.883)
  bell.name='service-bell'
  place(bell,make(({cyl})=>{
    cyl(0,.021,0,.237,.074,0x78392a,20)
    cyl(0,.083,0,.201,.068,0xffb83c,20)
    cyl(0,.144,0,.194,.076,0xffce64,20,.933)
    cyl(0,.201,0,.182,.052,0xffdc75,20,.817)
    cyl(0,.243,0,.15,.043,0xffd870,20,.467)
  }))
  const button=place(bell,make(({cyl,ell})=>{
    cyl(0,.033,0,.026,.091,0x834b2b,9)
    ell(0,.086,0,.086,.054,.081,P.fire)
  }),0,.257)
  button.name='bell-button'
  const lines=make(({rod})=>{
    for(let i=-3;i<3;i++){
      const a=.192*i,b=a+.192
      rod(cos(a),sin(a),0,cos(b),sin(b),0,.049,0xfff1ad,5)
    }
  },false)
  const arcs=[0,1].map(()=>place(bell,lines.clone(),0,.128,.046))
  return (remaining,reduced)=>{
    const a=clamp(1-remaining/.68),motion=reduced?0:1-a
    bell.rotation.z=motion*.216*sin(a*28)
    button.position.y=.257-.083*sin(PI*clamp(a*3.661))
    for(const [i,arc] of arcs.entries()){
      const q=(a-.183*i)*1.328
      arc.visible=!reduced&&q>0&&q<1
      if(!arc.visible)continue
      const radius=.287+.761*q
      arc.rotation.z=.47
      arc.scale.set(radius,radius*(.517+.483*sin(PI*q)),radius)
    }
  }
}

// Reserve a clear slot along the aisle. Opposite carts split left/right
// without crossing. A single centre cart goes away from the active lane.
function cartBay(object,objects){
  const pair=objects.find(other=>other!==object&&other.s===object.s&&other.type==='X')
  const side=pair?Math.sign(object.x-pair.x):Math.sign(object.x)
  const outside=object.s>442
  const columns=outside?[3.86,-3.86]:[4.61]
  const posts=[29,142.5,292.5,442.5,617]
  const centre=Math.round(object.s/15)*15
  for(let k=-1;k<=1;k++)for(const z of columns)posts.push(centre+15*k+z)
  let slot=object.s
  for(let n=0;n<24;n++){
    const d=object.s+.271*(n%2?1:-1)*Math.ceil(n/2)
    if(posts.every(p=>abs(d-p)>1.772)){slot=d;break}
  }
  return {side,slot,time:-1,direction:0,outside}
}

export function trolley(m,object,objects){
  m.name='service-cart'
  m.userData.row=object.s
  const bay=cartBay(object,objects)
  const label=place(m,sign('×',.561,.517,'#ab2517','#ffefe0'),0,.776,.927)
  const shade=blob(.927,1.114)
  shade.position.y=.038
  shade.material.opacity=.295
  m.add(shade)
  if(m.getObjectByName('dancing-cloche'))return rollAside(m,object,shade)
  m.material=m.material.clone()
  enamel(m.material)
  label.material=label.material.clone()
  label.material.transparent=m.material.transparent=true
  return (clock,x,reduced,serving)=>{
    if(!serving){
      bay.time=-1
      shade.material.opacity=.295
      m.material.opacity=label.material.opacity=1
      shade.visible=object.hit<0
      return
    }
    if(bay.time!==object.served){
      bay.time=object.served
      bay.direction=bay.side||(x>0?-1:1)
    }
    const age=clock-object.served
    const out=ease(age/.556),along=ease(age/.379)
    const target=bay.direction*(bay.outside?5.371:6.147)
    m.position.x=object.x+(target-object.x)*out
    m.position.z=-object.s+(object.s-bay.slot)*along
    m.rotation.y=reduced?0:-bay.direction*.337*sin(PI*out)
    // The last 0.18 seconds happen beyond the painted lane.
    const alpha=1-ease((age-.511)/.187)
    m.material.opacity=label.material.opacity=alpha
    shade.material.opacity=.295*alpha
  }
}
