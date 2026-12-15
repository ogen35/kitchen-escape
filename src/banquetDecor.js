import * as T from '../vendor/three.module.min.js'
import {group,make,place,rad,sign,lantern,palette as P} from './art.js'
import {halo} from './light.js'
import {fishingBoat} from './harbor.js'
import {plates,bottles,teaPot,foodTray,rolls,bamboo,foliage,cups,nickel,iron} from './props.js'
const {sin,cos,PI,abs,min,max}=Math
// Darker hotel uniforms give the guests the same graphic silhouettes as the first two cooks.
function guest(b,x,y,z,yaw,id,server=false){
  b.at(x,y,z,yaw,()=>{
    const coat=server?0xfaf1d3:[0x185462,0x50363c,0x1d3343,0xd87126,0xb13d23][id%5]
    const skin=[0xf0ad74,0xba6f4c,0xf9c37a][id%3]
    b.cyl(0,.506,0,.394,.917,coat,9,.942)
    b.ell(0,.897,0,.431,.234,.387,coat,0,0,0,9)
    b.cyl(0,1.066,0,.161,.29,skin,9)
    b.ell(0,1.432,.023,.312,.39,.348,skin,0,0,0,10)
    b.ell(0,1.66,-.067,.335,.259,.341,0x251e29,0,0,0,9)
    b.ell(0,1.454,-.177,.317,.329,.184,0x251e29)
    b.ring(0,1.004,0,.251,.058,id%2?P.ink:P.honey)
    for(let s of [-1,1]){
      b.ell(s*.289,1.426,.019,.063,.109,.081,skin)
      b.rod(s*.311,.918,0,s*.51,.561,.273,.116,coat)
      b.rod(s*.51,.561,.273,s*.271,.722,.644,.093,skin)
      b.ell(s*.271,.722,.644,.106,.095,.112,skin)
      if(server){
        b.rod(s*.184,.052,0,s*.172,-.863,.031,.166,P.ink,7)
        b.ell(s*.17,-.897,.075,.149,.125,.235,0x0b192a)
        b.box(s*.101,.98,.301,.162,.114,.138,P.fire,s*.362)
      }else if(s===1){
        for(let k=0;k<2;k++)b.rod(.349,.849,.537+k*.04,.113,.677,.898+k*.034,.018,0x582f29,5)
      }
    }
    if(server){
      b.cyl(0,.319,0,.406,.483,P.jade,12,.931)
      b.cyl(0,1.796,-.013,.359,.213,P.ivory,12,.948)
      b.cyl(0,2.077,-.013,.343,.379,P.ivory,12,.988)
      b.cyl(0,.671,.613,.646,.055,nickel,16)
      b.cyl(0,.719,.615,.392,.058,chinaWhite,16,1.264)
      b.ell(0,.77,.613,.407,.277,.401,nickel)
      b.cyl(0,1.06,.612,.072,.068,P.honey)
    }else if(id%3===1)b.ell(0,1.883,-.182,.152,.172,.145,0x332537)
  },server?1.19:.978)
}
const chinaWhite=0xfff7d4
function station(b,kind,idx){
  const {box,rod,cyl}=b
  if(kind===0){
    // 传菜口：茶壶、五色调料、笼屉和出单夹
    for(let i=-2;i<=2;i++){
      const type=(i+idx+3)%5
      b.at(i*1.039,2.508,.279,0,()=>{
        if(type===0)bamboo(b,0,0,0,2,.472)
        if(type===1)bottles(b,0,0,0,1)
        if(type===2)plates(b,0,0,0,7,.486)
        if(type===3)teaPot(b,0,0,0,0x228c87)
        if(type===4)foodTray(b,0,0,0,1)
      },.912)
    }
    rod(-2.527,3.991,-.088,2.487,3.991,-.088,.051,P.brass)
    for(let a of [-1,1])rod(a*2.31,2.386,-.088,a*2.31,4.23,-.088,.051,iron)
    rolls(b,-2.242,3.975,-.037,idx)
    rolls(b,.779,3.975,-.037,1-idx)
    for(let i=-2;i<=2;i++){
      box(i*1.021,1.135,1.009,.914,1.989,.036,0x164d54)
      for(let n=-1;n<2;n++)box(i*1.021,1.694+n*.109,1.05,.726,.042,.079,nickel)
      box(i*1.021,.927,1.042,.28,.078,.082,P.brass)
    }
    for(let x of [-2.329,0,2.329]){
      rod(x,8.49,0,x,4.825,0,.036,P.ink)
      cyl(x,4.666,0,.487,.402,0xae6134,12,.414)
      cyl(x,4.453,0,.496,.086,P.honey,12)
    }
  }else{
    // Banquet tables keep clear of the actual 3-lane collision corridor.
    for(let i of idx?[1,3,6]:[0,2,5]){
      const a=i*PI/4
      guest(b,sin(a)*1.805,.931,cos(a)*1.805,a+PI,i+idx)
    }
    for(let i=0;i<3;i++)b.at(sin(i*2.095)*.774,1.512,cos(i*2.095)*.774,i,()=>foodTray(b,0,0,0,i),.6)
    b.at(0,1.515,-.69,.27,()=>teaPot(b,0,0,0,P.jade),.54)
    cups(b,0,1.453,.994)
    for(let i=0;i<8;i++){
      const a=i*PI/4
      box(sin(a)*1.643,.798,cos(a)*1.643,.234,.222,.084,P.honey,PI*.25,a)
    }
  }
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
function filigree(b,s,z){
  const {box,rod}=b
  for(let j of [-1,1]){
    box(s*5.302,3.559,z+j*.381,.121,4.476,.134,0x69352e)
    box(s*4.984,6.614,z+j*.673,.541,.454,.986,P.red)
    box(s*4.984,6.413,z+j*.711,.527,.083,1.005,P.honey)
    rod(s*4.973,6.681,z+1.91*j,s*4.973,5.271,z+j*.361,.099,0xb96531)
    box(s*4.992,6.002,z+1.122*j,.113,.528,.528,P.brass,0,0,PI/4)
  }
  for(let i=0;i<6;i++){
    const a=i*PI/3
    b.cyl(s*4.997+.361*sin(a),1.762,z+.361*cos(a),.037,.931,0xb96232,6,.6)
  }
}
export function hotelDetails(scene){
  const details=[],gates=[],boats=[]
  const variants=[]
  for(let k=0;k<4;k++){
    const section=make(b=>{
      for(const s of [-1,1]){
        for(const j of [-1,1]){
          filigree(b,s,j*3.75)
          b.at(s*(k<2?7.139:7.747),0,j*3.75,-s*rad,()=>station(b,k>>1,(k+(s===j?1:0))%2))
        }
        if((k%2===0)===(s===1))guest(b,s*5.996,1.129,.388,-s*.86,1,true)
        else foliage(b,s*5.658,0,.27,1.732)
      }
    })
    variants.push(section)
  }
  for(let i=0;i<30;i++){
    const k=i<10?i%2:2+i%2
    const m=place(scene,variants[k].clone(),0,0,-15*i)
    details.push(m)
    if([1,7,12,18,23,27].includes(i))for(const s of [-1,1]){
      const text=i<10?(s===1?'请 即 走 菜':'趁 热 上 桌'):i<20?(s===1?'花 好 月 圆':'百 年 好 合'):(s===1?'海 景 厅':'七 号 桌')
      place(m,sign(text,1.975,.533,s===1?'#24494c':'#901e1d','#ffe9aa'),s*4.984,3.858,4.476)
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
    const m=place(scene,boat.clone(),s*(8.328+(i%3)*1.561),-.822,-459-i*22.167,s*(PI*.184+.204*sin(i)),1.48)
    halo(m,0,3.23,-.811,1.983,0xff412e,.437);boats.push(m)
  }
  return (t,s)=>{
    for(let m of details)m.visible=m.position.z+s<14&&m.position.z+s>-32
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
        vec3 twilight=mix(vec3(1.,.343,.126),vec3(.097,.204,.322),smoothstep(-3.,13.,h));
        twilight=mix(twilight,vec3(.015,.041,.127),smoothstep(8.,21.,h));
        gl_FragColor=vec4(twilight,1.);
        #include <colorspace_fragment>
      }`
  }))
  place(city,sky,0,18,-6)
  const silhouette=make(b=>{
    const {box,cyl,ell,rod}=b
    for(let i=0;i<53;i++){
      const x=sin(i*7.315)*61,y=4.31+cos(i*37.376)*11.748+12.043
      box(x,y,-3,.041+.092*(i%4),.113,.046,i%2?0xcff6ff:0xf7b96b)
    }
    for(let i=-36;i<=36;i++){
      const x=i*2.856,y=2.263+6.576*(.5+.5*cos(i*53.54))
      const c=[0x102435,0x13334d,0x145169][Math.abs(i)%3]
      box(x,y*.5-1.285,0,2.611,y,2.34,c)
      box(x,y-1.304,0,2.587,.094,2.35,i%3?0x538f9d:0xec7563)
      for(let j=0;j<4;j++)for(let k=0;k<(y-1.608)/.846;k+=2){
        if(sin(j*7+k*17+i)>.026)continue
        box(x+(j-1.5)*.527,y-1.929-k*.848,1.211,.227,.338,.129,k%4===1?0xf79462:0x67bdd0)
      }
    }
    cyl(9.745,5,3,.418,14,0x263951,12,.56)
    cyl(9.745,11.78,3,.556,8.63,0x1b3447,12,.08)
    for(let h of [5.31,10.5]){
      ell(9.745,h,3,1.31,1.19,1.312,0x9c4157)
      b.ring(9.745,h,3,1.336,.176,0xffce55)
    }
    for(let x of [-27,-14,31]){
      for(let s of [-1,1])rod(x+1.472*s,-1,5,x+.618*s,4.78,5,.181,0x152a3c)
      rod(x-2.8,4.652,5,x+4.333,4.652,5,.209,0x0c2339)
      rod(x-.441,6.874,5,x+3.913,4.698,5,.065,0xff6542)
      rod(x,4.715,5,x-.441,6.91,5,.138,P.ink)
    }
    cyl(-9.446,13.4,-2,2.176,.218,0xffebb4,48,1,0,0,rad)
    box(0,-1.224,4.77,230,1.656,.529,0x0d3046)
    for(let i=-66;i<=66;i++)box(i*1.56,-.372,5.07,1.197,.166,.22,i%3?0xffcc72:0xff6838)
    // The water continues behind the final camera, including an ultrawide crop.
    box(0,-2.165,48,280,.376,100,0x104163)
    for(let i=0;i<68;i++){
      const x=sin(i*63.17)*19
      box(x,-1.964,42+i*.334,.712+.37*sin(i),.043,.135,i%5?0x1a6a82:0xd1815b)
    }
    for(let i=0;i<110;i++)box(sin(i*72.044)*54,-1.962,1+i*.366,1.8+1.19*sin(i),.121,.316,i%3?0x18778a:0xe39e66)
  },false)
  silhouette.material=silhouette.material.clone();silhouette.material.fog=false;city.add(silhouette)
  halo(city,-9.446,13.4,-1.67,21.962,0xff8e47,.477)
  return s=>{
    city.visible=s>377
    city.position.z=-s-min(92,58+max(0,446-s))
  }
}
