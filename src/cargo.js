// The grid commits on keydown. Each crate keeps moving on its own clock so
// that the porter can already be walking away as the ice carries the load.
const {min,max,abs}=Math
const clamp=t=>max(0,min(1,t))
export const ease=t=>{const u=clamp(t);return u*u*(3-2*u)}
const grid=(map,i)=>[i%map.w,Math.floor(i/map.w)]
const mix=([x,z],[u,v],k)=>[x+(u-x)*k,z+(v-z)*k]
export const stampDelay=.058,lightDelay=.158,bellDelay=.217

// Integral of a trapezoidal velocity profile. A hard start, a constant
// speed across the polished tiles, then a brake on the raised scale.
function skate(t,span){
  const a=.107,b=.086,v=1/(span-(a+b)*.5)
  if(t<=0)return 0
  if(t<a)return t*t*v/(2*a)
  if(t<span-b)return (t-a*.5)*v
  if(t<span)return 1-(span-t)**2*v/(2*b)
  return 1
}
function shoved(k){
  return .038*ease(k/.31)+.962*ease((k-.243)/.712)
}
function progress(m,t){
  const k=(t-m.start)/m.span
  if(m.ice)return skate(t-m.start,m.span)
  if(m.kind==='push'||m.kind==='pull')return shoved(k)
  return ease(k)
}
function position(m,t){
  return mix(m.from,m.to,progress(m,t))
}

export class Cargo{
  constructor(map){
    this.map=map
    this.loads=map.start.boxes.map(()=>null)
    this.actor=null
    this.openAt=Infinity
    this.strikeAt=Infinity
    this.last=null
  }
  crate(i,id,t){
    const m=this.loads[i]
    return m&&m.id===id?position(m,t):grid(this.map,id)
  }
  crab(p){
    const a=this.actor
    if(!a||a.id!==p.q.at)return grid(this.map,p.q.at)
    if(a.ice){
      // Keep both claws planted until the crate has travelled the first
      // half tile. The crab runs out of reach, then digs its feet in.
      const k=progress(a,p.clock)*a.distance
      const u=clamp((k-.46)/1.08)
      return mix(a.from,a.to,k<=.46?k:.46+1.08*u*(1-u*.5))
    }
    return position(a,p.clock)
  }
  record(p,kind,loaded){
    const {clock:start,duration,old,q,map}=p
    const i=q.boxes.findIndex((v,j)=>v!==old.boxes[j])
    const a=this.actor
    const from=a&&a.id===old.at?this.crab({clock:start,q:old}):grid(map,old.at)
    this.actor={from,to:grid(map,q.at),id:q.at,start,kind,span:duration}
    if(i<0)return
    const id=q.boxes[i],to=grid(map,id),prev=old.boxes[i]
    const origin=this.crate(i,prev,start)
    const d=abs(id-prev),distance=d>=map.w?d/map.w:d
    const ice=kind==='push'&&distance>1
    const span=ice?.26+.038*(distance-2):duration
    if(ice)Object.assign(this.actor,{span,distance,ice})
    const on=map.scales.includes(id),at=start+span
    // The leading edge bears on the plate before the centre comes to rest.
    const strike=at-(ice?.089:.031)
    this.loads[i]=this.last={id,start,from:origin,to,kind,span,ice,on,at,strike}
    this.openAt=loaded?at:Infinity
    this.strikeAt=loaded?strike:Infinity
  }
  age(i,id,t){
    const m=this.loads[i]
    return m&&m.id===id?t-m.at:Infinity
  }
  sound(p,dt){
    const now=p.clock,hit=when=>now>=when&&now-dt<when
    for(const m of this.loads){
      if(!m||m.kind==='undo')continue
      if(hit(m.start+.063)&&m.kind==='push')p.io.sound(m.ice?'oilSlide':'slam',.31)
      if(m.on&&hit(m.at))p.io.sound('pan',this.openAt===m.at?81:74)
    }
    if(hit(this.openAt+bellDelay))p.io.sound('cart6',.74)
    if(hit(this.openAt+.838))p.io.sound('flop',.56)
  }
}
