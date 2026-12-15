import {actionMarks,dust} from './acting.js'
import {craft} from './studio.js'
import {bottles,cups,plates,garnish,canopy,rolls,pipeRun,potHook,bamboo,foliage,teaPot,foodTray,iron,nickel,mint,crate} from './props.js'
import {halo} from './light.js'
import {group,make,place,sign,world,lantern,windowFrame,blob,rad,palette as P,ticket} from './art.js'
import {chicken} from './cast.js'
const {sin,cos,PI,abs,max,min}=Math

function basket(w,special){
  const r=w*.5
  return make(b=>{
    const {cyl,ring,box,rod}=b
    cyl(0,-.442,0,r,.824,0xc4833e,32)
    for(let [y,col] of [[-.042,0xffcb67],[-.178,0xa25523],[-.69,0xc37a30],[-.79,0xffbf5d]]){
      cyl(0,y,0,r+.038,.088,col,32)
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4
      box(sin(a)*r,-.42,cos(a)*r,.138,.54,.07,0x9c5629,0,a)
    }
    ring(0,-.069,0,r,.062,0xffc36a,rad,0,0,32)
    cyl(0,-.047,0,r*.936,.09,0xefbb68,32)
    for(let i=-3;i<=3;i++)box(i*r*.236,.002,0,.014,.009,2*Math.sqrt((r*.907)**2-(i*r*.236)**2),0xdb9453)
    if(!special){
      cyl(0,-2.414,0,r*.923,3.27,0x8b4d28,32)
      for(let i=0;i<4;i++){
        cyl(0,-1.294-i*.76,0,r*.959,.56,0xc68039,32)
        cyl(0,-.965-i*.76,0,r*.99,.1,0xb7602a,32)
      }
    }else{
      for(let s of [-1,1]){
        rod(s*r*.85,-.53,-.6,s*r*.85,10,-.6,.045,0x55423c)
        ring(s*r*.85,-.36,-.6,.17,.035,P.honey,0)
      }
    }
  })
}
function steamBed(){
  return make(({cyl,ring,box})=>{
    cyl(0,-1.45,0,1.12,.71,P.jade,24)
    cyl(0,-2.473,0,.832,1.86,iron,24)
    for(let k=0;k<4;k++){
      cyl(0,-1.87-k*.397,0,.916,.109,k===0?P.brass:nickel,24)
      for(let s of [-1,1])box(s*.76,-2.584,0,.163,1.35,.448,nickel)
    }
    for(let i=0;i<9;i++){
      const a=i*.268-1.06
      box(.845*sin(a),-2.074,.845*cos(a),.066,.217,.067,0x93fff2,0,a)
    }
    box(0,-2.936,.801,.69,.428,.269,P.ink)
    for(let s of [-1,1])cyl(s*.134,-2.918,.974,.096,.112,s>0?P.fire:P.honey,9,1,0,0,rad)
    ring(0,-1.09,0,1.12,.092,P.honey)
    cyl(0,-1.14,0,1.061,.076,0xa8fff5,24)
    for(let i=0;i<3;i++)for(let s of [-1,1])box(.173*s,-1.46+.2*i,1.119,.466,.089,.04,0xb9faff,-s*.602)
  })
}
function lid(){
  return make(({cyl,ring,rod,box})=>{
    cyl(0,.19,0,1.214,.38,P.red,32,.84)
    cyl(0,.39,0,1.02,.037,0xc74724,32)
    ring(0,.06,0,1.206,.063,0xfb7927)
    ring(0,.33,0,1.056,.045,P.honey)
    cyl(0,4.63,0,.074,8.5,0x653e2a,10)
    for(let s of [-1,1])rod(s*.41,.4,0,s*.234,.61,0,.089,P.brass)
    rod(-.29,.598,0,.29,.598,0,.086,P.honey)
    for(let i=-2;i<3;i++)for(let s of [-1,1])box(.36*i+.073*s,.199,Math.sqrt(1.145**2-(.36*i)**2),.19,.056,.076,P.milk,s*.61)
  })
}
function moonWindow(b,seed){
  windowFrame(b,0,3.51,-4.62,2.976,0x5cbcd0)
  // Pressure fit low skyline within circular lattice. Sun and clouds catch the last peach light.
  for(let k=-6;k<=6;k++){
    let h=.46+.419*(1+sin(k*37+seed))+(k===1?.668:0)
    const x=k*.392
    b.box(x,1.85+h*.5,-4.38,.403,h,.096,k%2?0x39788a:0x6196a0)
    for(let j=0;j<2;j++)for(let i of [-.086,.086])b.box(x+i,1.87+h*.71-j*.223,-4.329,.075,.09,.037,(j+k)%3?0xffd277:0x175367)
    if(k===1)b.rod(x,1.82+h,-4.361,x,2.39+h,-4.361,.021,0x5e8fa1)
  }
  for(let k of [-1,1]){
    for(let i=0;i<3;i++)b.ell(k*(1.41+.259*i),4.65+.263*k+.047*i,-4.44,.441,.102,.049,0xffe9bf)
    b.box(4.62*k,3.74,-4.446,.853,3.52,.249,0x8d1f21)
    for(let i=-1;i<=1;i++)b.box(k*4.62,3.74+i*.924,-4.29,.438,.438,.06,0xeb983d,PI*.25)
  }
  b.cyl(.72,4.61,-4.47,.697,.038,0xffcc75,32,1,0,0,rad)
}
function teaWall(b,index){
  const {box,cyl,rod,ell}=b
  const type=index%4
  const cladding=[0x13616a,0x255965,0x266570,0x1a494c][type]
  box(0,3,-5,12.02,15,.36,cladding)
  for(let i=-4;i<11;i++){
    box(0,i,-4.809,12,.018,.04,0x1c454d)
    for(let j=-6;j<6;j+=2)box(j+(i%2),i+.5,-4.805,.018,1,.041,0x153e47)
  }
  if(type===0)moonWindow(b,index)
  if(type===1){
    // 灰蓝排烟罩、铜勺和传菜夹。顶部光条压住深色器具的轮廓。
    canopy(b,0,5.88,-3.527,9.4)
    pipeRun(b,-5.53,4.91,-3.731,5.44,.077)
    for(let k=0;k<7;k++)potHook(b,-4.41+1.345*k,4.914,-3.69,k)
    for(let k of [-1,1]){
      box(k*2.3,6.801,-3.545,2.157,1.544,.911,iron)
      for(let j=0;j<7;j++)box(k*2.3,6.159+j*.19,-3.067,1.992,.057,.06,nickel)
      b.at(k*3.693,.98,-3.72,0,()=>crate(b,0,0,0))
    }
    b.box(.813,2.923,-3.66,6.671,.092,.091,P.brass)
    for(let j=0;j<3;j++)rolls(b,-2.057+j*2.36,2.89,-3.638,j)
  }
  if(type===2){
    // 传菜口后侧的宴会厅
    box(0,4.256,-4.56,9.418,4.736,.301,0x432a33)
    for(let k=-4;k<=4;k++){
      box(k+.05,4.023,-4.337,.84,4.442,.123,0x8c352b)
      box(k+.05,4.319,-4.24,.081,4.151,.062,0xdd7838)
      if(!(k%2))lantern(b,k,4.883+(k%3)*.26,-3.961,.981)
    }
    for(const s of [-1,1]){
      box(s*4.96,4.16,-3.967,.272,5.107,.59,nickel)
      box(0,4.16+s*2.466,-3.967,10.171,.19,.59,nickel)
    }
    for(let i=0;i<5;i++){
      const x=(i-2)*1.855
      rod(x,6.561,-3.06,x,4.353,-3.06,.037,P.ink)
      cyl(x,4.102,-3.06,.539,.503,0xa6562e,16,.333)
      cyl(x,3.843,-3.06,.541,.073,0xffde8e,16)
      foodTray(b,x,1.99,-3.414,i)
    }
    box(0,1.903,-3.456,10.24,.167,1.728,iron)
    box(0,1.952,-2.604,10.29,.051,.067,nickel)
  }
  if(type===3){
    // 洗消和铜管区
    for(let k of [-1,1]){
      box(3.28*k,4.154,-4.21,2.263,4.664,.883,iron)
      box(3.28*k,4.154,-3.764,2.094,4.489,.078,nickel)
      for(let j=0;j<10;j++)box(3.28*k,4.374+j*.157,-3.717,1.68,.079,.046,0x234655)
      box(3.28*k,3.735,-3.682,1.732,.409,.068,P.ink)
      for(let j=-1;j<=1;j++)box(3.28*k+j*.434,3.71,-3.626,.177,.162,.051,j?mint:P.fire)
      rod(1.865*k,-1,-3.98,1.865*k,8.59,-3.98,.12,P.brass)
      for(let j=0;j<6;j++)cyl(1.865*k,j*1.02+.63,-3.98,.167,.106,iron,10)
      b.ring(1.865*k,2.836,-3.713,.314,.055,P.fire,0)
      box(1.865*k,2.836,-3.72,.639,.039,.041,P.fire,.43)
    }
    cyl(0,4.425,-4.425,1.383,.307,P.ink,32,1,0,0,rad)
    b.ring(0,4.425,-4.169,1.373,.117,nickel,0)
    for(let j=0;j<6;j++)box(0,4.425,-3.922,2.631,.021,.028,nickel,PI/6*j)
    for(let j=0;j<4;j++)b.ring(0,4.425,-3.89,.332*(j+1),.018,nickel,0)
    pipeRun(b,-5.16,6.86,-3.742,5.16)
  }
  for(let k of [-1,1]){
    box(5.94*k,3,-4.053,.26,14,.617,0x75312a)
    for(let y of [0,6.7,7.2])box(5.94*k,y,-4,.381,.19,.732,P.brass)
    if(type!==2)lantern(b,k*5.127,5.892,-2.996,1.21)
  }
  for(let y of [-1.04,1.006,7.12]){
    box(0,y,-3.739,12,.194,1.514,iron)
    box(0,y+.096,-3.026,12,.043,.167,nickel)
    box(0,y-.03,-2.976,12,.032,.129,0x366475)
    for(let i=-5;i<=5;i++)box(i,y,-2.937,.062,.057,.071,P.brass)
  }
  for(let i=0;i<8;i++){
    const x=i*1.44-4.991,j=(i+index)%6
    if(type!==2){
      if((i+2*type)%5===1)continue
      if(j===0)foliage(b,x,1.107,-3.531,1.032)
      else if(j===1||j===2)plates(b,x,1.107,-3.61,4+(i*7+index)%6,.568)
      else if(j===3)bamboo(b,x,1.107,-3.684,2)
      else if(j===4&&type===0){ /* 月窗留空 */ }
      else if(j===4)teaPot(b,x,1.107,-3.626,0x2b897c)
      else bottles(b,x,1.107,-3.568,j)
      if((i*3+index)%4===0)continue
      if(j>2)crate(b,x,-.935,-3.606,j%2?0x348980:0x124356)
      else bamboo(b,x,-.935,-3.664,4+(i%2))
    }else{
      plates(b,x,-.919,-3.603,6+i%3,.446)
      if(i===1||i===5)rolls(b,x-.51,1.061,-2.91,j)
    }
  }
  for(let i=0;i<2;i++)pipeRun(b,-6,7.62+i*.45,-2.4,6,i?.095:.141)
}
function stove(b){
  const {box,cyl,ring,rod}=b
  box(0,-3.726,0,12.006,.422,8.53,iron)
  box(0,-3.491,0,12.001,.104,8.406,0x567a83)
  for(let j=-1;j<=1;j++){
    const x=j*4
    box(x,-3.432,0,3.93,.068,3.908,0x123544)
    for(let a=-5;a<=5;a++)box(x+a*.321,-3.377,0,.078,.077,3.697,iron)
    for(let s of [-1,1]){
      box(x,-3.399,2.044*s,4.007,.094,.146,P.brass)
      for(let a=0;a<3;a++)box(x,-3.411,(2.429+a*.531)*s,3.891,.059,.478,0x6a8d96)
      box(x,-3.417,3.95*s,4.012,.196,.168,nickel)
    }
  }
  for(let j of [-1,1]){
    pipeRun(b,-6,-2.237+j*.276,-3.44,6,.139)
    box(5.461*j,-2.78,-3.493,.166,1.363,.22,P.ink)
  }
  for(let i=-3;i<=3;i++){
    box(i*1.629,-2.546,-4.511,1.491,1.711,.572,iron)
    box(i*1.629,-2.498,-4.166,1.342,1.511,.125,nickel)
    box(i*1.629,-2.284,-4.023,.693,.088,.174,0x233c4e)
  }
}


function buildTeaRoom(scene){
  const walls=[],fans=[],base=make(stove)
  const types=[0,1,2,3].map(i=>make(b=>teaWall(b,i)))
  const fanset=make(({ell,cyl})=>{
    for(let i=0;i<5;i++){
      const a=PI*2*i/5
      ell(.763*sin(a),.763*cos(a),.015,.275,.566,.087,0x8cc5ca,-a+.282,0,0,8)
    }
    cyl(0,0,.074,.232,.188,0x518995,12,1,0,0,rad)
  })
  const labels=['金 海 茶 楼','现 蒸 现 卖','七 号 桌','高 温 蒸 汽','鸳 鸯 奶 茶','虾 饺 皇','点 心 出 餐','当 心 湿 滑','金 海 晚 市','招 牌 烧 卖','关 灯 收 档','歡 迎 再 來']
  for(let i=-1;i<=11;i++){
    const n=(i+4)%4,m=place(scene,types[n].clone(),12*i,0,0)
    walls.push(m);m.add(base.clone())
    place(m,sign(labels[(i+12)%12],3.301,.832,n%2?'#123f46':'#952416',n%2?'#f0dc90':'#ffe397'),0,6.412,-2.79)
    if(n===3)fans.push(place(m,fanset.clone(),0,4.425,-4.09))
    if(n===2)for(let j=-2;j<=2;j++)halo(m,j*1.855,3.767,-2.89,3.245,0xff9e42,.48)
    if(n!==2)for(let s of [-1,1])halo(m,s*5.127,5.892,-2.49,4.34,0xff6021,.587)
    if(i===0)place(m,craft('cat'),.793,1.151,-3.568,-.373,.86)
    if(n===0)halo(m,.72,4.61,-4.226,4.66,0xffb737,.573)
    if(n===1)place(m,make(({box})=>box(0,5.631,-2.765,8.96,.127,.039,0xc3fdf4),false))
  }
  return (x,t)=>{
    for(let wall of walls)wall.visible=abs(wall.position.x-x)<24
    for(let fan of fans)fan.rotation.z=-t*2.2
  }
}

export function teaView(p){
  const {scene,camera,aim}=world({sky:0x254752,haze:0x54878c,near:10,far:32,ambient:1.553,light:1.83,bounce:0x80d9e6})
  const bird=chicken(),shadow=blob(.638,.329),marks=actionMarks(scene,5),kick=dust(scene)
  scene.add(bird.root,shadow)
  const teaRoom=buildTeaRoom(scene)
  const meshes=p.beds.map(b=>{
    const m=place(scene,basket(b.w,!!b.a),b.x,b.h,0)
    if(b.type==='step'){
      const stake=make(({cyl,box})=>{
        cyl(0,1.04,0,.034,2.12,P.brass)
        box(.38,1.65,0,.815,.58,.047,P.red)
        box(.426,1.65,.051,.309,.309,.031,P.honey,PI*.25)
        box(.411,1.65,.094,.159,.159,.028,P.fire,PI*.25)
      })
      place(m,stake,-1.48,0,-.74)
      place(m,sign('第'+['一','二','三','四'][Math.ceil(b.id/5)]+'笼',1.62,.5,'#9c3423','#ffda8b'),0,-.429,b.w/2+.077)
    }
    if(!b.a&&!b.type&&b.id%4!==3){
      const dumplings=make(({ell,cyl,box,rod})=>{
        for(let k=0;k<3;k++){
          const x=(k-1)*.546,z=-b.w*.268+.12*abs(k-1)
          ell(x,.043,z,.331,.034,.318,0x3e9e61,0,k,.012,9)
          if(b.id%3===0){
            ell(x,.181,z,.293,.167,.244,P.ivory)
            for(let i=0;i<8;i++){
              const a=i*PI/4
              ell(x+.088*sin(a),.313,z+.088*cos(a),.047,.063,.091,0xffdda3,0,a,.29,8)
            }
            cyl(x,.338,z,.051,.032,P.fire,7)
          }else if(b.id%3===1){
            cyl(x,.21,z,.191,.324,0xf4a634,9,1.123)
            for(let i=0;i<8;i++)box(x+.186*sin(i*PI/4),.219,z+.186*cos(i*PI/4),.097,.276,.091,0xffc952,.15,i*PI/4)
            ell(x,.357,z,.176,.069,.174,0xc86721)
            for(let j=-1;j<2;j++)ell(x+j*.068,.405,z+.042*(j%2),.052,.053,.051,0xff6633,0,0,0,7)
          }else{
            ell(x,.192,z,.239,.186,.188,0xf5ddc7,0,-.45)
            for(let j=-2;j<=2;j++)ell(x+j*.063,.312,z+j*.035,.047,.083,.073,0xffe4db,.196*j,-.45,0,7)
            rod(x-.181,.167,z+.102,x+.149,.205,z+.153,.033,0xf38a44,7)
          }
        }
      })
      m.add(dumplings)
    }
    return m
  })
  const puffs=[],steam=make(({ell})=>ell(0,0,0,.184,.107,.135,0xd9ffff),false)
  steam.material=steam.material.clone();steam.material.transparent=true;steam.material.opacity=.388;steam.material.depthWrite=false
  for(const [x,cap] of p.fans){
    const vent=place(scene,steamBed(),x)
    halo(vent,0,.066,0,4.56,0x71fff1,.527)
    const up=place(vent,make(({box})=>{
      for(let i=0;i<3;i++)for(let s of [-1,1])box(.185*s,.36+i*.548,.132,.457,.102,.05,0xbcfff0,-s*.625)
    },false))
    up.userData.direction=true
    for(let i=0;i<18;i++){
      puffs.push({m:place(scene,steam.clone()),x,cap,i})
    }
  }
  const covers=p.lids.map(l=>({
    m:place(scene,lid(),l.x),
    warn:place(scene,make(({ring})=>ring(0,0,0,1.187,.068,0xff4717),false),l.x,l.y+.035)
  }))
  const slips=p.slips.map(([x,y])=>place(scene,ticket(),x,y,.02))
  place(scene,make(b=>{
    b.box(0,2.82,-1.5,5.1,5.68,.38,0x8d3721)
    b.box(0,2.82,-1.28,4.6,5.28,.18,0xffdb8b)
    for(let s of [-1,1])b.box(s*2.32,2.82,-1,.26,6.23,.4,P.brass)
    b.box(0,5.71,-1,5.55,.32,.64,P.red)
  }),126.9,1,0)
  place(scene,sign('天 窗　→',3.3,.85),126.9,6.22,-.7)
  function draw(t,menu,reduced){
    const {x,y}=p
    teaRoom(x,t)
    for(const [i,b] of p.beds.entries())meshes[i].position.y=b.h
    for(const {m,x,cap,i} of puffs){
      m.visible=abs(x-p.x)<15
      if(!m.visible)continue
      const a=(t*(.504+i%4*.052)+i*.236)%1
      m.position.set(x+.76*sin(4.1*i+a*3),-1+a*(cap+1.55),sin(1.34*i)*.376)
      m.scale.setScalar(.18+1.44*sin(PI*a))
    }
    for(let [i,l] of p.lids.entries()){
      const {m,warn}=covers[i];m.position.y=l.h+(l.warn&&!reduced?.063*sin(t*42):0)
      warn.visible=l.warn||l.danger
      warn.scale.setScalar(l.warn&&!reduced?.86+.14*cos(t*12):1)
    }
    slips.forEach((m,i)=>{
      m.visible=!(p.collected&1<<i);m.rotation.y=.66*sin(t*2);m.position.y=p.slips[i][1]+.106*sin(t*4+i)
    })
    bird.root.visible=!p.caught
    bird.root.position.set(x,y,0);bird.root.rotation.y=menu?-.804+.116*sin(t*1.8):p.face<0?PI+.132:-.132
    bird.pose(t,p.run,!p.stand||p.flap>0,p.glide,p.land,p.jet)
    const b=p.beds.find(b=>abs(x-b.x)<b.w*.5&&b.h<=y+.08)
    shadow.visible=!!b&&!p.caught
    if(b){shadow.position.set(x,b.h+.024,0);shadow.material.opacity=.32/(1+max(0,y-b.h))}
    aim(x,0)
    const fit=max(1,1.52/camera.aspect)
    if(menu){
      camera.position.set(1.24,1.29,3.32*fit)
      camera.lookAt(-.984,.69,.246)
    }else{
      const k=1.34+min(2.78,max(-.34,y-1.01)*.65),ahead=min(2.47,127.4-x)
      camera.position.set(x+ahead-.7,k+2.75,10.38*fit)
      camera.lookAt(x+ahead,k,.01)
    }
    kick(x,y+.059,.159,reduced?0:p.caught?1-p.fall/.64:1-p.land/.145,.883,p.caught?2.15:.79)
    marks(x,y+.891,.21,camera,menu||reduced?0:p.jet?.651:p.fall?1-p.fall/.64:0,.771,-.81,1.62)
  }
  return {scene,camera,draw}
}
