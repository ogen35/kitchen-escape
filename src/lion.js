import {group,make,place,palette as P,rad,blob} from './art.js'
import {paradeTime} from './ferry.js'
const {sin,cos,min,max,PI}=Math
const smooth=x=>{const u=min(1,max(0,x));return u*u*(3-2*u)}

// A southern festival lantern. The paper head is carried by two silk ties.
// The expressive parts are separate rigid pieces, each rotating at its pin.
function makeParts(){
 const silk=0xdb381c,gold=0xffbc38,ivory=0xffefc8,black=0x1d2028,cheek=0x892033
 const face=make(({ell,box,cyl,ring})=>{
  ell(0,.03,0,1.064,.813,.745,cheek)
  ell(0,.15,.088,1.089,.829,.706,silk)
  for(const k of [-1,1]){
    ell(.74*k,-.234,.547,.28,.293,.234,silk)
    ring(.743*k,-.238,.781,.164,.028,ivory,0,0,0,12)
    ell(k*.33,-.323,.817,.371,.194,.194,ivory,-k*.198)
    ell(k*.147,-.186,.948,.172,.104,.154,black,k*.088)
    box(k*.367,-.49,.824,.17,.21,.172,ivory,-k*.23)
  }
  cyl(0,.81,.453,.256,.158,cheek,10,1,0,0,rad)
  cyl(0,.81,.545,.193,.083,gold,10,1,0,0,rad)
  box(0,.81,.594,.167,.167,.034,silk,PI/4)
  ell(0,1.049,.134,.13,.25,.135,gold)
 })
 const eye=make(({ell})=>{
   ell(0,0,0,.552,.545,.276,ivory)
   ell(0,.015,.164,.452,.432,.185,black)
   ell(0,.02,.258,.361,.354,.146,gold)
   ell(-.055,.035,.301,.255,.29,.156,black)
 })
 const glint=make(({ell})=>ell(0,0,0,.085,.094,.041,ivory))
 const lash=make(({rod})=>{
   for(let i=-2;i<2;i++)
     rod(i*.193,i*i*.039,0,(i+1)*.193,(i+1)**2*.039,0,.058,black)
 })
 const ear=make(({ell})=>{
   ell(.247,.078,0,.354,.266,.148,silk,.36)
   ell(.256,.074,.077,.248,.179,.113,gold,.36)
 })
 const brow=make(({ell})=>{
   ell(0,0,0,.581,.147,.16,ivory,.183)
   ell(.41,.075,.018,.15,.148,.139,ivory)
   ell(-.447,-.077,.027,.122,.11,.128,ivory)
 })
 const mouth=make(({ell,rod,box})=>{
   ell(0,-.173,.379,.731,.117,.519,cheek)
   ell(0,-.18,.784,.703,.158,.21,silk)
   for(let j=-4;j<=4;j++)box(j*.126,-.069,.833,.125,.155,.088,ivory)
   ell(0,-.235,.801,.673,.058,.217,gold)
 })
 const fringe=make(({rod})=>{
   for(let j=-4;j<=4;j++)
     rod(j*.122,0,0,j*.146,-.525+.047*Math.abs(j),-.032,.048,ivory)
 })
 const stand=make(({box,rod})=>{
  for(const s of [-1,1]){
    rod(6.49*s,.023,0,6.49*s,8.67,0,.136,0x92362a)
    box(6.49*s,.419,0,.39,.8,.512,P.ink)
    box(6.49*s,.843,0,.417,.128,.564,P.honey)
    rod(6.49*s,6.63,0,4.68*s,8.44,0,.11,P.brass)
  }
  rod(-6.67,8.48,0,6.67,8.48,0,.106,0x973526)
  rod(-6.67,8.623,0,6.67,8.623,0,.052,P.honey)
 })
 const ribbon=make(({box})=>box(0,.5,0,.065,1,.062,gold))
 const confetti=Array.from([ivory,gold,0xff5626,P.leaf],color=>make(({box})=>box(0,0,0,.177,.081,.037,color),false))
 return {face,ear,eye,glint,lash,brow,mouth,fringe,stand,ribbon,confetti}
}
export function lionGates(scene){
 const parts=makeParts()
 return o=>{
   const m=group(scene,0,0,-o.s),head=place(m,parts.face.clone())
   m.name='lion-arch';m.userData.row=o.s
   head.name='wake-lion'
   const shade=place(m,blob(1.056,.842),0,.071)
   const jaw=place(head,parts.mouth.clone(),0,-.42,.028)
   const fringe=place(jaw,parts.fringe.clone(),0,-.269,.794)
   const axis=head.position.clone().set(0,1,0),tie=axis.clone()
   const partsOnFace=[-1,1].map(k=>{
     const ear=place(head,parts.ear.clone(),k*.906,.448,-.082)
     const cord=place(m,parts.ribbon.clone())
     const eye=place(head,parts.eye.clone(),k*.531,.219,.504)
     const lash=place(head,parts.lash.clone(),k*.531,.117,.941)
     place(eye,parts.glint.clone(),-.055-.091*k,.143,.446)
     const brow=place(head,parts.brow.clone(),k*.524,.632,.671)
     ear.scale.x=eye.scale.x=brow.scale.x=k
     ear.name='lion-ear';eye.name='lion-eye'
     return {k,ear,brow,eye,lash,cord}
   })
   place(m,parts.stand.clone())
   const pieces=Array.from({length:18},(_,i)=>place(m,parts.confetti[i%4].clone()))
   function wake(p,reduced,photo){
     const d=o.s-p.s
     m.visible=!photo&&d<57&&d>-11
     if(!m.visible)return
     const elapsed=paradeTime(o,p.clock),first=o.first||1
     const t=p.clock,amplitude=reduced?0:1
     const beat=(start,duration)=>sin(PI*smooth((elapsed-start)/duration))
     // Hear the bell on one side, peek with one eye, gather the weight of
     // the head, then spring up. The jaw and the loose fringe follow late.
     const cock=beat(.018,.352),dip=beat(.094,.26)
     const up=smooth((elapsed-.223)/.369),look=smooth((elapsed-.088)/.259)
     const bounce=beat(.414,.389)-.36*beat(.767,.327)
     const pass=smooth((4.86-d)/6.639)
     const grin=beat(.207,.441)+.69*beat(.75,.305)
     const sleepy=sin(t*3.61+o.s)*(1-look)
     head.rotation.y=amplitude*(.09*p.x+.204*first*cock)*(1-pass)
     head.rotation.z=amplitude*(.063*sleepy-first*(.367*cock-.186*bounce))
     head.position.x=amplitude*(.174*cock-.128*bounce)*first
     head.position.y=1.891+(3.673+1.844*pass)*up+amplitude*(.062*sleepy-.377*dip+.686*bounce)
     head.rotation.x=amplitude*(-.049+.051*sleepy+.154*dip-.453*beat(.208,.365))+.279*up+.14*pass
     jaw.rotation.x=.037+.181*look+amplitude*(.064*sleepy+.527*grin)
     fringe.rotation.x=-jaw.rotation.x+.111+amplitude*(.738*beat(.245,.383)-.457*beat(.56,.29))
     fringe.rotation.z=amplitude*first*(-.315*beat(.155,.302)+.193*beat(.427,.469))
     shade.material.opacity=.35-.185*up
     for(const {k,ear,brow,eye,lash,cord} of partsOnFace){
       const lead=k===first,delay=lead?0:.132
       const perk=beat(.006+delay,.271)
       const awake=smooth((elapsed-.06-delay)/.126)
       const wink=lead?beat(.803,.221):0
       eye.scale.y=.104+.896*awake-.81*wink*amplitude
       eye.visible=eye.scale.y>.253;lash.visible=!eye.visible
       brow.position.y=.391+.382*awake+amplitude*(.094*perk+.083*bounce-.203*wink)
       brow.rotation.z=k*(-.368+.188*awake+.188*perk*amplitude)
       ear.rotation.z=k*(-.782+.995*awake+amplitude*(.875*perk-.581*dip+.458*bounce+.06*sleepy))
       cord.position.set(.418*k,.693,0).applyQuaternion(head.quaternion).add(head.position)
       tie.set(.46*k,8.48,0).sub(cord.position)
       cord.scale.y=tie.length();cord.quaternion.setFromUnitVectors(axis,tie.normalize())
     }
     for(let i=0;i<pieces.length;i++){
       const bit=pieces[i],s=i%2?-1:1,u=elapsed-.348-.019*(i%5)
       bit.visible=!!o.tempo&&!reduced&&u>0&&u<1.156
       if(bit.visible){
         bit.position.set(s*(.461+(1.16+2.1*((i*13)%11)/11)*u),2.519+(2.43+3.19*(i%7)/7)*u-5.863*u*u,.98+u*(.37+1.48*(i%6)/6))
         bit.rotation.set(i+u*8.45,i*37+u*6.27,u*4.34)
         bit.scale.setScalar(1-smooth((u-.718)/.42))
       }
     }
   }
   return {m,wake}
 }
}

