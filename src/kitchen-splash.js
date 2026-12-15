import * as T from '../vendor/three.module.min.js'

const {sin,cos,PI,max,min}=Math
const vec=(...v)=>new T.Vector3(...v)
const clamp=x=>max(0,min(1,x))
function smooth(x,a,b){
 const u=clamp((x-a)/(b-a))
 return u*u*(3-2*u)
}

// 共用一个时钟，先蓄势，尾扇拍下，再让厨师受惊。暂停时不需要额外的计时器。
export const slap=.139,contact=.337
export function tailPose(t){
 const gather=smooth(t,0,.112)*(1-smooth(t,.112,.184))
 const snap=smooth(t,.104,.177)*(1-smooth(t,.184,.327))
 const settle=smooth(t,.264,.344)*(1-smooth(t,.344,.532))
 return {gather,snap,settle,turn:smooth(t,0,.133)*(1-smooth(t,.217,.467))}
}
export function wipePose(t){
 const shock=smooth(t,contact,.448)*(1-smooth(t,.51,.752))
 const shield=smooth(t,contact,.512)*(1-smooth(t,.727,1.11))
 const wipe=smooth(t,.434,.64)*(1-smooth(t,.978,1.342))
 const sweep=smooth(t,.648,.966)
 return {shock,shield,wipe,sweep,reach:1-smooth(t,contact,.62),
  back:smooth(t,contact,.573),settle:smooth(t,.97,1.384)}
}

// 单次绘制复用所有水珠。长轴贴着抛物线的切线，水花迸开时变短、变圆。
export function makeTailSpray(scene){
 const shape=[[0,-1],[.39,-.42],[.93,.15],[1,.59],[.67,.891],[0,1]]
 const spray=new T.InstancedMesh(new T.LatheGeometry(shape.map(p=>new T.Vector2(...p)),7),
  new T.MeshBasicMaterial(),72)
 const ring=new T.Mesh(new T.RingGeometry(.895,1,28),new T.MeshBasicMaterial({
  color:0xa9f4ff,transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide}))
 ring.rotation.x=-PI/2
 const up=vec(0,1,0),piece=new T.Object3D()
 const colors=[0x39bedf,0xebfdff,0x78eaff,0x359ed0,0xafedff].map(n=>new T.Color(n))
 spray.frustumCulled=false
 spray.instanceMatrix.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<72;i++)spray.setColorAt(i,colors[i%colors.length])
 scene.add(spray,ring)
 function clear(){spray.visible=ring.visible=false}
 clear()
 function drop(point,tangent,r,length){
  piece.position.copy(point)
  piece.quaternion.setFromUnitVectors(up,tangent.normalize())
  piece.scale.set(r,length,r)
  piece.updateMatrix()
  spray.setMatrixAt(spray.count++,piece.matrix)
 }
 // 被提起后的第二次甩尾，残水沿尾扇的方向甩到胡须上。
 // 这里只作演出，这几滴水不会中断抓捕。
 function flick({from,to},t){
  clear()
  const ray=to.clone().sub(from),side=vec(ray.z,0,-ray.x).normalize()
  spray.count=0
  for(let i=0;i<9;i++){
   const u=(t-i*.008)/.164
   if(u<0||u>1)continue
   const h=.088+.044*cos(i*3.78),tangent=ray.clone()
   tangent.y+=4*h*(1-2*u)
   const p=from.clone().lerp(to,u).addScaledVector(side,.064*sin(i*2.14)*u)
   p.y+=4*h*u*(1-u)
   drop(p,tangent,i%3?.009:.016,i%3?.023:.054)
  }
  for(let i=0;i<12;i++){
   const age=t-.16-i%4*.011,u=age/.406
   if(u<0||u>1)continue
   const v=side.clone().multiplyScalar(.74*sin(i*2.4)).addScaledVector(ray,-.62)
   v.y=.666+1.48*cos(i*1.33)
   const p=to.clone().addScaledVector(v,age)
   p.y-=4.9*age*age
   v.y-=9.8*age
   drop(p,v,.012*(1-.76*u),.025*(1-.59*u))
  }
  spray.visible=spray.count>0
  spray.instanceMatrix.needsUpdate=true
 }
 function animate(event,t){
  clear()
  if(!event||t<slap||t>1.13)return
  const {from,targets,ground,low}=event
  const small=low?.54:1
  spray.count=0
  const ripple=clamp((t-slap)/.37)
  ring.visible=ripple<1
  ring.position.set(from.x,ground+.006,from.z)
  ring.scale.setScalar(.065+.219*ripple)
  ring.material.opacity=.82*(1-ripple)
  // 脚下的小水冠，空拍时以尾巴为中心向四周落下。
  for(let i=0;i<(targets.length?8:15);i++){
   const age=t-slap-i%3*.012,life=(.31+.143*(i%5)/4)*small
   if(age<0||age>=life)continue
   const a=i*2.401,u=age/life,dx=sin(a)*(.18+.089*(i%4)),dz=cos(a)*(.31+.118*(i%3))
   const h=(.244+.16*sin(i*4.1))*small*(targets.length?.48:1)
   const p=vec(from.x+u*dx,ground+.019+4*h*u*(1-u),from.z+u*dz)
   drop(p,vec(dx,4*h*(1-2*u),dz),.017*(1-.58*u),.038*(1-.42*u))
  }
  for(const target of targets){
   const to=target.face,ray=to.clone().sub(from)
   const side=vec(ray.z,0,-ray.x).normalize()
   for(let i=0;i<11;i++){
    const age=t-slap-.008*i,life=contact-slap-.002*i,u=age/life
    if(u<0||u>=1)continue
    const h=(.153+.092*cos(i*4.4))*small
    const spread=.065*sin(i*2.46),arc=.099*small
    const p=from.clone().lerp(to,u).addScaledVector(side,spread*sin(u*2.22)+4*arc*u*(1-u))
    p.y+=4*h*u*(1-u)
    const tangent=ray.clone().addScaledVector(side,4*arc*(1-2*u));tangent.y+=4*h*(1-2*u)
    drop(p,tangent,(i%3?.017:.028)*small,(i%3?.042:.112)*small)
   }
   // 命中后以脸为中心弹开，最后几滴越过擦脸的袖口。
   for(let i=0;i<18;i++){
    const age=t-contact-i%4*.012,life=.326+.332*(i%6)/5
    if(age<0||age>=life)continue
    const u=age/life,a=i*2.4
    const delta=side.clone().multiplyScalar(sin(a)*(.21+.28*(i%4)/3))
    delta.addScaledVector(ray,-.14-.184*cos(i*3.21))
    delta.y=(1.16+1.48*cos(a))*small
    const p=to.clone().addScaledVector(delta,u)
    p.y=to.y+delta.y*age-4.9*age*age
    if(p.y<.018)continue
    delta.y=(delta.y-9.8*age)*life
    drop(p,delta,.021*(1-.786*u),.043*(1-.41*u))
   }
  }
  spray.visible=spray.count>0
  spray.instanceMatrix.needsUpdate=true
 }
 return {animate,clear,spray,flick}
}
