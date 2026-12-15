import * as T from '../vendor/three.module.min.js'
const {sin,cos,PI}=Math
import {enamel} from './light.js'
const base=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
enamel(base)
const lamp=new T.MeshBasicMaterial({vertexColors:true})
const unitCube=new T.BoxGeometry().toNonIndexed()
const primitives=new Map()
const cache=(k,make)=>{
  if(!primitives.has(k)){let g=make();primitives.set(k,g.index?g.toNonIndexed():g)}
  return primitives.get(k)
}
export const rad=PI/2
export const palette={milk:0xffefd1,ivory:0xfff5dc,wood:0xb5703e,honey:0xffba4f,saffron:0xff8723,
  fire:0xd33121,red:0x97262a,jade:0x116464,ink:0x102b37,deep:0x09202d,blue:0x215267,brass:0xd78b36,leaf:0x3eb793}
export const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();if(parent)parent.add(g);g.position.set(x,y,z);return g
}
// 合并同一部件的彩色平面三角形，静态模型实例可共享 geometry 和材质。
export function make(draw,lit=true){
  const p=[],n=[],c=[],col=new T.Color(),v=new T.Vector3(),m=new T.Matrix4(),normal=new T.Matrix3(),q=new T.Quaternion()
  let root=new T.Matrix4()
  function shape(g,x,y,z,w,h,d,color,rz=0,ry=0,rx=0,quat=null){
    m.compose(new T.Vector3(x,y,z),quat||q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(w,h,d)).premultiply(root)
    normal.getNormalMatrix(m)
    col.set(color)
    const a=g.attributes
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i).applyMatrix4(m);p.push(v.x,v.y,v.z)
      v.fromBufferAttribute(a.normal,i).applyMatrix3(normal).normalize();n.push(v.x,v.y,v.z)
      c.push(col.r,col.g,col.b)
    }
  }
  function box(x,y,z,w,h,d,color,rz,ry,rx){shape(unitCube,x,y,z,w,h,d,color,rz,ry,rx)}
  function ell(x,y,z,w,h,d,color,rz,ry,rx,N=12){
    const g=cache('ball'+N,()=>new T.SphereGeometry(1,N,Math.ceil(N*.64)))
    shape(g,x,y,z,w,h,d,color,rz,ry,rx)
  }
  const profile=(N,ratio=1)=>cache('c'+N+'-'+ratio,()=>new T.CylinderGeometry(ratio,1,1,N))
  function cyl(x,y,z,r,h,color,N=16,ratio=1,rz,ry,rx){shape(profile(N,ratio),x,y,z,r,h,r,color,rz,ry,rx)}
  function ring(x,y,z,r,t,color,rx=rad,ry=0,rz=0,N=24){
    const size=+(t/r).toFixed(3),g=cache('t'+N+'-'+size,()=>new T.TorusGeometry(1,size,6,N))
    shape(g,x,y,z,r,r,r,color,rz,ry,rx)
  }
  function rod(x,y,z,endX,endY,endZ,r,color,N=8){
    const a=new T.Vector3(endX-x,endY-y,endZ-z),len=a.length()
    if(!len)return
    q.setFromUnitVectors(new T.Vector3(0,1,0),a.normalize())
    shape(profile(N),(x+endX)/2,(y+endY)/2,(z+endZ)/2,r,len,r,color,0,0,0,q)
  }
  function at(x,y,z,ry,fn,scale=1){
    const save=root
    root=save.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)).multiply(new T.Matrix4().makeRotationY(ry)).scale(new T.Vector3(scale,scale,scale))
    fn()
    root=save
  }
  draw({box,cyl,ell,rod,ring,at})
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geom.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  const obj=new T.Mesh(geom,lit?base:lamp)
  obj.castShadow=obj.receiveShadow=lit
  return obj
}
export function place(parent,mesh,x=0,y=0,z=0,ry=0,scale=1){
  parent.add(mesh);mesh.position.set(x,y,z);mesh.rotation.y=ry;mesh.scale.setScalar(scale);return mesh
}
const tags=new Map()
export function sign(text,w,h,bg='#133c43',fg='#ffdf96',font='serif'){
  const key=[text,w,h,bg,fg,font].join('|')
  if(!tags.has(key)){
    const cv=document.createElement('canvas'),ratio=w/h
    cv.width=Math.min(1536,Math.round(224*ratio));cv.height=Math.round(cv.width/ratio)
    const x=cv.getContext('2d'),a=cv.width,b=cv.height
    const render=()=>{
      x.fillStyle=bg;x.fillRect(0,0,a,b);x.lineWidth=b*.022;x.strokeStyle=fg;x.strokeRect(b*.058,b*.058,a-b*.116,b*.116)
      x.font='900 '+b*.65+'px '+(font==='serif'?'KitchenSong, STSong, SimSun, serif':'KitchenText, "Microsoft YaHei", sans-serif')
      x.textAlign='center';x.textBaseline='middle';x.fillStyle=fg;x.fillText(text,a/2,b*.54,a-b*.24)
    }
    render()
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    if(document.fonts.status==='loading')document.fonts.ready.then(()=>{render();map.needsUpdate=true})
    tags.set(key,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map})))
  }
  return tags.get(key).clone()
}
export function world({sky=0x236478,haze=0xfdb989,near=12,far=45,ambient=1.86,light=1.8,sun=0xffe5c4,bounce=0x97deef,range=13,shadows=true}={}){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.05,130)
  scene.fog=new T.Fog(haze,near,far);scene.background=new T.Color(sky)
  const key=new T.DirectionalLight(sun,light)
  key.castShadow=shadows;key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:.1,far:66})
  key.shadow.normalBias=.024;key.shadow.bias=-.0003
  const rim=new T.DirectionalLight(bounce,1.15);rim.position.set(6,5,-7)
  scene.add(new T.HemisphereLight(0xfff5e6,bounce,ambient),rim,key,key.target)
  function aim(x,z){key.position.set(x-7,14,z+6);key.target.position.set(x,0,z)}
  aim(0,0)
  return {scene,camera,aim}
}
export function blob(w,d){
  const geom=cache('blob',()=>new T.CircleGeometry(1,24))
  const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({color:0x091925,transparent:true,depthWrite:false,opacity:.33}))
  mesh.rotation.x=-rad;mesh.scale.set(w,d,1);return mesh
}
export function ticket(){
  const m=make(({box,ring,cyl})=>{
    box(0,0,0,.57,.8,.081,0xffc540);box(0,0,.046,.48,.71,.02,0xfff1a3)
    for(let i of [-1,1]){
      box(0,i*.28,.065,.38,.029,.019,0xe35412)
      for(let a=-2;a<3;a++)box(.106*a,i*.41,0,.06,.07,.06,0xffbd31)
    }
    cyl(0,0,.065,.164,.024,0xeb3f21,12,1,0,0,rad)
    box(0,0,.087,.14,.14,.018,0xffec84,PI*.25)
    ring(0,0,-.02,.546,.018,0xffda37,0)
  },false)
  return m
}
export function lantern(b,x,y,z,size=1,drop=1.645){
  const {box,ell,cyl,ring}=b
  b.at(x,y,z,0,()=>{
    cyl(0,(.291+drop)*.5,0,.021,drop-.291,0x5f332b,6)
    ell(0,0,0,.48,.51,.48,0xff4621,0,0,0,12)
    for(let k of [-1,1]){
      cyl(0,.47*k,0,.184,.12,0x4e2326,12)
      ring(0,.36*k,0,.334,.022,0xffbc46)
      ring(0,.482*k,0,.186,.019,0xffcc55)
    }
    cyl(0,-.71,0,.065,.34,0xef3417,8,.66)
    box(0,-.576,0,.128,.06,.122,0xffbb34)
  },size)
}
export function windowFrame(b,x,y,z,r,glass=0xffb877){
  b.cyl(x,y,z,r,.12,glass,48,1,0,0,rad)
  b.ring(x,y,z+.09,r,.117,0x662a26,0,0,0,48)
  b.ring(x,y,z+.17,r,.038,0xffbd67,0,0,0,48)
  for(let k of [-.75,-.57,.57,.75]){
    const h=2*r*Math.sqrt(1-k*k)
    b.box(x+r*k,y,z+.12,.058,h,.06,0x8a4736)
    b.box(x,y+r*k,z+.12,h,.058,.06,0x8a4736)
  }
}
export function cartArt(withDishes=false){
  const P=palette
  return make(b=>{
    for(const s of [-1,1])for(const t of [-1,1]){
      const x=s*.708,z=t*.76
      b.cyl(x,.83,z,.052,1.084,P.brass,10);b.ell(x,1.4,z,.084,.092,.084,P.honey)
      b.cyl(x,.21,z,.205,.122,P.ink,12,1,rad);b.cyl(x+s*.063,.21,z,.105,.038,P.brass,12,1,rad)
      b.box(x,.352,z,.16,.19,.147,P.jade)
    }
    for(const y of [.42,1.09]){
      b.box(0,y,0,1.54,.139,1.75,P.ink)
      b.box(0,y+.04,0,1.57,.072,1.78,P.honey)
      b.box(0,y+.087,0,1.44,.063,1.66,P.jade)
    }
    for(const s of [-1,1]){
      b.rod(-.71,1.41,s*.76,.71,1.41,s*.76,.053,P.brass)
      b.box(0,.779,s*.82,1.39,.503,.038,P.jade)
      b.box(0,.779,s*.85,.29,.29,.04,P.honey,PI*.25)
      b.box(0,.779,s*.883,.16,.16,.03,P.fire,PI*.25)
    }
    if(withDishes){
      b.cyl(0,1.24,0,.64,.135,P.ivory,24,1.09)
      b.ell(0,1.305,0,.609,.57,.609,0xa6c6cb)
      b.ring(0,1.344,0,.612,.037,0xffdeb4)
      b.ell(0,1.904,0,.104,.11,.104,P.honey)
    }
  })
}
