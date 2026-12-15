import * as T from '../vendor/three.module.min.js'
import {group,make,place,palette as P,rad} from './art.js'
import {contact} from './kitchen-splash.js'

const {sin,cos,max,min,hypot,atan2,PI}=Math
const yellow=0xffc732,water=0x5bdbde,porcelain=0xfff8dc
const ease=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
// The sinks are tiny, real islands in the night shift. Leave a lane past
// each one, even if a player lands at the limit of the big jump.
export const sites=[[2.12,3.59],[4.05,4.756],[7.231,3.778]]
const range=1.382
export function dishBook(){
 const entries=sites.map(([x,z],i)=>({i,x,z,block:[x-.249,x+.249,z-.249,z+.249,.806]}))
 const reset=()=>{for(const e of entries)Object.assign(e,{at:null,alert:false})}
 reset()
 return {
   entries,reset,
   get done(){return entries.filter(e=>e.at!==null).length},
   nearest(p){
     let best=null,d=Infinity
     for(const e of entries)if(e.at===null){
       const l=distance(e,p)
       if(l<d){best=e;d=l}
     }
     return best
   },
   target(p){
     const e=this.nearest(p)
     return e&&p.y<.68&&distance(e,p)<=range?e:null
   },
   flight(t){
     let last
     for(const e of entries)if(e.at!==null&&t-e.at<1.4&&(!last||e.at>last.at))last=e
     return last
   },
   drown(e,t,p){e.at=t;e.dir=atan2(p.x-e.x,p.z-e.z)},
   tick(t,quack){
     for(const e of entries)if(e.at!==null&&!e.alert&&t>=e.at+contact){
       e.alert=true;quack(e)
     }
   }
 }
}
// Three identical spring-loaded dish tubs. Only the hat gives the bath toy away.
export function dishTubs(scene,book){
 const root=group(scene)
 const tub=make(({cyl,ring,ell,box})=>{
   cyl(0,.085,0,.204,.14,P.red,24,1.124)
   ring(0,.022,0,.196,.018,P.deep)
   ring(0,.157,0,.228,.017,P.fire)
   ring(0,.172,0,.222,.009,P.milk)
   cyl(0,.166,0,.211,.012,water,28)
   for(const s of [-1,1]){
     box(s*.217,.133,0,.088,.031,.12,P.red)
     for(let j=0;j<3;j++){
       const a=s*(j+.65)
       ell(.196*cos(a),.173,.196*sin(a),.027,.021,.022,porcelain)
     }
   }
 })
 // A thin, hollow porcelain profile. The ring of each plate clears its
 // neighbour when the sprung rack compresses below the waterline.
 function plate(color){
   const shape=[[.001,0],[.117,0],[.161,.038],[.171,.043],[.172,.049],
     [.168,.051],[.157,.045],[.114,.007],[.001,.007]]
   const g=new T.LatheGeometry(shape.map(v=>new T.Vector2(...v)),28).toNonIndexed()
   const c=[],tint=new T.Color(),pts=g.attributes.position
   for(let i=0;i<pts.count;i+=3){
     const line=pts.getY(i)+pts.getY(i+1)+pts.getY(i+2)
     tint.set(line>.131&&line<.147?color:porcelain)
     for(let j=0;j<3;j++)tint.toArray(c,c.length)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   const m=new T.Mesh(g,tub.material)
   m.receiveShadow=m.castShadow=true
   return m
 }
 const stack=[plate(P.jade),plate(P.red)]
 const body=make(({ell})=>{
   ell(0,.112,0,.15,.103,.142,yellow)
   ell(0,.239,.054,.126,.124,.116,yellow)
   ell(0,.143,-.111,.081,.048,.084,yellow,.0,.0,.43)
   for(let s of [-1,1]){
     ell(.134*s,.124,-.001,.036,.055,.081,0xfca829,0,0,.31)
     ell(.073*s,.267,.14,.018,.022,.018,P.deep)
     ell(.077*s,.274,.154,.005,.007,.005,porcelain)
   }
   ell(0,.218,.179,.074,.022,.057,0xf14a18)
 })
 const bill=make(({ell})=>ell(0,-.012,.037,.066,.017,.052,P.fire))
 const hats=[
   make(({cyl,ring})=>{
     cyl(0,.043,0,.088,.086,porcelain,18,.64)
     ring(0,.016,0,.081,.006,P.jade)
     ring(0,.089,0,.052,.006,P.jade)
     ring(.08,.044,0,.028,.01,porcelain,0)
   }),
   make(({ell,cyl})=>{
     cyl(0,.024,0,.119,.039,P.honey,20,.91)
     cyl(0,.045,0,.11,.006,porcelain,20)
     ell(0,.056,0,.078,.051,.078,P.saffron)
     ell(.036,.111,0,.064,.014,.032,P.leaf,.51)
   }),
   make(({cyl,ell})=>{
     cyl(0,.043,0,.079,.084,porcelain,16)
     cyl(0,.021,0,.081,.013,P.fire)
     for(let i=0;i<4;i++)ell(.057*sin(i*rad),.104,.057*cos(i*rad),.061,.058,.063,porcelain)
   })
 ]
 const foam=make(({ell})=>{
   for(let i=0;i<9;i++){
     const a=2*PI*i/9
     ell(.211*sin(a),0,.211*cos(a),.042,.035,.04,i%2?water:porcelain)
   }
 })
 const models=book.entries.map(e=>{
   const base=group(root,e.x,0,e.z),wobble=group(base,0,.17,0)
   place(base,tub.clone())
   const plates=Array.from({length:6},(_,i)=>place(wobble,stack[+(i===4)].clone()))
   const duck=group(base);place(duck,body.clone())
   const mouth=place(duck,bill.clone(),0,.20,.142)
   const hat=place(base,hats[e.i])
   const suds=place(base,foam.clone())
   return {e,wobble,plates,duck,mouth,hat,suds}
 })
 root.traverse(m=>{if(m.isMesh)m.layers.enable(1)})
 function draw(t,p,reduce){
   for(const {e,wobble,plates,duck,mouth,hat,suds} of models){
     const u=e.at===null?-1:t-e.at-contact,age=max(0,u)
     const ready=book.target(p)===e
     const tip=reduce?0:(ready?.121:.044)*sin((ready?10:5)*t+e.i*1.9)
     wobble.rotation.z=tip*(1-ease((u+.188)/.188))-(reduce?0:.294*sin(age*18)*(1-ease(age/.269)))
     const sink=ease((u-.034)/.247)
     // The little stand folds from the bottom up. Even when fully nested
     // the top plate fits inside the tub, above its floor.
     for(let i=0;i<plates.length;i++){
       const k=ease((u-.014-i*.008)/.232)
       plates[i].visible=k<1
       plates[i].position.y=.047*i-(.135+.033*i)*k
     }
     const h=max(0,1-(age/.728*2-1)**2)
     const a=max(0,min(1,(age-.219)/.476))
     const jump=4*a*(1-a)
     const f=ease((age-.226)/.148)
     const bob=(reduce?0:.012)*sin(age*6.8)
     duck.visible=f>0
     duck.scale.setScalar(f)
     duck.position.y=.146+.269*jump+bob
     duck.rotation.y=e.dir??0
     duck.rotation.z=(reduce?0:.18)*sin(age*15)*jump
     const call=max(0,1-Math.abs(age-.605)*9,1-Math.abs(age-.813)*10)
     mouth.rotation.x=call*.96
     const rest=ease((age-.673)/.061)
     const yaw=duck.rotation.y
     hat.position.set(.047*sin(yaw)*rest-.29*sin(wobble.rotation.z)*(1-sink),
       .46+.561*h+.044*ease(age/.73)+rest*bob,.047*cos(yaw)*rest)
     hat.rotation.set(-.122*rest,yaw,tip*(1-sink)+.73*h-.199*rest)
     suds.visible=age>.06&&age<.53
     const k=ease((age-.06)/.47)
     suds.position.y=.17+.274*4*k*(1-k)
     suds.scale.set(1+k*.485,1-k,1+k*.485)
   }
 }
 return {root,draw}
}
