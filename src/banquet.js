// 道路坐标 s 向前递增。分道标记从左到右，X 餐车，_ 横杆，^ 垂帘，o 铜钱，* 金单。
// 前两段逐个教动作，后两段将换道、跳和俯身串起来。无随机必死路段。
import {nightRun,lionCue,ringParade} from './ferry.js'
const chart=[
  [12,'.o.'],[17,'.o.'],[23,'.o.'],[32,'oXo'],[39,'o.o'],[48,'XXo'],[55,'..o'],[64,'.oX'],
  [71,'.o.'],[80,'oXX'],[87,'o..'],[99,'___'],[105,'o.o'],[113,'.o.'],[122,'___'],[129,'.*.'],[138,'XoX'],
  [158,'.o.'],[167,'^^^'],[175,'o.o'],[184,'oXX'],[193,'o..'],[201,'^^^'],[210,'.o.'],[219,'___'],
  [228,'..o'],[238,'XXo'],[246,'..o'],[255,'^^^'],[265,'XoX'],[274,'.o.'],[283,'___'],
  [309,'o.o'],[318,'oXX'],[327,'o..'],[335,'__X'],[344,'oX.'],[353,'^^^'],[362,'XoX'],[369,'.o.'],
  [377,'XX*'],[385,'..o'],[394,'X__'],[403,'XoX'],[412,'^^^'],[420,'o..'],[428,'oXX'],[437,'___'],
  [460,'o.o'],[469,'XXo'],[477,'..o'],[485,'X^^'],[493,'XoX'],[502,'__X'],[510,'oXX'],[517,'o..'],
  [526,'^^X'],[534,'XoX'],[543,'X__'],[551,'XXo'],[559,'^^^'],[567,'.oX'],[575,'*XX'],[584,'___'],
  [593,'ooo'],[601,'ooo'],[608,'ooo']
]
const sections=[0,148,297,449],areas=['传菜走廊','满堂彩','海景宴会厅','码头冲刺']
export const goal=617
export const lane=2.7
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export class Banquet{
  constructor(io,night=false){
    this.io=io;this.night=night
    let gold=0
    this.objects=(night?nightRun:chart).flatMap(([s,row])=>[...row].flatMap((type,i)=>type==='.'?[]:
      [{s,type,x:(i-1)*lane,bit:type==='*'?1<<gold++:0}]))
    this.reset()
  }
  reset(){
    this.collected=0;this.clock=0;this.point=0;this.misses=0;this.save=0
    this.rung=new Set();this.dents=0;this.blocks=0;this.coins=0;this.streak=0;this.shield=false
    for(const o of this.objects){o.used=false;o.hit=-1}
    this.restore()
  }
  restore(){
    this.s=sections[this.point]
    this.x=this.y=this.vy=this.target=this.inv=this.crash=this.buffer=this.duck=this.done=this.tilt=this.boost=0
    this.bell=this.silence=0
    for(const o of this.objects){o.served=-1;o.tempo=0}
    this.life=3;this.speed=0;this.crouch=false;this.spark=0;this.jumpAge=2;this.land=0
    for(const o of this.objects)if(o.s>this.s&&o.type!=='*'&&o.type!=='o'){o.used=false;o.hit=-1}
  }
  press(k){
    if(this.crash||this.done)return
    if(k==='KeyD'||k==='KeyA'){
      this.target=clamp(this.target+(k==='KeyA'?-1:1),-1,1)
      this.io.sound('flick',.32)
    }
    if(k==='Space')this.buffer=.18
    if(k==='KeyS')this.duck=this.io.help()?.57:.48
  }
  bellRow(){
    if(this.done||this.crash||this.silence>0)return null
    if(this.night)return lionCue(this.objects,this.s)
    // All the trolleys from one table leave together. Never remove a
    // bar, curtain, coin or receipt, even when it occupies the same row.
    return this.objects.find(o=>o.type==='X'&&!o.used&&o.s-this.s>=9&&o.s-this.s<=24)?.s??null
  }
  canTrick(){return this.bellRow()!==null}
  // The lane remains occupied until the cart's rear clears the hem. A lion
  // beyond the cloth can already hear F, but the player still needs S here.
  curtainPrompt(){
    if(this.done||this.crash)return
    return this.objects.find(o=>o.type==='^'&&!o.used&&o.s>this.s-2.82&&
      o.s<this.s+Math.max(5,this.speed)*1.4&&
      (o.x===this.target*lane||this.crouch&&o.s<this.s+1.5&&Math.abs(this.x-o.x)<1.38))
  }
  trick(){
    const s=this.bellRow()
    if(s===null)return false
    this.bell=.68;this.silence=this.night?.43:5.6
    if(this.night){this.rung.add(s);this.io.sound('lion',this.rung.size)}
    for(const o of this.objects)if((o.type==='X'||o.type==='L')&&o.s===s&&!o.used){
      if(this.night)ringParade(o,this.x,s-this.s)
      o.served=this.clock;o.used=true
    }
    return true
  }
  tick(dt,keys){
    this.bell=Math.max(0,this.bell-dt);this.silence=Math.max(0,this.silence-dt)
    this.clock+=dt
    if(this.done){
      this.done+=dt
      const a=clamp(this.done/2.81,0,1)
      this.s=goal+16*(1-(1-a)**2)
      this.x*=Math.exp(-dt*3.67)
      this.y=Math.max(0,this.y-6*dt)
      this.crouch=false;this.tilt*=Math.exp(-dt*7)
      if(this.done>3.584)this.io.win()
      return
    }
    if(this.crash){
      this.crash-=dt
      if(this.crash<=0)this.restore()
      return
    }
    this.spark=Math.max(0,this.spark-dt);this.jumpAge+=dt
    this.land=Math.max(0,this.land-dt)
    const help=this.io.help()
    this.inv=Math.max(0,this.inv-dt)
    this.boost+=clamp((keys.KeyW?1:0)-this.boost,-dt*4,dt*2.6)
    this.speed=Math.min(this.speed+dt*7,(help?5.52:7.38)+this.point*.48+this.boost*2.37)
    this.s+=this.speed*dt
    if(this.s>=sections[this.point+1]){
      this.point++;this.life=Math.min(3,this.life+1)
      this.io.checkpoint(this.point,areas[this.point]+'　·　补修餐车')
    }
    const u=this.target*lane-this.x
    this.x+=clamp(u,-dt*10.3,dt*10.3)
    this.tilt+=(clamp(u*.55,-1,1)-this.tilt)*dt*12
    if(this.buffer>0&&!this.y){this.vy=8.25;this.buffer=0;this.jumpAge=0;this.io.sound('jump',.92)}
    this.buffer-=dt;this.duck-=dt
    this.vy-=dt*22.5
    this.y=Math.max(0,this.y+this.vy*dt)
    if(!this.y){if(this.vy<-3)this.land=.164;this.vy=0}
    this.crouch=(!!keys.KeyS||this.duck>0)&&!this.y
    for(const o of this.objects){
      if(o.used||o.s>this.s+2.04||o.s<this.s-2.04)continue
      const {type}=o,ds=o.s-this.s,dx=Math.abs(o.x-this.x)
      // Different depths for a cart, the two axles and the thin cloth.
      // A sloping corner forgives the last few centimetres of a lane change.
      if(type==='X'||type==='L'){
        if(dx>1.805||Math.abs(ds)+Math.max(0,dx-1.356)*.52>1.969)continue
      }else if(type==='*'||type==='o'){
        if(dx>1.1||ds>.52||ds<-.64)continue
      }else if(dx>2.037||Math.abs(ds)>(type==='_'?1.015:.734))continue
      if(type==='*'||type==='o'){
        o.used=true
        if(type==='*'){this.collected|=o.bit;this.io.collect(this.collected)}
        else{
          this.coins++;this.streak++;this.spark=.268
          this.io.sound('pan',[62,65,67,69,72,74,77,81][(this.streak-1)%8])
          if(this.streak%8===0&&!this.shield){this.shield=true;this.io.notify('集齐八枚铜钱　·　抵挡一次碰撞',1.28)}
        }
        continue
      }
      if(type==='_'&&this.y>.54||type==='^'&&this.crouch)continue
      o.used=true;o.hit=this.clock
      const missed=this.night&&this.objects.some(x=>x.type==='L'&&x.s===o.s)
      if(missed)for(const x of this.objects)if(x.s===o.s&&x!==o){x.used=true;x.served=this.clock}
      if(this.inv)continue
      this.inv=1.37;this.streak=0
      if(this.shield){this.shield=false;this.blocks++;this.io.sound('escape');this.io.notify('铜钱护身　·　挡住了！',.8);continue}
      this.dents++;this.life--;this.speed*=.52;this.io.sound('plate')
      this.io.notify(missed?'见醒狮按 F　·　鸣铃开道':type==='X'?'避开餐车　·　点按 A / D 换道':type==='_'?'碰到横杆了　·　空格跳过':'碰到布帘了　·　按住 S 俯身',1.17)
      if(!this.life){
        this.misses++;this.crash=.86
        this.io.notify('车轮散了！回到上一处补给点',1.35)
      }
    }
    if(this.s>=goal){this.done=dt;this.io.sound('cart6')}
  }
  read(){
    const next=this.objects.find(o=>o.x===this.target*lane&&o.s>this.s&&o.s<this.s+17&&!o.used&&'X_^'.includes(o.type))
    const seconds=next?(next.s-this.s)/Math.max(this.speed,5):9
    const curtain=this.curtainPrompt()
    let title='',cue=false
    if(this.done)title='七号桌，今晚提前打烊！'
    else if(this.crash)title='修车中…'
    else if(curtain){
      cue=!this.crouch&&curtain.s-this.s<.92*Math.max(this.speed,5)&&curtain.s>this.s-.734
      title=curtain.s<this.s-1.68?'':this.crouch||curtain.s<this.s-.734?'保持俯身':'按住 S　钻过布帘'
    }
    else if(this.night&&this.canTrick()){
      cue=true;title='按 F 鸣铃　·　叫醒舞狮'
    }
    else if(next?.type==='_'&&seconds>0&&seconds<1.55){
      cue=seconds<.62&&!this.y
      title=this.y?'':cue?'空格　现在跳！':'前方横杆　·　准备跳'
    }else if(next?.type==='X')title='换道　·　A / D'
    else if(this.s<23||this.s>587)title=areas[this.point]+'　·　还剩 '+Math.ceil(goal-this.s)+' 米'
    const crossing=this.night&&!curtain&&this.objects.some(o=>o.type==='L'&&o.used&&o.s-this.s> -5&&
      (o.s-this.s<12||o.served>=0&&this.clock-o.served<.87))
    const first=this.night&&this.s<41&&!this.rung.has(41)
    return {progress:this.s/goal,resource:'车况 '+('◆'.repeat(this.life)+'◇'.repeat(3-this.life))+(this.shield?'　护盾':'　铜钱 '+this.streak%8+'/8'),
      title:crossing?'':title,cue:cue&&!crossing,hint:crossing?title:curtain||this.night&&this.canTrick()?'':first?'前面有醒狮　·　见到金色提示就按 F 开路':
      this.night&&this.s<77?'A / D 换道　·　空格跳　·　S 躲蓝帘':
      this.night&&this.s<587?'':this.s<55?'点按 A / D 换道　·　连收八枚铜钱，获得一层护盾':
      this.s<89?'按住 W 加速　·　松开恢复巡航':
      this.s<=122&&next?.type!=='_'?'靠近橙色横杆，再按空格':
      this.s>147&&this.s<167&&next?.type!=='^'?'遇到蓝帘，按住 S 低头穿过':
      this.s>586&&!this.done?'最后一段！按住 W 冲向海边':''}
  }
}
