import {make,place,sign,group,rad,palette as P,lantern} from './art.js'
import {buoy,iron,nickel,crate,pipeRun,foliage,bottles,rolls} from './props.js'
import {halo} from './light.js'
const {sin,cos,PI}=Math

function catchOfTheDay(b,x,y,z,id){
  b.at(x,y,z,.02,()=>{
    crate(b,0,0,0,id%2?0x0c756f:0x9c441c)
    for(let j=-2;j<3;j++)for(let i=-1;i<=1;i++)b.box(j*.218,.657+.048*sin(i*15+j),i*.236,.216,.176,.22,i%2?0x9ee0ec:0xe6f7fa,.339*sin(j),i*j,.35*cos(i))
    for(let j of [-1,1]){
      b.at(-.09,.805,.181*j,.27,()=>{
        b.ell(0,0,0,.416,.105,.149,0xcbe5d5)
        b.ell(0,0,-.046,.394,.111,.125,id%2?0x40889c:0xff9361)
        b.ell(-.286,.09,.046,.042,.038,.047,P.deep)
        for(let s of [-1,1])b.ell(.421,.012,s*.073,.132,.043,.066,P.fire,0,-s*.56)
        for(let k=0;k<4;k++)b.box(-.12+.085*k,.101,-.075,.031,.026,.128,0x2b6076,0,.356)
      })
    }
  })
}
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
export function makeHarbor(scene){
  const boats=[],lamps=[],bobbing=[]
  const boat=fishingBoat()
  const quay=make(b=>{
    const {box,rod,cyl,ring}=b
    // Steel hinges, cable run and grating frame the puzzle without filling any playable cell.
    for(const s of [-1,1]){
      const x=s*6.693
      box(x,-.227,0,.434,.389,11.387,iron)
      box(x,.01,0,.082,.104,11.373,0x4783a1)
      for(let j=0;j<17;j++)box(x+.129*s,.023,.637*j-5.13,.11,.04,.372,j%2?P.honey:0x203650,0,.305)
      for(let k of [-1,1]){
        let z=k*4.517
        cyl(s*6.7,.051,z,.159,.679,0x275364)
        cyl(s*6.7,.371,z,.179,.074,nickel)
        ring(s*6.72,.276,z,.184,.032,P.milk)
        rod(s*6.69,.266,z,s*8.561,.438,z+.309*k,.036,0xc39d70)
      }
      b.at(s*9.52,0,0,rad,()=>{
        pipeRun(b,-8,.615,.672,8,.085)
        for(let i=0;i<7;i++)box(i*2.4-7.124,.562,.673,.053,.738,.043,0x14455d)
      })
      // Pallet boards, loose market crates and nets.
      for(let i=0;i<3;i++){
        let z=i*4.379-4.245
        for(let k=0;k<5;k++)box(s*8.912,.289,z-.734+.318*k,1.551,.12,.217,0xa36f48)
        if(s<0&&i===1){buoy(b,-9.298,.687,.114);continue}
        if((i+(s>0?1:0))%2){
          b.at(s*8.951,.351,z,.1*i-s*.154,()=>catchOfTheDay(b,0,0,0,i),1.14)
          b.at(s*8.963,.332,z+1.031,.082,()=>crate(b,0,0,0))
        }else{
          b.at(s*8.911,.351,z-.37,-s*.173,()=>crate(b,0,0,0))
          b.at(s*9.002,.985,z-.34,s*.213,()=>catchOfTheDay(b,0,0,0,i))
          for(let j=0;j<5;j++)ring(s*8.928,.401+j*.056,z+.462,.309+.024*sin(j),.037,0xe0ac5e,rad,0,0,12)
        }
        box(s*8.85,.426,z+1.75,1.641,.081,.562,nickel)
        for(let j=-5;j<=5;j++)box(s*8.85+j*.121,.473,z+1.75,.061,.039,.441,0x16354a)
      }
      for(let z of [-3.154,1.241,5.763]){
        let u=s*10.007
        rod(u,.063,z,u,2.527,z,.062,P.ink)
        rod(u,2.527,z,u-.966*s,2.527,z,.066,iron)
        box(u-.716*s,2.428,z,.706,.097,.293,P.honey)
      }
      // Raised refrigeration bulkhead at the back of each bay
      box(s*4.563,.234,-7.289,6.991,1.153,2.933,0x285b6a)
      box(s*4.563,.868,-7.289,6.993,.177,2.841,nickel)
      for(let i=0;i<5;i++){
        const u=s*(1.924+i*1.254)
        box(u,1.448,-7.697,1.217,1.034,1.178,iron)
        for(let k=0;k<4;k++)box(u,1.177+k*.196,-7.069,.937,.071,.061,P.deep)
        box(u,1.996,-7.671,1.218,.084,1.185,0x7eb5c1)
        if(i===0||i===4)catchOfTheDay(b,u,.993,-6.322,i)
      }
      for(let z of [-6.026,-5.916])box(s*4.505,.964,z,6.902,.032,.066,P.honey)
      b.at(s*4.009,1.991,-7.813,0,()=>pipeRun(b,-2.471,.12,.246,2.471))
      buoy(b,s*7.279,1.646,-6.549)
      box(s*2.316,1.079,-6.938,.953,.106,.768,0x265059)
      bottles(b,s*3.343,1.018,-6.938,1)
    }
    for(let s of [-1,1]){
      // A dockworker's little office faces the scale.
      box(s*9.233,.486,-10.04,3.116,3.263,2.816,0x1e5966)
      box(s*9.233,2.217,-10.04,3.542,.153,3.055,P.fire)
      box(s*9.233,1.177,-8.603,2.696,1.411,.069,0xf49d46)
      for(let j=-1;j<=1;j++)box(s*9.233+j*.821,1.177,-8.504,.083,1.469,.097,P.ink)
      foliage(b,s*9.214,.172,-7.141,1.011)
    }
  })
  place(scene,quay)
  const lit=make(({box})=>{
    for(let s of [-1,1]){
      box(4.632*s,.326,-5.782,6.799,.081,.043,0x67f5fd)
      for(let z of [-3.154,1.241,5.763])box(9.291*s,2.453,z,.599,.06,.323,0xffdf91)
      for(let j=-2;j<=2;j++){
        const z=j*1.844
        box(s*6.714,.042,z,.061,.051,.738,0x9dfff6)
      }
    }
  },false)
  scene.add(lit)
  for(let s of [-1,1]){
    for(let z of [-3.154,1.241,5.763])lamps.push(halo(scene,s*9.291,2.672,z,2.941,0xffb24e,.375))
    const hull=place(scene,boat.clone(),s*12.578,-.931,-1.81+s*1.387,s*.12+(s>0?0:PI),1.163)
    boats.push(hull)
    halo(hull,0,3.149,-.918,1.691,0xff4b21,.7)
    for(let i=0;i<4;i++){
      const m=place(scene,make(({cyl,ring})=>{
        cyl(0,.116,0,.191,.32,P.fire,9,.783);cyl(0,.291,0,.15,.069,0xfff3c7,9)
        ring(0,.053,0,.222,.018,0x8adde4)
      }),s*(7.28+i%2*.197),-1.132,i*2.213-3.486)
      bobbing.push(m)
    }
  }
  const pierLabels=['卸 货','冷 藏','过 秤','滑 道','上 船'].map(label=>place(scene,sign(label,2.221,.722,'#102f41','#c8fff7'),-4.394,1.816,-6.381))
  const flag=place(scene,sign('金 海 渔 市',3.463,.781,'#8c231c','#ffdb8a'),4.451,1.806,-6.396)
  for(const m of [...pierLabels,flag])m.rotation.x=-.806
  return (t,point,menu)=>{
    for(let [i,m] of boats.entries()){
      m.rotation.z=.035*sin(t*1.78+i)
      m.position.y=-.906+.051*sin(t*1.963+i)
    }
    for(let [i,m] of bobbing.entries())m.position.y=-1.122+.051*sin(t*2.322+i)
    pierLabels.forEach((m,i)=>m.visible=point===i)
  }
}
