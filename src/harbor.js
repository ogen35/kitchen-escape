import {make,place,sign,blob,rad,palette as P} from './art.js'
import {marketGulls} from './marketGulls.js'
import {shiftTitles} from './claws.js'
import {enamel} from './light.js'
import {buoy,nickel,crate} from './props.js'
import * as T from '../vendor/three.module.min.js'
const {sin,cos,PI}=Math

export function fishingBoat(){
  return make(b=>{
    const {box,ell,cyl,rod}=b
    for(let j=0;j<3;j++){
      ell(0,.253*j,0,1.44+j*.14,.429,3.826+j*.243,[0x103b53,0xcd311d,0xf7e4a6][j],0,0,0,16)
    }
    ell(0,.651,0,1.56,.329,4.158,0x3a716d,0,0,0,16)
    box(0,1.253,-.705,1.945,.942,2.366,0xffb342)
    box(0,1.977,-.981,1.882,.652,1.828,0xfffae1)
    for(let k of [-1,1]){
      box(k*.956,1.959,-.975,.065,.407,1.553,0x162f3b)
      box(k*.984,1.982,-.965,.072,.515,.076,P.honey)
      for(let j=-2;j<3;j++){
        cyl(k*1.178,1.084,j*1.072,.044,.407,nickel,7)
        if(j%2)b.ring(1.635*k,.646,j*1.641,.336,.132,0x0b2734,0,rad,0,12)
      }
      rod(k*1.178,1.295,-2.224,k*1.178,1.295,2.227,.039,nickel)
    }
    box(0,1.975,-.054,1.681,.37,.068,0x153b45)
    box(0,2.346,-.964,2.316,.157,2.122,P.red)
    box(0,2.43,-.964,2.393,.043,2.159,P.honey)
    cyl(0,2.897,-.96,.067,.879,0x2a495b)
    cyl(0,3.172,-.96,.129,.242,0xf1451e)
    for(let i of [-1,1])b.at(i*.439,.959,1.108,rad,()=>crate(b,0,0,0),.878)
    buoy(b,0,1.374,.571)
    rod(0,1,-2.749,0,4.625,-2.749,.047,nickel)
    rod(0,4.625,-2.749,0,1.156,2.474,.019,0x232f34)
    for(let j=0;j<6;j++)box(.02,4.247-j*.384,-2.5+j*.61,.052,.275,.469,j%2?0xffbd56:P.fire,0,0,.61)
  })
}
// Quiet water around the puzzle. A skiff slides along one edge of the
// landing, while two gulls wait for the shutters to open.
function marketSkiff(scene){
  const hull=place(scene,make(({ell,box,rod,cyl})=>{
    for(const [h,r,d,c] of [[.06,1.346,3.542,0x762d24],[.191,1.371,3.669,0xd5783c],[.297,1.418,3.746,0xf6bb6c],[.377,1.31,3.527,0x64463a]]){
      ell(0,h,0,r,.149,d,c,0,0,0,18)
    }
    for(let s of [-1,1]){
      box(0,.559,1.346*s,2.391,.091,.412,0xbc7044)
      rod(.99*s,.452,.125,.919*s,1.258,.125,.064,P.wood)
      rod(.843*s,.445,-1.826,.783*s,1.261,-1.826,.066,P.wood)
    }
    box(0,1.323,-.894,2.371,.179,2.491,0x9c4938)
    for(let s of [-1,1]){
      box(s*.94,1.428,-.894,.226,.051,2.411,0xe8a65d)
      box(s*.363,.653,-.023,.534,.318,.674,0xb9793c)
    }
    cyl(0,.888,1.391,.374,.603,0x317d79,12,.886)
    ell(0,1.331,1.431,.253,.318,.264,0xf0aa66)
    cyl(0,1.724,1.43,.675,.48,0xffb64b,14,.06)
    cyl(0,1.512,1.43,.701,.068,0xf7d690,14)
    rod(-.196,1.144,1.318,-.479,.921,1.764,.115,0x328073)
    rod(.214,1.144,1.318,.491,.953,1.758,.114,0x328073)
    ell(-.5,.929,1.744,.138,.146,.154,0xed9d63)
    ell(.495,.96,1.714,.153,.148,.148,0xed9d63)
  }))
  const oar=place(hull,make(({rod,ell})=>{
    rod(-1.891,-.973,.44,.792,.117,-.067,.061,0xbd753b)
    ell(-1.886,-.943,.445,.558,.093,.165,0xe4ad65,.372,.183)
  }),-.231,.859,1.746)
  const shadow=blob(1.638,3.92)
  shadow.material.opacity=.216
  scene.add(shadow)
  const wake=place(hull,make(({ell})=>{
    for(let s of [-1,1]){
      ell(.594*s,.004,-3.09,.842,.021,.171,0x63a095,s*.023,-s*.466)
      ell(.872*s,.008,-3.629,.738,.024,.082,0x498888,s*.022,-s*.386)
    }
  },false))
  return (t,point)=>{
    const side=point%2?-1:1,phase=sin(t*2.842)
    hull.position.set(side*9.112,-.925,-.717+.943*sin(t*.335+point))
    hull.rotation.set(.027*cos(t*1.85),.254+(side>0?0:PI),.053*sin(t*1.554))
    shadow.position.set(hull.position.x+.136,-1.112,hull.position.z+.075)
    shadow.rotation.z=hull.rotation.y
    oar.rotation.y=.439*phase
    oar.rotation.z=-.124*cos(t*2.842)
    wake.position.y=-.123+.023*phase
  }
}
export function makeHarbor(scene,night=false){
  const boat=marketSkiff(scene),pier=marketGulls(scene,night)
  const water=place(scene,make(({box})=>box(0,-1.205,0,64,.134,64,0xffffff)))
  water.userData.matte=true
  water.material=water.material.clone()
  enamel(water.material)
  const colours=(night?[0x234963,0x1a425c,0x193852,0x233d62,0x20445e]:
    [0x367f83,0x317680,0x31707c,0x2b6475,0x295b73]).map(c=>new T.Color(c))
  const port=place(scene,make(({box,cyl,rod})=>{
    box(0,-.628,-.123,20.182,1.216,2.959,night?0x293451:0x425a5a)
    box(0,.025,-.126,20.226,.119,2.948,night?0x4d617c:0x78978d)
    for(let s of [-1,1]){
      cyl(s*8.53,.346,.873,.247,1.983,P.ink,12)
      rod(s*8.526,.726,.841,s*6.168,.574,2.287,.056,0xc09b67)
    }
  }))
  const stall=make(({box})=>{
    box(0,.561,0,6.36,1.088,1.994,night?0x1d354e:0x1c5760)
    box(0,1.108,0,6.459,.133,2.156,night?0xffca72:0xca8647)
    box(0,1.462,-.522,6.511,.21,1.399,night?0x603247:0x973d30)
    for(let k=-1;k<=1;k++){
      box(k*1.933,1.517,-.525,.977,.144,1.377,night?0xb58172:0xdfb47b)
      box(k*1.933,1.277,.207,.979,.316,.093,night?0xefad64:0xdbaa72)
    }
  })
  const berth=place(port,stall.clone(),-4.46)
  const market=place(port,stall,4.46)
  const labels=(night?shiftTitles:['卸 货','冷 藏','过 秤','滑 道','上 船']).map(label=>place(port,
    sign(label,night?2.868:2.322,.766,night?'#293455':'#173f4c',night?'#ffdf9f':'#d1e3c8'),-4.18,1.531,1.111))
  const name=place(port,sign('金 海 渔 市',3.574,.866,night?'#692f39':'#783126','#ffda89'),4.172,1.546,1.136)
  for(const m of [...labels,name])m.rotation.x=-.841
  return (t,point,menu,reduced,map,cargo,clock)=>{
    const phase=reduced?0:t
    water.material.color.copy(colours[point])
    boat(phase,point)
    pier(phase,point,clock,cargo,reduced)
    port.position.z=-map.h*.72-1.841
    // Leave a gap above the gate, including the left exit of the last shift.
    berth.position.x=map.exit<4?-1.214:-4.46
    berth.scale.x=map.exit<4?.659:1
    market.position.x=name.position.x=map.exit>4?1.214:4.46
    market.scale.x=map.exit>4?.659:1
    labels.forEach((m,i)=>{m.visible=point===i;m.position.x=berth.position.x})
  }
}
