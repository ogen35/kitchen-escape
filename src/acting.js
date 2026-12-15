import {group,place,make} from './art.js'
const {sin,cos,PI,max,min}=Math
// Small white marks in the plane of the action, like a pause in a comic strip.
export function actionMarks(parent,n=5,tint=0xfff8df){
  const g=group(parent)
  const shape=make(({cyl})=>cyl(0,.5,0,.079,1,tint,5,.09),false)
  shape.material=shape.material.clone()
  shape.material.fog=false
  const keys=[]
  for(let i=0;i<n;i++)keys.push(place(g,shape.clone()))
  return (x,y,z,camera,phase,r=.55,start=-1.3,span=2.6)=>{
    g.visible=phase>0&&phase<1
    if(!g.visible)return
    g.position.set(x,y,z)
    g.quaternion.copy(camera.quaternion)
    for(const [i,m] of keys.entries()){
      const a=start+span*i/(n-1)
      const h=r*(.69+phase*.638)
      const size=r*(.369+.27*(i%2))*sin(PI*phase)
      m.position.set(h*sin(a),h*cos(a),0)
      m.rotation.z=-a
      m.scale.setScalar(size)
    }
  }
}

export function dust(parent,tint=0xfff8df){
  const g=group(parent)
  const mark=make(({ell})=>ell(0,0,0,.109,.046,.048,tint,0,0,0,7),false)
  for(let i=0;i<6;i++)place(g,mark.clone())
  return (x,y,z,t,across=1,radius=1)=>{
    g.visible=t>0&&t<1
    if(!g.visible)return
    g.position.set(x,y,z)
    for(const [i,m] of g.children.entries()){
      const k=i%2===0?1:-1,h=(i>>1)*.423
      m.position.set(k*radius*across*(.142+t*(.682+h)),radius*(.041+sin(PI*t)*(.051+.162*h)),radius*(t*h+.268))
      m.scale.setScalar(max(.01,(1-t*t)*radius*(1+h)))
      m.rotation.z=k*(.12+h)
    }
  }
}
// Three gently rippling streamers appear just outside the active lane at speed.
export function ribbons(parent){
  const rail=make(({box})=>box(0,0,0,.042,.038,1,0xffefc2),false)
  const trails=Array.from({length:6},()=>place(parent,rail.clone()))
  return (x,y,z,t,amount)=>{
    for(const [i,m] of trails.entries()){
      m.visible=amount>.04
      if(!m.visible)continue
      const a=(t*2.224+.347*i)%1
      m.position.set(x+(i%2?1:-1)*(1.18+.305*(i%3)),y+.29+(i%3)*.284,z+.13+a*2.35)
      m.scale.set(amount,amount,(.23+1.22*sin(PI*a))*amount)
    }
  }
}
