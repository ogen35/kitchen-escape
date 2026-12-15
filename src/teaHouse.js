import * as T from '../vendor/three.module.min.js'
import {group,make,place,rad,palette as P,sign,lantern} from './art.js'
import {cups,foliage,teaPot,potHook} from './props.js'
import {craft} from './studio.js'
import {tickle} from './plume.js'
import {actionMarks} from './acting.js'
import {midnightWall,nightCat} from './teaNight.js'
import {halo} from './light.js'

const {sin,cos,PI,min,max,abs}=Math
const clamp=a=>min(1,max(0,a))
const ease=a=>{const t=clamp(a);return t*t*(3-2*t)}
const jade=0x276866, shade=0x164d51, ochre=0xce8848, lacquer=0x803528

// Keep the palm on a moving handle or hat brim. The elbow follows the
// shortest turn from the startled pose.
function holdObject(torso,right,prop,anchor,name){
  const grip=new T.Vector3(),pose=new T.Quaternion()
  const palm=new T.Vector3(.834,-.219,.638),length=palm.length()
  palm.normalize()
  right.name=name
  return reach=>{
    right.scale.setScalar(1)
    if(reach<=0)return
    grip.fromArray(anchor)
    prop.localToWorld(grip)
    torso.worldToLocal(grip).sub(right.position)
    const size=grip.length()/length
    pose.setFromUnitVectors(palm,grip.normalize())
    right.quaternion.slerp(pose,reach)
    right.scale.setScalar(1+(size-1)*reach)
  }
}

// Give the reaching arm a bend over the counter. Only the length of each
// sleeve changes. The cuff, hand and elbow all retain the same thickness.
function reachingArm(torso,pose,coat,cream,skin){
  const sleeve=place(torso,make(({cyl})=>cyl(0,.5,0,.197,1,coat,10)))
  const cuff=place(torso,make(({cyl})=>cyl(0,.5,0,.145,1,cream,10)))
  const elbow=place(torso,make(({ell})=>ell(0,0,0,.197,.2,.197,coat)))
  const hand=place(torso,make(({ell})=>ell(0,0,0,.162,.163,.155,skin)))
  const axis=new T.Vector3(0,1,0),dir=new T.Vector3(),bend=new T.Vector3()
  function link(m,a,b){
    dir.subVectors(b,a)
    m.position.copy(a)
    m.scale.y=dir.length()
    m.quaternion.setFromUnitVectors(axis,dir.normalize())
  }
  return grip=>{
    pose.updateMatrix()
    const palm=hand.position.set(.834,-.219,.638).applyMatrix4(pose.matrix)
    const joint=elbow.position.set(.462,-.588,.257).applyMatrix4(pose.matrix)
    bend.lerpVectors(pose.position,palm,.55)
    bend.x+=.097
    bend.y-=.35
    bend.z=.865
    joint.lerp(bend,grip)
    link(sleeve,pose.position,joint)
    link(cuff,joint,palm)
  }
}

// The brow of the steamer is one plane in front of the chicken. The spout
// is on the far side. Sample the lip once on release, then fall in the same
// coordinate system as the cup, even if the tray has been whisked away.
function bloomingTea(parent,bed,pot,player){
  const {night}=player
  const bowl=place(parent,make(({cyl,ring})=>{
    cyl(0,.045,0,.439,.063,0x18564b,20)
    cyl(0,.079,0,.416,.036,0x81b498,20)
    cyl(0,.18,0,.196,.186,P.milk,20,1.777)
    cyl(0,.266,0,.356,.043,0x18665e,20)
    cyl(0,.291,0,.316,.016,0xc86818,20)
    ring(0,.281,0,.352,.021,P.milk)
  }),bed.x-parent.position.x+(night?.311:-.582),bed.y+.012,1.289,0,1.068)
  bowl.name='flower-bowl'
  const cover=place(bowl,make(({cyl,ell})=>{
    cyl(0,.049,0,.349,.097,P.milk,20,.487)
    cyl(0,.018,0,.357,.034,0x226358,20)
    ell(0,.132,0,.091,.073,.089,0x207c6c)
  }))
  cover.name='bowl-lid'
  const flower=place(bowl,make(({ell,rod})=>{
    rod(0,0,0,0,.317,0,.048,0x19654a,7)
    for(let s of [-1,1])ell(s*.183,.071,0,.252,.077,.124,0x31855d,s*.243)
    for(let i=0;i<7;i++){
      const a=i*PI*2/7
      ell(.216*sin(a),.391+.196*cos(a),.017,.152,.207,.093,i%2?0xff7564:0xff4360,-a)
    }
    ell(0,.391,.137,.158,.15,.118,0xffd247)
  }),0,.276)
  flower.name='blooming-tea'
  const bead=place(bowl,make(({ell,cyl})=>{
    ell(0,0,0,.128,.137,.125,0xffad2b)
    cyl(0,.116,0,.107,.177,0xffad2b,9,.125)
    ell(-.035,.038,.106,.035,.052,.022,0xfff6cf)
  },false))
  bead.name='tea-drop'
  const lip=new T.Vector3(),target=new T.Vector3(.047,.292,0)
  const duration=night?.481:.341
  let released=false
  return (timer,reduced)=>{
    const elapsed=timer-.241,flight=clamp(elapsed/duration),time=elapsed-duration
    if(elapsed<0)released=false
    const forming=ease((elapsed+.099)/.099)
    bead.visible=!reduced&&forming>0&&flight<1
    if(bead.visible){
      if(!released){
        lip.set(-.588,.586,.156)
        bowl.worldToLocal(pot.localToWorld(lip))
        lip.y-=forming*.128
        released=elapsed>=0
      }
      bead.position.lerpVectors(lip,target,flight)
      bead.position.y=lip.y+(target.y-lip.y)*flight*flight
      bead.scale.set(forming,(1.12+.33*flight)*forming,forming)
    }
    const u=reduced?Number(time>0):clamp(time/.384)
    const pop=4*u*(1-u)
    cover.position.set(-.252-(night?.961:.561)*(1-(1-u)**2),.328*(1-u)+.039*u+.537*pop,-.038-(night?.451:.947)*ease((u-.688)/.312))
    cover.rotation.z=.346*(1-u)+2*PI*ease(u)
    const open=reduced?u:ease((time-.203)/.153)
    flower.visible=open>0
    flower.scale.set(open**1.86,open*(1+.309*sin(PI*open)),open)
    flower.rotation.z=reduced?0:.295*sin(max(0,time)*22)*(1-ease(time/.649))
    // Leave room for the chicken if the player stops to smell the tea.
    if(!reduced&&time>.6){
      const gap=player.x-(parent.position.x+bowl.position.x)
      const nod=ease((time-.6)/.4)*ease(1-abs(gap)/1.32)*ease(1-abs(player.y-bed.y)/.618)
      flower.rotation.z+=nod*max(-1,min(1,gap*2.2))
      flower.scale.y*=1-.44*nod
    }
  }
}

// The bun is a child of the tray at rest. In flight, keep its arc tied to
// the release point and moving hat, independent of the catcher's wrist.
function hatTrick(cook,tray,bun,hat,night){
  const from=new T.Vector3(),to=new T.Vector3(),arc=new T.Vector3()
  let released=false
  return (seconds,reduced)=>{
    const duration=night?.579:.559
    const u=clamp(seconds/duration)
    const returnToTray=ease((seconds-1.556)/.491)
    bun.position.set(0,.169,0)
    bun.rotation.z=0
    if(seconds<=0||reduced){
      released=false
      return
    }
    if(returnToTray===1)return
    if(!released){
      from.copy(bun.position)
      cook.worldToLocal(tray.localToWorld(from))
      released=true
    }
    to.set(.052,.651,0)
    cook.worldToLocal(hat.localToWorld(to))
    const bounce=clamp((seconds-duration)/.294)
    const dip=sin(PI*returnToTray)
    arc.lerpVectors(from,to,u)
    arc.x-=.539*sin(PI*u)
    arc.y+=(night?.789:1.649)*4*u*(1-u)+.181*sin(PI*bounce)+.287*dip
    tray.worldToLocal(cook.localToWorld(arc))
    bun.position.lerpVectors(arc,bun.position,returnToTray)
    bun.rotation.z=.407*sin(2*PI*u)+.14*sin(PI*bounce)-.169*dip
  }
}

// The chef and the plate have separate pivots. A flick of the wrist sends
// the bun up, then the plate takes its weight again on the catch.
function counterCook(parent,player,vent,x,index){
  const coat=index%2?0x528e83:0x3a7d7b,skin=index%2?0xe99a65:0xf1b275
  const cream=0xdac999, hair=0x3e2928
  const cook=group(parent,x,index===2?1.762:1.01,-3.806)
  cook.name='dim-sum-chef'
  const torso=place(cook,make(b=>{
    b.cyl(0,.38,0,.624,1.56,coat,12,.9)
    b.cyl(0,-1.668,0,.632,2.605,coat,12,.984)
    b.ell(0,1.1,0,.667,.36,.561,coat)
    b.cyl(0,1.431,0,.242,.55,skin)
    b.cyl(0,1.355,0,.399,.206,0xbd3921,12,.72)
    b.box(.1,1.132,.506,.153,.442,.122,0xce432c,.61)
    b.box(-.115,1.159,.511,.162,.36,.123,0xc13725,-.59)
  }))
  const head=place(torso,make(b=>{
    b.ell(0,.437,0,.479,.523,.47,skin)
    b.ell(0,.622,-.151,.478,.449,.41,hair)
    b.ell(0,.434,.455,.113,.124,.123,skin)
    for(const s of [-1,1]){
      b.ell(.455*s,.376,.025,.099,.122,.079,skin)
      if(index%2)b.ell(s*.108,.298,.454,.146,.05,.071,hair,-s*.31)
    }
  }),0,1.43)
  const eyes=place(head,make(({ell})=>{
    for(const s of [-1,1])ell(s*.177,0,.434,.041,.049,.03,hair)
  }),0,.547)
  const hat=place(head,make(b=>{
    b.cyl(0,.161,0,.497,.4,cream,16,1.03)
    b.ell(0,.41,0,.611,.278,.554,cream)
    b.cyl(0,.067,0,.516,.116,0xc86b39,16)
  }),0,.709)
  const arm=s=>place(torso,make(b=>{
    b.rod(0,0,0,s*.462,-.588,.257,.22,coat,10)
    b.ell(s*.462,-.588,.257,.215,.216,.202,coat)
    const sleeve=index===2&&s>0?.137:.176
    b.rod(s*.462,-.588,.257,s*.803,-.27,.603,sleeve,cream,10)
    b.ell(s*.834,-.219,.638,sleeve,.984*sleeve,.958*sleeve,skin)
  }),s*.473,1.129,.041)
  const teapot=index===2,late=player.night&&index===1
  const left=arm(-1),right=teapot||late?group(torso,.473,1.129,.041):arm(1)
  const bend=teapot||late?reachingArm(torso,right,coat,cream,skin):null
  const tray=place(left,make(b=>{
    b.cyl(0,.063,0,.512,.116,cream,20,1.247)
    b.cyl(0,.098,0,.621,.042,0x4f917d,20)
    b.cyl(0,.139,0,.631,.052,cream,20)
  }),-.834,-.13,.679)
  const bun=place(tray,make(b=>{
    if(teapot)return b.at(0,0,0,PI,()=>teaPot(b,0,0,0,0xc97337),.922)
    b.ell(0,.218,0,.408,.298,.366,0xffbb5d)
    for(let j=0;j<6;j++){
      const a=j*PI/3
      b.ell(.124*sin(a),.456,.124*cos(a),.083,.128,.115,0xffbb5d,0,a,.33,8)
    }
    b.ell(0,.543,0,.097,.063,.089,0xca4826)
  }),0,.167)
  bun.name=teapot?'tipping-teapot':'flying-bun'
  const recover=teapot?holdObject(torso,right,bun,[.521,.396,-.105],'teapot-hand'):null
  const adjust=late?holdObject(torso,right,hat,[.481,.156,.157],'hat-hand'):null
  if(adjust)hat.name='night-hat'
  const spill=teapot?bloomingTea(parent,player.beds.find(b=>b.x>vent),bun,player):null
  const onHat=index===1?hatTrick(cook,tray,bun,hat,late):null
  if(teapot)head.name='tea-cook-gaze'
  cook.scale.setScalar(1.47)
  const impact=onHat?actionMarks(hat,3):null
  const tickled=onHat&&!late?tickle(cook,head,player):null
  const mouth=tickled&&place(head,make(({ell})=>ell(0,0,0,.068,.077,.043,0x632b23)),0,.184,.426)
  // Wait for a genuine pass. An early stop in the column holds the crouch
  // until the bird actually clears the cook, including on the upper route.
  let fired=-1,cleared=-1,overhead=false
  return (t,camera,reduced)=>{
    const dx=player.x-vent
    if(player.clock<fired||dx< -3){fired=cleared=-1;overhead=false}
    if(fired<0&&dx>=-1.16&&dx<2.4&&!player.fall&&!player.caught&&
      (player.jet||player.vx>0&&(dx>-.2||player.night))){
      fired=max(0,player.clock-(dx+1.16)/max(3.2,player.vx))
      overhead=player.night&&player.y>3.39
    }
    const age=fired<0||reduced?-1:player.clock-fired
    const clearAt=teapot?(player.night?4.97:4.213):late?(overhead?2.824:1.317):1.821
    const landed=player.stand&&player.stand.x>vent&&age>.92
    if(age>0&&cleared<0&&(dx>=clearAt||player.fall||dx< -1.56||landed)){
      cleared=player.clock-max(0,dx-clearAt)/max(player.vx,3.2)
    }
    const pass=cleared<0||reduced?-1:player.clock-cleared
    const gaze=max(-1.08,min(1.08,(player.x-parent.position.x-x)*.38))
    const idle=reduced?0:.019*sin(t*3.6)
    torso.position.set(0,idle,0)
    torso.rotation.z=idle
    left.rotation.set(0,0,0)
    right.rotation.set(0,0,.069*sin(t*2.96))
    head.rotation.set(.182,gaze,0)
    head.position.set(0,1.43,0)
    hat.position.set(0,.709,0)
    hat.rotation.z=-.05
    bun.position.set(0,.169,0)
    bun.rotation.z=0
    eyes.scale.y=1
    let grip=0,tip=0,toss=-1
    if(teapot){
      // Catch the handle just too late. A single bead has already fallen.
      // Pass under the bird by the day counter, inspect the cup, then turn
      // after the diner who made the unexpected order.
      const night=player.night,high=night&&overhead
      tip=night&&!high?age-.743:age
      const jolt=ease(tip/.158)-ease((tip-.298)/.283)
      const tilt=ease((tip-.049)/.183)-ease((tip-.257)/.219)
      const lift=ease(tip/.169)-ease((tip-(night&&!high?1.241:.496))/.227)
      grip=ease((tip-.244)/.141)-ease((tip-.538)/.161)
      // Lead him out beside the cup while the bird is still passing.
      // Advance on both the clock and actual clearance, including a slow hop.
      const peekEarly=min(ease((tip-.738)/.28),ease((dx-2.105)/1.86))
      const rise=night?ease((pass-.054)/.247):max(peekEarly,ease(pass/.228))
      const duck=night&&!high?0:ease((tip-.48)/.269)-rise
      const shift=night&&!high?0:ease((tip-(night?.517:.478))/(night?.513:.385))-ease((pass-1.23)/.868)
      const sniff=night&&!high?ease((tip-.799)/.271)-ease((tip-1.414)/.22):
        ease((pass-.115)/.298)-ease((pass-.566)/.22)
      const look=night?ease((tip-1.446)/.24):ease((pass-.623)/.203)
      const peek=look-ease((tip-2.552)/.431)
      const shelter=ease((pass-1.09)/.419)*(1-ease((dx-4.86)/1.68))
      torso.position.x=-(night?2.82:3.612)*shift-.073*sniff-.043*jolt
      torso.position.y+=(night&&!high?.975:.281)*lift-2.442*duck-.296*sniff+.317*shelter
      torso.rotation.z+=-.147*jolt+.169*sniff-.125*peek
      left.rotation.z=-.518*lift+.275*duck+.143*sniff-.875*shelter
      left.rotation.y=-.294*sniff-.481*lift
      right.rotation.z=.478*jolt+.33*peek
      right.rotation.y=-.859*(ease(age/.11)-peek)
      head.rotation.y=gaze*(1-grip)*(1-sniff)*(1-peek)-.989*grip-.237*sniff+1.338*peek
      head.rotation.x=.291-.478*jolt+.437*sniff-.323*peek+.28*duck
      head.rotation.z=.114*peek+.062*sniff
      hat.rotation.z+=.125*peek
      eyes.scale.y=1-.87*(ease((tip-.256)/.041)-ease((tip-.367)/.061))
      bun.rotation.z=1.162*tilt
      bun.position.x=-.231*tilt
      bun.position.y+=.293*tilt
    }else if(onHat){
      // Upper route brushes the air above his toque. Down below he saves
      // the plate, checks it twice, and never notices where the bun went.
      const skim=late&&overhead
      const lower=late&&!overhead
      const flinch=ease(age/.12)-ease((age-.141)/.193)
      const duck=lower?0:ease((age-.045)/.263)-ease((pass-.054)/.276)
      const lunge=ease((age-.129)/.372)-ease((pass-1.496)/.549)
      const sneak=lower?ease(age/.236)-ease((pass-.043)/.23):0
      const flick=skim?0:ease(pass/.092)-ease((pass-.103)/.223)
      toss=skim?-1:pass-.057
      const hit=skim?pass-.535:toss-(late?.579:.559)
      const bob=sin(PI*clamp(hit/.196))
      const lift=skim?4*clamp(pass/.535)*(1-clamp(pass/.535)):0
      grip=skim?ease((pass-.294)/.203)-ease((pass-.843)/.28):0
      const trayLook=ease((hit+.076)/.192)-ease((hit-.343)/.153)
      const glance=ease((hit-.267)/.2)-ease((hit-.764)/.228)
      const bow=sin(PI*clamp((toss-1.456)/.536))
      torso.position.x=-(late?.947:1.57)*lunge-.305*bow
      torso.position.y+=.139*flinch-(late?1.855:1.373)*duck-.215*bob+.277*sneak
      torso.rotation.z+=-.158*flinch+.072*duck+.223*bow+.121*trayLook-.118*glance
      head.rotation.y=gaze*(1-lunge)-.816*lunge+.285*lift+1.882*glance
      head.rotation.x=.129-.394*flinch+.296*duck+.419*trayLook-.438*glance+.211*bow-.337*lift
      head.rotation.z=.147*trayLook-.183*glance
      hat.position.y+=.955*lift-.121*bob
      hat.position.x=.217*lift
      hat.rotation.z+=-.543*lift+.171*glance+.152*bob
      eyes.scale.y=1-.91*bob
      if(tickled){
        const snuff=ease((age-.194)/.14)*(1-ease((pass+.012)/.106))
        const sneeze=ease((pass+.032)/.111)-ease((pass-.097)/.179)
        const follow=ease((age+.012)/.196)-ease((age-.237)/.107)
        head.rotation.y-=.218*snuff+.115*follow
        mouth.visible=sneeze>.03
        mouth.scale.setScalar(sneeze)
        head.rotation.x-=.218*sneeze+.724*snuff+.232*follow
        torso.position.y+=.057*snuff-.063*sneeze
        head.rotation.z-=.41*sneeze
        torso.rotation.z+=.097*sneeze
        hat.rotation.z+=.238*sneeze
        eyes.scale.y*=1-.96*sneeze-.62*snuff*(.52+.43*cos(age*38))
      }
      left.rotation.z=-(late?.98:.639)*duck-.818*sneak-.138*lunge-.416*bow-.396*flick
      const fold=ease((pass-1.297)/.419)*(1-ease((dx-4.86)/1.68))
      right.rotation.set(.079*trayLook,-.481*trayLook-(skim?.683:0)*lunge,.155+.564*flinch-1.766*duck+.278*glance+1.649*fold)
      impact(0,.814,.416,camera,hit/.213,.642,-1.405,.839)
    }else if(index===0){
      // The first chef keeps his order by lifting it over the bird.
      const raise=ease((age-.177)/.327)-ease((pass-.877)/.386)
      torso.position.y+=.753*raise
      torso.rotation.z-=.139*raise
      head.rotation.x+=.28*raise
      left.rotation.z=-1.037*raise
      left.rotation.y=-.287*raise
      right.rotation.z+=1.324*raise
    }else{
      // At the last pass the catch lifts the chef's own hat.
      const flinch=ease(age/.15)-ease((age-.338)/.38)
      const duck=ease(age/.213)-ease((pass-.109)/.27)
      const step=ease((age-.112)/.286)-ease((pass-1.019)/.591)
      const fly=clamp((pass-.163)/.546),lift=4*fly*(1-fly)
      const catchBun=sin(PI*clamp((pass-.709)/.239))
      torso.position.x=-1.824*step
      torso.position.y+=.073*flinch-1.448*duck-.192*catchBun
      torso.rotation.z+=-.169*flinch+.096*catchBun
      head.rotation.y=gaze-.686*lift
      head.rotation.x=.169-.294*flinch+.327*duck-.195*lift+.242*catchBun
      left.rotation.z=-.771*duck+.166*catchBun
      right.rotation.z+=.713*flinch-1.565*duck
      hat.position.y+=.667*lift
      hat.rotation.z+=-.281*lift
      bun.position.y+=1.454*lift
      bun.position.x=-.276*lift
      bun.rotation.z=-2*PI*ease(fly)
    }
    tray.rotation.z=-torso.rotation.z-left.rotation.z
    tray.rotation.y=-left.rotation.y
    if(recover)recover(grip)
    if(adjust)adjust(grip)
    if(bend)bend(grip)
    if(spill)spill(tip,reduced)
    if(tickled)tickled(age,pass,camera)
    if(onHat)onHat(toss,reduced)
  }
}

// The round window compresses the harbour down to four planes of colour.
// No lettering, rails or hanging tools cross the middle of the opening.
function riverWindow(b,dusk){
  const {cyl,ring,ell,box,rod}=b,y=3.786,z=-4.68
  cyl(0,y,z,3.61,.165,dusk?0xeb9369:0x84c4b2,56,1,0,0,rad)
  cyl(1.651,y+1.318,z+.138,.807,.044,0xffcc78,36,1,0,0,rad)
  for(const [x,h,r] of [[-1.516,1.586,1.262],[1.741,.531,1.001],[-.42,.491,.473]]){
    ell(x,y+h,z+.179,r,.099,.044,0xffd99a)
    ell(x+.171,y+h+.117,z+.168,r*.469,.137,.043,0xffd99a)
  }
  for(let i=-4;i<=4;i++){
    const x=i*.665,h=[.48,.76,.64,1.148,.73,.58,.395,.608,.469][i+4]
    box(x,y-1.443+h*.5,z+.171,.671,h,.058,dusk?0x8f6067:0x578e88)
  }
  ell(0,y-1.549,z+.227,3.124,.363,.105,0x32766f)
  box(-1.329,y-.91,z+.266,1.116,.618,.142,shade)
  cyl(-1.329,y-.368,z+.315,1.012,.501,shade,4,.304,0,PI*.01)
  rod(-1.329,y-.593,z+.326,-1.329,y+.346,z+.326,.041,shade)
  ring(0,y,z+.44,3.628,.184,lacquer,0,0,0,56)
  ring(0,y,z+.471,3.428,.054,ochre,0,0,0,56)
  for(let s of [-1,1])box(s*2.757,y,z+.53,.099,4.182,.121,lacquer)
}

function wall(b,kind,id){
  const {box,rod,ring,cyl}=b
  box(0,2,-5,12,18,.36,jade)
  box(0,-1.76,-3.179,12,5.339,3.282,shade)
  box(0,.953,-3.179,12,.16,3.282,0x385a55)
  box(0,.962,-1.538,12,.102,.061,0xa67245)
  box(0,-3.71,0,12,.366,8.813,0x1b4548)
  if(kind==='window'){
    riverWindow(b,id>6)
    foliage(b,-3.766,1.039,-3.129,1.47)
    if(id)teaPot(b,2.078,1.043,-3.13,0x985132)
  }else if(kind==='pass'){
    box(0,3.991,-4.617,10.013,6.019,.312,0x173e45)
    for(const s of [-1,1]){
      box(s*4.902,3.966,-4.059,.332,6.136,.632,lacquer)
      box(s*4.25,5.943,-4.01,1.901,.265,.497,lacquer,-s*.783)
    }
    box(0,6.853,-4.237,10.422,.426,.687,lacquer)
    box(0,6.611,-3.992,10.422,.071,.262,ochre)
    // A clear pass for the cook. Small bamboo stacks on this sill read as
    // additional landing pads, especially as the camera rises with a jump.
  }else if(kind==='tea'){
    rod(-4.308,5.698,-3.89,.431,5.698,-3.89,.065,ochre)
    for(let j=0;j<3;j++)b.at(-3.681+j*1.613,5.631,-3.854,0,()=>potHook(b,0,0,0,j),1.42)
    if(id!==5){
      b.at(2.993,1.036,-3.141,0,()=>teaPot(b,0,0,0,0xc77837),1.85)
      cups(b,1.483,1.036,-3.18)
      foliage(b,-4.529,1.036,-3.361,1.323)
    }
  }else if(kind==='fan'){
    cyl(-1.529,4.132,-4.52,1.861,.35,shade,32,1,0,0,rad)
    ring(-1.529,4.132,-4.169,1.883,.139,0x567d73,0)
    rod(3.357,1.018,-4.129,3.357,9.415,-4.129,.19,0xad693d)
    ring(3.355,2.195,-3.875,.521,.107,P.red,0)
    box(3.355,2.195,-3.875,1.047,.078,.115,P.red,.529)
  }
  box(5.917,4.561,-4.045,.281,7.321,.659,shade)
  box(0,7.494,-3.46,12,.438,1.021,shade)
  if(kind==='window'||(kind==='tea'&&id===1))lantern(b,4.596,5.018,-3.04,1.414,1.699)
}

export function buildTeaRoom(scene,player){
  const sections=[],actors=[]
  const {night}=player
  const plan=night?
    ['window','tea','pass','fan','tea','window','tea','pass','window','pass','tea']:
    ['window','tea','pass','pass','window','tea','pass','fan','window','pass','tea']
  const signs=night?{}:{0:'金 海 茶 楼',2:'七 号 桌',5:'招 牌 烧 卖',7:'高 温 蒸 汽'}
  const fan=make(({ell,cyl})=>{
    for(let i=0;i<4;i++){
      const a=i*rad
      ell(.92*sin(a),.92*cos(a),.015,.396,.702,.087,0x44817a,-a+.295)
    }
    cyl(0,0,.074,.312,.188,0x386261,12,1,0,0,rad)
  })
  const panels=new Map()
  for(let i=-1;i<=12;i++){
    const kind=plan[i]||'end',key=kind+(kind==='window'?(i===0?'cat':i>6?'dusk':'day'):i===10?'last':i===5?'spill':'')
    if(!panels.has(key))panels.set(key,make(b=>night?midnightWall(b,kind):wall(b,kind,i)))
    const m=place(scene,panels.get(key).clone(),i*12,0,0)
    sections.push(m)
    if(signs[i])place(m,sign(signs[i],3.669,.93,'#802f22','#f8cf86'),i?1.847:0,6.668,-2.963)
    if(i===0){
      if(night)actors.push(nightCat(m,player))
      else place(m,craft('cat'),1.538,1.084,-3.236,-.323,1.414)
    }
    if(night&&kind==='window')halo(m,4.604,5.113,-3.208,4.316,0xff842d,.478)
    if(kind==='pass'){
      if(night){
        const [vent,x,index]={2:[17.58,-3.646,1],7:[80.68,3.121,2],9:[108.75,3.819,4]}[i]
        actors.push(counterCook(m,player,vent,x,index))
      }else{
        const jet={2:0,3:1,6:2,9:4}[i],x=[-2.019,3.247,3.179,0,3.819][jet]
        actors.push(counterCook(m,player,player.fans[jet][0],x,jet))
      }
    }
    if(kind==='fan'){
      const blades=place(m,fan.clone(),-1.529,4.132,-4.126)
      actors.push((t,camera,reduced)=>{blades.rotation.z=reduced?0:-t*1.55})
    }
  }
  return (x,t,camera,reduced)=>{
    for(const wall of sections)wall.visible=abs(wall.position.x-x)<25
    for(const animate of actors)animate(t,camera,reduced)
  }
}

export function skyHatch(scene,night){
  const opening=group(scene,128.1,1.04,-2.04)
  opening.name='sky-hatch'
  place(opening,make(({box,rod,ell,cyl})=>{
    box(0,2.915,-.883,7.959,5.904,.23,night?0x476f9c:0xe58d61)
    cyl(1.948,3.805,-.692,.841,.091,night?0xffefbe:0xffdc89,36,1,0,0,rad)
    ell(-1.616,3.626,-.663,1.332,.108,.045,0xffd794)
    ell(-1.291,3.705,-.664,.467,.158,.058,0xffd794)
    box(0,.739,-.582,7.999,1.478,.208,0x387b83)
    for(let j=-5;j<6;j++){
      const x=j*.718,h=.468+.319*cos(j*13.96)
      box(x,1.474+h*.5,-.547,.724,h,.071,0x4b656f)
      if(j===-4||j===3)rod(x,1.466+h,-.526,x,2.077+h,-.526,.029,shade)
    }
    for(let j=0;j<3;j++)box(1.691+.252*sin(j*4),.357+j*.338,-.389,.987-.147*j,.092,.075,0xf5bc77)
    for(let s of [-1,1])box(s*4.134,2.992,.105,.321,6.495,.52,lacquer)
    box(0,5.945,.105,8.919,.408,.617,lacquer)
    box(0,5.728,.116,8.898,.087,.633,ochre)
  }))
  place(opening,sign('天 窗　→',2.827,.698),0,5.817,.48)
  const shutters=[-1,1].map(s=>place(opening,make(({box})=>{
    box(0,2.913,0,4.028,5.831,.221,0xaa4626)
    box(0,2.913,.105,3.618,5.45,.07,0xeead59)
    for(let j of [-1,1])box(0,2.914+j*1.43,.183,3.839,.117,.121,0xa94a23)
    box(s*-1.702,2.66,.214,.128,.841,.134,0x65422c)
  }),2*s,0,-.073))
  return x=>{
    opening.visible=x>108
    const open=ease((x-121.9)/4.47)
    for(let i=0;i<2;i++)shutters[i].position.x=(i*2-1)*(2.01+open*4.028)
  }
}
