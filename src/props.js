// 金海大酒店共用的小道具。尺寸按人物所在工位缩放，颜色随三个区域的灯光变化。
import {palette as P,rad} from './art.js'
const {sin,cos,PI}=Math
export const nickel=0x89b3bc,iron=0x335666,mint=0x71d4be,china=0xfff2cc
export function plates(b,x,y,z,n,r=.473){
  for(let j=0;j<n;j++){
    const u=y+j*.087
    b.cyl(x,u+.043,z,r*.84,.082,china,16,1.185)
    if(j%2===0)b.cyl(x,u+.069,z,r,.021,0x388aa0,16)
  }
  b.ring(x,y+n*.087,z,r*.771,.019,0x326d87,rad,0,0,16)
}
export function cups(b,x,y,z){
  for(let s of [-1,1]){
    const u=x+s*.224
    b.cyl(u,y+.118,z,.161,.213,P.ivory,12,1.285)
    b.cyl(u,y+.226,z,.167,.012,0xaa5831,12)
    b.ring(u,y+.168,z,.193,.015,0x275181)
  }
}
export function teaPot(b,x,y,z,color){
  b.at(x,y,z,.26,()=>{
    b.ell(0,.339,0,.454,.376,.446,color)
    b.ring(0,.142,0,.354,.022,P.honey)
    b.rod(.31,.32,0,.528,.418,0,.133,color)
    b.rod(.528,.418,0,.66,.649,0,.092,color)
    b.ring(.66,.639,0,.088,.018,P.honey)
    b.ring(-.41,.429,0,.259,.052,color,0)
    b.cyl(0,.637,0,.289,.083,P.honey,16,.94)
    b.cyl(0,.701,0,.263,.073,color,16,.68)
    b.ell(0,.804,0,.091,.069,.091,P.brass)
    for(let i=0;i<3;i++)b.ell((i-1)*.094,.339+.076*(i%2),.436,.059,.065,.032,P.milk)
  })
}
export function bottles(b,x,y,z,seed=0){
  for(let i=0;i<4;i++){
    const r=.109+(i+seed)%2*.024,height=.441+.106*((i+seed)%3),u=x+(i-1.5)*.303
    const c=[0x9c3922,0x17615a,0x553927,0xeba540][(i+seed)%4]
    b.cyl(u,y+height*.5,z,r,height,c,10)
    b.cyl(u,y+height+.067,z,r,.135,c,10,.54)
    b.cyl(u,y+height+.174,z,r*.54,.084,P.ink,10)
    b.cyl(u,y+height+.243,z,r*.687,.098,i%2?P.fire:P.honey,10)
    b.cyl(u,y+height*.52,z,r+.014,height*.479,P.ivory,10)
    b.box(u,y+height*.52,z+r+.014,.13,.135,.026,i%2?P.jade:P.red,PI*.25)
  }
}
export function bamboo(b,x,y,z,n=2,r=.58){
  for(let j=0;j<n;j++){
    const h=y+.157+j*.295
    b.cyl(x,h,z,r,.284,j%2?0xcc8338:0xd39349,20)
    b.cyl(x,h+.104,z,r+.019,.064,P.honey,20)
    b.cyl(x,h-.119,z,r+.012,.048,0x804222,20)
    for(let i=0;i<8;i++)b.box(x+sin(i*PI/4)*r,h,z+cos(i*PI/4)*r,.059,.256,.036,0xa45425,0,i*PI/4)
  }
  b.cyl(x,y+n*.295+.05,z,r,.121,0xeeae58,20,.96)
  b.ring(x,y+n*.295+.107,z,.113,.031,0x774629,0)
}
export function garnish(b,x,y,z){
  for(let k=0;k<7;k++){
    let a=k*PI*2/7
    b.ell(x+sin(a)*.167,y+.063,z+cos(a)*.167,.071,.063,.21,k%2?0x68b538:0x21874d,0,a,-.135,7)
  }
  for(let j=-1;j<=1;j++)b.ell(x+.114*j,y+.131,z+.103*(j%2),.094,.073,.083,j%2?0xe43712:0xff851a,0,0,0,8)
}
export function foodTray(b,x,y,z,index){
  b.at(x,y,z,.28*sin(index),()=>{
    b.cyl(0,.067,0,.572,.14,china,20,1.16)
    b.ring(0,.14,0,.632,.018,0x078597)
    for(let k=0;k<5;k++){
      const u=sin(k*PI*.4)*.35,v=cos(k*PI*.4)*.35
      if(index%2){
        b.ell(u,.216,v,.201,.124,.149,0xff9c3f,0,k*PI*.4,0,8)
        b.ell(u+.027,.301,v,.067,.056,.061,0xea461b)
      }else{
        b.cyl(u,.228,v,.156,.178,0xf9c75e,9,1.053)
        b.cyl(u,.321,v,.124,.04,0xfa6a1f,8)
        b.ell(u,.35,v,.05,.062,.048,P.leaf)
      }
    }
    garnish(b,0,.211,0)
  })
}
export function foliage(b,x,y,z,r=1){
  b.at(x,y,z,0,()=>{
    b.cyl(0,.31,0,.241,.626,P.jade,10,1.526)
    b.cyl(0,.616,0,.389,.096,0xe6a247)
    for(let j=0;j<12;j++){
      let a=j*2.4,h=.832+(j%4)*.145,u=sin(a)*.228,v=cos(a)*.228
      b.rod(0,.61,0,u,h,v,.017,P.leaf,5)
      b.ell(u,h,v,.092,.395,.127,[0x529c53,0x2b9873,0xa4c554][j%3],.269,a,.702,7)
    }
  },r)
}
export function rolls(b,x,y,z,i){
  // 起皱的纸签与夹子，代替贴图。
  for(let j=0;j<4;j++){
    const u=x+j*.41,k=(i+j)%3,h=.725+.076*k
    b.box(u,y-h*.5,z,.346,h,.021,0xf9eac5,.017*k)
    b.box(u,y-.031,z+.02,.111,.088,.064,P.brass)
    b.box(u,y-.18,z+.02,.247,.058,.009,j%2?P.fire:P.jade)
    for(let n=0;n<5;n++)b.box(u-.025*(n%2),y-.295-.075*n,z+.016,.238-(n%2)*.071,.018,.012,iron)
    if(!k)b.box(u+.076,y-h+.132,z+.031,.12,.12,.016,0xdf4328,.27)
  }
}
export function canopy(b,x,y,z,w){
  b.box(x,y,z,w,.524,1.086,nickel)
  b.box(x,y-.308,z+.154,w+.168,.145,1.341,iron)
  for(let i=0;i<Math.floor(w/.151);i++)
    b.box(x-w*.5+.162+i*.148,y-.018,z+.548,.081,.294,.046,0x3d5961,-.12)
  for(let i of [-1,1]){
    b.rod(x+w*.384*i,y,z,x+w*.384*i,y+2.572,z,.049,0x71969e)
    b.box(x+w*.384*i,y-.248,z+.759,.146,.139,.196,P.honey)
  }
}
export function potHook(b,x,y,z,seed){
  b.ring(x,y-.118,z,.105,.018,P.honey,0)
  b.rod(x,y-.208,z,x,y-.917,z,.041,iron)
  b.rod(x,y-.24,z,x,y-.586,z,.064,0xbf6227)
  if(seed%2){
    b.cyl(x,y-1.251,z,.418,.159,0x152d39,16,1.05,0,0,rad)
    b.cyl(x,y-1.251,z+.106,.289,.06,0x356276,16,1,0,0,rad)
    b.ring(x,y-1.251,z+.11,.42,.029,nickel,0)
  }else{
    b.ell(x,y-1.169,z,.246,.213,.123,nickel)
    b.ring(x,y-1.169,z+.049,.219,.023,0xdedbc9,0)
  }
}
export function buoy(b,x,y,z){
  b.ring(x,y,z,.472,.108,0xf05525,0)
  b.ring(x,y,z,.614,.027,P.milk,0)
  for(let j=0;j<4;j++){
    let a=j*rad
    b.rod(x+.469*sin(a-.203),y+.469*cos(a-.203),z,x+.469*sin(a+.203),y+.469*cos(a+.203),z,.123,P.milk)
  }
}
export function pipeRun(b,x,y,z,end,r=.092){
  b.rod(x,y,z,end,y,z,r,0x77949c)
  for(let u=x+.41;u<end;u+=2.147){
    b.cyl(u,y,z,r*1.39,.119,iron,10,1,rad)
    b.cyl(u+.051,y,z,r*1.51,.052,P.honey,10,1,rad)
  }
}
export function crate(b,x,y,z,c=0x175d62){
  b.box(x,y+.311,z,1.276,.596,.824,c)
  for(let h of [.061,.563,.617])b.box(x,y+h,z,1.31,.042,.879,0x4c999f)
  for(let i=0;i<9;i++)for(let j=0;j<2;j++)
    b.box(x-.552+i*.14,y+.219+j*.167,z+.411,.092,.114,.023,0x0d394a)
  b.box(x+.267,y+.291,z+.44,.41,.305,.026,0xffe4b2)
  b.box(x+.267,y+.31,z+.458,.278,.057,.012,0xc34822)
}
