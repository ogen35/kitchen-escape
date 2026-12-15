// 回放只发送键盘事件，不改写玩家、时钟、难度、碰撞或目标位置。
// 帧号指固定 120 Hz 的物理步，与显示器刷新率无关。
// Start a charge on the first tick, steer for the signed duration.
// Every change fits a 60 Hz display. The second charge begins on a ledge.
export const fishPlan=[[450,44],[664,0],[858,-28],[1040,28],[1244,0],[1448,-6]]
export const flightWait=344
export const flightJumps=[402,510,968,1073,1355,1619,1944,2066,2341,2472,2932]
export function playerRoute(i,scripts){
 const {fishPlan,flightWait,flightJumps,paths}=scripts
 const press=(key,down=true)=>input(key,down)

 const actions=new Map()
 function on(t,k,down=true){
  if(!actions.has(t))actions.set(t,[])
  actions.get(t).push([k,down])
 }
 const state=()=>qa.v
 let hop=0,room=-1,next=0,last=0
 let index=0
 const logs=[]
 function doKey(k,d=true){logs.push([index,k,d]);press(k,d)}
 function hit(k){doKey(k);doKey(k,false)}
 function command(){
  let {fish:p,run6:q,keys}=state()
  if(i===0){
   if(fishPlan[hop]?.[0]===index){
    const [,turn]=fishPlan[hop++]
    doKey('Space')
    if(turn){
     const k=turn>0?'KeyA':'KeyD'
     doKey(k);on(index+Math.abs(turn),k,false)
    }
    on(index+120,'Space',false)
   }
  }else if(i===1){
    if(!index)doKey('Space')
    if(index===627){doKey('Space',false);doKey('KeyW')}
    if(q.balance&&(index-627)%21===0){
      const k=qa.oilCue(q.balance)
      if(k)hit('Key'+k)
    }
    if(qa.onCollar(p)&&p.heat>=81)hit('Space')
    if(q.flood){
      if(keys.KeyW){doKey('KeyW',false);doKey('Space')}
      if(p.y===2.6&&p.load>=.92)doKey('Space',false)
      if(qa.boarding(p)&&(index-627)%24===0)hit('Space')
    }
  }else if(i===2){
    if(index===flightWait)doKey('KeyD')
    if(flightJumps.includes(index)){
      if(keys.Space)doKey('Space',false)
      doKey('Space')
    }
  }else if(i===3){
    const u=qa.stage.player
    if(room!==u.point){room=u.point;next=0;last=index+48}
    if(!u.ending&&index>=last&&!u.busy&&next<paths[room].length){
      hit(['KeyA','KeyD','KeyW','KeyS'][paths[room][next++]])
      last=index+23
    }
  }else{
    const u=qa.stage.player
    if(!index)doKey('KeyW')
    const row=u.objects.find(o=>!o.used&&o.s>u.s+.8)
    if(row){
      const d=row.s-u.s,r=u.objects.filter(o=>o.s===row.s),bar=r.find(o=>o.type==='_'||o.type==='^')
      const target=r.find(o=>o.type==='*')||r.find(o=>o.type==='o'&&o.x===u.target*2.7)||r.find(o=>o.type==='o')
      if(target&&d<7.4&&d>2.78&&Math.abs(u.target*2.7-target.x)>1)hit(target.x>u.target*2.7?'KeyD':'KeyA')
      if(d<3.16&&d>1.66&&row.s!==last&&bar){
        last=row.s;hit(bar.type==='_'?'Space':'KeyS')
      }
    }
  }
  for(const [k,d] of actions.get(index)||[])doKey(k,d)
 }
 return {logs,get index(){return index},advance(to){
  while(index<to&&state().state==='play'){command();step();index++}
  if(state().state==='end')for(let k of ['KeyA','KeyD','KeyW','KeyS','Space'])press(k,false)
 }}
}
