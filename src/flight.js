// 横向距离、重力与蓄力都按秒积分。蒸汽给上升速度，水平速度完全留给玩家。
const clamp = (x,a,b)=>Math.max(a,Math.min(b,x))
const beds = [
  // 中心，笼面宽，高，装饰，垂直行程
  [0,6,0,'step'],[6.1,3.1,.48],[11.7,3.6,.06],[19.9,4.4,1.64],[26.4,5,.6,'step'],
  [32.35,2.8,1.15],[39.6,3.8,2.65],[45.7,2.9,2.17,'lift',.82],[51.3,3.1,1.8],[57.7,5,.65,'step'],
  [64.4,3,1.55,'lift',.69],[71.9,3.8,3.1],[78.8,3.4,2.45],[84.6,2.75,1.65,'lift',.7],[90.9,5,.54,'step'],
  [97.5,3.4,1.02],[105,3.4,2.87],[112.2,3.6,2.41,'lift',.67],[119,3.1,1.72],[126,6,1.06,'end']
]
const fans = [[15.88,3.27],[35.84,4.45],[68,5.3],[101.32,4.94],[108.75,4.95]]
const lids = [[32.45,1.15,0],[51.38,1.8,1.2],[78.9,2.45,1.8],[97.7,1.02,1.67],[119.14,1.72,.12]]
const slips = [[18.6,4.04],[47.5,4.48],[76,4.493]]
const tips = ['按住 D 助跑，空格起跳　·　空中长按空格滑翔','留意笼盖的红圈　·　等它抬起再过','移动的蒸笼升到高处时起跳','接连两股蒸汽　·　展开翅膀飞到窗台']
export class Flight {
  constructor(io){
    this.io=io
    this.beds=beds.map(([x,w,y,type,a=0],id)=>({x,w,y,type,a,id,h:y}))
    this.lids=lids.map(([x,y,phase])=>({x,y,phase}))
    this.fans=fans
    this.slips=slips
    this.reset()
  }
  reset(){
    this.collected=0; this.misses=0; this.point=0; this.clock=0; this.done=0; this.land=0; this.run=0
    this.restore()
  }
  restore(){
    const b=this.beds.filter(b=>b.type==="step")[this.point]
    Object.assign(this,{x:b.x,y:b.y,vx:0,vy:0,face:1,stand:b,glide:false,jet:false,
      buffer:0,grace:.105,fall:0,caught:false,edge:0,flap:0,done:0,land:0,run:0})
    this.mechanisms()
  }
  press(k){if(k==='Space'&&!this.fall&&!this.done)this.buffer=.155}
  mechanisms(){
    for(const b of this.beds)b.h=b.y+b.a*Math.sin(this.clock*2.15+b.id)
    for(const l of this.lids){
      const t=(this.clock+l.phase)%3.65
      l.warn=t>1.97&&t<2.75
      l.drop=clamp((t-2.59)/.26,0,1)**2-clamp((t-3.09)/.53,0,1)**.57
      l.h=l.y+3.86*(1-l.drop)
      l.danger=l.drop>.24&&t<3.17
    }
  }
  stumble(msg){
    if(this.fall||this.done)return
    this.misses++;this.fall=.64;this.io.sound('plate');this.io.notify(msg+'　·　回到竹签处',1.42)
  }
  tick(dt,keys){
    this.clock+=dt
    this.mechanisms()
    if(this.done){
      this.done+=dt;this.x+=dt*3.4;this.y+=dt*(4-5*this.done);this.glide=true
      if(this.done>1.18)this.io.win()
      return
    }
    if(this.fall){
      this.fall-=dt;if(!this.caught)this.y-=dt*6
      if(this.fall<=0)this.restore()
      return
    }
    const help=this.io.help(),axis=Number(!!keys.KeyD)-Number(!!keys.KeyA)
    this.land=Math.max(0,this.land-dt);this.flap=Math.max(0,this.flap-dt)
    this.vx+=clamp(axis*5.6-this.vx,-dt*(this.stand?38:23),dt*(this.stand?38:23))
    if(axis)this.face=axis
    this.run+=this.vx*dt
    const oldX=this.x
    this.x=clamp(this.x+this.vx*dt,-2.35,127)
    if(this.stand){
      const b=this.stand
      this.y=b.h
      if(Math.abs(this.x-b.x)>b.w*.5+.12)this.stand=null
      else this.grace=help?.18:.112
    }
    if(this.grace>0&&this.buffer>0){
      this.vy=help?8.86:8.35;this.stand=null;this.grace=this.buffer=0
      this.io.sound('jump',.76)
    }
    this.grace-=dt;this.buffer-=dt
    const lastJet=this.jet
    const fan=this.fans.find(([x,cap])=>Math.abs(x-this.x)<1.16&&this.y<cap&&this.y>-2.5)
    this.jet=!!fan
    if(this.jet&&!lastJet)this.io.sound('steam6',.8)
    this.glide=!this.stand&&this.vy<.22&&(help||!!keys.Space)
    if(!this.stand){
      const was=this.y
      this.vy=Math.max(this.glide?(help?-1.66:-2.42):-13,this.vy-dt*21.5)
      if(fan)this.vy=Math.min(7.76,this.vy+dt*58,(fan[1]-this.y)*3.8+1.8)
      this.y+=this.vy*dt
      // Solid sides. A forgiving last flap catches a near miss at the lip.
      // A steam-assisted ascent can slide up the side, never through the wicker.
      for(const b of this.beds){
        const reach=b.w*.5+.153,d=Math.abs(this.x-b.x)
        if(d>reach+.12)continue
        const fromSide=Math.abs(oldX-b.x)>reach&&d<=reach
        const brush=fromSide&&this.y<b.h&&this.vy<=0&&this.y>=b.h-(help?.62:b.a?.48:.324)
        if(brush||d<=reach&&this.vy<=0&&was>=b.h-.035&&this.y<=b.h){
          this.stand=b;this.vy=0;this.y=b.h;this.glide=false;this.land=.145
          if(brush)this.flap=.148
          this.io.sound('tapDown')
          break
        }
        if(d<=reach&&this.y<b.h-.012){
          const side=oldX<b.x?-1:1
          this.x=b.x+side*(reach+.001)
          if(this.vx*side<0)this.vx=0
          if(!this.jet&&this.vy<0&&this.y<b.h-.55)this.edge=.5
        }
      }
    }
    this.edge=Math.max(0,this.edge-dt)
    const point=[0,26.4,57.7,90.9].findLastIndex(v=>this.x>=v)
    if(point>this.point&&this.y>=0){
      this.point=point;this.io.checkpoint(point,'竹签 '+(point+1)+' / 4')
    }
    for(const lid of this.lids){
      // The bill projects ahead of the feet and the crest reaches 1.45 m.
      // Wait at a moving rim instead of letting the head pass through the lid.
      const dx=this.x-lid.x,reach=dx*this.face<0?2.092:2.165
      if(Math.abs(dx)>=reach||this.y+1.496<=lid.h)continue
      const below=this.y+1.496>lid.h&&this.y<lid.h+.52
      const inner=Math.abs(dx)<1.12
      const entering=Math.abs(oldX-lid.x)>=reach-.051
      if(inner&&below&&lid.danger&&!help){
        this.caught=true
        return this.stumble('差点被盖住，等笼盖升起再跳')
      }
      if(entering||lid.danger||this.y>lid.h-.41||this.stand){
        const side=dx<0?-1:1
        this.x=lid.x+side*(reach+.001)
        if(this.vx*side<0)this.vx=0
        if(this.stand&&Math.abs(this.x-this.stand.x)>this.stand.w*.5+.12){
          this.stand=null;this.grace=.104
        }
        if(help&&inner){this.stand=null;this.vy=6}
      }else if(this.vy>0||below){
        this.y=lid.h-1.496;this.vy=-.45
      }
    }
    for(const [i,[x,y]] of this.slips.entries()){
      if(!(this.collected&1<<i)&&Math.hypot(this.x-x,this.y+.54-y)<.87){
        this.collected|=1<<i;this.io.collect(this.collected)
      }
    }
    if(this.y< -2.85)return this.stumble(this.edge?'够不到笼边，跑到边上再起跳':'踩空了，长按空格可以滑翔')
    if(this.x>=125.8&&this.y>=1){
      this.done=dt;this.io.sound('cart6')
    }
  }
  read(){
    const near=this.lids.find(l=>l.x>this.x-1&&l.x<this.x+5.6)
    const vent=this.fans.find(([x])=>x>this.x-1&&x<this.x+6)
    return {
      progress:this.x/126,resource:this.jet?'蒸汽托举':this.glide?'展翅滑翔':this.stand?'脚踏实地':'腾空',
      title:this.done?'天窗开了，飞！':near?.warn?'笼盖要落下了！':near?.danger?'等笼盖抬起':this.jet?'乘着蒸汽往右飞':this.x>121?'飞出天窗 →':this.clock<2.1?'点心档　·　蒸笼借风':'',
      hint:vent&&this.x<37?'跳进白色蒸汽，按住 D 和空格飞向下一笼':
        this.x<[9,33,66,100][this.point]?tips[this.point]:''
    }
  }
}
