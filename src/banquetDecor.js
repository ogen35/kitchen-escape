import * as T from '../vendor/three.module.min.js'
import {group,make,place,rad,sign,lantern,palette as P} from './art.js'
import {halo} from './light.js'
import {fishingBoat} from './harbor.js'
import {plates,teaPot,foodTray,bamboo,foliage} from './props.js'
import {waiter,dinnerGuest} from './banquetCast.js'
import {hasWings,parades} from './ferry.js'
const {sin,cos,PI,abs,min,max}=Math
function station(b,id){
  b.at(-1.436,2.067,0,.151,()=>{
    if(id)bamboo(b,0,0,0,3,.586)
    else plates(b,0,0,0,6,.556)
  })
  b.at(1.161,2.063,.139,.152,()=>teaPot(b,0,0,0,id?0x358673:0xc05d32),1.343)
}
function banquet(b,id){
  for(let i of [1,3]){
    const a=i*PI/4
    b.at(sin(a)*1.905,.963,cos(a)*1.905,a+PI,()=>dinnerGuest(b,i+id))
  }
  b.at(0,1.512,0,0,()=>foodTray(b,0,0,0,id))
}
function arch(b,k){
  const {box,rod,cyl}=b
  for(let s of [-1,1]){
    box(4.724*s,4.19,0,.526,8.446,.712,k===3?P.jade:P.red)
    for(let i of [.584,5.736,6.131,7.443])box(s*4.724,i,0,.701,.196,.87,P.honey)
    box(s*3.368,6.743,0,2.784,.547,.44,P.red,s*.49)
    box(s*3.402,6.629,.226,2.619,.114,.114,P.brass,s*.49)

  }
  box(0,7.726,0,10.596,.692,1.108,0x6d2821)
  for(let i of [7.338,8.119])box(0,i,0,10.82,.089,1.225,P.brass)
}
export function hotelDetails(scene,night=false){
  const details=[],gates=[],boats=[]
  const servers=[0,1,2].map(id=>waiter(scene,id,night))
  const diners=[0,1,2,3].map(id=>make(b=>dinnerGuest(b,id)))
  const variants=[]
  for(let v=0;v<(night?8:4);v++){
    const k=v%4,bay=v>=4
    const section=make(b=>{
      for(const s of [-1,1]){
        const id=(k+(s===1?1:0))%2
        if(k<2)b.at(s*(bay?8.285:7.846),0,1.836,-s*rad,()=>station(b,id))
        else b.at(s*(bay?8.587:7.737),0,1.836,-s*rad,()=>banquet(b,id),bay?.89:1)
        if((k%2===0)===(s===1))foliage(b,s*5.848,0,-.633,1.753)
      }
    })
    variants.push(section)
  }
  for(let i=0;i<30;i++){
    const k=i<10?i%2:2+i%2
    const bay=night&&hasWings(i*15),size=bay?.89:1
    const m=place(scene,variants[k+(bay?4:0)].clone(),0,0,-15*i)
    const spectators=[]
    if(i>=10)for(let s of [-1,1]){
      const guest=place(m,diners[(i+(s>0?0:1))%4].clone(),s*(bay?8.587:7.737),.969*size,1.836-s*1.932*size,s===1?0:PI,size)
      spectators.push({guest,s})
    }
    details.push({m,spectators})
    if([1,7,12,18,23,27].includes(i)){
      const side=i%2?-1:1
      const text=i<10?(side===1?'请 即 走 菜':'趁 热 上 桌'):i<20?(side===1?'花 好 月 圆':'百 年 好 合'):(side===1?'海 景 厅':'七 号 桌')
      place(m,sign(text,2.352,.634,'#8d3022','#ffe9aa'),side*5.195,3.981,-4.221)
    }
  }
  for(let [i,z] of [29,142.5,292.5,442.5].entries()){
    const gate=place(scene,make(b=>arch(b,i)),0,0,-z)
    place(gate,sign(['金 海 大 酒 店','满 堂 彩','海 景 宴 会 厅','前 往 码 头'][i],4.759,1.128,'#152f35','#ffe29a'),0,7.121,.691)
    gates.push(gate)
  }
  const boat=fishingBoat()
  for(let i=0;i<8;i++){
    const s=i%2?1:-1
    const z=-459-i*22.167,wide=night&&parades.some(row=>abs(z+row)<19)
    const m=place(scene,boat.clone(),s*((wide?11.818:8.328)+(i%3)*1.561),-.822,z,s*(PI*.184+.204*sin(i)),1.48)
    halo(m,0,3.23,-.811,1.983,0xff412e,.437);boats.push(m)
  }
  return (t,s,x,reduced,camera,bell)=>{
    for(const act of servers)act(s,x,t,reduced,camera,bell)
    for(const {m,spectators} of details){
      const d=-m.position.z-s
      m.visible=d> -9&&d<43
      if(!m.visible)continue
      for(const {guest,s:side} of spectators){
        const turn=Math.min(1,Math.max(0,(14-d)/7.2))*(reduced?0:1)
        guest.rotation.y=(side===1?0:PI)-turn*(side===1?1.173:1.967)
        guest.rotation.x=-turn*.185
      }
    }
    for(let m of gates)m.visible=m.position.z+s<5&&m.position.z+s>-59
    for(let [i,m] of boats.entries()){
      m.visible=m.position.z+s<9&&m.position.z+s>-53
      if(m.visible){m.rotation.z=.049*sin(t*1.786+i);m.position.y=-.784+.146*sin(1.463*t+i)}
    }
  }
}
// 从室内的尽头看出去，霓虹楼群、月亮和防波堤在同一条地平线上。
export function skyline(scene){
  const city=group(scene)
  const sky=new T.Mesh(new T.PlaneGeometry(388,90),new T.ShaderMaterial({
    vertexShader:'varying float h;void main(){h=position.y+18.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying float h;
      void main(){
        vec3 twilight=mix(vec3(1.,.414,.156),vec3(.476,.222,.178),smoothstep(1.,13.,h));
        twilight=mix(twilight,vec3(.029,.103,.183),smoothstep(6.,18.,h));
        gl_FragColor=vec4(twilight,1.);
        #include <colorspace_fragment>
      }`
  }))
  place(city,sky,0,18,-6)
  const silhouette=make(b=>{
    const {box,cyl,ell,rod}=b
    for(let i=0;i<23;i++){
      const x=sin(i*7.315)*61,y=4.31+cos(i*37.376)*11.748+12.043
      box(x,y,-3,.041+.092*(i%4),.113,.046,i%2?0xcff6ff:0xf7b96b)
    }
    for(let i=-21;i<=21;i++){
      const x=i*4.906,y=2.115+5.991*(.5+.5*cos(i*46.903))
      const c=[0x173546,0x1d4155,0x225364][Math.abs(i)%3]
      const far=6.621+2.521*sin(i*5.966)
      box(x+1.351,far*.5-1.591,-3.557,5.159,far,1.991,0x93615c)
      box(x,y*.5-1.285,0,4.662,y,2.34,c)
      if(i%3)for(let j=-1;j<=1;j++){
        box(x+j*.748,y-2.047,1.211,.342,.416,.129,i%2?0xfcd597:0x90bbba)
      }
    }
    cyl(9.745,5,3,.418,14,0x263951,12,.56)
    cyl(9.745,11.78,3,.556,8.63,0x1b3447,12,.08)
    for(let h of [5.31,10.5]){
      ell(9.745,h,3,1.31,1.19,1.312,0x9c4157)
      b.ring(9.745,h,3,1.336,.176,0xffce55)
    }
    for(let x of [-27,31]){
      for(let s of [-1,1])rod(x+1.472*s,-1,5,x+.618*s,4.78,5,.181,0x152a3c)
      rod(x-2.8,4.652,5,x+4.333,4.652,5,.209,0x0c2339)
      rod(x-.441,6.874,5,x+3.913,4.698,5,.065,0xff6542)
      rod(x,4.715,5,x-.441,6.91,5,.138,P.ink)
    }
    cyl(-12.49,10.528,-2,2.913,.218,0xffe3a1,48,1,0,0,rad)
    box(0,-1.224,4.77,230,1.656,.529,0x0d3046)
    for(let i=-21;i<=21;i++)box(i*4.896,-.399,5.07,1.917,.121,.22,i%3?0xe8b66f:0xf38356)
    // The water continues behind the final camera, including an ultrawide crop.
    box(0,-2.165,48,280,.376,100,0x104163)
    for(let i=0;i<68;i++){
      const x=sin(i*63.17)*19
      box(x,-1.964,42+i*.334,.712+.37*sin(i),.043,.135,i%5?0x1a6a82:0xd1815b)
    }
    for(let i=0;i<110;i++)box(sin(i*72.044)*54,-1.962,1+i*.366,1.8+1.19*sin(i),.121,.316,i%3?0x18778a:0xe39e66)
  },false)
  silhouette.material=silhouette.material.clone();silhouette.material.fog=false;city.add(silhouette)
  halo(city,-12.49,10.528,-1.67,23.692,0xff8e47,.421)
  return s=>{
    city.visible=s>253
    city.position.z=-s-min(85,58+max(0,446-s))
  }
}
