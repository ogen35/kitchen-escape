// 冰库平面图。# 为挡箱，@ 为入口，o 为冰箱，+ 为秤，~ 为滑道，$ 为金单，E 为出口。
// 玩家与提示搜索共用 move()；冰面上只让货物滑行，秤能截停它。
export const rooms = [
  [
    '####E####',
    '#       #',
    '# ##+## #',
    '#   o   #',
    '# #   # #',
    '#   @   #',
    '#########'
  ],[
    '#######E#',
    '#$   #  #',
    '# ## +  #',
    '#   o   #',
    '#  ## # #',
    '# @     #',
    '#########'
  ],[
    '####E####',
    '#       #',
    '# + # + #',
    '#  o o  #',
    '#  #    #',
    '#  @    #',
    '#########'
  ],[
    '#######E#',
    '#       #',
    '#  o~~+ #',
    '# ## ## #',
    '# +~~o  #',
    '# @    $#',
    '#########'
  ],[
    '####E####',
    '#    # $#',
    '# + ~~+ #',
    '# # o   #',
    '# o  #o #',
    '#  # +  #',
    '#   @   #',
    '#########'
  ]
]
export const names=['卸货台','绕过冷柜','双秤联动','碎冰滑道','最后一船']
const letters=['KeyA','KeyD','KeyW','KeyS']
export const arrows=['←','→','↑','↓']
export function layout(room){
  const lines=rooms[room],cells=lines.join(''),w=lines[0].length
  const all=c=>[...cells].flatMap((v,i)=>v===c?[i]:[])
  return {w,h:lines.length,cells,scales:all('+'),exit:cells.indexOf('E'),gold:cells.indexOf('$'),
    start:{at:cells.indexOf('@'),boxes:all('o'),got:false},dirs:[-1,1,-w,w]}
}
export const loaded=(map,q)=>map.scales.every(i=>q.boxes.includes(i))
export function move(map,q,dir){
  const {cells,dirs,exit,gold}=map,step=dirs[dir],at=q.at+step
  if(at<0||at>=cells.length||cells[at]==='#'||(at===exit&&!loaded(map,q)))return null
  const j=q.boxes.indexOf(at),boxes=q.boxes.slice()
  if(j!==-1){
    const free=i=>cells[i]&&cells[i]!=='#'&&i!==exit&&!boxes.includes(i)
    let i=at+step
    if(!free(i))return null
    while(cells[i]==='~'&&free(i+step))i+=step
    boxes[j]=i
  }
  return {at,boxes,got:q.got||gold===at}
}
// 广度优先，记录箱位和玩家所在的格子；找到一条最短步数路线就停止。
export function solve(map,start=map.start,collect=false){
  const id=q=>q.boxes.slice().sort((a,b)=>a-b).reduce((n,x)=>n*100+x,q.at*2+Number(collect&&q.got))
  const seen=new Set([id(start)]),queue=[{q:start,prev:null}]
  for(let i=0;i<queue.length;i++){
    const node=queue[i]
    for(let d=0;d<4;d++){
      const q=move(map,node.q,d)
      if(!q)continue
      // 没有地秤的死角和外墙没有解。避免在这些分支上耗尽一帧。
      if(q.boxes.some(i=>!map.scales.includes(i)&&(i<2*map.w||i>=(map.h-2)*map.w||i%map.w===1||i%map.w===map.w-2||
        (map.cells[i-1]==='#'||map.cells[i+1]==='#')&&(map.cells[i-map.w]==='#'||map.cells[i+map.w]==='#'))))continue
      const k=id(q)
      if(seen.has(k))continue
      seen.add(k)
      const next={q,prev:node,d}
      if(q.at===map.exit){
        if(!collect||q.got||map.gold<0){
          const path=[]
          for(let p=next;p.prev;p=p.prev)path.push(p.d)
          return path.reverse()
        }
        continue
      }
      queue.push(next)
    }
  }
  return null
}
export class Wharf {
  constructor(io){this.io=io;this.reset()}
  reset(){
    this.point=0;this.misses=0;this.collected=0;this.moves=0;this.hints=0;this.clock=0;this.restore()
  }
  restore(){
    this.map=layout(this.point);this.q=this.old=this.map.start
    this.history=[];this.advice=null;this.busy=this.ending=this.held=this.idle=0;this.duration=.15
    this.queue=[];this.last=null;this.facing=1;this.bonk=0;this.entered=this.clock
    if(this.collected&this.bit)this.q={...this.q,got:true}
  }
  get bit(){return [0,1,0,2,4][this.point]}
  press(k){
    if(this.ending)return
    if(k==='KeyZ'){
      this.cancelInput()
      if(this.history.length){
        this.old=this.q;this.q=this.history.pop()
        this.advice=null;this.busy=this.duration=.115;this.idle=0
        this.io.sound('page')
      }else this.io.notify('还没有可以撤回的动作')
    }else if(k==='KeyH'){
      this.cancelInput()
      const path=solve(this.map,this.q)
      this.hints++;this.advice=path?path[0]:-1;this.io.sound('ticket',.5)
    }else if(letters.includes(k)){
      this.last=letters.indexOf(k);this.held=.28
      // Preserve fast turns during a push; do not store a sequence that keeps
      // walking after a player has released the direction pad.
      if(!this.busy)this.attempt(this.last)
      else if(this.queue.length<2)this.queue.push(this.last)
    }
  }
  cancelInput(){this.queue.length=0;this.last=null}
  attempt(d){
    const q=move(this.map,this.q,d)
    this.facing=d
    if(!q){this.bonk=.12;return}
    const push=this.q.boxes.indexOf(q.at)
    this.moves++;this.history.push(this.q);this.old=this.q;this.q=q
    this.busy=this.duration=push<0?.126:.215
    this.advice=null;this.idle=0
    if(push>=0){
      if(this.map.scales.includes(q.boxes[push]))this.io.sound('pan',loaded(this.map,q)?81:74)
      else this.io.sound('slam',.43)
    }else this.io.sound('tapDown',.33)
    if(q.got&&!(this.collected&this.bit)){this.collected|=this.bit;this.io.collect(this.collected)}
    if(q.at===this.map.exit){this.ending=.85;this.io.sound('cart6')}
  }
  tick(dt,keys){
    this.clock+=dt;this.idle+=dt
    this.busy=Math.max(0,this.busy-dt);this.held-=dt;this.bonk=Math.max(0,this.bonk-dt)
    if(this.ending){
      this.ending-=dt
      if(this.ending<=0){
        if(this.point===rooms.length-1)return this.io.win()
        this.point++;this.restore();this.io.checkpoint(this.point,names[this.point])
      }
      return
    }
    if(this.busy)return
    if(this.queue.length){this.attempt(this.queue.shift());return}
    if(this.held<=0&&this.last!==null&&keys[letters[this.last]]){
      this.attempt(this.last);this.held=.112
    }
  }
  read(){
    const done=this.q.boxes.filter(i=>this.map.scales.includes(i)).length,open=loaded(this.map,this.q)
    const hint=this.advice===-1?'箱子被卡住了　·　Z 撤步，或按退格键重置本区':
      this.advice!==null?'下一步　'+arrows[this.advice]+'　'+letters[this.advice].at(-1)+'　·　再按 H 查看下一步':
      open?'闸门已开　·　从上方亮起的出口离开':
      this.point===0?'W A S D 移动　·　把木箱推上金色地秤，穿过上方闸门':
      this.point===3?'箱子会滑过蓝色冰面，踩上地秤停下　·　Z 撤步　H 提示':
      this.clock-this.entered<4.7||this.idle>3?'Z 撤销上一步　·　H 提示方向　·　退格键重置本区':''
    return {progress:(this.point+(this.ending?1:done/this.map.scales.length*.75))/rooms.length,
      resource:'地秤 '+done+' / '+this.map.scales.length+'　'+this.moves+' 步',title:this.point===0&&this.clock<2.3?'冷库　·　'+names[this.point]:'',hint}
  }
}
