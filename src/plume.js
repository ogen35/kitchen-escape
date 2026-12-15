import * as T from '../vendor/three.module.min.js'
import {make,place} from './art.js'
import {actionMarks} from './acting.js'

const sat=x=>Math.max(0,Math.min(1,x))
const ease=x=>(x=sat(x),x*x*(3-2*x))
// A loose pinfeather is carried across the open pass by the bird's updraft.
// Keep the point of contact in the nose's local frame through the recoil.
export function tickle(cook,head,p){
 const feather=place(cook,make(({ell,rod})=>{
   ell(-.054,.047,0,.286,.124,.048,0xfffbde,.26,0,0,9)
   ell(-.089,.133,0,.131,.079,.036,0xfff9df,-.162,0,0,8)
   rod(-.224,.052,.03,.168,.001,.043,.011,0xe9b06d)
   rod(.157,.002,.045,.314,-.039,.022,.018,0xffeed1)
 },false))
 feather.name='pinfeather'
 const puff=actionMarks(cook,3)
 const start=new T.Vector3(),nose=new T.Vector3(),dir=new T.Vector3()
 let launched=false
 return (age,pass,camera)=>{
   if(age<0)launched=false
   const flap=age+.008,u=sat(flap/.254),v=sat(pass/.304)
   feather.visible=flap>0&&age>=0&&v<1
   if(!feather.visible){puff(0,0,0,camera,0);return}
   if(!launched){
     start.set(p.x+.473,p.y+.713,-.074)
     cook.worldToLocal(start)
     launched=true
   }
   nose.set(0,.446,.586)
   cook.worldToLocal(head.localToWorld(nose))
   const turn=Math.sin(Math.PI*u)
   feather.position.lerpVectors(start,nose,u)
   feather.position.x+=.441*turn-.278*u-1.82*v
   feather.position.y+=.496*turn+.115*u+.567*v+.158*Math.sin(Math.PI*v)
   feather.position.z+=.149*u+.316*v
   feather.rotation.z=-.62-.683*turn+.231*Math.sin(age*37)-3.79*v
   feather.scale.setScalar(ease(flap/.056)*(1-.64*v)*1.32)
   dir.copy(nose)
   puff(dir.x-.023,dir.y+.161,dir.z+.731,camera,pass/.219,.82,-1.767,1.126)
 }
}
