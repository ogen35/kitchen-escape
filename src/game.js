import {Relay,relayRecord,total,courses,options,records,cleared,award,save,canSave,stats,letters,clock,marks,stars} from './service.js'
import {Pad,prompts} from './pad.js'
import {lighting,enamel as paint} from './light.js'
import {servicePortraits,posePortrait,portraitCamera} from './tableau.js'
import {dishBook,dishTubs} from './dishes.js'
import {orders,available,nightKey,supperIntro,finishOrder,previewOrder} from './supper.js'
import {makeAlbum} from './album.js'
import {moves,brake,gripRail} from './tricks.js'
import {Flight} from './flight.js'
import {Wharf} from './wharf.js'
import {Banquet} from './banquet.js'
import {teaView} from './tea.js'
import {coldView} from './cold.js'
import {hallView} from './hall.js'
import {makeTailSpray,slap as slapAt,tailPose,wipePose} from './kitchen-splash.js'
import {makeRescueRig,rescueRun,rescueSide,rescueCue,rescueStep,stepBack} from './kitchen-rescue.js'
import * as THREE from '../vendor/three.module.min.js'
const CONFIG={
 shrimp:{ // 白灼虾 · 所有长度为米，时间为秒，角度为度
  length:.08, // 虾身从额角到尾扇的长度
  bodyHeight:.021, // 蜷曲时用于碰撞的身体高度
  crushedIce:.023, // 碎冰高出冰盘底面的落脚高度
  bucketWater:.0125, // 桶中水面高出桶身的距离
  radius:.011, // 虾身与弹板接触的半径
  start:[6.75,.43,0], // 炉台选关展示位的世界横坐标、纵坐标和初始朝向
  startHeat:15, // 开局虾身熟度
  maxHeat:100, // 到此熟度虾被烧熟，关卡失败
  back:.35, // 跟随机位后移距离
  up:.10, // 跟随机位相对虾脚的高度
  side:.54, // 桌底横向观察距离
  crawl:.25, // 尾巴朝前的爬行速度
  turn:2.95, // 地面转向角速度，弧度每秒
  airTurn:.86, // 空中修正方向的角速度，弧度每秒
  angle:[20,55,80], // 最小、默认、最大弹射仰角
  angleSpeed:56, // 蓄力时每秒调整的仰角度数
  charge:.82, // 从轻弹到蓄满所需的时间
  minPower:.32, // 轻点空格的初速度比例
  gravityScale:.60, // 重力相对于鱼关的倍数
  lift:[[0,.5],[50,1.9],[90,3]], // 满蓄力最大仰角时的熟度与净上升高度
  early:.15, // 落地前接受连弹的时间
  late:.10, // 落地后接受连弹的时间
  chainPower:.8, // 连弹保留的上次初速度比例
  rebound:1.15, // 金属弹板碰撞后速度倍率
  wall:.5, // 普通侧面和天花板的反弹速度倍率
  comboShow:1.65, // 连击字样在最后一次碰撞后的显示时间
  railHeight:1.70, // 炉头前方挂锅杆离地高度
  notes:[62,65,67,69,72,74], // 六件厨具的五声音阶音高，采用 MIDI 音符编号
  pans:[ // 依次为器具类别、世界横坐标、盘心高度、纵坐标、半径和偏转角
   ['pan',4.29,1.39,1.16,.166,-24], // 西端煎锅
   ['ladle',4.656,1.35,1.16,.102,37], // 长柄汤勺
   ['lid',5.057,1.47,1.16,.128,18], // 避开蒸盘车的锅盖
   ['pan',5.612,1.37,1.16,.161,-36], // 中间炒锅
   ['lid',5.986,1.40,1.16,.172,46], // 与倒虾盆错开的锅盖
   ['ladle',6.335,1.36,1.16,.106,32] // 东端汤勺
  ],
  wokRate:12, // 停在炒锅内每秒上升的熟度
  lampRate:6, // 传菜口保温灯每秒增加的熟度
  waterRate:40, // 冰和水每秒降低的熟度
  coolRate:1.5, // 其他区域每秒自然降低的熟度
  vapor:60, // 超过该熟度开始冒气
  tremor:90, // 到此熟度开始蓄力抖动和抽搐
  wobble:1.9, // 蓄力时方向抖动的最大角度
  twitchEvery:1.5, // 过热抽搐的间隔
  twitchHeight:.054, // 抽搐小跳的高度
  twitchRange:.064, // 抽搐小跳的前移距离
  sight:2.5, // 厨师能发现虾的最远水平距离
  safeHeight:2, // 高于这个高度时停止追捕
  handReach:.13, // 手落下时离掌面超过此距离能闪过
  wok:[7.20,1.01,.405], // 东端炒锅内底中心坐标，依次为 x、y、z
  basin:[6.75,.865,.454], // 活虾盆内底中心，靠在炉台边
  cookAt:[7.176,1.329], // 炒锅师傅握柄时的脚下位置
  pourAt:2, // 端起活虾盆之前的等待秒数
  pourTime:.92, // 端盆和倾倒动作的秒数
  flipBeat:2, // 每隔几秒颠一次锅
  flipTime:.60, // 每次颠锅的腾空窗口
  flipHeight:.40, // 颠锅抛起的高度
  flipBuffer:.24, // 提前松开时容许的借力秒数
  flipPush:1.08, // 颠锅时弹射初速度倍率
  sweetSpot:.105, // 最高点前后有额外加速的秒数
  sweetPush:1.08, // 最高点追加的速度倍率
  wokCatch:.315, // 回锅时锅沿承接范围
  warmth:[4.02,7.91,.81,2.08], // 炉前热浪范围，按西、东、北、南排列
  hotAir:8, // 炉前地面热浪每秒提供的熟度
  hotSteel:10, // 灶台和热锅盖每秒提供的熟度
  directHeat:25, // 正对灶火每秒提供的熟度
  flareHeat:60, // 蹿火核心每秒提供的熟度
  flareBeat:5, // 灶火周期
  flareLead:.50, // 火焰变亮到蹿火的预告时长
  flareSpan:1, // 蹿火持续时长
  liftAt:[8.48,1.04], // 蒸柜出气口上升气流的中心
  liftRadius:.57, // 蒸汽柱吸入范围
  steamSpeed:.8, // 蒸汽托升速度，米每秒
  steamHeat:18, // 蒸汽托升时每秒提供的熟度
  pipeY:2.60, // 天花板管道的落脚高度
  pipeWidth:.42, // 保温管支架有效宽度
  balance:{
   width:.084, // 细管直径（米），向侧面滑出半径就坠落
   entry:.30, // 拐角向前多少米开始油管
   endOffset:.86, // 油管末端距喷头中心的距离（米）
   ready:.74, // 进入细管后开始侧滑前的准备秒数，点按可直接起步
   fast:.225, // 按住 W 在油管上的前进速度（米/秒）
   slow:.165, // 松开 W 后的自然滑行速度（米/秒）
   drift:18.4, // 入口油膜产生的侧滑加速度（半径/秒²）
   ramp:.55, // 到末端时侧滑强度比入口额外增加的比例
   period:1.10, // 入口处油膜左右摆动一轮的秒数
   endPeriod:.68, // 末端油膜左右摆动一轮的秒数
   ripple:.24, // 不均匀小股油流的相对强度
   slope:7.4, // 每偏离一个半径时管壁坡度带来的侧滑加速度
   drag:5.6, // 横向速度每秒的阻尼系数
   tap:2.94, // 每点一下 A 或 D 产生的瞬时横向速度（半径/秒）
   brake:.28, // 反方向点按时先抵消原有侧滑速度的比例
   anticipate:.175, // 提示键预判侧滑惯性的秒数
   prompt:.31, // 预计偏离多少个半径时点亮纠偏键
   flash:.105, // 每次点按后按键回闪和虾身回摆的秒数
   flick:.32, // 点按瞬间虾身主动侧摆的最大角度（弧度）
   danger:.70, // 偏离多少个半径时变红并发出打滑声
   fallSide:.48, // 滑落后与管轴的水平距离（米）
   rush:2.5, // 厨师闻声冲向落点的速度（米/秒）
   catchDelay:2, // 从落地到落掌的目标秒数，包含原有手影预警
  },
  pipeWalk:.51, // 沿保温管顺坡爬行速度
  bulb:[5.40,3.60], // 喷淋玻璃泡正下方落脚点
  bulbHeat:80, // 靠住喷头时需要达到的最低熟度
  bulbTime:1.50, // 累计需要连续灼热接触的秒数
  bulbRange:.255, // 喷头固定圈的接触半径
  collarHeat:7.5, // 喷头前铜管每秒传入的熟度
  headRise:.063, // 从热铜管弹向玻璃泡的辅助跃高
  hideCold:40, // 低于此熟度可以藏进冰盆或青虾堆
  hideRed:60, // 高于此熟度可以混入传菜口的红虾
  netLead:.60, // 笊篱横扫前的扇形预告时长
  netTime:.23, // 笊篱实际横扫时间
  netRange:1.15, // 笊篱横扫最远距离
  netArc:102, // 笊篱扇形张角
  netGrace:2.4, // 颠锅弹出后免于再次被捞的时间
  returnHeat:8, // 每次被送回锅里的额外熟度
  current:1.12, // 积水主流流速
  cartAt:[8.55,1.69], // 传菜车初始中心
  cartTravel:.965, // 传菜车滑向传菜口的距离
  climbRise:.455, // 上车时辅助连弹的净跃高
  rideTime:2.50, // 连车带盘离开厨房的演出时长
  teaJump:.412, // 从送餐盘跃进桌边的茶盏
  teaRest:1.33,
  checkpoints:['下锅','弹珠台','玩火','油管平衡','搭车'], // 调试面板用 Tab 跳转的五段体验
  dishes:[ // 失败菜品依次为菜名、价格、菜单描述
   ['油爆虾',128,'颠了几回锅，还是没能颠出去。'], // 锅底熟透
   ['白灼虾',98,'鲜活现捞，原路送回。'], // 被笊篱捞回时熟透
   ['蒜蓉粉丝蒸虾',138,'蒸汽直达，连楼梯都省了。'], // 蒸汽中熟透
   ['醉虾',108,'借冰醒了醒酒，没躲过师傅的手。'], // 水台被抓
   ['椒盐虾',118,'本店唯一一道自己把自己做熟的菜'] // 其他地方熟透
  ]
 },
 audio:{ // 音乐、现场声与玩法提示的独立混音
  master:1.15, // 全局输出增益，送入峰值压缩器
  music:.83, // 配乐音量，包含结局短曲
  kitchen:.96, // 后厨环境音量
  effects:.94, // 扑腾、脚步和拍地等动作音量
  signals:1.02, // 出单、锁定等关键信号音量
  room:.175, // 厨房墙面的反射声比例
  duck:.32, // 关键提示响起时背景音保留的比例
  tempo:108, // 常态音乐每分钟拍数
  chaseTempo:142, // 追捕时每分钟拍数
  gripTempo:164, // 被抓挣扎时每分钟拍数
  swing:.588 // 常态摇摆节奏中前半拍所占比例
 },
 room:[10.8,7.2,3], // 收紧后的厨房净长、宽和层高，米
 plan:[12,8], // 工位底图坐标系，地面与碰撞按房间尺寸一起缩放，鱼和人保持原身高
 geom:{ // 依次为西、东、北、南边界和顶面高度
 sink:[.8,3.6,0,.75,.85], // 水台
 bath:[.9,1.68,.09,.66,.76], // 水槽水面
 board:[1.84,2.58,.1,.65,.89], // 案板
 ice:[2.76,3.46,.09,.66,.93], // 冰盆
 rack:[0,.4,3,4.5,1.6], // 调料架
 pool:[1,2,.9,1.6,0], // 补水水洼
 stove:[4.5,8.5,0,.9,.85], // 炉头
 steam:[9,10.2,0,.8,1.8], // 蒸柜
 island:[4,7.5,3.2,4.2,.85], // 中岛
 wash:[8.5,12,5.2,8,0], // 湿滑区域
 dish:[11.23,12,5.3,7.9,.85], // 洗碗台
 drain:[8.8,11,7.1,7.6,0], // 地沟
 exit:[10.2,11,7.1,7.6,0], // 无格栅出口
 crate:[2.5,3.2,1.85,2.45,.44], // 菜筐
 sacks:[.9,1.68,3.75,4.45,.62], // 米袋
 cart:[2.5,3.55,4.85,5.47,.8], // 推车
 bins:[8.45,9.05,3.4,4.12,.65], // 周转箱
 pass:[11.28,12,1.05,4.32,.89], // 面向餐厅的传菜保温台
 returnWall:[10.34,12,5.13,5.22,2.42], // 洁净出菜与洗消区之间的挡墙
 divider:[8.47,8.56,6.93,8,2.42], // 回收间入口的侧墙
 cold:[.45,2.44,7.22,8,2.1], // 冷藏柜
 hold:[4.7,7.76,7.32,8,.88], // 宴会装盘和备餐工作台
 trolley:[10.39,11.02,.14,.86,1.64], // 蒸柜出笼车
 handwash:[0,.53,1.36,2.38,.84], // 收货口洗手池
 store:[0,.56,5.18,7.08,1.96], // 干货架
 trays:[5.82,6.61,1.11,1.78,1.32], // 带轮蒸盘架
 greens:[3.7,4.56,1.02,1.5,.57], // 葱姜筐
 returnRack:[9.62,10.43,2.58,3.4,1.16], // 空盘周转车
 linen:[7.65,8.46,5.35,5.95,.71], // 布巾车
 dolly:[4.03,4.91,5.71,6.43,1.05], // 纸箱板车
 drums:[6.43,7.21,6.76,7.3,.55], // 调料桶
 tubs:[1.86,2.49,5.92,6.67,.66], // 叠菜筐
 beans:[.08,.72,2.39,2.99,.59]}, // 散装油和酱料
 reflection:.42, // 地面倒影的分辨率比例，调成 0 可关闭
 pxLimit:1680, // 主画布最大渲染宽度
 doorLight:1.05, // 传菜保温灯亮度

 bucket:[6,5.4,.18,.3], // 桶心坐标、半径、高度
 lip:.12, // 挡水沿高度
 depth:.2, // 水槽深度
 gap:.55, // 中岛净高
 cartGap:.25, // 推车净高
 length:.35, // 鱼全长
 turn:2.95, // 每秒转向弧度
 still:.4, // 装死等待秒数
 hop:.25, // 小扑腾米数
 rise:.08, // 小扑腾高度
 cool:.35, // 小扑腾冷却秒数
 charge:1, // 蓄满用时
 range:[.5,1.6], // 大跳距离范围
 apex:[.15,.6], // 大跳高度范围
 gravity:9.8, // 重力加速度
 recover:.3, // 落地恢复秒数
 slide:2.5, // 满蓄力湿地滑行米数
 steer:.23, // 滑行转向比例
 friction:32, // 干地减速度
 fall:.8, // 跌落失控秒数
 react:.55, // 听到落地声后辨认方向的时间
 hear:4, // 落地声传播半径
 max:100, // 初始湿度
 dry:2.2, // 每秒失水
 soak:40, // 每秒补水
 low:30, // 发白警戒值
 height:1.8, // 厨师身高
 first:2.5, // 开场首张小票秒数
 period:14, // 小票间隔
 delay:1, // 转身前等待
 visit:4, // 取料耗时
 path:[[3.42,2.7],[8,2.7],[8,4.8],[3.98,4.8],[3.42,3.75]], // 巡逻点
 walk:1.2, // 忙和起疑时步速
 chase:1.6, // 追捕步速
 view:120, // 水平视野度数
 sight:5, // 视距
 near:.8, // 起疑时近身识破距离
 look:3, // 环顾秒数
 reach:1, // 伸手距离
 lost:4, // 丢失目标秒数
 wind:.8, // 落掌预告时间
 track:.4, // 跟随秒数
 radius:.9, // 初始阴影半径
 catch:.3, // 判定半径
 stay:.5, // 拍空停留秒数
 retry:1, // 收手冷却
 step:.3, // 脚步预警秒数
 sole:.15, // 踩中半径
 stun:1, // 踩晕时间
 damage:10, // 踩中失水
 limit:3, // 挣扎时限
 tap:12, // 每次按键进度
 decay:20, // 每秒回落
 extra:.3, // 每次被抓增加的基础进度比例
 escape:1, // 挣脱弹射距离
 cost:25, // 挣脱失水
 daze:1.5, // 厨师愣住时间
 back:1.1, // 机位后移
 up:.3, // 机位抬高
 fov:70, // 垂直视角
 lag:.2, // 跟随延迟
 sideRange:1.19, // 桌底横向机位后移
 sideEase:.20, // 侧视过渡时长
 crawlTime:2.25, // 趴下、瞄准和探手的总秒数
 crawlTrack:1.16, // 桌下手影跟随时长
 crawlReach:.69, // 手能探入桌沿内的最大距离
 crawlCatch:.245, // 桌下抓捕判定半径
 crawlSense:1.65, // 忙碌时注意桌下动静的距离
 crawlRise:.62, // 趴地扑空后爬起时间
 gripClose:.22, // 握紧鱼身所需秒数
 pullTime:.48, // 先水平抽出鱼的时长
 liftTime:.54, // 抬臂时间
 heldHeight:1.10, // 提起后鱼的离地高度
 wriggleHz:4.3, // 挣扎时每秒的甩尾周期
 wristSwing:.054, // 甩尾牵动手腕的幅度
 gripView:.61, // 挣扎时镜头离鱼的距离
 tick:1/120, // 固定物理步长
 dishes:[
 ['sink','鲈鱼刺身拼盘',228,'从水台到餐桌，全程没走一步。'], // 水台
 ['island','酸菜鱼',168,'酸菜腌了三个月，鲈鱼只等了片刻。'], // 中岛
 ['stove','红烧鲈鱼',158,'浓油赤酱，盖住一身风尘。'], // 炉头
 ['steam','清蒸鲈鱼',188,'原汁原味，保留最后一丝倔强。'], // 蒸柜
 ['wash','员工餐鱼头汤',0,'下班前每人一碗，喝完记得洗碗。'], // 洗碗间
 [null,'风干鲈鱼',98,'后厨自然风干，一滴水也没浪费。']] // 湿度耗尽
}
const S=CONFIG.shrimp
let shrimpMode=false
const C=CONFIG,[X,Z,H]=C.room,[nomX,nomZ]=C.plan,sx=X/nomX,sz=Z/nomZ,$=s=>document.querySelector(s)
const G=Object.fromEntries(Object.entries(C.geom).map(([key,[l,r,n,s,h]])=>[key,[l*sx,r*sx,n*sz,s*sz,h]]))
const B=[C.bucket[0]*sx,C.bucket[1]*sz,C.bucket[2],C.bucket[3]]

const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(C.fov,1,.012,35),renderer=new T.WebGLRenderer({canvas:$('canvas'),antialias:true})
const {sin,cos,atan2,hypot,PI,sqrt,abs,min,max}=Math,clamp=(a,l=0,h=1)=>min(h,max(l,a)),mix=(a,b,t)=>a+(b-a)*t,dir=a=>({x:sin(a),z:cos(a)}),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),angle=(a,b)=>atan2(b.x-a.x,b.z-a.z),diff=a=>atan2(sin(a),cos(a)),V=(...a)=>new T.Vector3(...a)
function resize(){
 renderer.setPixelRatio(min(max(devicePixelRatio,options.quality===2?1.333:1),1.5,C.pxLimit/innerWidth))
 renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
scene.background=new T.Color(0x91adbb)
scene.fog=new T.FogExp2(0x85cace,.046)
scene.add(new T.HemisphereLight(0xe0fffa,0x8eb7c9,1.47))
// 传菜口和窗的次级反射光不投射阴影
const fill=new T.DirectionalLight(0xffc295,1.86)
fill.position.set(-7,3,1);scene.add(fill)
const rim=new T.DirectionalLight(0x77fff3,1.47)
rim.position.set(3,2,-6);scene.add(rim)
const sun=new T.DirectionalLight(0xfff3df,2.08)
sun.position.set(10,12,6.5);sun.target.position.set(6,0,4);scene.add(sun,sun.target)
sun.castShadow=renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.BasicShadowMap
Object.assign(sun.shadow.camera,{left:-7.6,right:7.6,top:6,bottom:-6,near:1,far:20})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.007;sun.shadow.bias=-.00016
// 烘焙静态顶点色，按遮挡关系分批合并
let pos=[],norm=[],colors=[]
function put(g,x,y,z,color,ry=0,rz=0,rx=0){
 if(g.index)g=g.toNonIndexed()
 g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z)
 pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array)
 let c=new T.Color(color)
 for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b)
}
function box(x,y,z,w,h,d,c,a=0,b=0,f=0){put(new T.BoxGeometry(w,h,d),x,y,z,c,a,b,f)}
function cyl(x,y,z,r,s,h,c,n=12,b=0,f=0){put(new T.CylinderGeometry(r,s,h,n),x,y,z,c,0,b,f)}
function ell(x,y,z,w,h,d,c,a=0){put(new T.SphereGeometry(1,9,6).scale(w,h,d),x,y,z,c,a,0,0)}
function pieces(draw,shader=steel){
 draw();let g=new T.BufferGeometry()
 for(let [k,v] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
 pos=[];norm=[];colors=[]
 let m=new T.Mesh(g,shader)
 m.castShadow=m.receiveShadow=true;return m
}
// 合并三角面和灯罩亮面，避免每根管件都产生独立绘制调用
const steel=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
const enamel=steel.clone(),unlit=new T.MeshBasicMaterial({vertexColors:true}),shine=[]
function glow(...args){shine.push(args)}
function batch(draw,shadow=true,material=steel){
 let m=pieces(draw,material);m.castShadow=shadow;scene.add(m)
 if(shine.length){
  let light=pieces(()=>{for(let a of shine)box(...a);shine.length=0},unlit)
  light.castShadow=light.receiveShadow=false;m.add(light)
 }
 return m
}
function rod(x,y,z,X,Y,Z,r,color,N=8){
 let d=V(X-x,Y-y,Z-z),len=d.length()
 if(len<.0001)return
 let g=new T.CylinderGeometry(r,r,len,N)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()))
 put(g,(x+X)/2,(y+Y)/2,(z+Z)/2,color)
}
function pipe(points,radius,color,segments=8){
 for(let i=1;i<points.length;i++)rod(...points[i-1],...points[i],radius,color,segments)
}
function ring3(x,y,z,r,t,col,rx=0,ry=0,rz=0,n=20){put(new T.TorusGeometry(r,t,5,n),x,y,z,col,ry,rz,rx)}
// 冷暖分区和钢板的硬折面高光，全部由几何位置和视角生成
function coat(material,uniforms,header,body){
 material.customProgramCacheKey=()=>body
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='varying vec3 place;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nplace=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 place;\n'+header+'\n'+s.fragmentShader.replace('#include <opaque_fragment>',body+'\n#include <opaque_fragment>')
 }
}
// 侧视时只淡出压在鱼身前的细桌腿，保留轮廓、阴影和物理碰撞。
const cutaway={value:new T.Vector4()},postMask={value:new T.Vector4()}
coat(steel,{heat:{value:C.doorLight},cutaway,postMask},'uniform float heat;uniform vec4 cutaway,postMask;',`

 // When rounding a trolley, keep a clear aperture for the fish while the
 // camera eases up. Outside the line of sight all props remain solid.
 if(cutaway.w < -2.5 && cameraPosition.y>0. && place.y>.009){
  vec3 viewRay=cameraPosition-cutaway.xyz;
  float u=dot(place-cutaway.xyz,viewRay)/max(.001,dot(viewRay,viewRay));
  if(u>-.024 && u<1.01){
   float r=length(place-cutaway.xyz-viewRay*u);
   float radius=mix(.192,.445,clamp(u,0.,1.))+(cutaway.w< -3.5?.099:0.);
   if(r<radius || (r<radius+.087 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>smoothstep(radius,radius+.087,r)))discard;
  }
 }
 // 虾撞板时，镜头与虾之间偶尔会隔着锅边或把手。只淡出遮挡视线的一小块金属。
 if(cutaway.w > -2.5 && cutaway.w < -1.5 && cameraPosition.y>0. && place.y>cutaway.y-.010){
  vec3 sight=cameraPosition-cutaway.xyz;
  float depth=dot(place-cutaway.xyz,sight)/max(.0001,dot(sight,sight));
  if(depth>.04 && depth<1.){
   float r=length(place-cutaway.xyz-sight*depth);
   float k=1.-smoothstep(.034,.093,r);
   if(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<k)discard;
  }
 }
 if(cutaway.w>0. && cameraPosition.y>0. && place.y<.56){
  if(place.y<postMask.z && distance(place.xz,postMask.xy)<.068){
   if(postMask.w>=1. || fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<postMask.w)discard;
  }
  vec3 sight=cameraPosition-cutaway.xyz;
  float depth=dot(place-cutaway.xyz,sight)/max(.001,dot(sight,sight));
  if(cutaway.w<=1. && depth>.01 && depth<1.){
   float gap=distance(place,cutaway.xyz+sight*depth);
   float k=1.-smoothstep(.07,.182,gap);
   if(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<.87*k*cutaway.w)discard;
  }
 }
 vec3 N=inverseTransformDirection(normal,viewMatrix),E=normalize(cameraPosition-place),R=reflect(-E,N);
 float hot=heat*max(0.,1.-distance(place,vec3(${11.4*sx},1.1,${2.7*sz}))*.4);
 float sunlit=smoothstep(1.1,2.7,place.y);
 float blue=smoothstep(.05,.28,diffuseColor.b)*step(diffuseColor.r*.96,diffuseColor.b);
 vec2 band=vec2(R.x+R.z*.24,R.y)*4.+place.xy*.18+place.zz*.32;
 float light=abs(fract(band.x+band.y*.21)-.5);
 vec3 gloss=mix(vec3(.04,.13,.17),vec3(.94,1.,1.),step(.42,light));
 gloss*=.38+step(.3,R.y)*.62;
 outgoingLight*=vec3(1.,.972,1.015)+hot*vec3(1.16,.35,-.2)+sunlit*vec3(-.25,.0,.025);
 outgoingLight*=mix(.61,1.,smoothstep(.0,.42,place.y));
 float A=smoothstep(.7,1.,dot(N,normalize(vec3(-.6,.4,.7))));
 outgoingLight+=.12*vec3(1.,.68,.42)*A*diffuseColor.g;
 outgoingLight+=blue*gloss*(.064+pow(1.-abs(dot(N,E)),3.)*.47);
 outgoingLight+=vec3(.085,.25,.24)*pow(max(dot(N,normalize(vec3(.72,.3,-.4))),0.),4.)*.57;
 outgoingLight+=vec3(.52,.2,.06)*hot*max(.0,N.x+.27);
`)
// 贴身躲避时不让厨师的衣服堵住镜头。手掌和手影始终单独绘制。
const clothing=steel.clone(),paintActor=steel.clone()
paint(paintActor,true)
clothing.customProgramCacheKey=()=>steel.customProgramCacheKey()+'-cloth'
clothing.onBeforeCompile=shader=>{
 paintActor.onBeforeCompile(shader)
 shader.uniforms.cutaway=cutaway
 shader.fragmentShader='uniform vec4 cutaway;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 place=posW;
 if(cameraPosition.y>0. && ((cutaway.w<0. && cutaway.w> -3.5) || cutaway.w==1.)){
  vec3 line=cutaway.xyz-cameraPosition,rel=place-cameraPosition;
  float part=dot(rel,line)/max(.001,dot(line,line));
  float occ=1.-smoothstep(.26,.47,length(rel));
  if(part>0. && part<1.)occ=max(occ,1.-smoothstep(.11,.28,length(rel-line*part)));
  if(occ>=1. || fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<occ)discard;
 }
 #include <opaque_fragment>
 `)
}
// 低分辨率镜像相机只渲染厨房和动态角色，地面、提示圈不参与倒影
const reflected=new T.PerspectiveCamera(),waterRT=new T.WebGLRenderTarget(8,8),
screenSize=new T.Vector2(),floorMat=enamel.clone(),reflectStrength={value:0},clockUniform={value:0}
coat(floorMat,{screenSize:{value:screenSize},reflection:{value:waterRT.texture},strength:reflectStrength,t:clockUniform,
 pool:{value:new T.Vector4(...G.pool.slice(0,4))},wash:{value:new T.Vector2(G.wash[0],G.wash[2])}},`
 uniform vec2 screenSize,wash;
 uniform vec4 pool;
 uniform float t,strength;
 uniform sampler2D reflection;
`,`
 vec2 coord=place.xz,cell=floor(coord*2.5),edge=abs(fract(coord*2.5)-.5);
 float seed=fract(dot(cell,vec2(.37,.63))+.29*cell.x*cell.y);
 float wet=step(wash.x,coord.x)*step(wash.y,coord.y);
 vec2 P=(coord-(pool.xz+pool.yw)*.5)*2./(pool.yw-pool.xz);
 float ripple=length(P);
 float puddle=1.-smoothstep(.982,1.,ripple);
 wet=max(wet,puddle);
 float grid=1.-smoothstep(.49,.50,max(edge.x,edge.y));
 float fres=pow(1.-normalize(cameraPosition-place).y,2.);
 vec2 uv=gl_FragCoord.xy/screenSize;
 uv.y=1.-uv.y;
 uv+=vec2(seed-.5,.5-seed)*.004;
 uv.y+=puddle*.004*sin(ripple*43.-t*4.);
 vec3 reflectedColor=texture2D(reflection,uv).rgb;
 float sky=1.-smoothstep(.22,1.08,abs(coord.y-2.24+(coord.x-5.)*.107));
 float shade=.62+.30*sky+.16*seed;
 vec3 base=outgoingLight*shade*mix(vec3(.84,.96,.98),vec3(.41,.92,1.17),wet);
 base*=.54+.46*grid;
 base+=sky*vec3(.0,.046,.08)*grid;
 float strip=step(.82,seed)*step(.94,fract((coord.x+coord.y*.28)*1.3));
 base+=vec3(.08,.13,.15)*strip*wet;
 float k=(.105+.28*fres+wet*.17)*strength*grid;
 outgoingLight=mix(base,reflectedColor*1.49,k);
 outgoingLight+=puddle*step(.96,cos(ripple*32.-t*5.))*(1.-ripple)*vec3(.3,.5,.5);
 outgoingLight+=vec3(.06,.32,.34)*smoothstep(.9,.97,ripple)*puddle;
`)
function reflectFloor(t){
 clockUniform.value=t
 let w=Math.max(8,Math.round(screenSize.x*C.reflection)),h=Math.max(8,Math.round(screenSize.y*C.reflection))
 reflectStrength.value=C.reflection?1-smooth(cam.position.y,2.2,3.2):0
 if(!reflectStrength.value)return
 waterRT.setSize(w,h)
 reflected.copy(cam)
 let look=cam.getWorldDirection(V())
 reflected.position.y*=-1;look.y*=-1
 reflected.lookAt(look.add(reflected.position))
 reflected.layers.set(1)
 renderer.setRenderTarget(waterRT)
 renderer.shadowMap.autoUpdate=false
 renderer.render(scene,reflected)
 renderer.shadowMap.autoUpdate=true
 renderer.setRenderTarget(null)
}
function smooth(x,a,b){let k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
onresize=()=>{resize();renderer.getDrawingBufferSize(screenSize)}
onresize()
// 底图建模后同步收紧平面，设备高度不变
function furnish(C,G,X,Z,B){
function hotLine(original=true){
 const B=box,Y=cyl,R=rod,P=pipe,M=ring3,Q=Math.PI/2,
 k=0x122630,d=0x345661,s=0x678b95,m=0x92b4b9,l=0xccdedb,w=0xeafff4,o=0xa55325,r=0xb83922,
 [a,b,c,f,h]=C.geom.stove,p=(b-a)/4,z=f-.45,
 face=(x,y,t,r,u,col)=>Y(x,y,t,r,r,u,col,12,0,Q)
 function base([a,b,c,f,h]){
  let x=(a+b)/2,u=b-a,v=f-c
  B(x,(h+.05)/2,c+v*.43,u-.13,h-.05,v*.84,k)
  B(x,h/2+.035,c+v*.45,u-.012,h-.18,v*.88,d)
  B(x,h-.044,c+v/2,u,.084,v,s)
  B(x,h-.011,c+v/2,u+.002,.022,v+.002,l)
  B(x,h-.08,f-.016,u,.009,.032,m)
  for(let i=a+.06;i<b;i+=.97)for(let j of [f-.085,c+.09]){
   Y(i,.083,j,.034,.034,.166,m,8);Y(i,.025,j,.038,.04,.05,k,8)
  }
 }
 base(C.geom.stove)
 B((a+b)/2,h+.277,c+.042,b-a,.55,.072,s)
 B((a+b)/2,h+.55,c+.05,b-a,.026,.095,l)
 B((a+b)/2,h+.07,c+.091,b-a,.08,.032,m,0,0,-.37)
 for(let i=0;i<4;i++){
  const x=a+(i+.5)*p,t=f-.06,u=x-.32
  B(x,.349,t,p-.015,.438,.025,k)
  B(x,.35,t+.014,p-.032,.421,.022,i%2?0x72919a:s)
  B(x,.503,t+.026,p-.12,.055,.009,d)
  B(x,.529,t+.039,p-.115,.023,.037,l)
  B(x,h-.183,t,p-.01,.172,.028,d)
  for(let j=-3;j<=3;j++)B(x+j*.07,.221,t+.028,.043,.015,.009,k)
  for(let j of [-1,0,1]){
   const v=x+j*.23,y=h-.18
   face(v,y,t+.017,.048,.018,m)
   face(v,y,t+.034,.039,.029,k)
   B(v,y,t+.052,.019,.065,.016,j?r:0xa5ccd0,0,j*.71-.1)
  }
  if(!i)continue
  // 弯管注水嘴、炉圈与锅耳
  if(original||i<3)P([[u,h+.15,c+.08],[u,h+.43,c+.12],[u+.035,h+.478,c+.15],[x-.12,h+.478,z-.2],[x-.09,h+.442,z-.15],[x-.09,h+.4,z-.15]],.013,l)
  if(original||i<3){face(u,h+.29,c+.117,.031,.088,d);B(u+.041,h+.29,c+.169,.122,.021,.021,r)}
  Y(x,h+.026,z,.244,.261,.052,k,20)
  M(x,h+.055,z,.224,.014,s,Q)
  for(let j=0;j<16;j++){
   let q=j*Q/4,X=Math.sin(q),Z=Math.cos(q)
   if(j%4===0)B(x+X*.189,h+.088,z+Z*.189,.033,.082,.097,d,q)
   if(!original)continue
   Y(x+X*.158,h+.097,z+Z*.158,.001,.032,j%2?.101:.143,i===3?0x57cfff:0x478cff,5,-X*.28,Z*.28)
   Y(x+X*.163,h+.08,z+Z*.163,.003,.017,.082,0x9cfeff,5)
  }
  if(!original&&i===3)continue
  Y(x,h+.142,z,.178,.113,.068,0x183349,20)
  Y(x,h+.217,z,.268,.178,.084,0x1a2731,20)
  M(x,h+.26,z,.266,.007,m,Q)
  Y(x,h+.262,z,.244,.245,.004,0x0f1c21,20)
  if(!original&&i===2){
   // 这口锅的柄朝过道，给旁边起盆的手和盆沿留空。
   R(x+.059,h+.242,z+.238,x+.119,h+.318,z+.491,.017,d)
   R(x+.086,h+.274,z+.346,x+.119,h+.318,z+.491,.022,o)
  }else{
   R(x+.195,h+.242,z+.156,x+.39,h+.318,z+.312,.017,d)
   R(x+.278,h+.274,z+.223,x+.39,h+.318,z+.312,.022,o)
  }
  P([[x-.245,h+.244,z-.058],[x-.332,h+.291,z-.05],[x-.332,h+.291,z+.05],[x-.245,h+.244,z+.058]],.011,s)
  if(i===2){
   R(x,h+.262,z,x-.14,h+.453,z+.319,.011,l)
   R(x-.1,h+.4,z+.23,x-.159,h+.483,z+.36,.017,o)
   ell(x,h+.269,z,.069,.03,.067,m)
  }
 }
 // 备料盘与笼屉
 for(let i=0;i<6;i++){
  let x=a+.565+i%2*.192,t=c+.205+Math.floor(i/2)*.222
  Y(x,h+.051,t,.091,.058,.101,m,12)
  Y(x,h+.101,t,.082,.082,.006,[o,k,0xe9dbbb,0x547a31,0xb7813c,d][i],12)
  if(i%2)R(x,h+.08,t,x+.034,h+.177,t+.091,.006,l)
 }
 for(let j=0;j<4;j++){
  let x=a+.243,y=h+.057+j*.12
  Y(x,y,z,.199,.201,.115,0xdba661,20)
  Y(x,y-.036,z,.203,.203,.016,0x975829,20)
  B(x,y+.014,z+.201,.026,.031,.005,o)
  if(j===3){
   Y(x,y+.073,z,.174,.208,.046,0xeabf7b,20)
   P([[x-.04,y+.094,z],[x-.04,y+.131,z],[x+.04,y+.131,z],[x+.04,y+.094,z]],.009,o)
  }
 }
 // 双门蒸柜
 base(C.geom.steam)
 const [e,g,,v,H]=C.geom.steam,x=(e+g)/2-.084,t=v-.066
 B(g-.115,H/2,t,.194,H-.28,.034,s)
 for(let y of [H*.295,H*.72]){
  B(x,y,t,g-e-.247,H*.412,.04,k)
  B(x,y,t+.017,g-e-.263,H*.4,.036,m)
  B(x,y,t+.035,g-e-.299,H*.381,.008,s)
  B(x,y+H*.19,t+.04,g-e-.307,.008,.006,l)
  for(let j of [-1,1]){
   B(e+.088,y+j*.225,t+.037,.123,.072,.039,d)
   Y(e+.063,y+j*.225,t+.048,.021,.021,.094,l,8)
  }
  B(g-.34,y,t+.043,.073,.245,.013,k)
  B(g-.34,y,t+.056,.038,.285,.024,l)
  B(g-.113,y+.11,t+.021,.154,.252,.017,k)
  face(g-.115,y+.135,t+.033,.05,.013,l)
  B(g-.115,y+.142,t+.041,.005,.065,.006,r,0,-.6)
  for(let j of [-1,1])face(g-.115+j*.033,y+.032,t+.035,.019,.018,j>0?r:0x64c889)
  for(let i=0;i<6;i++)B(g-.113,y-.09-i*.024,t+.019,.122,.012,.008,d)
 }
}
function hood(tools=true){
 const B=box,R=rod,M=ring3,[a,b,c,f,h]=C.geom.stove,x=(a+b)/2,w=b-a+.38,y=h+1.335,
 k=0x203a45,d=0x3e626a,s=0x6c939e,m=0x9fc7cb,l=0xe4f5e8
 B(x,y+.176,c+.555,w,.345,1.1,d)
 B(x,y+.341,c+.555,w+.008,.037,1.11,m)
 B(x,y,c+.555,w+.005,.038,1.104,m)
 B(x,y-.018,c+.968,w-.11,.017,.086,0xffe4ab)
 B(x,y-.247,c+.39,w-.06,.714,.041,k,0,0,.858)
 B(x,y-.478,c+.127,w,.051,.14,m)
 for(let j=0;j<6;j++){
  let u=x-w/2+(j+.5)*w/6
  B(u,y+.17,c+1.098,w/6-.009,.307,.026,j%2?s:0x739aa3)
  B(u,y+.029,c+1.111,w/6-.011,.012,.009,l)
  for(let i=-5;i<=5;i++)B(u+i*w/70,y-.242,c+.417,.034,.706,.048,i%2?d:s,.08,0,.858)
  B(u-w/12,y-.242,c+.424,.03,.721,.066,m,0,0,.858)
 }
 for(let j of [-1,1]){
  let u=x+j*w*.26,V=C.room[2]-y-.347
  if(V>0)B(u,y+.347+V/2,c+.43,.75,V,.61,s)
 }
 if(!tools)return
 // 挂轨、汤勺与笊篱
 R(x-.85,y-.065,f-.07,x+.85,y-.065,f-.07,.013,m)
 for(let j of [-1,1])R(x+j*.83,y,f-.07,x+j*.83,y-.065,f-.07,.012,m)
 for(let i=0;i<6;i++){
  let u=x+(i-2.5)*.269,v=y-.48-(i%2)*.066,z=f-.07
  M(u,y-.065,z,.028,.006,l,0,1.571,0,10)
  R(u,y-.089,z,u,v+.038,z,.009,m)
  R(u,y-.097,z,u,y-.259,z,.018,0xb1763e)
  if(i<3){
   ell(u,v,z-.018,.069,.071,.047,s)
   M(u,v,z+.016,.062,.005,l)
  }else{
   for(let r of [.04,.074,.116])M(u,v,z,r,r>.1?.006:.003,l)
   for(let j=0;j<8;j++){
    let a=Math.sin(j*.393)*.116,b=Math.cos(j*.393)*.116
    R(u-a,v-b,z,u+a,v+b,z,.0026,m,5)
   }
  }
 }
}
function passLine(original=true){
 const [a,b,n,s,h]=C.geom.pass,x=(a+b)/2,z=(n+s)/2,w=b-a,d=s-n,
 K=0x162e32,D=0x46636b,M=0x829da7,L=0xc7dddb,W=0xfff6df,
 U=0x775038,V=0x402f2a,B=box,Y=cyl
 if(original){
 // 餐厅窗景，层次沿东墙向西展开
 B(b-.023,1.55,z,.02,1.37,d,K)
 glow(b-.036,1.56,z,.004,1.22,d-.12,0xe4a76a)
 glow(b-.04,1.78,z,.004,.78,d-.12,0xf8c886)
 B(b-.044,2.09,z,.008,.14,d-.12,U)
 for(let i=0;i<5;i++){
  let q=n+.36+i*(d-.72)/4,y=1.76+i%2*.11
  B(b-.052,(2.04+y)/2,q,.013,2.04-y,.01,V)
  Y(b-.05,y,q,.033,.085,.078,U)
  glow(b-.135,y-.042,q,.008,.018,.132,0xffedab)
  B(b-.065,1.17,q,.013,.048,.53,V)
  B(b-.065,1.06,q,.014,.22,.067,V)
  for(let k of [-1,1]){
   let r=q+k*.21
   B(b-.08,1.153,r,.015,.34,.037,V)
   B(b-.079,1.24,r,.014,.146,.116,U)
   B(b-.079,1.08,r-.052*k,.014,.05,.15,V)
   B(b-.074,1.23,q+.074*k,.012,.077,.015,U)
   B(b-.074,1.292,q+.074*k,.012,.049,.037,U)
  }
 }
 for(let i=0;i<4;i++)B(b-.109,1.54,n+.063+i*(d-.126)/3,.07,1.26,.046,K)
 for(let y of [.948,2.16])B(b-.115,y,z,.16,.066,d,D)
 }
 // 通长暖碟柜
 B(b-.123,.436,z,.22,.85,d-.028,K)
 B(x,.052,z,w-.082,.103,d-.03,K)
 B(x,.46,s-.014,w-.05,.74,.027,M)
 for(let y of [.1,.46,h-.06])B(x,y,z,w-.025,.053,d,M)
 B(x,h-.024,z,w,.048,d,L)
 for(let i=0;i<7;i++){
  let q=n+d*(i+.5)/7
  B(x,.46,n+d*i/7+.014,w-.05,.74,.027,M)
  if(i%3==0){
   B(a+.017,.47,q,.033,.665,d/7-.04,M)
   B(a,.712,q,.022,.044,.246,D)
   B(a,.735,q,.024,.02,.252,L)
   for(let j=0;j<4;j++)B(a,.205+j*.026,q,.01,.009,.3,D)
  }else for(let y of [.13,.49])for(let j=0;j<8-i%3;j++)
   Y(a+.221,y+.023+j*.038,q,.152,.092,.045,W,16)
 }
 // 悬挂式保温灯和小票
 for(let k of [-1,1])B(x,1.26,z+k*(d/2-.065),.038,.75,.052,M)
 B(x,1.64,z,.49,.115,d,M)
 B(x,1.686,z,.5,.023,d+.006,L)
 B(x,1.58,z,.455,.021,d-.03,K)
 for(let i=0;i<3;i++){
  let q=n+.67+i*(d-1.34)/2
  Y(x,1.512,q,.068,.14,.136,0xab7340,16)
  glow(x,1.44,q,.193,.01,.195,0xffdc8b)
  Y(x,h+.03,q,.184,.115,.06,W,18)
  Y(x,h+.063,q,.148,.143,.014,0xbb672c,16)
  if(original||i!==1)for(let j=0;j<12;j++)
   ell(x+.088*Math.sin(j*2.4),h+.096+.014*Math.sin(j),q+.094*Math.cos(j*2.4),.044,.029,.061,[0x518038,0xe8ae55,0xbc4926][(i+j%2)%3],j)
 }
 for(let k of [-1,1])for(let i=0;i<8;i++)Y(x,h+.027+i*.033,z+k*(d/2-.298),.137,.08,.05,W,16)
 for(let i=0;i<9;i++){
  let q=n+.25+i*.173+(i<5?0:1.31),y=1.625,l=.163+.028*(i%3)
  B(x-.253,y-l/2,q,.006,l,.133,W)
  B(x-.259,y,q,.018,.027,.055,i==2?0xb53e29:K)
  for(let j=0;j<4;j++)B(x-.257,y-.04-j*.022,q,.004,.006,.093-.013*(j%3),j?M:D)
 }
}
function storage(){
 const {cold,store,rack,handwash,trolley}=C.geom,B=box,Y=cyl,P=pipe,
 k=0x19353e,d=0x39616e,s=0x7396a0,m=0x9ebbba,l=0xd3edef,w=0xfff7e6,
 o=0xb9854a,r=0xb33d28,g=0x258474,Q=Math.PI/2
 // 六门冷藏柜
 {
  const [a,b,c,f,h]=cold,x=(a+b)/2,z=(c+f)/2,u=(b-a)/3,v=(h-.45)/2
  B(x,h/2+.065,z+.055,b-a,h-.13,f-c-.11,d)
  B(x,h/2+.065,c+.105,b-a-.018,h-.14,.048,k)
  B(x,h-.145,c+.082,b-a-.01,.286,.069,s)
  for(let i=0;i<3;i++){
   let X=a+u*(i+.5)
   for(let j=0;j<9;j++)B(X,h-.06-j*.021,c+.045,u-.095,.012,.014,k)
   for(let j=0;j<2;j++){
    let y=.15+v*(j+.5),q=X+u*(i===1?.4:-.4)
    B(X,y,c+.067,u-.013,v-.014,.058,m)
    B(X,y,c+.036,u-.034,v-.035,.011,s)
    B(q,y,c+.031,.069,.383,.012,d)
    P([[q,y+.16,c+.035],[q,y+.16,c+.016],[q,y-.16,c+.016],[q,y-.16,c+.035]],.013,l)
    B(X,y+v*.5-.014,c+.033,u-.03,.011,.011,l)
   }
  }
  for(let Z of [c+.13,f-.11])for(let X of [a+.085,x,b-.085]){
   Y(X,.07,Z,.042,.033,.14,m)
   Y(X,.018,Z,.042,.042,.036,k)
  }
  B(x,h-.14,c+.028,.21,.094,.031,d)
  B(x,h-.14,c+.009,.13,.045,.01,0x60d4a5)
 }
 // 周转架与调味瓶
 for(let A of [store,rack,trolley]){
  let [a,b,c,f,h]=A,x=(a+b)/2,z=(c+f)/2,u=b-a,v=f-c,t=A===trolley
  for(let i of [-1,1])for(let j of [-1,1]){
   let X=x+i*(u/2-.041),Z=z+j*(v/2-.046)
   B(X,h/2+.06,Z,.032,h-.12,.032,m)
   if(t){
    B(X,.126,Z,.047,.106,.03,s)
    Y(X,.062,Z-j*.021,.061,.061,.038,k,12,Q)
    Y(X,.062,Z-j*.021,.031,.031,.041,l,10,Q)
   }else Y(X,.078,Z,.023,.024,.156,k,8)
  }
  if(t){
   for(let i=0;i<=12;i++){
    let y=.21+(h-.232)*i/12
    for(let j of [-1,1])B(x+j*(u/2-.069),y,z,.061,.021,v-.09,s)
    if([0,2,3,6,7,8,11].includes(i)){
     B(x,y+.031,z,u-.127,.044,v-.117,m)
     B(x,y+.052,z,u-.112,.009,v-.093,l)
     B(x,y+.057,z,u-.144,.003,v-.121,d)
    }
   }
   for(let y of [.18,h-.017])for(let Z of [c+.05,f-.05])B(x,y,Z,u-.059,.031,.031,l)
   continue
  }
  for(let i=0;i<=4;i++){
   let y=.152+(h-.152)*i/4
   B(x,y-.023,z,u-.012,.039,v-.01,d)
   B(x,y-.006,z,u,.012,v,l)
   if(i===4)break
   if(A===rack){
    for(let j=0;j<8;j++){
     let Z=c+.156+j*.17,X=x+.048,U=j<4?o:k,V=[r,g,d,w][i]
     if(i===1||i===2){
      Y(X,y+.086,Z,.052,.052,.172,U,9)
      Y(X,y+.191,Z,.021,.052,.04,U,9)
      Y(X,y+.239,Z,.019,.019,.065,U,9)
      Y(X,y+.274,Z,.022,.022,.024,r,9)
     }else{
      Y(X,y+.099,Z,.074,.074,.198,j<4?m:0x965931,10)
      Y(X,y+.204,Z,.077,.077,.033,V,10)
     }
     B(X+.052,y+.103,Z,.047,.082,.076,w)
     B(X+.077,y+.103,Z,.005,.035,.043,j%2?r:g)
    }
   }else if(i<2){
    for(let j=0;j<3;j++){
     let Z=c+(j+.5)*v/3
     B(x,y+.159,Z,u-.11,.318,v/3-.058,i?0xc4a075:0x459182)
     B(x,y+.26,Z,u-.102,.034,v/3-.052,i?o:d)
     B(b-.052,y+.16,Z,.012,.114,.17,w)
     for(let n=0;n<8;n++)B(b-.045,y+.153,Z+n*.011-.04,.004,.06,n%2?.008:.004,k)
    }
   }else for(let j=0;j<6;j++){
    let Z=c+(j+.5)*v/6
    Y(x,y+.141,Z,.128,.122,.282,i===3?m:0xe1cb92)
    Y(x,y+.277,Z,.133,.133,.04,i===3?d:g)
    Y(x,y+.101,Z,.13,.13,.043,i===3?l:o)
   }
  }
 }
 // 感应洗手池、皂液盒与排水弯管
 {
  const [a,b,c,f,h]=handwash,x=(a+b)/2,z=(c+f)/2,u=b-a,v=f-c
  B(x,h-.165,z,u-.075,.086,v-.1,d)
  for(let j of [-1,1]){
   B(x+j*(u/2-.049),h-.079,z,.088,.158,v-.22,s)
   B(x,h-.079,z+j*(v/2-.058),u-.02,.158,.104,m)
   B(x,h+.002,z+j*(v/2-.033),u,.009,.061,l)
   Y(b-.08,(h-.172)/2,z+j*(v/2-.09),.024,.024,h-.172,m)
  }
  B(a+.029,h+.142,z,.044,.289,v,s)
  B(b-.021,h-.009,z,.042,.018,v,l)
  P([[x,h-.2,z],[x,.39,z],[x-.04,.35,z],[x-.1,.35,z],[x-.139,.39,z],[x-.139,.465,z],[a,.465,z]],.034,s)
  Y(x,h-.117,z,.047,.047,.014,k)
  Y(x,h-.25,z,.052,.052,.082,m)
  P([[a+.072,h,z],[a+.072,h+.169,z],[a+.112,h+.207,z],[x,h+.207,z],[x,h+.162,z]],.021,l)
  B(a+.074,h+.445,z+.29,.131,.245,.14,w)
  B(a+.14,h+.441,z+.29,.006,.127,.047,g)
  B(a+.074,h+.31,z+.29,.048,.04,.051,d)
  B(a+.09,h+.578,z-.28,.151,.291,.316,m)
  B(a+.108,h+.394,z-.28,.009,.102,.19,w,0,-.14)
 }
}
function prepIsland(){
 const [a,b,n,s,h]=C.geom.island,g=C.gap,x=(a+b)/2,z=(n+s)/2,w=b-a,d=s-n,
 K=0x122928,D=0x3c585f,M=0x78929c,L=0xb7d2da,W=0xfff7e2,T=0x0b7668,
 B=box,Y=cyl,R=rod,F=ring3
 // 可调脚杯、方管框、抽屉与折边
 for(let u of [a+.06,b-.06])for(let v of [n+.06,s-.06]){
  Y(u,.016,v,.051,.054,.032,K)
  Y(u,.06,v,.044,.044,.056,L,8)
  B(u,.36,v,.07,.57,.07,M)
  B(u,g+.01,v,.082,.02,.082,L)
 }
 // 折边包住内胆。内胆的上下端都收进钢板内，避免两张面同时闪现。
 B(x,(g+h-.038)/2,z,w-.08,h-g-.084,d-.08,D)
 B(x,g+.012,z,w-.11,.024,d-.11,K)
 for(let u=a+.15;u<b;u+=.35)B(u,g+.008,z,.035,.016,d-.1,D)
 B(x,h-.041,z,w,.08,d,M)
 B(x,h-.005,z,w+.002,.01,d+.002,0x90adba)
 for(let k of [-1,1]){
  let v=z+k*(d/2-.035)
  B(x,g+.012,v,w-.08,.024,.018,L)
  for(let i=0;i<5;i++){
   let u=a+w*(i+.5)/5,y=(g+h)/2-.026
   B(u,y,v,w/5-.071,h-g-.123,.024,M)
   B(u,y+.028,v+.016*k,.27,.04,.013,K)
   B(u,y+.045,v+.027*k,.276,.017,.041,L)
  }
 }
 // 夹单横梁
 for(let u of [x-.67,x+.67])Y(u,h+.31,z,.014,.014,.62,M,8)
 B(x,h+.61,z,1.48,.05,.04,L)
 for(let i=0;i<5;i++){
  let u=x-.46+i*.21,l=.18+.035*(i%3)
  B(u,h+.59-l/2,z+.026,.138,l,.005,W)
  B(u,h+.594,z+.027,.05,.036,.023,i==2?0xb8502c:K)
  for(let j=0;j<4;j++)B(u,h+.55-j*.023,z+.026,.096-j%2*.029,.005,.006,j?M:T)
 }
 // 圆墩、姜块与青葱
 let u=a+.77,v=z-.12
 Y(u,h+.083,v,.304,.304,.166,0xa16133,24)
 Y(u,h+.169,v,.3,.3,.008,0xeabf80,24)
 for(let y of [.021,.14])Y(u,h+y,v,.305,.305,.013,D,24)
 for(let i=0;i<6;i++)ell(u-.12+.035*i,h+.19,v+.03*Math.cos(i*3),.03,.023,.025,0xe8aa49,i)
 for(let i=0;i<5;i++){
  let p=u-.18+.052*i,q=v+.2-.016*i
  R(p,h+.188,q,p+.105,h+.19,q-.12,.016,W)
  for(let k=0;k<2;k++)R(p+.105,h+.19,q-.12,p+.27-.064*k,h+.21+.016*k,q-.35,.012,k?0x3a8536:0x8ea837)
 }
 // 漏盆套叠，孔位沿锥面排列
 for(let j=0;j<3;j++){
  let y=h+.045+j*.048
  Y(a+.26,y,z+.18,.177,.103,.09,M,16)
  Y(a+.26,y+.045,z+.18,.17,.17,.01,D,16)
  F(a+.26,y+.046,z+.18,.176,.009,L,Math.PI/2,0,0,16)
  for(let i=0;i<16;i++){
   let t=(i+.5)*Math.PI/8
   B(a+.26+.157*Math.sin(t),y+.023,z+.18+.157*Math.cos(t),.015,.014,.009,K,t,0,-.68)
  }
 }
 // 分装料盆、上菜盘
 for(let i=0;i<6;i++){
  let p=x-.5+i%3*.44,q=z+(i<3?.25:-.25)
  B(p,h+.05,q,.4,.1,.278,M)
  B(p,h+.1,q,.43,.014,.305,L)
  B(p,h+.107,q,.382,.004,.257,D)
  for(let j=0;j<17;j++)ell(p-.138+j%5*.067,h+.11,q-.08+Math.floor(j/5)*.057,.036,.033,.04,[0xa13a27,0x65912d,0xebc671,0xf2e4b4,0xcc612c,0x348054][i],j)
 }
 for(let i=0;i<3;i++)for(let j=0;j<i+5;j++){
  let p=b-.34-i%2*.36,q=z+(i-1)*.29
  Y(p,h+.02+j*.03,q,.159,.093,.04,W,18)
 }
 for(let i=0;i<2;i++){
  let p=b-.67+i*.09,v=s-.003
  B(p,h+.012,s-.15,.092,.024,.299,W)
  B(p,h-.121,v,.092,.26,.018,W)
  for(let y of [.186,.211])B(p,h-y,v,.093,.012,.02,T)
 }
}
function scullery(){
 const [a,b,n,s,h]=C.geom.dish,x=(a+b)/2,z=n+1.18,d=b-a,
 K=0x122928,D=0x3c585f,M=0x78929c,L=0xb7d2da,W=0xfaf7ed,T=0x258d87,
 B=box,Y=cyl,F=ring3
 B(x,h-.037,(s+n)/2,d,.072,s-n,M)
 B(x,h-.005,(s+n)/2,d+.001,.01,s-n,L)
 B(b-.03,h+.11,(s+n)/2,.054,.24,s-n,M)
 // 提拉式洗碗机
 let v=n+.39
 B(x,.84,v,d-.08,1.54,.74,D)
 B(x,.49,v,d-.044,.63,.7,M)
 B(x,1.2,v,d-.006,.58,.716,L)
 B(x,1.54,v,d,.119,.745,M)
 B(a+.01,1.54,v,.04,.08,.706,K)
 for(let i=0;i<3;i++)Y(a-.01,1.54,v+.24-.074*i,.022,.022,.018,[T,W,0xd76546][i],10,1.57)
 pipe([[x,1.37,n+.014],[a,1.16,n+.014],[a,1.16,n+.765],[x,1.37,n+.765]],.021,D)
 for(let i=0;i<6;i++)B(a+.015,.28+i*.032,v,.02,.014,.49,D)
 // 洗池、排水存水弯和混水阀
 for(let u of [a+.057,b-.057])for(let q of [n+.82,n+1.59,s-.06]){
  Y(u,.43,q,.034,.034,.82,M)
  Y(u,.032,q,.04,.043,.064,K)
 }
 B(x,h-.165,z,.572,.326,.69,M)
 B(x,h+.001,z,.546,.004,.65,D)
 B(x,h+.004,z,.515,.004,.61,0x38868e)
 pipe([[x,.55,z],[x,.21,z],[x,.155,z+.066],[x,.155,z+.18],[x,.31,z+.18],[b,.31,z+.18]],.037,M)
 for(let y of [.244,.434,.5])Y(x,y,z,.045,.045,.036,L)
 for(let k of [-1,1]){
  let q=z+.194*k
  Y(b-.104,.55,q,.019,.019,1.1,L)
  Y(b-.104,.36,q,.036,.036,.069,D)
  rod(b-.104,.36,q,b-.231,.36,q,.014,M)
  F(b-.23,.36,q,.048,.009,k>0?T:0xb63d22,0,1.57)
 }
 pipe([[b-.104,1.07,z-.194],[b-.104,1.07,z+.194]],.026,D)
 pipe([[b-.104,1.07,z],[b-.104,1.62,z],[b-.17,1.7,z],[x+.06,1.7,z],[x,1.62,z],[x,1.37,z]],.017,K)
 for(let i=0;i<10;i++)F(b-.104,1.24+.038*i,z,.027,.006,L,1.57,0,0,10)
 Y(x,1.36,z,.025,.059,.12,M)
 // 沥水筐和分层碗碟
 let p=(n+1.62+s)/2
 for(let y of [.17,.49,h+.023,1.47]){
  B(x,y,p,d-.08,.033,.92,M)
  for(let i=0;i<3;i++)for(let j=0;j<7;j++)
   Y(x,y+.044+j*.027,p+(i-1)*.293,.127,.077,.05,W,14)
  if(y>h){
   for(let k of [-1,1]){
    for(let i=-5;i<=5;i++)B(x+.282*k,y+.088,p+i*.079,.018,.144,.023,T)
    B(x+.282*k,y+.16,p,.025,.034,.92,T)
    B(b-.3,y+.089,p+.449*k,.565,.14,.022,T)
    if(y>1)Y(b-.048,1.23,p+.416*k,.018,.018,.77,D)
   }
  }
 }
 B(a+.12,h+.022,z+.303,.1,.044,.13,0xf3c94d)
 B(a+.12,h+.047,z+.303,.101,.011,.131,T)
}
// 12×8 米为酒店中餐热厨和相邻水台、洗消工位。南面为出入门、冷柜和备餐线。
const ink=0x112931,deep=0x284452,alloy=0x60808e,steelBlue=0x86a5b3,trim=0xb3d7dc,ivory=0xe8efdf,jade=0x096d69,rust=0xa53123
function north(side=0,original=true){
 let vertical=side%2,n=vertical?Z:X
 function panel(u,y,w,h,col,dp=.018){
  if(!original&&side===1){
   if(w===n){for(let [a,b] of [[0,1.19],[2.66,n]])box(X+.011,y,(a+b)/2,b-a,h,dp,col,PI/2);return}
   if(u>1.19&&u<2.66&&y>.84&&y<1.84)return
  }
  box(vertical?(side===1?X+.011:-.011):u,y,vertical?u:side===0?-.011:Z+.011,w,h,dp,col,vertical?PI/2:0)
 }
 panel(n/2,H/2,n,H,0x829399)
 for(let u=.15;u<n;u+=.3)for(let j=0;j<12;j++){
  let color=j===6?jade:j===9?0x529399:j===0?0x4f6471:j>9?deep:0xd1dbdb
  panel(u,(j+.5)*.25,.297,.247,color,.026)
 }
 panel(n/2,.043,n,.086,deep,.055)
 for(let y of [1.49,1.76,2.33])panel(n/2,y,n,.013,0x148778,.03)
}
// 顶部管线、天窗与成组灯带，俯拍时整体移开
function ceiling(tools=true){
 box(X/2,H+.058,Z/2,X,.1,Z,0x274755)
 for(let x=0;x<X;x+=1.5)box(x,H-.047,Z/2,.105,.099,Z,deep)
 for(let z of tools?[.97,6.92]:[6.92]){
  box(6,H-.214,z,12,.36,.49,alloy)
  box(6,H-.401,z-.198,12,.02,.051,trim)
  for(let x=.44;x<12;x+=1.17){
   box(x,H-.205,z,.035,.399,.54,deep)
   box(x+.019,H-.205,z,.014,.41,.547,steelBlue)
  }
 }
 for(let z of tools?[1.67,5.95,6.13]:[5.95,6.13]){
  rod(0,H-.19,z,12,H-.19,z,z===6.13?.034:.026,z===5.95?alloy:rust)
  for(let x=.6;x<12;x+=1.31){
   rod(x,H-.19,z,x+.057,H-.19,z,.045,steelBlue)
   cyl(x,H-.1,z,.008,.008,.2,ink,5)
  }
 }
 for(let x of [1.18,4.17,8.53,10.96]){
  rod(x,H-.14,.0,x,H-.14,Z,.029,deep)
  for(let z of [2.23,5.16]){
   for(let dx of [-.57,.57])cyl(x+dx,H-.164,z,.009,.009,.33,alloy,6)
   box(x,H-.328,z,1.54,.076,.292,deep)
   box(x,H-.362,z,1.49,.038,.276,trim)
   for(let k of [-1,1]){
    glow(x,H-.39,z+.061*k,1.42,.031,.083,0xdefff7)
    box(x+.54*k,H-.388,z,.012,.035,.272,steelBlue)
   }
  }
 }
 for(let x of tools?[2.45,6.2,9.6]:[2.45,9.6]){
  box(x,H-.093,3.6,1.59,.13,2.4,deep)
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)glow(x+.497*i,H-.165,2.74+j*.577,.461,.024,.532,(i+j)%2?0x8feadf:0xb5fff2)
 }
 if(tools)hood(tools)
}
function south(){
 const {hold:q,returnWall:rw,divider:div}=G
 for(let i of [-1,1]){
  let x=3.53+i*.47
  box(x,1.12,7.96,.942,2.24,.086,deep)
  box(x,1.1,7.9,.89,2.15,.04,0x35747a)
  box(x,.365,7.867,.875,.652,.025,alloy)
  for(let y of [.77,.82])box(x,y,7.866,.79,.017,.04,trim)
  box(x,1.546,7.862,.55,.614,.03,ink)
  box(x,1.546,7.843,.484,.54,.013,0x1c3a40)
  glow(x,1.652,7.831,.455,.307,.01,0x528c92)
  glow(x,1.733,7.82,.132,.015,.01,ivory)
  for(let y of [.29,1.99])box(x+i*.414,y,7.852,.057,.119,.065,trim)
 }
 // 南侧落盘台、保温柜、灯柜和餐盘架
 let [l,r,n,s,h]=q,x=(l+r)/2,w=r-l
 box(x,.44,7.7,w-.09,.737,.58,deep)
 for(let j=0;j<5;j++){
  let u=l+w*(j+.5)/5
  box(u,.462,7.393,w/5-.026,.735,.024,j===4?steelBlue:alloy)
  box(u,.691,7.36,.315,.049,.036,deep)
  box(u,.71,7.333,.326,.021,.057,trim)
  for(let i=0;i<6;i++)box(u,.163+i*.027,7.376,.28,.011,.016,deep)
  for(let i=0;i<5+j%3;i++)cyl(u,.904+.034*i,7.69,.165,.095,.046,ivory,16)
 }
 for(let y of [h,1.45,2.04]){
  box(x,y-.032,7.682,w,.063,.665,alloy)
  box(x,y,7.675,w,.012,.687,trim)
 }
 for(let u of [l+.05,x,r-.05])cyl(u,1.46,7.869,.022,.022,1.18,deep,8)
 for(let j=0;j<6;j++){
  let u=l+w*(j+.5)/6
  box(u,1.576,7.684,.413,.248,.475,j%2?ivory:steelBlue)
  box(u,1.705,7.684,.429,.022,.49,jade)
  box(u,1.59,7.44,.185,.087,.015,ivory)
  box(u,1.604,7.43,.116,.016,.013,deep)
 }
 for(let q of [rw,div]){
  let [l,r,n,s,h]=q,x=(l+r)/2,z=(n+s)/2
  box(x,.575,z,r-l,1.15,s-n,0x509799)
  box(x,1.639,z,r-l,.914,s-n,0x95babb)
  for(let y of [.11,1.115,2.106,2.38])box(x,y,z,r-l+.025,.072,s-n+.025,deep)
  for(let [u,v] of [[l+.04,n+.04],[r-.04,s-.04]])box(u,h/2,v,.092,h,.092,steelBlue)
 }
 // 回收窗在地沟上方，不挤占鱼的逃生空间
 box(9.86,1.41,7.948,2.27,1.02,.092,deep)
 box(9.86,1.44,7.887,2.21,.872,.058,0x274f5e)
 box(9.86,.925,7.801,2.37,.06,.4,trim)
 for(let j=0;j<3;j++){
  let u=9.11+j*.71
  box(u,1.029,7.8,.622,.153,.326,jade)
  for(let k=0;k<7;k++)cyl(u-.23+.075*k,1.129,7.82,.134,.134,.025,ivory,14,1.34)
 }
 for(let i=0;i<10;i++)box(8.87+i*.22,1.728,7.83,.203,.327,.02,i%2?0x639ba4:0x66939d)
}
function counter(){
 let {sink,bath,board,ice}=G,[a,b,n,f,h]=sink,[l,r,j,k,s]=bath
 function slab(q,top,thick,color){
  let [a,b,c,d]=q;box((a+b)/2,top-thick/2,(c+d)/2,b-a,thick,d-c,color)
 }
 let u=(l+r)/2,v=(j+k)/2
 // 水台下水管道和冷藏抽屉
 slab([l-.021,r+.021,j-.024,k+.024],h-C.depth+.025,.026,steelBlue)
 for(let q of [[l-.02,l,j,k],[r,r+.02,j,k],[l,r,j-.02,j],[l,r,k,k+.02]])slab(q,h,C.depth,steelBlue)
 slab(bath,s,.015,0x42bacb)
 for(let q of [[a,l,n,f],[r,b,n,f],[l,r,n,j],[l,r,k,f]]){
  slab(q,h-.008,.062,alloy);slab(q,h,.01,trim)
 }
 for(let x of [a+.042,r+.134,b-.062])for(let z of [.094,f-.062]){
  cyl(x,.408,z,.032,.032,.795,steelBlue)
  cyl(x,.038,z,.044,.049,.076,ink)
  cyl(x,.102,z,.037,.037,.051,trim)
 }
 for(let i=0;i<2;i++){
  let x=r+.54+.872*i
  box(x,.471,.365,.871,.658,.631,deep)
  for(let y of [.315,.633]){
   box(x,y,.687,.849,.307,.034,alloy)
   box(x,y+.078,.711,.345,.051,.023,ink)
   box(x,y+.098,.732,.372,.027,.064,trim)
  }
 }
 pipe([[u,.65,.436],[u,.229,.436],[u,.165,.396],[u,.165,.293],[u,.341,.293],[u,.341,0]],.042,alloy)
 for(let y of [.303,.51,.63])cyl(u,y,.436,.053,.053,.056,trim)
 for(let x of [l+.097,r-.08]){
  cyl(x,.638,.065,.019,.019,1.036,alloy)
  for(let y of [.281,.927]){
   rod(x,y,.065,x,y,.14,.012,steelBlue);ring3(x,y,.14,.049,.008,rust)
   for(let i=0;i<3;i++)box(x,y,.14,.1,.008,.009,rust,0,i*1.047)
  }
 }
 let p=l+.138
 pipe([[p,h,.125],[p,h+.555,.125],[p,h+.635,.203],[p,h+.635,.384],[p,h+.56,.464],[p,h+.424,.464]],.016,deep)
 for(let i=0;i<12;i++)ring3(p,h+.225+i*.029,.125,.024,.004,steelBlue,PI/2,0,0,10)
 cyl(p,h+.398,.464,.021,.044,.09,alloy)
 cyl(p,h+.35,.464,.049,.049,.028,ink)
 slab([a,b,f-.026,f],h+C.lip,C.lip,alloy)
 slab([a,b,f-.031,f+.002],h+C.lip+.003,.013,trim)
 for(let x of [a,b-.03])slab([x,x+.03,0,f-.027],h+C.lip,C.lip,alloy)
 for(let y of [.774,.827])box((a+b)/2,y,f-.003,b-a,.011,.015,deep)
 box(1.51,.811,f+.052,.053,.032,.133,alloy)
 cyl(1.51,.786,f+.11,.026,.02,.049,deep)
 slab(board,board[4],board[4]-h,0xbc8650)
 for(let i=0;i<13;i++){
  let step=(board[1]-board[0])/13,x=board[0]+(i+.5)*step
  box(x,board[4],.375,step-.0006,.002,board[3]-board[2],[0xe6bd83,0xdbae71,0xe1b87b,0xe1b681][i%4])
  if(i%2)box(x+.01,board[4]+.001,.31,.001,.0008,.212,0xc5945f,.07)
 }
 slab(ice,ice[4]-.014,.061,alloy);slab(ice,ice[4],.018,0x9dd1db)
 for(let i=0;i<63;i++)box(ice[0]+.043+i%9*.076,ice[4]+.001,.128+Math.floor(i/9)*.081,.061,.034,.057,[ivory,trim,0xd9ecfd][i%3],i,.46*sin(i))
}
// 从北墙背后拍摄时同时隐藏墙上的挂件
function northBackdrop(){
 north()
 let b=G.sink[1]
 // 墙上小票机、砧板色标、磁吸备菜盒
 box(b-.195,1.416,.091,.238,.239,.167,ink)
 box(b-.195,1.413,.174,.203,.119,.041,deep)
 glow(b-.148,1.447,.198,.037,.009,.006,0x53f9b7)
 box(b-.195,1.309,.205,.143,.188,.005,ivory,0,0,-.22)
 for(let i=0;i<6;i++)box(b-.195,1.353-i*.016,.2+i*.0036,.098-.016*(i%3),.004,.006,alloy)
 box(2.277,1.29,.026,.897,.05,.039,deep)
 for(let i=0;i<4;i++){
  let x=1.98+i*.183
  box(x,1.251,.065,.156,.089,.103,alloy)
  box(x,1.27,.123,.083,.018,.009,[jade,rust,ivory,0xeeb64d][i])
 }
}
function serviceClutter(){
 const G=C.geom,B=box,Y=cyl,R=rod,P=pipe,Q=Math.PI/2,
 k=0x192f36,d=0x385661,s=0x718e9c,m=0x9fbac1,l=0xd5e9e9,w=0xfff5da,
 g=0x1c776c,leaf=0x4e8435,stem=0xa4ba48,o=0xc69254,r=0xa63626
 for(let q of [G.trays,G.returnRack,G.linen,G.dolly,G.greens,G.tubs,G.drums,G.beans]){
  let [a,b,n,f,h]=q,x=(a+b)/2,z=(n+f)/2,u=b-a,v=f-n
  if(q===G.trays||q===G.returnRack||q===G.linen||q===G.dolly){
   // 靠边的万向脚轮和胶皮防撞底板
   for(let X of [a+.06,b-.06])for(let Z of [n+.082,f-.082]){
    Y(X,.058,Z,.058,.058,.044,k,10,Q)
    Y(X,.058,Z,.029,.029,.049,s,8,Q)
    B(X,.114,Z-.018,.048,.076,.026,m)
   }
   B(x,.152,z,u,.036,v,k)
   B(x,.179,z,u-.016,.018,v-.016,s)
  }
  if(q===G.trays||q===G.returnRack){
   let tray=q===G.trays,top=tray?h-.142:h-.211
   for(let X of [a+.033,b-.033]){
    for(let Z of [n+.048,f-.048])B(X,(top+.174)/2,Z,.034,top-.174,.036,m)
    P([[X,top,n+.048],[X,h-.023,n+.048],[X,h-.023,f-.048],[X,top,f-.048]],.018,l)
   }
   if(tray){
    for(let i=0;i<9;i++){
     let y=.218+i*(top-.218)/8
     for(let X of [a+.057,b-.057])B(X,y,z,.061,.017,v-.057,d)
     if(i===2||i===6)continue
     let Z=z+.013*Math.sin(i*5)
     B(x,y+.029,Z,u-.119,.04,v-.071,s)
     B(x,y+.05,Z,u-.108,.011,v-.056,l)
     B(x,y+.056,Z,u-.132,.003,v-.081,d)
     if(i===8)for(let j=-1;j<=1;j++){
      let X=x+j*(u-.155)/3
      B(X,y+.087,Z,.187,.059,v-.107,m)
      B(X,y+.118,Z,.194,.007,v-.099,l)
      B(X,y+.123,Z,.174,.005,v-.122,[leaf,0xe6c77f,0xd7692b][j+1])
      for(let t=0;t<6;t++)B(X,y+.13,Z+(t-2.5)*.074,.142,.019,.031,[stem,w,0xffa14d][j+1],.19*Math.sin(t))
     }
    }
   }else{
    // 防滑搁板、餐盘和深汤碗
    for(let i=0;i<3;i++){
     let y=.197+i*(top-.197)/2
     B(x,y,z,u-.022,.035,v-.022,d)
     B(x,y+.019,z,u-.031,.012,v-.03,m)
     for(let j of [-1,1]){
      B(x,y+.045,z+j*(v/2-.028),u-.04,.046,.027,s)
      for(let t of [-1,1]){
       let X=x+j*.162,Z=z+t*.172,N=i===2?3:i===0?7:5+j
       for(let p=0;p<N;p++)Y(X,y+.05+p*.043,Z,t===1?.142:.12,.078,.051,p%3?w:0xe5e1d5,12)
       Y(X,y+.078+(N-1)*.043,Z,t===1?.117:.101,.1,.007,0xd1d5c2,12)
      }
     }
    }
   }
  }else if(q===G.linen){
   B(x,h/2+.056,z,u-.066,h-.235,v-.095,0x3b4d55)
   for(let j of [-1,1]){
    P([[x+j*(u/2-.036),.18,n+.063],[x+j*(u/2-.036),h-.022,n+.063],[x+j*(u/2-.036),h-.022,f-.063],[x+j*(u/2-.036),.18,f-.063]],.02,s)
    for(let X of [a+.13,b-.13])B(X,.418,z+j*(v/2-.046),.062,.453,.013,0x4e6266)
   }
   B(x,h-.057,z,u-.031,.066,v-.061,k)
   B(x,h-.024,z,u-.072,.012,v-.086,0x465959)
   for(let j of [-1,1]){
    let X=x+j*.148,Z=z+j*(v/2-.025),L=j===1?.333:.247
    B(X,h-.015,z+j*(v/4+.004),.324,.024,v/2-.046,w)
    B(X,h-L/2-.014,Z,.324,L,.018,w)
    for(let dx of [-.127,-.096,.096,.127]){
     B(X+dx,h-.002,z+j*(v/4+.004),.012,.003,v/2-.046,g)
     B(X+dx,h-L/2-.014,Z+j*.01,.012,L,.003,g)
    }
    for(let dy of [.018,.033])B(X,h-L+dy,Z+j*.013,.325,.006,.002,g)
   }
  }else if(q===G.dolly){
   // 纸箱错缝码放，胶带、条码、朝上标记
   let H=(h-.19)/3
   for(let i=0;i<3;i++)for(let j of [-1,1]){
    let side=i===1,X=x+(side?0:j*u/4),Z=z+(side?j*v/4:0),y=.185+(i+.5)*H,
    U=(side?u:u/2)-.034,V=(side?v/2:v)-.034
    B(X,y,Z,U,H-.006,V,(i+j)%2?0xb88855:0xd0a16b)
    B(X,y+H/2-.002,Z,side?U:.046,.004,side?.046:V,0xf2c58a)
    for(let t of [-1,1]){
     B(X,y,Z+t*V/2,.047,H-.005,.004,0xdca96c)
     B(X+t*U/2,y,Z-.055,.004,.087,.143,w)
     for(let p=0;p<7;p++)B(X+t*(U/2+.003),y,Z-.101+p*.015,.002,.065,p%2?.005:.01,k)
     for(let p of [.088,.13]){
      let A=X+p,D=Z+t*(V/2+.003)
      B(A,y,D,.008,.065,.004,d)
      for(let e of [-1,1])B(A+.009*e,y+.025,D,.008,.031,.004,d,0,e*.65)
     }
    }
   }
  }else if(q===G.greens||q===G.tubs){
   // 蔬菜筐交错叠放
   let veg=q===G.greens,H=(h-.064)/(veg?2:3),color=veg?0xcdcbb0:r
   for(let i=0;i<(veg?2:3);i++){
    let X=x+.012*Math.sin(i*4),Z=z-.009*Math.cos(i*4),y=(i+.5)*H
    B(X,y,Z,u-.077,H-.026,v-.071,veg?0x646353:0x582c28)
    for(let j of [-1,1]){
     B(X,y+j*(H/2-.024),Z,u-.03,.037,v-.024,color)
     for(let t=-3;t<=3;t++){
      B(X+t*(u-.083)/6,y,Z+j*(v/2-.028),.035,H-.052,.019,color)
      B(X+j*(u/2-.034),y,Z+t*(v-.083)/6,.019,H-.052,.035,color)
     }
     B(X,y+.027,Z+j*(v/2-.016),u*.31,.037,.006,k)
    }
   }
   if(veg){
    B(x,h-.075,z,u-.092,.034,v-.093,0x788145)
    for(let j=0;j<5;j++){
     let Z=n+.079+j*.041,Y=h-.062+.018*Math.cos(j)
     R(a+.077,Y,Z,x-.088,Y+.011,Z,.017,w,7)
     R(x-.1,Y+.011,Z,b-.083,Y+.016,Z-.043,.016,j%2?leaf:stem,6)
     R(x+.116,Y,Z,b-.068,Y+.031,Z+.025,.011,leaf,5)
    }
    for(let i=0;i<8;i++){
     let X=a+.109+i*.09,Z=f-.117+.026*Math.sin(i*4)
     Y(X,h-.052,Z,.021,.044,.068,i>3?w:0xcf994f,7,-.25)
     Y(X+.011,h-.016,Z,.007,.011,.023,i>3?stem:o,6)
    }
   }else for(let j=-2;j<=2;j++){
    let X=x+j*.103,y=h-.063+.01*Math.sin(j)
    Y(X,y,z,.048,.018,.329,w,8,0,Q)
    Y(X,y,z+.173,.033,.047,.043,0xd4df89,8,0,Q)
    for(let i=-1;i<=1;i++)R(X,y,z+.18,X+i*.043,y+.031,z+.308-.016*Math.abs(i),.021,i?leaf:stem,5)
   }
  }else if(q===G.drums){
   for(let j of [-1,1]){
    let X=x+j*u/4,Z=z+j*.049,H=j>0?h:h*.87,R=u*.213
    Y(X,(H-.054)/2,Z,R,R-.012,H-.054,s,16)
    for(let y of [.035,H-.091,H-.045])Y(X,y,Z,R+.008,R+.008,.019,m,16)
    Y(X,H-.032,Z,R-.031,R+.006,.017,l,16)
    P([[X-.041,H-.024,Z],[X-.041,H-.008,Z],[X+.041,H-.008,Z],[X+.041,H-.024,Z]],.008,d)
    for(let t of [-1,1]){
     B(X,H-.139,Z+t*R,.113,.048,.018,d)
     B(X,H-.154,Z+t*(R+.016),.091,.014,.024,m)
    }
   }
  }else{
   // 豆油提桶和陶坛
   for(let j of [-1,1]){
    let X=x-.145,Z=z+j*.134
    B(X,h/2-.032,Z,.291,h-.064,.238,0xd4942e)
    for(let y of [.034,.119,h-.146,h-.085])B(X,y,Z,.302,.027,.245,0xf6c652)
    P([[X-.087,h-.07,Z],[X-.087,h-.022,Z],[X+.015,h-.022,Z],[X+.015,h-.07,Z]],.018,o)
    Y(X+.089,h-.042,Z,.039,.039,.065,r,9)
    B(X,h/2,Z+j*.12,.211,.16,.01,w)
    B(X,h/2,Z+j*.126,.17,.085,.004,g)
    X=x+.153
    Y(X,.153,Z,.127,.094,.306,0x512d22,10)
    Y(X,.338,Z,.081,.127,.069,0x794530,10)
    Y(X,.387,Z,.096,.088,.041,r,10)
    Y(X,.38,Z,.098,.098,.012,o,10)
    B(X+.114,.219,Z,.012,.088,.088,r,0,0,.785)
   }
  }
 }
 // 只在货车边缘散落少量备菜碎屑
 for(let [X,Z] of [[G.greens[0]+.14,G.greens[3]+.112],[G.tubs[1]+.097,G.tubs[2]+.073],[G.crate[0]-.102,G.crate[3]-.053]]){
  for(let i=0;i<6;i++)B(X+.063*Math.sin(i*12),.004,Z+.063*Math.cos(i*14),.028+.009*i,.006,.009,[stem,leaf,w][i%3],i*4)
 }
 for(let [X,Z,A] of [[G.trays[0]-.083,G.trays[3]-.098,.26],[G.returnRack[1]+.131,G.returnRack[3]-.108,-.65]]){
  B(X,.004,Z,.084,.003,.142,w,A)
  for(let i=-3;i<3;i++)B(X+i*.016*Math.sin(A),.006,Z+i*.016*Math.cos(A),i===-3?.038:.064,.002,i===-3?.008:.003,d,A)
 }
 for(let [X,Z] of [[G.beans[1]+.077,G.beans[3]-.137],[G.drums[0]-.113,G.drums[2]+.098]])Y(X,.009,Z,.019,.02,.018,r,8)
}
function props(){
 for(let q of [G.crate,G.bins]){
  let [a,b,n,s,h]=q,w=b-a,d=s-n,x=(a+b)/2,z=(n+s)/2,color=q===G.crate?0x147456:0x136473
  box(x,h*.46,z,w-.043,h*.89,d-.046,0x13363a)
  for(let y of [.032,h*.48,h-.029])box(x,y,z,w,.057,d,color)
  for(let j of [-1,1]){
   for(let i=0;i<9;i++){
    box(a+.026+(w-.052)*i/8,h/2,z+j*(d/2-.012),.043,h-.045,.025,color)
    box(x+j*(w/2-.012),h/2,n+.026+(d-.052)*i/8,.025,h-.045,.043,color)
   }
   box(x,h-.072,z+j*d*.497,w*.34,.052,.009,ink)
  }
  if(q===G.crate){
   for(let i=0;i<9;i++){
    let u=a+.124+i%3*.215,v=n+.109+Math.floor(i/3)*.183
    ell(u,h-.008,v,.088,.075,.079,0xbbcc65,i)
    for(let k=0;k<5;k++){
     let t=i+k*1.256
     cyl(u+.051*sin(t),h+.018*sin(i),v+.046*cos(t),.043,.017,.185,[0x60913d,0x7ea849,0xa7c653,0x367240][(i+k)%4],6,-.46*sin(t),.47*cos(t))
    }
   }
  }else{
   box(x,h,z,w,.025,d,deep)
   for(let i=0;i<5;i++)box(x,h+.015,n+.08+i*.139,w-.05,.014,.021,steelBlue)
  }
 }
 let [a,b,n,s,h]=G.sacks,x=(a+b)/2,z=(n+s)/2
 for(let i=0;i<3;i++){
  let y=(i+.5)*h/3
  ell(x,y,z,.431,.141,.373,0xe2d5aa,.24*i)
  ell(x,y,z,.436,.039,.378,0x20675e,.24*i)
  box(x+.016,y,z+.356,.275,.085,.013,ivory)
  for(let j=-2;j<=2;j++)box(x+j*.042,y,z+.365,.025,.031,.005,deep)
 }
 // 低层餐车为另一条潜行通道
 ;[a,b,n,s,h]=G.cart;x=(a+b)/2;z=(n+s)/2
 for(let u of [a+.06,b-.06])for(let v of [n+.06,s-.06]){
  cyl(u,.057,v,.062,.062,.047,ink,12,1.57)
  cyl(u,.057,v,.028,.028,.056,steelBlue,10,1.57)
  cyl(u,.44,v,.028,.028,.705,steelBlue,8)
 }
 for(let y of [C.cartGap+.026,h-.026]){
  box(x,y,z,b-a,.052,s-n,alloy)
  box(x,y+.029,z,b-a,.008,s-n,trim)
  for(let v of [s-.02,n+.02])box(x,y+.043,v,b-a,.035,.035,steelBlue)
 }
 for(let u of [a+.06,b-.06])pipe([[u,h,n+.06],[u,h+.19,n+.06],[u,h+.19,s-.06],[u,h,s-.06]],.021,trim)
 for(let i=0;i<3;i++){
  box(a+.219+i*.302,.395,z,.273,.224,.425,deep)
  box(a+.219+i*.302,.521,z,.29,.037,.432,jade)
  for(let j=0;j<5;j++)cyl(a+.219+i*.302,h+.029+j*.03,z,.143,.09,.039,ivory)
 }
 const [u,v,R,t]=B
 cyl(u,t/2,v,R,.79*R,t,0x258796)
 cyl(u,t*.71,v,.958*R,.935*R,.036,trim)
 ring3(u,t,v,R,.013,0xf9c452,PI/2)
 cyl(u,t+.006,v,R*.922,R*.922,.013,0x62e6e2)
 for(let k of [-1,1])cyl(u+R*k,t*.8,v,.021,.021,.032,ink,10,PI/2)
 pipe([[u-R,t*.8,v],[u-R,.094,v+.157],[u-.065,.064,v+.19],[u+.065,.064,v+.19],[u+R,.094,v+.157],[u+R,t*.8,v]],.007,ink)
 // 小地漏和水沟，终点只有两侧黄边和深色凹槽
 for(let [a,b,n,s] of [[1.04,1.86,.914,1.025],[4.66,8.4,1.062,1.23],G.drain]){
  let z=(n+s)/2,D=s-n,last=a===G.drain[0]?G.exit[0]:b
  box((a+b)/2,.004,z,b-a,.008,D,0x081b20)
  for(let x=a+.024;x<last;x+=.061)box(x,.012,z,.026,.014,D-.008,steelBlue)
  for(let v of [n,s])box((a+last)/2,.014,v,last-a,.023,.022,alloy)
 }
 let [p,q,m,e]=G.exit
 for(let v of [m,e]){
  box((p+q)/2,.013,v,q-p,.023,.044,0xffcc36)
  for(let i=0;i<6;i++)box(p+.045+i*.137,.025,v,.044,.004,.041,ink,.4)
 }
 for(let k of [-1,1])for(let i=0;i<3;i++)box((p+q)/2+k*.078,.015,m-.18-i*.157,.194,.009,.045,0xffd243,.56*k)
 for(let i=0;i<26;i++){
  let u=8.87+2.25*(.5+.5*sin(i*13)),v=5.38+2.43*(.5+.5*cos(i*7))
  if(v>6.72&&u>9.6)continue
  for(let k=0;k<5;k++)ell(u+.095*cos(i*k),.008,v+.061*sin(k),.033,.011+.011*(k%2),.025,k%2?ivory:trim)
 }
}
function environment(){
 for(let i=2;i<=3;i++)north(i)
 south();counter();prepIsland();scullery();storage();props();serviceClutter()
}
const floor=batch(()=>box(X/2,-.025,Z/2,X,.05,Z,0x779ba6),false,floorMat),
 world=batch(environment),fishHot=batch(()=>{north(1);hotLine();passLine()}),otherHot=batch(()=>{north(1,false);hotLine(false);passLine(false)}),wall=batch(northBackdrop,false),roof=batch(ceiling,false),bareRoof=batch(()=>ceiling(false),false)

 for(let m of [floor,world,wall,roof,bareRoof,fishHot,otherHot])m.scale.set(sx,1,sz)
 return {floor,world,wall,roof,bareRoof,fishHot,otherHot}
}
const {floor,world,wall,roof,bareRoof,fishHot,otherHot}=furnish({...C,room:[nomX,nomZ,H]},C.geom,nomX,nomZ,[C.bucket[0],C.bucket[1],B[2]/sx,B[3]])
const drops=Array.from({length:3},()=>{
 let m=new T.Mesh(new T.IcosahedronGeometry(.01,0),new T.MeshBasicMaterial({color:0xbdf8ff}))
 scene.add(m);return m
})
const steamPuffs=Array.from({length:12},(_,i)=>{
 let m=new T.Mesh(new T.IcosahedronGeometry(.12,0),new T.MeshBasicMaterial({color:0xd4f6f5,transparent:true,depthWrite:false}))
 scene.add(m);return m
})
function accents(t){
 if(!shrimpMode&&grip&&grip.sprayAge>0&&grip.sprayAge<.608){
  if(!grip.burst)grip.burst={from:fish.mesh.tailTip(),to:holder.head.localToWorld(V(-.027,.556,.134))}
  tailSpray.flick(grip.burst,grip.sprayAge)
 }else tailSpray.animate(splash,splash?time-splash.start:0)
 drops.forEach((m,i)=>{
  let u=(t*1.66+i/3)%1
  m.position.set(1.51*sx,.79-u*u*.79,(.862+u*.25)*sz);m.scale.y=1+u*1.5
 })
 steamPuffs.forEach((m,i)=>{
  let u=(t*.51+i/6)%1
  m.position.set((i<6?4.74:7.93)*sx+.082*sin(i+t*2),1.26+u*.843,.476*sz+u*.22+.055*cos(i))
  m.scale.set(.39+u,.5+u,.6+u);m.material.opacity=sin(u*PI)*.098
 })
}
function fishArt(length){
 const T=THREE,root=new T.Group(),body=new T.Group(),G=new T.BufferGeometry(),
 skin=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.38}),
 dots=[],P=[],V=[],colors=[],sin=Math.sin,cos=Math.cos;
 paint(skin,true)
 root.scale.setScalar(length/350);root.add(body);
 const J=[174,148,110,60,0,-55,-105,-118].map((z,i)=>{
  let j=new T.Group();j.z=z;j.w=[0,30,44,56,54,37,14,11][i];j.h=[0,19,28,35,32,22,9,7][i];body.add(j);return j
 });
 function tri(a,b,c,col){
  for(let p of [a,b,c]){V.push(p);P.push(0,0,0);new T.Color(col).toArray(colors,colors.length)}
 }
 // 背、金色侧线、白腹分成大色面。湿度由水珠数量和身体逐渐褪色传达。
 const palette=[0xd27832,0xf69832,0xffad3b,0xffad3b,0xffedc6,0xffedc6,0xfff4d6,0xfff4d6]
 for(let i=1;i<J.length;i++)for(let k=0;k<16;k++){
  function p(n,m){let a=m*Math.PI/8;return [n,J[n].w*cos(a),J[n].h*sin(a),0]}
  let a=p(i-1,k),b=p(i,k),c=p(i,k+1),d=p(i-1,k+1),col=palette[k<8?k:15-k];
  tri(a,b,c,col);tri(c,d,a,col)
  if(i===7)tri(b,c,[7,0,0,0],0xee6937)
 }
 function fin(n,x,y,z,u,v,w){
  let a=[n,x,y,z],b=[n,u,v,w],c=[n,x*.58,y+6,w+21],d=[n,0,y,w+30];
  tri(a,b,c,0xff5622);tri(a,c,d,0xff8b2b)
 }
 for(let s of [-1,1]){
  let a=[7,s*11,0,7],b=[7,s*56,1,-57],c=[7,s*26,3,-42],d=[7,0,0,-27]
  tri(a,b,c,0xe4401c);tri(a,c,d,0xfc6516);tri(a,[7,s*33,3,-37],c,0xff9948)
  fin(4,s*42,0,24,s*(s>0?75:67),0,-48)
 }
 for(let i=0;i<3;i++){
  let a=24-i*21
  tri([4,45,0,a],[4,79-3*i,0,a-28],[4,49,0,a-23],0xf94b23)
 }
 tri([7,-11,0,0],[7,11,0,0],[7,0,0,-27],0xff8b2b)
 fin(3,-10,32,20,-45,34,-38)
 const pos=new T.Float32BufferAttribute(P,3);
 G.setAttribute('position',pos);G.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 let mesh=new T.Mesh(G,skin);mesh.castShadow=true;mesh.frustumCulled=false;body.add(mesh);
 function oval(n,x,y,z,a,b,c,color){
  let o=new T.Mesh(new T.SphereGeometry(1,12,7),new T.MeshStandardMaterial({color}));
  o.scale.set(a,b,c);o.position.set(x,y,z);J[n].add(o);return o
 }
 const lip=oval(1,-12,0,13,12,8,12,0xf46736)
 oval(2,13,27,10,16,3,16,0xfff1d3)
 const pupil=oval(2,13,30,10,12.3,2.3,12.3,0x151727),gleam=oval(2,16,32,13.5,2.58,.84,2.58,0xfffffa)
 root.gaze=(up=0,behind=0)=>{
  pupil.position.set(13+2.6*up,30,10-2.85*behind)
  gleam.position.set(16+2.6*up,32,13.5-2.85*behind)
 }
 oval(1,-6,10,12,1.6,2,13,0x593622)
 for(let [i,x,y,z] of [[2,-18,26,0],[3,19,34,1],[4,-20,31,9],[4,13,31,-12],[5,2,23,1],[5,22,19,9]])
  {
   let m=oval(i,x,y+1.9,z,5.3,5,6.4,0x91dedd)
   m.material.roughness=.08
   let spot=oval(i,x+2,y+6.1,z+1,2,1.1,2,0xffffff)
   dots.push([m,spot])
  }
 root.pose=(t,q,m,wet,r,grip=0,wave=0,strain=1,slap=0)=>{
  let b=sin(t*(wet<C.low/C.max?15:4)),x=0,z=0;
  lip.position.x=-12+3*b
  skin.color.setRGB(.44+.56*wet,.45+.55*wet,.48+.52*wet);
  skin.emissive.setRGB(.47,.49,.5).multiplyScalar(1-wet)
  dots.forEach(([d,s],i)=>s.visible=d.visible=wet*dots.length>i+.5);
  body.rotation.z=r;body.position.y=(35+34*abs(sin(r)))*(1-grip)
  J.forEach((j,i)=>{
   let a=(i-4)*.57*q+sin(t*25-i*.83)*(.018+.68*m)*(1-q);
   if(slap)a+=slap*[-.12,-.207,-.221,-.12,0,.575,1.184,1.433][i]
   // 握点不随甩尾漂移，弯折主要发生在鳃前和尾柄
   if(grip){
    let swing=sin(wave+(i<4?.32:-.54)*(i-4))*[.39,.32,.19,0,0,.62,1.26,1.54][i]
    if(i>=5)swing+=.26
    a=mix(a,swing*strain,grip)
   }
   j.rotation.y=a;j.c=cos(a);j.s=sin(a);j.position.set(x,0,z);
   let d=J[i+1]?j.z-J[i+1].z:0;x-=d*j.s;z-=d*j.c
  });
  let center=J[4].position.clone();for(let j of J)j.position.sub(center)
  V.forEach(([n,u,y,w],i)=>{
   let j=J[n];let pin=n===4||n===3
   if(pin&&grip){u=clamp(u,-55+(1-grip)*24,55+(1-grip)*24);y*=1-.065*grip}
   pos.setXYZ(i,j.position.x+u*j.c+w*j.s,y,j.position.z-u*j.s+w*j.c)
  });pos.needsUpdate=true
 };
 root.tailTip=()=>J[7].localToWorld(new T.Vector3(21,1,-43))
 // 取变形后的鳍面最低点贴地。拍尾的俯仰会让静态包围盒失准。
 const up=new T.Vector3(),inv=new T.Quaternion()
 root.groundOffset=()=>{
  up.set(0,1,0).applyQuaternion(inv.copy(root.quaternion).invert())
  const lift=up.y*body.position.y
  up.applyQuaternion(inv.copy(body.quaternion).invert())
  let low=Infinity
  for(let i=0;i<pos.count;i++)low=min(low,pos.getX(i)*up.x+pos.getY(i)*up.y+pos.getZ(i)*up.z)
  return -(lift+low)*root.scale.y
 }
 root.pose(0,0,0,1,0);return root
}
// 锅里的油响由两路稀疏脉冲组成。整晚共用一份只读缓冲区，选菜或重开时
// 不必重新计算几十万个采样点。音频上下文仍在第一次操作时启动。
let cachedFry
function frySound(){
 if(cachedFry)return cachedFry
 const sr=48000,b=new AudioBuffer({numberOfChannels:2,sampleRate:sr,length:Math.ceil(sr*5.67)})
 let seed=61782
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let c=0;c<2;c++){
  const data=b.getChannelData(c)
  for(let n=0;n<945;n++){
   const offset=Math.floor(rand()*(data.length-.07*sr)),len=(.002+rand()**3*.035)*sr,fall=Math.exp(-5/len)
   let amp=.02+.21*rand()**6
   for(let i=0;i<len;i++){data[offset+i]+=amp*(rand()*2-1);amp*=fall}
  }
 }
 return cachedFry=b
}
if(window.AudioBuffer&&window.requestIdleCallback)requestIdleCallback(frySound,{timeout:1600})
const audioSettings=options
function createSoundBus(){
 if(!window.AudioContext)return
 let ctx
 try{
  ctx=new AudioContext({latencyHint:'interactive'})
  const engine=makeKitchenAudio(ctx)
  return {ctx,engine,out:engine.output}
 }catch(e){
  ctx?.close().catch(()=>{})
  console.warn('音频不可用',e)
 }
}
function sound(name,level=1,where=null){
 if(name==='start'){
  if(!sound.engine){
   const bus=sound.prepared||createSoundBus()
   if(!bus)return
   Object.assign(sound,bus)
   sound.prepared=null
  }
  if(sound.ctx?.state==='suspended'&&state!=='pause')sound.ctx.resume().catch(()=>{})
  return
 }
 const engine=sound.engine
 if(!engine)return
 if(name==='pause'){sound.ctx.suspend().catch(()=>{});return}
 if(name==='resume'){sound.ctx.resume().catch(()=>{});return}
 if(name==='reset'||name==='menu')return engine.open(name)
 if(name==='mix')return engine.mix()
 if(name==='win'||name==='lose')return engine.close(name)
 engine.cue(name,level,where)
}
function makeKitchenAudio(a){
 const A=C.audio,now=()=>a.currentTime,SR=a.sampleRate
 // 声音随机流与游戏逻辑隔离，背景的餐盘声不会改变挣脱方向。
 let rng=837461
 const rand=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296)
 const choose=L=>L[Math.floor(rand()*L.length)]
 const gain=(v,out)=>{const u=a.createGain();u.gain.value=v;if(out)u.connect(out);return u}
 const filter=(type,hz,q,out)=>{
  const u=a.createBiquadFilter();u.type=type;u.frequency.value=hz;u.Q.value=q;u.connect(out);return u
 }
 function pan(x,out){
  const u=a.createStereoPanner();u.pan.value=clamp(x,-1,1);u.connect(out);return u
 }
 const glide=(p,v,t,d=.035)=>p.setTargetAtTime(v,t,d)
 function buffer(secs,channels,fill){
  const b=a.createBuffer(channels,Math.ceil(SR*secs),SR)
  for(let c=0;c<channels;c++){
   const d=b.getChannelData(c)
   for(let i=0;i<d.length;i++)d[i]=fill(i/SR,i,c)
  }
  return b
 }
 const white=buffer(3,1,()=>rand()*2-1)
 // 短混响模拟瓷砖、排烟罩和不锈钢台面的早期反射。
 const room=buffer(.48,2,(t,i,c)=>t<.014?0:(rand()*2-1)*Math.exp(-t*14))
 for(let k of [0,1])for(let ms of [18,36,59,87])room.getChannelData(k)[Math.round((ms+3*k)*SR/1000)]+=6
 const output=gain(options.muted?0:options.volume/100,a.destination),lim=a.createDynamicsCompressor()
 lim.threshold.value=-14;lim.knee.value=9;lim.ratio.value=5;lim.attack.value=.003;lim.release.value=.16;lim.connect(output)
 const mixIn=gain(A.master,lim),verb=a.createConvolver()
 verb.buffer=room;verb.connect(gain(A.room,mixIn))
 let run=null,timer=0
 function applyLevels(){
  const t=now()
  output.gain.cancelScheduledValues(t)
  glide(output.gain,audioSettings.muted?0:options.volume/100,t,.011)
  if(run)glide(run.score.gain,audioSettings.music?A.music:0,t)
 }
 // 每一局单独建立音量组，重开时让旧声音快速淡出并释放循环音源。
 function retire(){
  clearInterval(timer)
  if(!run)return
  const old=run,t=now()
  glide(old.bus.gain,0,t,.009)
  for(let s of old.loops)s.stop(t+.055)
  setTimeout(()=>old.bus.disconnect(),130)
 }
 function group(){
  const bus=gain(1,mixIn);bus.connect(verb)
  const bed=gain(1,bus),score=gain(audioSettings.music?A.music:0,bed),bg=gain(A.kitchen,bed),
    env=filter('lowpass',14500,.66,bg),fx=gain(A.effects,bus),signals=gain(A.signals,bus)
  return {bus,bed,score,env,fx,signals,loops:[],zones:[],hush:0}
 }
 // 多谐波音色使用同一包络和轻微的音高瞬态。
 const waves={}
 for(let [id,amps] of Object.entries({
  bass:[1,.62,.27,.14,.07,.035,.02],reed:[1,.13,.42,.07,.15,.05,.065,.025,.02],
  keys:[1,.42,.1,.05,.016],voice:[1,.9,.81,.78,.73,.68,.63,.57,.52,.45,.35,.3,.21,.14,.09,.06,.04,.025]
 }))waves[id]=a.createPeriodicWave(new Float32Array(amps.length+1),new Float32Array([0,...amps]))
 function env(out,t,d,v,attack=.003,body=.15){
  const n=gain(0,out),p=n.gain,m=max(.00001,v)
  p.setValueAtTime(0,t);p.linearRampToValueAtTime(m,t+min(attack,d*.3))
  p.exponentialRampToValueAtTime(m*body,t+d*.54)
  p.exponentialRampToValueAtTime(.00001,t+d)
  return n
 }
 function note(out,t,f,d,v,type='sine',end=f,attack=.003,body=.15){
  let o=a.createOscillator()
  if(waves[type])o.setPeriodicWave(waves[type]);else o.type=type
  o.frequency.setValueAtTime(f,t)
  if(f!==end)o.frequency.exponentialRampToValueAtTime(end,t+d*(type==='voice'?.94:.61))
  o.connect(env(out,t,d,v,attack,body));o.start(t);o.stop(t+d+.006)
  return o
 }
 function noise(out,t,hz,d,v,q=1,to=hz,attack=.002,body=.15){
  let s=a.createBufferSource(),b=filter('bandpass',hz,q,env(out,t,d,v,attack,body))
  s.buffer=white
  if(to!==hz){b.frequency.setValueAtTime(hz,t);b.frequency.exponentialRampToValueAtTime(to,t+d)}
  s.connect(b);s.start(t,rand()*1.1);s.stop(t+d+.006)
 }
 function ring(out,t,f,v,d,partials){
  for(let [ratio,amp,tail] of partials)note(out,t,f*ratio,d*tail,v*amp,'sine',f*ratio*.998,.001,.085)
 }
 const pitch=n=>440*2**((n-69)/12)
 function pluck(out,t,n,v,len=.47){
  let f=pitch(n);note(out,t,f*1.026,len,v,'bass',f,.007,.25)
  note(out,t,f*2.01,len*.44,v*.21,'triangle',f*2,.006)
  noise(out,t,1280,.065,v*.32,.83,380)
 }
 function wood(out,t,n,v,tail=.41){
  ring(out,t,pitch(n),v,tail,[[1,1,1],[3.99,.24,.36],[8.2,.052,.16]])
  noise(out,t,1450,.029,v*.23,.7,950)
 }
 function reed(out,t,n,v,d){
  const f=pitch(n),o=note(out,t,f*.982,d,v,'reed',f*1.006,.033,.72)
  o.frequency.setTargetAtTime(f,t+.041,.017)
  noise(out,t,2300,d*.78,v*.145,1,1250,.029,.28)
 }
 function knock(out,t,v,f=301){
  note(out,t,f,.104,.52*v,'triangle',f*.48)
  note(out,t,147,.095,.34*v,'sine',107)
  noise(out,t,2190,.089,.68*v,.9,810)
  noise(out,t+.014,4100,.056,v*.26,2.1)
 }
 function china(out,t,v,f){
  ring(out,t,f,v,.51,[[1,1,1],[1.54,.54,.54],[2.62,.31,.33],[3.56,.14,.16]])
  noise(out,t,2470,.043,v*1.4,.97)
 }
 // 不锈钢空腔与瓷盘各有自己的非整数泛音，避免和出单铃混淆。
 function cookware(out,t,v,f){
  ring(out,t,f,v,.42,[[1,.66,1],[1.63,.44,.71],[2.79,.48,.5],[4.48,.25,.27],[6.29,.11,.26]])
  noise(out,t,1550,.113,v*1.86,.87,630)
 }
 function cartRoll(r,t){
  let out=r.rack
  noise(out,t,223,1.24,.295,.82,348,.207,.66)
  for(let n=0;n<6;n++){
   let s=t+.16*n+.012*rand(),power=.044+.044*sin(PI*n/6)
   noise(out,s,437,.097,power*2.2,1.05,257)
   note(out,s,147,.12,power*.63,'sine',85)
   if(n%2) cookware(out,s+.02,power*.56,442+rand()*64)
  }
  noise(out,t+.917,1340,.168,.119,6.8,1930,.043)
  china(out,t+1.064,.057,867)
 }
 function stir(out,t){
  let f=291+rand()*62
  cookware(out,t,.103,f)
  noise(out,t+.041,1520,.335,.239,3.38,4220,.054,.49)
  noise(out,t+.109,2840,.26,.14,4.53,972,.022,.55)
  cookware(out,t+.351,.128,f*1.046)
  cookware(out,t+.419,.051,f*1.236)
 }
 function droplet(out,t,v,f){
  note(out,t,f,.104,v,'sine',f*2.19,.004,.115)
  noise(out,t,3450,.074,v*.51,1.2,1800)
 }
 function mumble(out,t,v,base,count){
  // 让共振峰和语调都变化，只能听到模糊的人声轮廓。
  let pitch=base
  for(let i=0;i<count;i++){
   let [f1,f2]=choose([[370,930],[632,1170],[380,1520],[489,860],[330,720]]),
       d=.152+rand()*.134,p2=base*(i===count-1?.79:.95+.35*rand()),u=gain(1)
   u.connect(filter('bandpass',f1,4,gain(.96,out)))
   u.connect(filter('bandpass',f2,5,gain(.47,out)))
   note(u,t,pitch,d*1.27,v*(.7+rand()*.32),'voice',p2,.037,.53)
   noise(out,t,1780,d*.51,v*.034,1,610)
   pitch=p2;t+=d*.88
  }
 }
 function position(p){
  let dx=p.x-fish.x,dz=p.z-fish.z,d=hypot(dx,dz)
  // 用当前镜头的右轴，桌下侧视时声像不会反向。
  let matrix=cam.matrixWorld.elements
  return [.84*(matrix[0]*dx+matrix[2]*dz)/(d+1),d]
 }
 // 厨房底噪按工位设置声源，越靠近声音越清楚。
 function zone(site,base){
  let at=mid(site),right=pan(0,run.env),channel=gain(0,right)
  run.zones.push({at,right,channel,base});return channel
 }
 function bed(out,f,type,q,v){
  const source=a.createBufferSource();source.buffer=white;source.loop=true
  source.connect(filter(type,f,q,gain(v,out)))
  source.start(now(),rand()*2.98);run.loops.push(source)
 }
 function motor(out,f,v){
  let s=a.createOscillator();s.frequency.value=f;s.connect(gain(v,out));s.start();run.loops.push(s)
 }
 function kitchen(){
  let r=run
  r.hood=zone(G.stove,1);r.wash=zone(G.dish,1.04);r.tap=zone(G.bath,1)
  r.rack=zone(G.returnRack,1.14);r.pass=zone(G.pass,1.21);r.ice=zone(G.cold,.92);r.board=zone(G.island,1)
  bed(r.env,385,'lowpass',.5,.084)
  bed(r.hood,215,'lowpass',.94,.139);motor(r.hood,91.8,.013);motor(r.hood,184,.004)
  bed(r.hood,4250,'bandpass',1.21,.025)
  bed(r.ice,182,'bandpass',1.7,.119);motor(r.ice,58,.014)
  bed(r.wash,1770,'bandpass',.83,.053);bed(r.wash,520,'bandpass',.85,.094)
  bed(r.tap,1180,'bandpass',1.8,.033)
  // 锅里不规则的密集爆油点，立体声循环与背景噪声互不对齐。
  const crackle=frySound()
  let s=a.createBufferSource();s.buffer=crackle;s.loop=true;s.connect(filter('highpass',1420,.65,gain(.47,r.hood)));s.start();r.loops.push(s)
 }
 function bustle(r,t){
  // 滴水、炉火、叠盘、模糊叫菜及远处的备菜声，各有独立间隔。
  if(t>=r.roll){
   cartRoll(r,t);r.roll=t+7.11+rand()*5.34
  }
  if(t>=r.stir){
   stir(r.hood,t);r.stir=t+2.72+rand()*2.96
  }
  if(t>=r.drop){
   droplet(r.tap,t,.063,436+rand()*222)
   if(rand()<.51)droplet(r.tap,t+.071,.022,765)
   r.drop=t+1.29+rand()*2.15
  }
  if(t>=r.clink){
   let dest=choose([r.wash,r.pass,r.board]),f=632+rand()*484
   for(let i=0;i<3;i++)china(dest,t+[0,.078,.267][i],.085-i*.018,f*(1+rand()*.14))
   noise(dest,t+.23,560,.32,.191,1.2,331)
   cookware(dest,t+.016,.079,317+f*.13)
   r.clink=t+1.52+rand()*1.97
  }
  if(t>=r.chat){
   mumble(r.pass,t,.44,97+rand()*35,3+Math.floor(rand()*4))
   mumble(r.board,t+.49,.22,143+rand()*24,2+Math.floor(rand()*3))
   if(rand()<.48)mumble(r.hood,t+.14,.21,83+rand()*21,3)
   r.chat=t+2.09+rand()*2.91
  }
  if(t>=r.fry){
   noise(r.hood,t,1970,1.16,.108,.69,5380,.148,.36)
   china(r.hood,t+.13,.031,589);china(r.hood,t+.4,.021,616)
   r.fry=t+3.09+rand()*3.39
  }
  if(t>=r.prep){
   if(!r.mode)for(let i=0;i<4;i++)knock(r.board,t+[0,.18,.31,.64][i],.076*(1-.118*i),257+rand()*111)
   else noise(r.wash,t,820,.99,.109,.9,4800,.147,.46)
   r.prep=t+2.52+rand()*3.34
  }
 }
// 《临时加菜》：十六小节的摇摆小调。数值为 MIDI 音高，0 表示休止。
 const bars=[
  [38,45,50,53], [36,43,48,49], [38,45,48,49], [33,40,43,49],
  [43,50,53,52], [41,48,52,51], [38,45,48,45], [33,40,46,49],
  [38,45,48,50], [41,48,53,54], [43,50,53,52], [36,43,46,49],
  [34,41,46,47], [33,40,43,49], [38,45,50,45], [33,40,46,49]]
 const chords=[
  [53,57,60,64],[52,55,58,62],[53,57,60,64],[52,55,58,61],
  [53,58,62,65],[52,57,60,64],[53,57,60,64],[52,55,58,61],
  [53,57,60,64],[53,57,60,64],[53,58,62,65],[52,55,58,62],
  [53,57,62,65],[52,55,58,61],[53,57,60,64],[52,55,58,61]]
 const tune=[
  [0,69,72,74,0,0,69,0],[67,0,64,0,0,62,64,0],[65,0,69,0,0,72,69,65],[64,0,0,0,61,0,0,0],
  [0,70,74,77,0,0,74,0],[72,0,69,0,0,65,67,0],[69,0,65,62,0,0,60,62],[64,0,0,0,0,0,0,0],
  [0,69,72,74,0,77,76,0],[72,0,69,0,0,65,69,0],[70,0,74,77,0,0,74,0],[76,0,72,0,0,67,64,0],
  [65,0,62,0,0,65,69,70],[69,0,64,0,0,61,64,0],[65,0,62,0,0,0,0,0],[0,0,0,0,0,61,64,67]]
 function phrase(r,t){
  const i=r.index++,b=(i>>3)%16,k=i%8,bar=bars[b],chord=chords[b],fast=r.mode>0,held=r.mode===2
  const beat=60/(held?A.gripTempo:fast?A.chaseTempo:stage?[117,95,136][selected-2]:A.tempo),loud=[1,.48,.73,.55,.92,.54,.77,.6][k]
  if(k%2===0||fast&&k===7){
   const bass=fast?(k===7?bar[0]+11:bar[k>>1]):bar[k>>1]
   if(fast||k!==6||b%4!==3)pluck(r.bass,t,bass,fast?.161:.173,beat*(fast?.73:.94))
  }
  if(k===3||k===6&&b%2===0||k===0&&b%4===1){
   let d=fast?.16:k===3?.26:.38
   chord.forEach((n,j)=>note(r.keys,t+.007*j,pitch(n),d,.040-j*.004,'keys',pitch(n)*.998,.01,.22))
  }
  let n=tune[b][k]
  if(n&&stage&&state==='play'){if(selected===2)n+=12;if(selected===3&&k%2)n=0}
  if(n&&(!fast||k%2===1)&&!held){
   const lead=r.index%256<128?b%4<2:b%4>=2
   if(lead&&!fast)reed(r.reed,t,n,.075,beat*(tune[b][k+1]?.49:.96))
   else wood(r.wood,t,n+(fast?12:0),fast?.081:.105,.43)
  }
  if(!fast&&b%4===3&&k===6)wood(r.wood,t,76,.062,.32)
  if(fast){
   // 切菜声共用音乐节拍，即使关掉旋律也保留追捕信号。
   knock(r.drums,t,loud*(held?.191:.157),[320,433,380,515][k%4])
   if(k===7||held&&k===3)knock(r.drums,t+beat*.225,.074,534)
   if(k===0||k===4)note(r.drums,t,124,.18,.092,'sine',57)
  }
  if(k===2||k===6)noise(r.brush,t,3700,beat*.52,.037,1.04,1960,.023,.29)
  if(k%2===0||k===7)noise(r.brush,t,6900,k===7?.056:.128,.039*loud,1.3,5350,.002)
  const swing=fast?.511:A.swing
  return beat*(k%2===0?swing:1-swing)
 }
 function pump(){
  let r=run
  if(!r||r.done||a.state!=='running'||state==='pause')return
  let t=now(),until=t+.145,underTable=!stage&&state==='play'&&under(fish),inWater=!stage&&state==='play'&&surface(fish)===2
  let mode=state!=='play'?0:stage?(selected===4||selected===2&&stage.player.jet?1:0):holder?2:chefs.some(j=>j.mode===2)?1:0
  if(mode!==r.mode){
   r.mode=mode
   if(mode)r.next=min(r.next,t+.055)
  }
  for(let z of r.zones){
   let [p,d]=position(z.at)
   glide(z.right.pan,p,t,.073)
   glide(z.channel.gain,z.base*(.245+.755/(1+.18*d*d)),t,.09)
  }
  glide(r.env.frequency,underTable?1660:inWater?2970:14600,t,.072)
  glide(r.bed.gain,t<r.hush?A.duck:mode===2?.67:mode?.86:1,t,t<r.hush?.016:.126)
  if(r.next<t-.02)r.next=t+.01
  while(r.next<until)r.next+=phrase(r,r.next)
  bustle(r,t+.028)
  if(shrimpMode&&state==='play'&&fish.heat>=S.tremor&&t>=(r.sizzle||0)){
   r.sizzle=t+mix(.41,.068,clamp((fish.heat-S.tremor)/(S.maxHeat-S.tremor)))
   noise(r.fx,t+.006,4650,.103,.105,.83,8200)
  }
  if(state==='play'&&!holder&&!stage){
   let q=fish.load
   glide(r.load.gain,q>0?.014+q*.028:0,t,.025)
   glide(r.pull.frequency,179+q*191,t,.034)
   glide(r.slide.gain,!fish.air&&surface(fish)===1?min(.16,fish.v*.072):0,t,.042)
  }else{
   glide(r.load.gain,0,t,.015);glide(r.slide.gain,0,t,.014)
  }
 }
 function open(kind){
  retire();const r=run=group(),t=now()
  Object.assign(r,{index:0,next:t+.036,mode:0,drop:t+.68,chat:t+.92,clink:t+.36,fry:t+1.72,prep:t+4.08,roll:t+3.52,stir:t+1.28})
  r.bass=pan(-.075,r.score);r.keys=pan(-.34,r.score);r.reed=pan(.115,r.score);r.wood=pan(.32,r.score)
  r.brush=pan(-.24,r.score);r.drums=pan(.12,gain(A.effects,r.bed))
  r.load=gain(0,r.fx);r.pull=a.createOscillator();r.pull.type='triangle';r.pull.connect(r.load);r.pull.start();r.loops.push(r.pull)
  r.slide=gain(0,r.fx);bed(r.slide,1870,'bandpass',.87,1)
  kitchen();applyLevels()
  if(kind==='reset'){
   noise(r.fx,t,1820,.33,.113,.94,5790,.027)
   wood(r.fx,t+.021,74,.098,.49);wood(r.fx,t+.109,81,.064,.36)
  }
  pump();timer=setInterval(pump,42)
 }
 function close(name){
  if(!run||run.done)return
  retire()
  const r=run=group(),t=now()+.01,win=name==='win'
  r.done=true
  // 翻开纸菜单，通关有印章闷响，失败时餐盘落桌后奏一个下行尾句。
  noise(r.fx,t,790,.286,.145,.73,4240,.047,.32)
  noise(r.fx,t+.098,2920,.29,.133,.86,542,.038)
  if(win){
   note(r.signals,t+.158,161,.235,.32,'sine',55)
   noise(r.signals,t+.164,1180,.133,.55,.84,362)
   knock(r.fx,t+.175,.264,353)
   for(let [i,n] of [62,66,69,74,78,81].entries()){
    wood(r.score,t+.24+i*.103,n,.148,.79)
    if(!(i%2))pluck(r.score,t+.24+i*.103,n-24,.159,.53)
   }
   for(let n of [62,66,69,73])reed(r.score,t+.854,n,.049,.65)
   china(r.fx,t+.955,.093,1165)
  }else{
   china(r.fx,t+.148,.123,755);china(r.fx,t+.199,.065,986)
   note(r.fx,t+.15,127,.235,.193,'sine',55)
   for(let [i,n] of [69,65,64,61].entries())reed(r.score,t+.28+i*.18,n,.101,i===3?.52:.21)
   pluck(r.score,t+1.16,38,.253,.607);wood(r.score,t+1.17,62,.122,.52)
  }
 }
 function cue(id,v,where){
  let r=run
  if(!r||r.done)return
  const t=now()+.004
  let out=where?pan(position(where)[0],r.fx):r.fx,h=r.signals
  const hush=d=>{r.hush=max(r.hush,t+d);glide(r.bed.gain,A.duck,t,.012)}
  switch(id){
   case 'rubberDuck':{
    hush(.51)
    for(let n=0;n<3;n++)china(out,t+.046*n,.074-.01*n,963+237*n)
    const pitch=[428,523,622][v]
    for(const [n,k] of [.2,.413].entries()){
     note(out,t+k,pitch*1.26,.117,.066,'triangle',pitch*.78)
     note(out,t+k,pitch*2.21,.111,.039,'sine',pitch*1.74)
     noise(out,t+k,pitch*2,.068,.031,.57,pitch*2.41)
    }
    break
   }
   case 'trick0':
    noise(out,t,1690,.21,.174,.63,487,.012)
    for(let j=0;j<6;j++)droplet(out,t+j*.027,.043,615+91*j)
    if(v===2){hush(.32);wood(h,t+.12,78,.12,.153);wood(h,t+.203,66,.087,.26)}
    break
   case 'trick1':
    hush(.22);knock(h,t,.115,565);knock(h,t+.057,.088,930)
    noise(out,t+.016,2430,.303,.103,.8,355)
    break
   case 'trick2':
    noise(out,t,590,.18,.179,.66,2790,.042)
    noise(out,t+.136,1730,.195,.096,.76,601,.017)
    note(h,t+.034,711,.105,.071,'sine',974)
    note(h,t+.133,957,.163,.062,'sine',660)
    break
   case 'trick3':
    knock(out,t,.17,781);knock(out,t+.056,.122,942)
    noise(out,t+.061,431,.212,.149,.73,180)
    wood(h,t+.19,60,.102,.18)
    break
   case 'lion':
    hush(.58)
    // Two drum calls and the cymbal answering the bell, one voice per arch.
    for(const [dt,start,vol] of [[0,203,.21],[.128,183,.145],[.306,259,.242]]){
     note(h,t+dt,start,.227,vol,'sine',start*.352)
     noise(out,t+dt,1370,.036,.118,.96,339)
    }
    ring(out,t+.318,v%2?257:306,.082,.845,[[1,1,1],[1.447,.37,.68],[2.161,.35,.716],[3.339,.15,.441],[4.46,.132,.252]])
    noise(out,t+.32,7951,.302,.087,.47,915)
    break
   case 'trick4':
    hush(.4)
    for(const [dt,v] of [[0,.079],[.174,.135]])ring(h,t+dt,1030,v,.68,[[1,1,1],[2.512,.28,.81],[3.36,.19,.29],[1.005,.43,.93]])
    noise(out,t+.26,1280,.387,.064,.5,280,.058)
    break
   case 'ticket':
    hush(.91)
    // 传菜铃、分两次走纸、切纸和弹簧回位。
    ring(h,t,1351,.164,.89,[[1,1,1],[1.002,.34,.8],[2.634,.25,.43],[3.85,.105,.24]])
    noise(h,t+.006,4330,.044,.12)
    for(let i=0;i<12;i++){
     let s=t+.105+.031*i+(i>6?.082:0)
     noise(h,s,3620,.053,.195,1.3,1860)
     note(h,s,722+17*(i%3),.041,.066,'square',641)
    }
    noise(h,t+.15,1440,.46,.093,.64,2160,.015,.54)
    noise(h,t+.586,4530,.16,.29,1.4,611)
    knock(h,t+.587,.221);knock(h,t+.663,.087,483)
    break
   case 'foot':
    note(out,t,122,.279,.332*v,'sine',41)
    noise(out,t,487,.204,.51*v,.72,119)
    noise(out,t+.045,1340,.134,.128*v,.95,626)
    break
   case 'slam':
    hush(.25);note(out,t,185,.345,.46*v,'sine',37)
    noise(out,t,2210,.27,.738*v,.78,332)
    noise(out,t+.037,383,.32,.6*v,.76,129);break
   case 'jump':
    noise(out,t,490,.118+.063*v,.234,1,3370)
    note(out,t,143,.13+.09*v,.083,'triangle',240+304*v)
    droplet(out,t+.011,.052,624);break
   case 'flop':
    noise(out,t,1410,.186,.414*v,.66,486)
    note(out,t,282,.191,.227*v,'sine',76)
    droplet(out,t+.035,.05*v,534)
    if(v>1){noise(out,t+.096,2700,.15,.16);note(out,t+.11,167,.197,.118,'sine',53)}
    break
   case 'splash':
    noise(out,t,800,.55,.41,.92,4450,.012,.25)
    for(let i=0;i<9;i++)droplet(out,t+i*.036,.086-.006*i,225+rand()*548)
    break
   case 'alert':
    if(t<(r.warn||0))break
    r.warn=t+.245;hush(.29)
    note(h,t,391,.179,.118,'reed',527)
    note(h,t+.092,646,.313,.111,'reed',736)
    break
   case 'reach':
    noise(out,t,610,.514,.147,.95,1840,.136,.59);break
   case 'oilLeft':case 'oilRight':{
    const tone=id==='oilLeft'?587:784
    noise(out,t,2150,.041,.066,1.1,740);note(out,t,tone,.059,.046,'triangle',tone*.68);break
   }
   case 'oilSlide':
    noise(out,t,1810,.45,.09,1,840);note(out,t,384,.19,.052,'triangle',206);break
   case 'oilEdge':
    note(out,t,956,.12,.079,'triangle',514);noise(out,t,2220,.165,.088,1,1440);break
   case 'oilSafe':
    note(out,t,659,.16,.07,'triangle',659);note(out,t+.091,988,.27,.06,'triangle',988);break
   case 'oilDrop':
    note(out,t,562,.486,.12,'triangle',103);noise(out,t,1540,.364,.093,1,210);break
   case 'lock':
    hush(.22);note(h,t,879,.133,.096,'triangle',818)
    note(h,t+.065,594,.136,.073,'triangle',587);break
   case 'grip':
    noise(out,t+.028,740,.29,.31,.72,2480,.033,.35)
    note(out,t+.059,112,.333,.133,'bass',66)
    break
   case 'mash':
    noise(out,t,2280,.077,.168,1,652)
    note(out,t,212+245*v,.098,.079,'triangle',319+346*v)
    droplet(out,t+.019,.033,448+233*v);break
   case 'escape':
    hush(.36)
    for(let i=0;i<3;i++)wood(out,t+i*.054,[69,74,81][i],.121)
    noise(out,t,1900,.33,.23,1,6150,.021);break
   case 'mutter':mumble(out,t,.53*v,93+rand()*26,3);break
   case 'wokFlip':
    // 锅沿离开灶圈，食材翻面，再落回炉托。
    noise(out,t,470,.19,.37*v,1.8,2100)
    cookware(out,t+.023,.11*v,427)
    noise(out,t+.087,1780,.39,.205*v,.64,6100,.09,.67)
    note(out,t+.323,133,.17,.2*v,'sine',61)
    cookware(out,t+.323,.204*v,317);break
   case 'sweep':
    noise(out,t,404,.32,.38*v,.92,2600,.088,.69)
    noise(out,t+.085,3750,.273,.198*v,.67,790,.061,.39)
    ring(out,t+.098,1186,.045*v,.25,[[1,1,1],[1.56,.51,.72],[3.74,.14,.55]]);break
   case 'flame':
    noise(out,t,180,.74,.92*v,.48,428,.055,.41)
    note(out,t,89,.4,.153*v,'sine',40,.031,.22)
    noise(out,t+.052,847,.51,.235*v,.82,3000,.099,.55);break
   case 'steam6':
    noise(out,t,4230,.849,.178*v,.6,5900,.134,.92)
    noise(out,t+.063,1620,.76,.197*v,1.1,2590,.128,.82)
    noise(out,t+.107,3490,.54,.039*v,17,3580,.095,.76);break
   case 'burst':
    hush(.65);noise(h,t,3260,.185,.47*v,.6,628)
    note(h,t,496,.092,.22*v,'triangle',97)
    for(let i=0;i<7;i++){
     let at=t+.011+i*i*.0093,f=1330+rand()*2510
     ring(h,at,f,.091*v/(1+i*.42),.29+.14*rand(),[[1,1,1],[1.74,.36,.78],[2.59,.19,.54]])
    }
    noise(out,t+.049,670,.69,.38*v,.52,4790,.07,.49);break
   case 'rain6':
    for(let k of [-1,1]){
     let side=pan(k*.72,out)
     noise(side,t,1590+rand()*900,.81,.145*v,.46,2940,.141,.94)
     noise(side,t+.17,580,.81,.17*v,.61,1190,.142,.94)
     for(let i=0;i<5;i++){
      let at=t+i*.1+rand()*.079,f=537+rand()*1770,g=.017*v*(.43+rand())
      note(side,at,f,.042,g,'sine',f*1.54)
      noise(side,at,4600,.052,g*2.14,1.25,1890)
     }
    }
    break
   case 'alarm6':
    for(let k of [0,1]){
     const at=t+k*.272,f=k?622:831
     note(h,at,f,.276,.092*v,'reed',f*.995,.015,.79)
     note(h,at,f*1.005,.25,.04*v,'sine',f,.024,.68)
    }
    break
   case 'cart6':
    for(let k of [0,1]){
     let at=t+k*.147
     ring(out,at,k?1112:1392,.127*v,k?.96:.41,[[1,1,1],[1.004,.51,.75],[2.71,.28,.34],[4.28,.097,.29]])
     noise(out,at,5370,.034,.128*v)
    }
    break
   case 'pan':
    ring(out,t,pitch(v),.198,.73,[[1,1,1],[2.006,.33,.51],[2.712,.11,.24],[4.07,.059,.13]])
    noise(out,t,3810,.044,.155);wood(out,t,v-12,.079,.15);break
   case 'flick':case 'chain':
    noise(out,t,920,.084,.17,.92,4310)
    note(out,t,307,.106,.072,'triangle',498+v*382)
    droplet(out,t+.014,.047,838)
    if(id==='chain')wood(out,t+.036,81,.089,.29)
    break
   case 'tapDown':
    noise(out,t,2180,.083,.126,.85,860);droplet(out,t,.033,672);break
   case 'page':
    noise(h,t,1250,.122,.073,.77,3960);wood(h,t,69,.053,.134);break
   case 'plate':china(h,t,.121,779);noise(h,t+.08,908,.154,.22);break
  }
 }
 return {open,close,mix:applyLevels,cue,output}
}
const silent=()=>options.muted||options.volume===0
function switchVolume(){
 if(!options.volume){options.volume=50;options.muted=false}
 else options.muted=!options.muted
}
function toggleAudio(key){
 if(key==='KeyM')switchVolume()
 else audioSettings.music=!audioSettings.music
 sound('mix')
 const s=$('#audioTip')
 s.textContent='声音 '+(silent()?'关':'开')+'　·　配乐 '+(audioSettings.music?'开':'关')
 s.hidden=false
 clearTimeout(toggleAudio.timer);toggleAudio.timer=setTimeout(()=>s.hidden=true,1740)
}
for(let i=0;i<3;i++){
 let m=fishArt(C.length*.92)
 m.position.set(G.ice[0]+(.15+i*.2)*sx,G.ice[4]+.02,.36*sz)
 m.rotation.y=i*.2-.19;m.pose(0,0,0,.34,0);scene.add(m)
}
const pt=(x,z)=>({x,z}),mid=q=>pt((q[0]+q[1])/2,(q[2]+q[3])/2),spawn=mid(G.board),goal=mid(G.exit)
function inside(p,q,r=0){return p.x>=q[0]-r&&p.x<=q[1]+r&&p.z>=q[2]-r&&p.z<=q[3]+r}
const {sink,bath,ice,island,cart}=G,[a,b,c,d,h]=sink,[l,r,n,f]=bath,
blocks=[G.rack,G.stove,G.steam,G.dish,G.crate,G.bins,G.sacks,G.returnWall,G.divider,G.cold,G.hold,G.trolley,G.handwash,G.store,G.pass,G.trays,G.greens,G.returnRack,G.linen,G.dolly,G.drums,G.tubs,G.beans],
lips=[[a,b,d-.03,d],[a,a+.03,c,d],[b-.03,b,c,d]].map(q=>q.concat(h+C.lip)),
solids=[...blocks,bath,G.board,ice,[a,l,c,d,h],[r,b,c,d,h],[l,r,c,n,h],[l,r,f,d,h],...lips],
tub=pt(...B),inBucket=p=>dist(p,tub)<=B[2],onTable=p=>inside(p,sink)&&p.y>=bath[4]-.01,
cover=p=>inside(p,island)&&p.y<C.gap?island:inside(p,cart)&&p.y<C.cartGap?cart:null,
under=p=>!!cover(p),
hidden=p=>under(p)||shrimpMode&&hidden6(p)||!shrimpMode&&inside(p,ice)&&abs(p.y-ice[4])<.02
for(let q of [cart,island]){
 solids.push(q.concat(q===cart?C.cartGap:C.gap))
 for(let x of [q[0]+.06,q[1]-.06])for(let z of [q[2]+.06,q[3]-.06])solids.push([x-.035,x+.035,z-.035,z+.035,q[4]])
}
// 桌面与桌底分层计算，避免挣脱后落进漏盆、砧墩或叠盘。
function counterProps(){
 const add=(q,x,z,w,d,t)=>solids.push([x-w*sx*.5,x+w*sx*.5,z-d*sz*.5,z+d*sz*.5,q[4]+t,q[4]])
 const q=island,x=mid(q).x,z=mid(q).z
 add(q,q[0]+.26*sx,z+.18*sz,.39,.39,.199)
 add(q,q[0]+.77*sx,z-.12*sz,.615,.615,.213)
 for(let j of [-1,1]){
  add(q,x-.06*sx,z+j*.25*sz,1.34,.319,.14)
  add(q,x+j*.67*sx,z,.05,.05,.61)
 }
 for(let i=0;i<3;i++){
  add(q,q[1]-(.34+i%2*.36)*sx,z+(i-1)*.29*sz,.32,.32,.166+.03*i)
  add(cart,cart[0]+(.219+i*.302)*sx,mid(cart).z,.295,.295,.17)
 }
 for(let i=0;i<4;i++)add(G.stove,G.stove[0]+(i+.5)*sx,.45*sz,.69,.65,i?.28:.23)
}
counterProps()
function ground(p){
 let y=inBucket(p)&&p.y>=B[3]-.001?B[3]:0
 for(let q of solids)if(q[4]>y&&q[4]<=p.y+.00001&&inside(p,q))y=q[4]
 return y
}
function surface(p){
 if(p.air)return 0
 let q=G.pool,c=mid(q)
 if(inBucket(p)||inside(p,bath)||p.y===0&&hypot((p.x-c.x)/(q[1]-q[0]),(p.z-c.z)/(q[3]-q[2]))<=.5)return 2
 return inside(p,G.wash)&&!p.y?1:0
}
function solid(p){
 return inBucket(p)&&p.y<B[3]-.00001||solids.some(q=>p.y<q[4]-.00001&&p.y+.07>(q[5]||0)&&inside(p,q))
}
// 桌沿挡住高跳时，鱼侧翻钻入缝隙。表演和镜头按同一条边过渡。
function skimCounter(p){
 if(!p.air||p.origin>=.1)return 0
 const z=cos(p.yaw),edge=z>0?island[2]-p.z:p.z-island[3]
 return smooth(abs(z),.16,.37)*smooth(min(p.x-island[0],island[1]-p.x),.055,.272)*
  (1-smooth(edge,.067,.48))*smooth(edge,-.19,-.012)
}
// 案板上侧躺露眼，掌心将到时才转身。只改变演出，转向和跳跃仍用真实朝向。
function boardPose(p,j){
 let yaw=p.yaw+.37*clamp(p.idle/C.still)
 if(!onTable(p)||p.stun)return {yaw,roll:0,tuck:0}
 if(!j)j=chefs.find(c=>c.attack&&!c.attack.hit&&!c.attack.low)
 const a=j?.attack
 const tuck=a&&p.load<0&&!p.air&&!p.turning?smooth(a.t/a.duration,.596,.989)*
  (1-smooth(dist(a,p),a.limit,a.limit+.054)):0
 yaw+=diff((j?.yaw||0)+PI*.5-yaw)*tuck
 const rest=(1-smooth(max(0,p.load),0,.267))*(1-smooth(p.y-G.board[4],.096,.32))
 return {yaw,tuck,roll:(.893+.384*tuck+.058*sin(time*6))*rest}
}
// 角色只依赖环境查询、动作输入与事件回调。预测和实跳共用积分器。
class Fish{
 constructor(env){
  this.env=env;this.mesh=fishArt(C.length);scene.add(this.mesh);this.reset()
 }
 reset(){
  Object.assign(this,this.env.start,{v:0,vy:0,air:false,cd:0,wait:0,stun:0,idle:0,load:-1,queued:-1,carry:0,wet:C.max,turning:0,origin:0})
 }
 get dead(){return this.idle>=C.still}
 get state(){return this.stun?'晕眩':this.air?'腾空':this.load>=0?'蓄力':this.v?'滑行':this.wait?'恢复':this.dead?'装死':'侧躺'}
 jump(q,escape=false){
  let small=q<0,D=escape?C.escape:small?C.hop:mix(...C.range,q),A=escape?.32:small?C.rise:mix(...C.apex,q)
  // 挡水沿前只够原地扑腾。给落地滑行和尾鳍留出余量，不落进板后的夹缝。
  if(small&&inside(this,G.board)&&this.y===G.board[4]){
   const z=cos(this.yaw)
   if(z>0&&this.z+D*z>G.board[3])D=min(D,max(.087,(G.board[3]-.145-this.z)/z))
  }
  this.vy=sqrt(2*C.gravity*A);this.v=D*C.gravity/(2*this.vy)
  this.ejected=escape;this.queued=-1;this.carry=0;this.small=small;this.origin=this.y;this.air=true;this.idle=0;this.load=-1
  if(small)this.cd=C.cool
  if(!escape)this.env.launch(this,q)
 }
 press(){if(!this.stun&&!this.air){this.load=this.carry;this.carry=0;this.idle=0;this.queued=-1}}
 release(){
  if(!this.air&&this.stun>0&&this.stun<.18&&this.carry>0)this.queued=this.carry
  if(!this.air&&!this.stun&&this.load<0&&this.carry>0)this.load=this.carry
  this.carry=0
  // A release during the landing squash fires on the first legal frame.
  if(this.load>=0&&!this.stun&&!this.air){
   if(this.wait)this.queued=this.load
   else this.jump(this.load)
  }
  this.load=-1
 }
 move(dt){
  let e=this.env,o=dir(this.yaw),was=this.air
  if(this.v){
   for(let k of ['x','z']){
    let old=this[k];this[k]=clamp(old+o[k]*this.v*dt,.068,e.bounds[k]-.068)
    if(e.solid(this)||this.small&&e.rim(this))this[k]=old
   }
  }
  let floor=e.ground(this)
  if(!was&&floor<this.y-.00001){
   this.origin=this.y;this.air=true
   this.carry=max(0,this.load);this.load=-1
  }
  if(this.air){
   let y=this.y+(this.vy-C.gravity*dt/2)*dt
   this.vy-=C.gravity*dt
   if(this.vy>0&&e.solid({x:this.x,z:this.z,y})){y=this.y;this.vy=0}
   this.y=max(y,floor)
   if(y<=floor){
    this.vy=0;this.air=false;this.wait=C.recover
    return true
   }
  }
  let wet=e.surface(this)===1
  if(!this.air)this.v=max(0,this.v-dt*(wet?C.range[1]**2*C.gravity/(16*C.apex[1]*C.slide):C.friction))
 }
 update(dt,keys){
  for(let k of ['wait','stun','cd'])this[k]=max(0,this[k]-dt)
  // Rolling off a ledge never erases a held charge. Tuck the tail on
  // the way down, but launch only after reaching a solid surface.
  if(pendingSpray)springTail()
  if(!keys.Space)this.carry=0
  else if((this.air&&this.vy<=0&&!this.ejected)||this.stun)this.carry=min(1,this.carry+dt/C.charge)
  this.turning=0
  if(!this.stun&&!this.air){
   this.turning=+!!keys.KeyA-!!keys.KeyD
   this.yaw+=this.turning*C.turn*dt*(this.v?C.steer:1)
   if(keys.Space&&this.load<0)this.press()
   if(!this.wait&&this.queued>=0)this.jump(this.queued)
   else if(this.load>=0)this.load=min(1,this.load+dt/C.charge)
   else if(keys.KeyW&&!this.cd&&!this.wait)this.jump(-1)
  }
  if(this.air)this.queued=-1
  if(this.move(dt)){
   let fell=this.env.fell(this)
   if(fell)this.stun=C.fall
   this.env.land(fell)
  }
  this.idle=this.air||this.v||this.stun||this.turning||keys.KeyW||keys.Space||this.load>=0?0:this.idle+dt
 }
 trace(){
  let p=Object.assign(Object.create(Fish.prototype),this),line=[]
  p.jump(this.load)
  for(let i=0;i<3/C.tick;i++){
   let stop=p.move(C.tick)
   if(i%3===0||stop)line.push(V(p.x,p.y+.032,p.z))
   if(stop)break
  }
  return line
 }
 pose(t,caught){
  let bounce=this.wait/C.recover,wild=caught||this.stun,roll=wild?sin(t*27)*1.4:this.air?.48*sin(this.vy):bounce*PI*2
  if(this.air&&!wild)roll=mix(roll,(sin(this.yaw)>0?-1:1)*(1.54-.16*sin(this.vy)),skimCounter(this))
  this.mesh.position.set(this.x,this.y+.045*abs(sin(2*PI*bounce))*bounce,this.z)
  const posed=boardPose(this)
  this.mesh.rotation.set(0,posed.yaw,0)
  if(posed.roll)roll=posed.roll+(this.air?.33*roll:.294*sin(2*PI*bounce)*bounce)
  let slap=0
  if(splash&&!this.air&&time-splash.start<.535){
   const {gather,snap,settle,turn}=tailPose(time-splash.start)
   slap=splash.side*(gather-.982*snap+.25*settle)
   this.mesh.rotation.y+=diff(splash.yaw-this.mesh.rotation.y)*(1-smooth(time-splash.start,.08,.413))
   this.mesh.rotation.y+=splash.side*(.692*turn-.361*snap)
   const tap=smooth(time-splash.start,.098,slapAt)*(1-smooth(time-splash.start,slapAt,.228))
   this.mesh.position.y+=.016*gather+.021*snap+.011*settle-.012*tap
   this.mesh.rotateX(.169*gather-.361*tap+.114*settle)
   roll+=splash.side*(.51*gather-.683*snap+.22*settle)
  }
  this.mesh.pose(t,max(0,this.load),wild?1:this.air?.42:max(.22*abs(this.turning),bounce*.5),this.wet/C.max,roll,0,0,1,slap)
  if(!this.air&&!this.wait&&!wild)this.mesh.position.y=this.y+this.mesh.groundOffset()
  if(splash&&!splash.tapped&&!this.air&&time-splash.start>=slapAt&&time-splash.start<.201){
   splash.tapped=true
   splash.from.copy(this.mesh.tailTip());splash.from.y=splash.ground+.019
  }
 }
}
let fish=new Fish({start:{...spawn,y:G.board[4],yaw:-.08},bounds:pt(X,Z),fell:p=>p.origin>=h-C.lip&&p.y<.04,ground,solid,surface,land,launch:(p,q)=>{if(p===fish)sound('jump',max(0,q))},rim:p=>p.origin<h+C.lip&&lips.some(q=>inside(p,q))})
const bassFish=fish
// 额剑尖为 -Z，尾扇沿 +Z。虾壳、内层及附肢各自合批，尺寸按毫米标注。
function shrimpArt(length,shellTint=0x88dddb){
 const root=new T.Group(),body=new T.Group(),bones=Array.from({length:8},()=>new T.Matrix4()),
  groups=[],X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
 root.scale.setScalar(length/80);root.add(body)
 const colorSet=(a,b=a,c=b)=>[a,b,c].map(v=>new T.Color(v))
 const shell=colorSet(shellTint,0xff9c73,0xff3713),shade=colorSet(0x22778b,0xbb5544,0xc51d0b),
  pale=colorSet(0xecfff2,0xffedca,0xff9955),band=colorSet(0x42afb5,0xe77a61,0xf52f0e),
  belly=colorSet(0xd3f0e3,0xffccb0,0xff754d),toe=colorSet(0xffaa63,0xff935d,0xe83415),
  tip=colorSet(0xe66739,0xe75e3e,0xad180e),black=colorSet(0x080d16)
 function batch(material){
  let vertices=[],indices=[],geo=new T.BufferGeometry(),m=new T.Mesh(geo,material)
  m.castShadow=true;body.add(m)
  function add(i,p,c,flex=0,hook){
   vertices.push([i,p,c,flex,hook]);return vertices.length-1
  }
  // 围绕每段长轴的截面列，可以生成甲片、眼柄和逐渐变细的须。
  function loft(i,rows,N,colors,axis=X,hooks){
   let start=vertices.length
   for(let n=0;n<rows.length;n++){
    let [x,y,z,w,h=w,flex=0]=rows[n],p=V(x,y,z)
    let tangent=V(...rows[min(n+1,rows.length-1)]).sub(V(...rows[max(0,n-1)])).normalize(),
     up=tangent.clone().cross(axis).normalize(),right=up.clone().cross(tangent)
    for(let j=0;j<N;j++){
     let a=j*PI*2/N,v=p.clone().addScaledVector(right,w*cos(a)).addScaledVector(up,h*sin(a))
     let hook
     if(hooks){
      const row=hooks[n],d=V(...hooks[min(n+1,hooks.length-1)]).sub(V(...hooks[max(0,n-1)])).normalize()
      const face=d.clone().cross(axis).normalize()
      hook=V(...row).addScaledVector(face.clone().cross(d),row[3]*cos(a)).addScaledVector(face,row[3]*sin(a))
     }
     let k=add(i,v,typeof colors==='function'?colors(n,j,a):colors,flex,hook)
     if(n){
      let l=start+n*N+(j+1)%N
      indices.push(k-N,l-N,k,l-N,l,k)
     }
    }
   }
  }
  function oval(i,x,y,z,w,h,d,col,N=10){
   let rows=[]
   for(let j=0;j<=6;j++){
    let t=j*PI/6
    rows.push([x,y,z-d*cos(t),w*sin(t),h*sin(t)])
   }
   loft(i,rows,N,col)
  }
  function finish(){
   const make=()=>new T.BufferAttribute(new Float32Array(3*vertices.length),3).setUsage(T.DynamicDrawUsage)
   let xyz=make(),rgb=make(),v=V(),color=new T.Color()
   geo.setIndex(indices);geo.setAttribute('position',xyz);geo.setAttribute('color',rgb)
   geo.boundingSphere=new T.Sphere(V(),125)
   let last=-1
   groups.push((pink,red,heat,brace)=>{
    let minY=Infinity
    for(let k=0;k<vertices.length;k++){
     let [i,p,c,flex,hook]=vertices[k]
     v.copy(p)
     if(flex)v.addScaledVector(motion[i],flex)
     if(brace&&hook){
      // 转动时沿圆弧合拢，不能把脚尖直线插过管心。
      const R=O.width*40/length
      const a=atan2(v.x,R+11.5+v.y),b=atan2(hook.x,R+9.76+hook.y)
      const angle=mix(a,b,brace)
      const face=(R+1.25)/cos(angle-PI/6*Math.round(angle*6/PI))
      const r=max(face,mix(hypot(v.x,R+11.5+v.y),hypot(hook.x,R+9.76+hook.y),brace))
      v.set(r*sin(angle),r*cos(angle)-R-11.5+1.74*brace,mix(v.z,hook.z,brace))
     }
     v.applyMatrix4(bones[i])
     xyz.setXYZ(k,v.x,v.y,v.z)
     if(!hook||!brace)minY=min(minY,v.y)
     if(heat!==last){
      color.copy(c[0]).lerp(c[1],pink).lerp(c[2],red)
      rgb.setXYZ(k,color.r,color.g,color.b)
     }
    }
    xyz.needsUpdate=true;geo.computeVertexNormals()
    if(heat!==last){rgb.needsUpdate=true;last=heat}
    return minY
   })
  }
  return {loft,oval,finish}
 }
 // 亮斑取眼球法线在相机上的投影，侧看和俯拍时都能读到同一个小白点。
 const eyePaint=new T.MeshBasicMaterial({vertexColors:true})
 eyePaint.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 eyeN;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n eyeN=normalMatrix*normal;')
  shader.fragmentShader='varying vec3 eyeN;\n'+shader.fragmentShader.replace('#include <color_fragment>',
   '#include <color_fragment>\n float spot=1.-smoothstep(.213,.347,length(normalize(eyeN).xy-vec2(-.295,.389)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,1.,.985),spot);')
 }
 const coat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,transparent:true,opacity:.86}),
  hull=batch(coat),inside=batch(paintActor),face=batch(eyePaint),motion=[]
 paint(coat,true)
 // 共用头胸甲的基准，独立的触须、步足在末节摆动。
 function limb(parent=0){
  let i=bones.push(bones[parent])-1;motion[i]=V();return i
 }
 const legs=[],feelers=[]
 hull.loft(0,[[0,.9,-28,0],[0,.4,-26,4.4,4.8],[0,.3,-21,7.5,7.3],
  [0,.4,-12,9.3,8.9],[0,.1,-3,9.2,8.5],[0,0,-1,9.2,8.5],[0,0,0,8,7.4],[0,0,1,0]],14,
  (n,j,a)=>n===5?pale:n===6?shade:sin(a)<-.34?belly:j===3?band:shell)
 inside.oval(0,0,0,-12,7.7,7.2,13.2,band)
 inside.loft(0,[[0,3,-35,0],[0,3,-29,.93,.73],[0,4,-24,1.5,2.1],[0,7,-13,1,2.7],[0,8,-7,0]],6,(n,j)=>j===1?toe:band)
 for(let s of [-1,1]){
  // 眼柄与眼球共用头部骨架。
  inside.loft(0,[[4*s,1,-21,2],[7*s,4,-24,1.7],[8.6*s,5.5,-25,1.9]],8,pale)
  face.oval(0,8.55*s,5.4,-25.5,3.12,3.33,3,black,14)
  let a=limb();feelers.push({s,i:a})
  inside.loft(a,[[3*s,-1,-22,1.5],[5*s,-1,-28,1.1],[10*s,0,-34,.74,.74,.05],
   [18*s,3,-40,.56,.56,.14],[27*s,6,-44,.49,.49,.36],[36*s,7,-44,.44,.44,.63],
   [43*s,5,-41,.37,.37,.86],[49*s,2,-35,.27,.27,1],[52*s,0,-30,0,0,1]],
   6,(n,j)=>j>2?tip:toe,Y)
  inside.loft(a,[[2*s,-2,-24,1],[3*s,-3,-32,.72],[7*s,-3,-40,.44,.44,.19],[13*s,-2,-45,0,0,.33]],6,toe)
  // 五对步足，靠近头部的两对更细长
  for(let n=0;n<5;n++){
   let i=limb(),z=-21+n*4.7,e=(n-2)*3
   legs.push({s,n,i})
   // 只有前两对长足越过油管两侧。其余三对压在上半圈，
   // 不把脚尖绕到管底的深度算进地面支撑高度。
   const arc=n<2?[[5,-4,1.4],[14,-1,1.5],[33,-10,1.48],[45,-33,1.38],[43,-61,1],[38,-71,0]]:
    [[5,-4,1.2],[10,-4,1.1],[19,-6,1],[30,-16,.93],[34,-26,.77],[36,-31,0]]
   const hooks=arc.map(([x,y,r],k)=>[s*x,y,z+e*.44*k,r])
   inside.loft(i,[[s*5,-4,z,1.1],[s*8,-6,z+e*.32,1,1,.18],[s*12,-5,z+e*.64,.76,.76,.32],
    [s*(14+n*.32),-9.7,z+e*1.36,.68,.68,.88],[s*(14.5+n*.29),-11.2,z+e*1.81,.39,.39,1],
    [s*14,-11.5,z+e*1.94,0,0,1]],6,(k,j)=>k<3?pale:j%2?tip:toe,Z,hooks)
  }
 }
 // 六片叠甲，青色铰接线和珠白边。腹肢朝后掠过。
 for(let i=1;i<=6;i++){
  let r=[0,8.2,8.4,7.9,7.1,6.1,4.8][i]
  inside.oval(i,0,-.31,2.3,r*.87,r*.87,5.25,belly)
  hull.loft(i,[[0,0,-2.3,0],[0,0,-1,r*.89],[0,0,1.2,r],[0,0,3.74,r*.97],
   [0,0,4.52,r*.95],[0,0,5.22,r*.86],[0,0,6,0]],12,
   (n,j,a)=>n===4?pale:n===5?band:sin(a)<-.29?belly:shell)
  for(let s of [-1,1]){
   if(i<6)inside.loft(i,[[s*r*.53,-r*.59,1,.73],[s*r*.69,-r*.96,3.2,1.55,.57],
    [s*r*.63,-r*1.12,6.5,0]],6,band)
  }
 }
 for(let n=-2;n<=2;n++){
  let x=n*6.54,z=12-abs(n)*1.25,d=abs(n)*.65
  hull.loft(7,[[n,0,-2,0],[x*.23,0,1.5,2.4,.77],[x*.71,d,z*.68,3.46,.88],
   [x*.89,d,z*.88,3.15,.68],[x,d,z,0]],8,(i,j)=>i===3?toe:j===2?pale:band)
 }
 hull.finish();inside.finish();face.finish()
 // 三股卷曲的半透明水汽，用一份动态网格绘制。
 let steam=new T.BufferGeometry(),pts=[],rgba=[],idx=[]
 for(let i=0;i<3;i++)for(let j=0;j<=12;j++){
  let k=pts.length/3
  pts.push(0,0,0,0,0,0)
  for(let m=0;m<2;m++)rgba.push(1,.96,.93,sin(j*PI/12)*.62)
  if(j)idx.push(k-2,k-1,k,k-1,k+1,k)
 }
 let ps=new T.Float32BufferAttribute(pts,3)
 steam.setAttribute('position',ps);steam.setAttribute('color',new T.Float32BufferAttribute(rgba,4));steam.setIndex(idx)
 let vapor=new T.Mesh(steam,new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,vertexColors:true}))
 vapor.frustumCulled=false;vapor.renderOrder=2;root.add(vapor)
 root.animate=(t,heat,charge,air,crawl,struggle=0,brace=0,lean=0,tuck=0,reach=0)=>{
  let h=clamp(heat/S.maxHeat),pink=smooth(h,.09,.56),red=smooth(h,.51,.96),
   q=clamp(charge),curl=air?1:0,wave=sin(t*26)*struggle,
   bend=(.29*h*h+.076*q)*(1-curl),sway=(crawl?.06:.014)+.19*struggle
  coat.opacity=.886+.111*pink
  let spine=V(0,11.5,-5),u=V()
  for(let i=0;i<=7;i++){
   let pitch=air?-.69+.624*i+.04*sin(27*t-i):[0,-.02,-.014,.02,.095,.213,.157,-.165][i]+q*(i-2.36)*.166+.077*wave*i
   let yaw=bend*(i-.71)+sway*sin(18*t-.51*i)*(.18+i*.14)
   if(brace){
    pitch=mix(pitch,[0,-.226,-.468,-.648,-.763,-.872,-1.24,-1.64][i],brace)
    yaw*=1-.906*brace
   }
   if(lean){
    yaw+=lean*(1.52*smooth(i,0,6)-.139)
    pitch-=abs(lean)*.232*smooth(i,2,6)
   }
   if(tuck){
    pitch=mix(pitch,[-.113,0,-.21,-.56,-.95,-1.43,-1.86,-2.29][i],tuck)
    yaw+=.227*tuck*sin(i*.56+t*11.3)
   }
   bones[i].makeRotationFromEuler(new T.Euler(pitch,yaw,wave*.3,'YXZ')).setPosition(spine)
   if(i>0&&i<7)spine.add(u.set(0,0,1).transformDirection(bones[i]).multiplyScalar(5.5))
  }
  body.position.set(-spine.x*.38,0,(28-spine.z)*.47)
  for(let {i,n,s} of legs){
   let gait=t*(crawl?35:5)+n*1.9+s*1.51,m=air||crawl?1:.084
   motion[i].set(-s*(curl*5+q*1.8),m*max(0,3*sin(gait))+curl*5+q*.8,m*3.8*cos(gait))
   if(s*reach<0&&n<2)motion[i].addScaledVector(V(s*23,-5,-4),abs(reach))
  }
  for(let {i,s} of feelers){
   let pulse=t*(crawl?9:4)+s
   motion[i].set(s*(cos(pulse)*3-14*curl-4*q),sin(pulse)*4+4*wave,6*sin(.8*pulse)+16*curl)
   if(brace)motion[i].lerp(V(-s*14,14+sin(31*t)*1.8,46),brace)
  }
  let floor=Infinity
  for(let update of groups)floor=min(floor,update(pink,red,heat,brace))
  body.position.y=brace?1.65*sin(PI*brace)-1.74*brace:-floor
  vapor.visible=heat>S.vapor
  if(vapor.visible){
   vapor.material.opacity=.5+.48*red
   for(let i=0;i<3;i++)for(let j=0;j<=12;j++){
    let a=j/12,y=body.position.y+17+a*(26+14*red),z=(i-1)*9,
     x=(i-1)*7+sin(7*t-a*8+i)*(1.6+3*a),w=(1+.98*a)*sin(PI*a)
    ps.setXYZ(i*26+2*j,x-w,y,z-w);ps.setXYZ(i*26+2*j+1,x+w,y,z+w)
   }
   ps.needsUpdate=true
  }
 }
 root.animate(0,0,0,false,false);return root
}
// 虾关的击打面直接使用世界米制坐标。局部 +Z 为盘面法向，击打只带动挂点下方的器皿。
function makePans(plates){
 const root=new T.Group(),items=[],rail=S.railHeight,Q=Math.PI/2,
  ink=0x19242a,iron=0x364d58,blue=0x658591,tin=0x96bbc1,edge=0xe6fbec,
  wood=0x783b23,bronze=0x914323,copper=0xd86c31,gold=0xffb455,cream=0xffedb3
 const left=Math.min(...plates.map(p=>p.x-p.r))-.052,right=Math.max(...plates.map(p=>p.x+p.r))+.052,
  axis=plates.reduce((z,p)=>z+p.z,0)/plates.length
 // 炉面旧模型两层钢板共面。只在虾的近景中加一层压边面板，保留鱼关原材质与模型。
 const [a,b,,depth,y]=G.stove,width=(b-a)/4
 root.add(pieces(()=>{
  box((a+b)/2,y+.00036,depth/2,b-a,.00072,depth,0x799ba2)
  for(let i=0;i<4;i++){
   let x=a+width*(i+.5)
   for(let z of [.13,depth-.044]){
    for(let k of [-1,1])cyl(x+width*.405*k,y+.001,z,.005,.006,.0016,tin,8)
    box(x,y+.0009,z-.02,width-.026,.0004,.0019,blue)
    box(x,y+.0009,z-.018,width-.026,.0004,.001,edge)
   }
   if(i){
    ring3(x,y+.0007,depth/2,.274,.0026,blue,Q,0,0,32)
    for(let j=0;j<18;j++){
     let theta=i*13+j*7.31,d=.27+.07*(.5+.5*Math.cos(j*2.8))
     let r=.0014+.0021*(.5+.5*Math.sin(j*3.72))
     cyl(x+Math.cos(theta)*d,y+.0011,depth/2+Math.sin(theta)*d,r*.53,r,.0015,j%5===0?bronze:tin,7)
    }
   }
  }
 }))
 // 两端夹座固定在排烟罩下沿，滑环与柄端吊眼正交啮合。
 root.add(pieces(()=>{
  rod(left,rail,axis,right,rail,axis,.0145,tin,12)
  for(let side of [-1,1]){
   const x=side<0?left+.041:right-.041,z=G.stove[3]+.134*sz,y=G.stove[4]+1.318
   pipe([[x,rail,axis],[x,y-.118,axis],[x,y-.038,z],[x,y,z]],.0135,blue)
   box(x,y,z,.111,.031,.093,iron)
   for(let j of [-1,1])cyl(x+j*.039,y-.017,z,.008,.008,.008,edge,6)
   rod(x-.035,rail,axis,x+.035,rail,axis,.023,iron,10)
   for(let j of [-1,1])rod(x+j*.028,rail,axis,x+j*.035,rail,axis,.024,copper,10)
   cyl(x,rail+.048,axis,.019,.019,.018,tin)
  }
  for(let {x,z} of plates){
   ring3(x,rail,axis,.022,.0047,edge,0,Q,0,12)
   for(let j of [-1,1])rod(x+j*.009,rail,axis,x+j*.018,rail,axis,.018,bronze,10)
   pipe([[x,rail-.02,axis],[x,rail-.029,z+.013],[x,rail-.036,z+.006],[x,rail-.036,z-.009],[x,rail-.026,z-.015]],.0036,tin,7)
  }
 }))
 plates.forEach(({x,y,z,r,yaw,kind},index)=>{
  const pan=kind==='pan',lid=kind==='lid',drop=rail-.046-y,pivot=new T.Group()
  pivot.position.set(x,rail-.046,z);pivot.rotation.set(0,yaw,0,'YXZ')
  root.add(pivot)
  // 盘心向外的截面，依次为半径、深度、该段底色。两层真实曲面封边，背面也能瞄准。
  const front=pan?[[0,-.091],[.67,-.091,ink],[.778,-.081,0x22343e],[.87,-.036,iron],[.945,.098,0x53656a]]:
   lid?[[0,.137],[.298,.137,blue],[.37,.111,edge],[.677,.08,tin],[.789,.052,blue],[.876,-.026,tin],[.94,-.027,edge]]:
   [[0,-.205],[.289,-.201,iron],[.58,-.151,blue],[.76,-.084,tin],[.863,-.014,blue],[.94,.074,edge]]
  const back=pan?[[0,-.128],[.568,-.128,blue],[.606,-.145,edge],[.706,-.143,iron],[.816,-.107,bronze],[.91,-.024,copper],[.96,.057,bronze]]:
   lid?[[0,.102],[.312,.102,iron],[.436,.065,blue],[.731,.027,iron],[.874,-.067,blue],[.949,-.067,iron]]:
   [[0,-.243],[.326,-.23,blue],[.61,-.18,tin],[.782,-.108,iron],[.908,-.025,blue],[.964,.051,tin]]
  let lip=pan?.073:lid?-.041:.063
  function strip(a,u,b,v,color,reverse=false){
   let p=[],at=(q,d,i)=>[q*r*Math.cos(i*Q/7),q*r*Math.sin(i*Q/7),d*r]
   for(let i=0;i<28;i++){
    let A=at(a,u,i),B=at(b,v,i),C=at(b,v,i+1),D=at(a,u,i+1)
    if(b)p.push(...A,...B,...C)
    if(a)p.push(...A,...C,...D)
   }
   let g=new T.BufferGeometry()
   if(reverse)for(let j=0;j<p.length;j+=9)for(let k=j;k<j+3;k++)[p[k],p[k+3]]=[p[k+3],p[k]]
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.computeVertexNormals();put(g,0,0,0,color)
  }
  function at(face,rho){
   for(let j=1;j<face.length;j++){
    let [a,u]=face[j-1],[b,v]=face[j]
    if(b>=rho)return u+(rho-a)*(v-u)/(b-a)
   }
   return lip
  }
  const body=pieces(()=>{
   for(let side of [-1,1]){
    let face=side>0?front:back
    for(let i=1;i<face.length;i++)strip(face[i-1][0],face[i-1][1],...face[i],side<0)
    let [a,u]=face.at(-1)
    strip(a,u,.979,lip+side*.044,copper,side<0)
    strip(.979,lip+side*.044,1,lip+side*.024,gold,side<0)
    let t=pan?.625:lid?.77:.735
    ring3(0,0,at(face,t)*r,t*r,r*.013,side>0?bronze:gold,0,0,0,28)
   }
   strip(1,lip+.024,1,lip-.024,copper)
   // 木柄带铆钉与铜箍，锅盖另配中央黑色耐热钮。
   ring3(0,drop,0,.013,.004,edge,0,0,0,12)
   let end=drop-.012,start=r*.93,L=end-start
   if(lid){
    for(let side of [-1,1])rod(side*.025,r*.946,lip*r,0,end,0,.005,iron)
    cyl(0,0,.139*r,.031,.036,.009,bronze,16,0,Q)
    cyl(0,0,.139*r+.014,.026,.018,.026,ink,16,0,Q)
    cyl(0,0,.139*r+.029,.022,.026,.008,wood,16,0,Q)
    cyl(0,0,.139*r+.033,.008,.009,.002,copper,12,0,Q)
    cyl(0,0,.102*r-.004,.012,.012,.009,tin,8,0,Q)
   }else{
    let grip=pan?.016:.011
    rod(0,start,0,0,end,0,grip*.81,blue,9)
    if(L>.041){
     let H=L*(pan?.7:.53),mid=end-H/2
     cyl(0,mid,0,grip*.91,grip,H,wood,9)
     for(let j of [-1,1])cyl(0,mid+j*(H/2-.006),0,grip*1.04,grip*1.04,.008,copper,9)
    }
    for(let j of [-1,1]){
     rod(j*.018,r*.9,lip*r,0,r+.012,0,.006,iron)
     cyl(.018*j,r*.91,lip*r,.005,.005,.019,gold,8,0,Q)
    }
   }
  })
  // 暖铜搪瓷描边和两侧反弹折纹紧贴盘面，不依赖屏幕朝向。
  const marks=pieces(()=>{
   for(let side of [-1,1]){
    let face=side>0?front:back
    strip(.921,lip+side*.053,.985,lip+side*.053,0xff9c32,side<0)
    for(let i=0;i<4;i++){
     let a=(i+.5)*Q
     box(.95*r*Math.cos(a),.95*r*Math.sin(a),r*(lip+side*.06),.068*r,.226*r,.012*r,cream,0,a)
    }
    for(let j of [-1,1])for(let d of [.285,.449]){
     let t=d+.122
     for(let s of [-1,1]){
      let A=at(face,Math.hypot(d,.15)),B=at(face,t)
      rod(j*d*r,s*.15*r,(A+side*.019)*r,j*t*r,0,(B+side*.019)*r,.033*r,d<.4?cream:gold,6)
     }
    }
   }
  },new T.MeshBasicMaterial({vertexColors:true}))
  marks.castShadow=marks.receiveShadow=false
  const echo=pieces(()=>{
   ring3(0,0,lip*r,r,.027*r,cream,0,0,0,28)
   for(let i=0;i<10;i++){
    let a=(i+.5)*Math.PI/5
    box(1.19*r*Math.cos(a),1.19*r*Math.sin(a),lip*r,(i%2?.21:.11)*r,.047*r,.043*r,gold,0,a)
   }
  },new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
  echo.castShadow=echo.receiveShadow=echo.visible=false
  for(let m of [body,marks,echo]){m.position.y=-drop;pivot.add(m)}
  items.push({pivot,marks,echo,yaw,last:-Infinity,rate:pan?13:lid?17:20})
 })
 root.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.layers.enable(1)})
 function pose(p,t){
  if(t<p.last)p.last=-Infinity
  const age=t-p.last,q=Math.min(1,age/.29),a=Math.min(age,1.1),s=Math.exp(-5.5*a)*(1-a/1.1)
  p.pivot.rotation.set(.17*s*Math.sin(p.rate*a),p.yaw+.11*s*Math.sin(31*a),.037*s*Math.sin(18*a),'YXZ')
  p.marks.material.color.setRGB(1+1.7*(1-q),1+3.7*(1-q),1+9*(1-q))
  p.echo.visible=q<1
  if(q<1){p.echo.scale.setScalar(1.035+.42*q);p.echo.material.opacity=(1-q)*(1-q)}
 }
 root.flash=(index,time)=>{const p=items[index];if(p){p.last=time;pose(p,time)}}
 root.animate=time=>{for(let p of items)pose(p,time)}
 return root
}
// 白灼虾使用同一米制厨房。独立的接触面只在虾关启用，不改动鱼的碰撞数据。
const radian=PI/180
const plates=S.pans.map(([kind,x,y,z,r,deg],index)=>{
 let yaw=deg*radian
 return {x,y,z,r,yaw,kind,index,nx:sin(yaw),nz:cos(yaw)}
})
const panRack=makePans(plates)
scene.add(panRack);panRack.visible=false
// 白灼虾关专用状态。没有任何变量写回鱼关的厨房或碰撞体。
const WOK=V(...S.wok),BASIN=V(...S.basin),VENT=pt(...S.liftAt),HEAD=pt(...S.bulb),CART=pt(...S.cartAt)
const COOK=pt(...S.cookAt),BOARD=pt(CART.x-.99,CART.z),DISH=pt(CART.x+.33,CART.z)
const west=G.stove[0]-.10,east=G.stove[1]-.145,hoodZ=.85
let run6={phase:'menu',flood:false,clock:0,wetAt:0}
const TEA=V(11.211,1.032,CART.z+.378)
const O=S.balance,oilStart=VENT.z+O.entry,oilEnd=HEAD.z-O.endOffset
const inPipe=p=>abs(p.y-S.pipeY)<.003&&((abs(p.z-VENT.z)<=S.pipeWidth*.5+.02&&p.x>=HEAD.x-.25&&p.x<=VENT.x+.37)||(abs(p.x-HEAD.x)<=(p.z>=oilStart&&p.z<oilEnd?O.width*.5:S.pipeWidth*.5+.02)&&p.z>=VENT.z-.20&&p.z<=HEAD.z+.28)||dist(p,HEAD)<.31||dist(p,VENT)<.39)
const burner=p=>min(...[5.4,6.3,WOK.x].map(x=>hypot(p.x-x,p.z-WOK.z)))
function flare(t=time){
 let phase=(t+S.flareBeat-S.flareSpan)%S.flareBeat
 return phase<S.flareSpan?2:phase>S.flareBeat-S.flareLead?1:0
}
function netZone(p){return p.x>3.58&&p.x<9.22&&p.z<3.1&&p.y<S.safeHeight&&!cover(p)}
function hidden6(p){
 if(!p.dead||p.air)return false
 if(p.heat<S.hideCold&&((inside(p,G.ice)&&abs(p.y-G.ice[4])<.08)||dist(p,BASIN)<.193&&abs(p.y-BASIN.y)<.06))return true
 return p.heat>S.hideRed&&dist(p,mid(G.pass))<.19&&abs(p.y-1.036)<.06
}
function stoveZone(p){
 if(run6.flood)return '喷淋降温'
 if(run6.phase==='basin'||run6.phase==='pour')return '活虾盆'
 if(run6.phase==='wok')return '炒锅'
 if(p.toBulb||latch(p))return '玻璃泡'
 if(p.lift)return '蒸汽柱'
 if(!p.air&&(surface(p)===2||inside(p,G.ice)&&p.y>=ice[4]&&p.y<=ice[4]+.06))return '冰水降温'
 if(p.y>=G.pass[4]&&p.y<1.45&&abs(p.x-mid(G.pass).x)<.242&&inside(p,G.pass))return '保温灯'
 if(dist(p,BASIN)<.19&&abs(p.y-BASIN.y)<.055)return '活虾盆'
 if(inPipe(p)){
  if(abs(p.x-HEAD.x)<.26&&p.z>=oilEnd&&p.z<HEAD.z-.24)return '铜管加热'
  if(abs(p.z-VENT.z)<.23&&p.x>5.25&&p.x<7.4&&flare()===2)return '热管'
  return '高空管道'
 }
 if(inside(p,S.warmth)&&p.y<.83)return '炉前热浪'
 if(p.y>=.82&&p.y<1.72&&p.x>4.5&&p.x<8&&p.z<1.46){
  let d=burner(p)
  if(d<.31&&flare()===2)return '蹿火'
  if(d<.29&&p.y>1.16)return '灶火'
  if(d<.246&&p.y>=1.10&&p.y<=1.16)return '炒锅'
  return '灶台余热'
 }
 return '自然降温'
}
function rate6(zone){
 return ({'冰水降温':-S.waterRate,'保温灯':S.lampRate,'炒锅':S.wokRate,'灶火':S.directHeat,'蹿火':S.flareHeat,
 '灶台余热':S.hotSteel,'炉前热浪':S.hotAir,'蒸汽柱':S.steamHeat,'热管':S.hotAir,'铜管加热':S.collarHeat,'活虾盆':0,'喷淋降温':0,'玻璃泡':0})[zone]??-S.coolRate
}
// 传菜车上用三次短跳登盘。每一级都可单独起跳，也能在着地前预输入。
function boarding(p){
 if(!run6.flood||p.air||p.stun||run6.phase!=='free')return
 let dx=p.x-CART.x
 if(p.y===0&&dist(p,BOARD)<.28)return [CART.x-.49,.28]
 if(abs(p.z-CART.z)>.44)return
 if(abs(p.y-.28)<.01&&dx>=-.72&&dx<=-.28)return [CART.x-.11,.58]
 if(abs(p.y-.58)<.01&&dx>=-.31&&dx<=.08)return [DISH.x,.94]
 if(abs(p.y-.91)<.01&&dx>=.06&&dx<=.61)return [DISH.x,.94]
}
function assistedHop(p,target){
 const [x,y]=target,h=max(y-p.y+.079,S.climbRise),g=p.gravity
 run6.boardHop=y===.28?1:y===.58?2:3
 const t=sqrt(2*h/g)+sqrt(2*(h+p.y-y)/g)
 let v=hypot(x-p.x,CART.z-p.z)/t,vy=sqrt(2*g*h)
 p.yaw=atan2(x-p.x,CART.z-p.z)
 p.fire(hypot(v,vy),atan2(vy,v)/radian,true)
 p.boarding=true
}
function checkSteam(p){
 return !run6.flood&&p.liftLock<=0&&p.y<S.pipeY-.005&&dist(p,VENT)<S.liftRadius&&p.z>.66
}
function liftOn(p){
 p.air=p.auto=p.queued=false;p.v=p.vy=p.idle=p.buffer=p.late=0;p.load=-1
 p.lift=true;p.crawling=false;p.hopClock=0
}
function moveSteam(p,dt){
 p.y=min(S.pipeY,p.y+S.steamSpeed*dt)
 const gain=1-Math.exp(-dt*8)
 p.x=mix(p.x,VENT.x,gain);p.z=mix(p.z,VENT.z,gain)
 p.yaw+=diff(-PI/2-p.yaw)*gain
 p.heatStep(dt);p.idle=0
 if(p.y>=S.pipeY){
  Object.assign(p,{x:VENT.x,z:VENT.z,yaw:-PI/2,lift:false,liftLock:.68,air:false,load:-1,rail:true})
  checkpoint(1,'高空管道');tell('已到管道　·　按 W 向前爬',1.35)
 }
}
// 油管上的位移以半个管径为一单位。镜头沿 +Z 看，屏幕右侧对应世界的 -X。
function nearOil(p){
 return !run6.flood&&!run6.crossed&&p.rail&&!p.air&&inPipe(p)&&p.x<HEAD.x+.83&&p.z<oilStart
}
function enterOil(p){
 if(run6.rescue)Object.assign(run6.rescue,{taps:0,latest:null,progress:0,back:null})
 run6.balance={lean:0,hold:0,brace:0,velocity:0,age:0,phase:0,taps:0,flash:0,flick:0,warning:false,coast:false}
 Object.assign(p,{x:HEAD.x,y:S.pipeY,z:oilStart,yaw:0,rail:true,v:0,vy:0,turning:0,
  air:false,auto:false,crawling:true,load:-1,queued:false,idle:0,late:0,buffer:0,power:0,chain:0})
 sound('oilSlide')
}
// 只响应按下的边沿。即使一次点按在两帧之间完成，也能完整保留这一下甩尾。
function tapOil(b,side){
 if(b.coast||b.hold>0)return
 b.age=max(b.age,O.ready)
 if(b.velocity*side<0)b.velocity*=1-O.brake
 b.velocity+=side*O.tap
 b.flick=side;b.flash=O.flash;b.taps++
 sound(side<0?'oilLeft':'oilRight')
}
function oilCue(b){
 if(b.hold>0)return ''
 if(run6.rescue&&b===run6.balance){
  const cue=rescueCue(run6.rescue,b,prawn)
  if(cue!==null)return cue
 }
 const forecast=b.lean+b.velocity*O.anticipate
 return forecast>O.prompt?'A':forecast<-O.prompt?'D':''
}
function balanceTick(p,dt,input){
 const q=run6,b=q.balance
 b.age+=dt;b.flash=max(0,b.flash-dt)
 p.heatStep(dt);p.idle=p.hopClock=0
 if(b.coast){
  // 踏上防滑铜套后收住余速，避免最后一次纠偏变成一次转身。
  p.z=min(HEAD.z-.59,p.z+S.pipeWalk*dt)
  p.v=S.pipeWalk
  b.lean*=Math.exp(-dt*12)
  p.x=HEAD.x-b.lean*O.width*.5
  if(p.z>=HEAD.z-.59){
   p.x=HEAD.x;p.v=0;p.crawling=false;q.balance=null
   delete input.KeyA;delete input.KeyD
  }
  return
 }
 if(gripRail(b,dt)){
  p.x=HEAD.x-clamp(b.lean,-1,1)*O.width*.5
  p.v=0;p.crawling=false
  return
 }
 if(q.rescue&&stepBack(q.rescue,b,p,dt)){
  p.x=HEAD.x-b.lean*O.width*.5
  return
 }
 p.crawling=true
 if(b.age<O.ready)return
 if(options.help&&b.flash<=0&&oilCue(b))tapOil(b,oilCue(b)==='A'?-1:1)
 const t=b.age-O.ready,u=clamp((p.z-oilStart)/(oilEnd-oilStart))
 // 油流由慢变急。按键只改变瞬时速度，之后由惯性和管壁坡度决定去向。
 b.phase+=2*PI*dt*mix(1/O.period,1/O.endPeriod,u)
 const flow=sin(b.phase+.60+.37*sin(t*4.5))+O.ripple*sin(t*12+.40)+.09
 const reach=rescueSide(q.rescue,p)
 const drift=O.drift*.67*(1+u*O.ramp)*flow*(reach?.33:q.rescue?.82:1)
 b.velocity+=((reach?.34:1)*O.slope*b.lean+drift-O.drag*b.velocity)*dt
 b.lean+=b.velocity*dt
 p.x=HEAD.x-clamp(b.lean,-1,1)*O.width*.5
 p.v=(input.KeyW?O.fast:O.slow)*(reach?.663:1);p.z+=p.v*dt
 if(abs(b.lean)>=1){oilFall(p,b.lean);return}
 if(q.rescue){
  const event=rescueStep(q.rescue,b,p,dt,time)
  if(event==='rescued')sound('pan',S.notes[q.rescue.saved+1])
  else if(event==='missed')sound('oilEdge')
 }
 if(abs(b.lean)>=O.danger&&!b.warning){b.warning=true;sound('oilEdge')}
 if(abs(b.lean)<O.prompt)b.warning=false
 if(p.z>=oilEnd){
  checkpoint(3,'加热铜管');q.crossed=true;b.coast=true;b.velocity=0;sound('oilSafe')
 }
}
function oilFall(p,lean){
 const q=run6,sign=lean>0?1:-1
 if(q.rescue){q.rescue.falls++;q.rescue.progress=0;q.rescue.latest=null}
 // 甩出管壁后落向炉前过道，依旧使用虾本身的重力和实体碰撞。
 const end=pt(HEAD.x-sign*O.fallSide,clamp(p.z+.16,1.98,2.46)),duration=sqrt(2*p.y/p.gravity)
 q.balance=null;q.crossed=false;q.grace=0;q.slip={end,sign,landed:null}
 Object.assign(p,{air:true,rail:false,turning:0,auto:false,crawling:false,idle:0,
   yaw:angle(p,end),v:dist(p,end)/duration,vy:0,load:-1,power:0,buffer:0,late:0,queued:false})
 p.y-=.002
 chefs[1].nav=0
 sound('oilDrop');notify('退格键　·　返回油管入口',2)
}
function fallenTick(p,dt){
 const a=run6.slip
 if(a.landed===null){
  p.update(dt,{})
  if(!p.air){
   if(p.y>.001){run6.slip=null;return}
   a.landed=time;p.idle=0;p.yaw=-a.sign*.86;chefs[1].hunt();sound('slam',.48,p)
  }
 }else p.update(dt,keys)
}
// 厨师先跑到够得着的位置，真正的判定沿用普通掌击的跟随、锁定、落掌和挣脱。
function catchFall(j,dt){
 const q=run6,a=q.slip,p=prawn
 const target=a.landed===null?a.end:p
 if(a.landed!==null&&(time-a.landed>O.catchDelay+.4||p.y>=S.safeHeight||hidden(p)||p.lift)){
  q.slip=null;return
 }
 if(j.attack){j.palm(dt);if(j.attack?.hit)q.slip=null;return}
 const d=dist(j,target)
 // 从过道一侧冲上来，预留半步俯身距离，脚和摄像机都不用穿过落点。
 const stance=pt(target.x+.46,clamp(target.z+.39,2.14,2.56))
 if(a.landed===null&&p.y>1&&d<2.4){j.yaw=angle(j,target);return}
 if(dist(j,stance)>.055)j.walk(stance,dt,O.rush)
 else{j.yaw=angle(j,target);j.nav=0}
 if(a.landed!==null&&time-a.landed>=O.catchDelay-C.wind&&d<=C.reach&&j.daze<=0&&!j.lock){
  j.strike()
 }
}
function oilCourse(p){
 if(run6.crossed||run6.flood||p.air||!inPipe(p)||p.z<oilStart)return
 if(p.z<=oilStart+.012){checkpoint(2,'油管入口');enterOil(p)}
 else oilFall(p,HEAD.x-p.x)
}
function pipeStep(p,dt){
 let u=S.pipeWalk*dt
 if(p.z<VENT.z+.23&&p.x>HEAD.x+.005){
  p.z=mix(p.z,VENT.z,min(1,dt*12));p.x=max(HEAD.x,p.x-u);p.yaw=-PI/2
 }else{
  p.x=mix(p.x,HEAD.x,min(1,dt*12));p.yaw=0
  const limit=HEAD.z-.59
  if(p.z<limit)p.z=min(limit,p.z+u)
  else if(p.z<HEAD.z-.24){p.v=0;p.crawling=false}
  else if(p.z<HEAD.z){p.z=min(HEAD.z,p.z+u)}
 }
}
function onCollar(p){
 return run6.crossed&&!run6.balance&&inPipe(p)&&!p.air&&!run6.flood&&abs(p.x-HEAD.x)<.26&&p.z>=HEAD.z-.65&&p.z<HEAD.z-.24
}
function jumpToBulb(p){
 // The approach goes under the brass skirt, leaving clearance for the shell.
 let d=dist(p,HEAD),vy=sqrt(2*p.gravity*min(S.headRise,.108*d)),vx=d*p.gravity/(2*vy)
 p.yaw=angle(p,HEAD)
 p.fire(hypot(vx,vy),atan2(vy,vx)/radian)
 p.toBulb=true
}
function latch(p){
 return run6.crossed&&!run6.flood&&inPipe(p)&&dist(p,HEAD)<=S.bulbRange&&!p.air
}
function makeShrimpRoom(){
 const [a,b,,z,y]=G.stove,g=mid(G.stove)
 // 鱼关的炉头整块包围盒会堵住虾的落脚空隙，虾改用锅沿和配料碟的实际尺寸。
 const boxes=solids.filter(q=>!(q[5]===y&&inside(mid(q),G.stove))).map(q=>q===ice?[...q.slice(0,4),q[4]+S.crushedIce]:q)
 const circles=[]
 function block(x,v,w,d,bot,top){boxes.push([x-w*.5,x+w*.5,v-d*.5,v+d*.5,top,bot])}
 function round(x,v,r,bot,top,hot=false){circles.push({x,z:v,r,bot,top,hot})}
 round(WOK.x,WOK.z,.268,y,WOK.y,true)
 for(let j=1;j<3;j++)round(a+(j+.5)*(b-a)/4,z-.45*sz,.267*sx,y,y+.264,true)
 round(a+.243*sx,z-.45*sz,.201*sx,y,y+.514)
 for(let i=0;i<6;i++)round(a+(.565+i%2*.192)*sx,(.205+Math.floor(i/2)*.222)*sz,.091*sx,y,y+.105)
 round(B[0],B[1],B[2],0,B[3]+S.bucketWater)
 for(let i=0;i<3;i++)block(ice[0]+(.15+i*.2)*sx,.36*sz,.094,.29,ice[4],ice[4]+.054)
 block(g.x,.041*sz,b-a,.08*sz,y,y+.55)
 // 厨房上方的架台和传菜车。管托可以从下方穿越，只在下降时落上去。
 block((west+east)/2,.39,east-west,.78,1.92,2.30)
 block((west+east)/2,.818,east-west,.076,1.925,2.14)
 for(let step of [.55,1.15,1.8])block(.43,mid(G.rack).z,.38,G.rack[3]-G.rack[2],step-.033,step)
 round(BASIN.x,BASIN.z,.191,y,BASIN.y+.019)
 function catwalk(x,z,w,d,top=S.pipeY){let q=[x-w/2,x+w/2,z-d/2,z+d/2,top,top-.07];q.bridge=true;boxes.push(q)}
 catwalk((VENT.x+HEAD.x)/2,VENT.z,VENT.x-HEAD.x+.36,S.pipeWidth)
 catwalk(HEAD.x,oilStart-.25,S.pipeWidth,.50)
 catwalk(HEAD.x,(oilStart+oilEnd)/2,O.width,oilEnd-oilStart)
 catwalk(HEAD.x,(oilEnd+HEAD.z)/2,S.pipeWidth,HEAD.z-oilEnd)
 catwalk(HEAD.x,HEAD.z,.56,.56);catwalk(VENT.x,VENT.z,.66,.66)
 for(let [x0,x1,h] of [[-.70,-.29,.28],[-.29,.07,.58],[.07,.60,.91]]){
  block(CART.x+(x0+x1)/2,CART.z,x1-x0,.78,0,h)
 }
 round(DISH.x,DISH.z,.208,.91,.94)
 const pass=mid(G.pass)
 block(pass.x,pass.z,.49*sx,G.pass[3]-G.pass[2],1.576,1.70)
 for(let i of [-1,0,1]){
  let v=pass.z+i*(G.pass[3]-G.pass[2]-1.34*sz)/2
  round(pass.x,v,.182*sx,G.pass[4],G.pass[4]+(i?.124:.146))
  round(pass.x,v,.14*sx,1.43,1.58)
 }
 const railX=plates.map(q=>q.x)
 block((min(...railX)+max(...railX))/2,plates[0].z,max(...railX)-min(...railX)+.38,.027,S.railHeight-.014,S.railHeight+.014)
 // 厨房被分成小格，每次预测只遍历弧线所经过的格子。
 const cell=.42,width=Math.ceil(X/cell)+2,tiles=Array.from({length:width*(Math.ceil(Z/cell)+2)},()=>[])
 const tile=(x,z)=>tiles[Math.floor(x/cell)+1+(Math.floor(z/cell)+1)*width]
 for(let q of [...boxes,...circles]){
  const [x1,x2,z1,z2]=q.r?[q.x-q.r,q.x+q.r,q.z-q.r,q.z+q.r]:q
  for(let i=Math.floor(x1/cell);i<=Math.floor(x2/cell);i++)for(let k=Math.floor(z1/cell);k<=Math.floor(z2/cell);k++)
   tiles[i+1+(k+1)*width]?.push(q)
 }
 const overlaps=(x,z,q)=>q.r?(x-q.x)**2+(z-q.z)**2<=q.r*q.r:x>=q[0]&&x<=q[1]&&z>=q[2]&&z<=q[3]
 function body(x,y,z){
  for(let q of tile(x,z)){
   if(q.bridge)continue
   const top=q.top??q[4],bot=q.bot??q[5]??0
   if(y<top-1e-7&&y+S.bodyHeight>bot+1e-7&&overlaps(x,z,q))return q
  }
 }
 function floor(p){
  let h=0
  for(let q of tile(p.x,p.z)){
   const top=q.top??q[4]
   if(top>h&&p.y+.0000001>=top&&overlaps(p.x,p.z,q))h=top
  }
  return h
 }
 const zone=stoveZone
 return {floor,body,zone,plates,boxes,circles}
}
const shrimpRoom=makeShrimpRoom()
function shrimpRise(heat){
 let curve=S.lift
 for(let i=1;i<curve.length;i++){
  let [a,y]=curve[i-1],[b,z]=curve[i]
  if(heat<=b||i===curve.length-1)return mix(y,z,(heat-a)/(b-a))
 }
 return curve[0][1]
}
class Shrimp{
 constructor(env){
  this.env=env;this.mesh=shrimpArt(S.length);this.mesh.visible=false
  scene.add(this.mesh);this.reset()
 }
 reset(){
  let [x,z,deg]=S.start
  Object.assign(this,{x,y:G.stove[4],z,yaw:deg*radian,heat:S.startHeat,peak:S.startHeat,
    air:false,crawling:false,v:0,vy:0,idle:0,stun:0,load:-1,angle:S.angle[1],lastAngle:S.angle[1],
    power:0,combo:0,best:0,comboLeft:0,chain:0,buffer:0,late:0,hopClock:0,auto:false,
    lastPlate:-1,echo:0,turning:0,ejected:false,queued:false,wait:0,checkpoint:0,lift:false,liftLock:0,rail:false,boarding:false,wokLaunch:false,toBulb:false})
 }
 get dead(){return this.idle>=C.still}
 get state(){return run6.balance?'平衡':run6.slip?.landed===null?'滑落':this.lift?'蒸汽托升':this.stun?'晕眩':this.air?this.auto?'抽搐':this.chain?'连弹':'弹射':this.load>=0?'蓄力':this.crawling?'倒爬':this.dead?'装死':'落脚'}
 get gravity(){return C.gravity*S.gravityScale}
 get bearing(){
  // 以蓄力进度决定偏角，同一组输入下预览和实弹严格一致。
  return this.yaw+(this.heat>=S.tremor&&this.load>=0?sin(this.load*PI*12)*S.wobble*radian:0)
 }
 get strength(){
  return sqrt(2*this.gravity*shrimpRise(this.heat))/sin(S.angle[2]*radian)*mix(S.minPower,1,clamp(this.load))
 }
 press(){
  if(this.stun)return
  this.idle=0
  if(this.air){
   if(!this.auto&&this.power>0)this.buffer=S.early
   return
  }
  if(this.late>0&&this.power>0)this.rebound()
  else {this.load=0;this.crawling=false;this.v=0}
 }
 release(){
  if(this.load<0)return
  if(this.auto&&this.air){this.queued=true;return}
  if(!this.air&&!this.stun)this.fire(this.strength,this.angle)
  this.load=-1
 }
 fire(power,angle,chain=false){
  this.toBulb=this.rail=this.boarding=this.wokLaunch=false
  this.yaw=this.bearing
  this.v=power*cos(angle*radian);this.vy=power*sin(angle*radian)
  this.lastAngle=angle;this.power=power;this.load=-1;this.queued=false
  this.air=true;this.crawling=false;this.idle=this.buffer=this.late=0
  this.auto=this.ejected=false;this.lastPlate=-1
  this.chain=chain?this.chain+1:0
  if(!chain)this.combo=0
  if(!this.ghost)this.env.launch(this,chain)
 }
 rebound(){this.fire(this.power*S.chainPower,this.lastAngle,true)}
 twitch(){
  this.auto=this.air=true;this.crawling=false;this.hopClock=this.idle=this.buffer=this.late=0
  this.vy=sqrt(2*this.gravity*S.twitchHeight);this.v=S.twitchRange*this.gravity/(2*this.vy)
  this.env.twitch()
 }
 escape(j){
  this.load=-1;this.stun=0;this.yaw=angle(j,this)
  // 抽手途中可能经过层架。若此时挣脱，先回到最接近的空隙。
  if(this.env.body(this.x,this.y,this.z)){
   let found=false
   for(let step of [0,.12,.24,.42,.7]){
    let choices=step?12:1
    for(let i=0;i<choices&&!found;i++){
     let x=clamp(this.x+step*sin(i*PI/6),S.radius,X-S.radius)
     let z=clamp(this.z+step*cos(i*PI/6),S.radius,Z-S.radius)
     for(let k=0;k<=H/.01;k++){
      let y=this.y+Math.ceil(k/2)*.02*(k%2?1:-1)
      if(y>=0&&y<=H-S.bodyHeight&&!this.env.body(x,y,z)){
       this.x=x;this.y=y;this.z=z;found=true;break
      }
     }
    }
    if(found)break
   }
  }
  this.fire(sqrt(C.escape*this.gravity),45)
  this.ejected=true
 }
 heatStep(dt){
  const z=this.env.zone(this)
  if(run6.flood){this.heat=this.hopClock=0;return}
  let rate=rate6(z)
  const before=this.heat,contact=onCollar(this)&&this.rail
  if(contact&&this.load>=0&&this.heat<S.bulbHeat)rate*=2.15
  this.heat=clamp(this.heat+dt*rate,0,S.maxHeat)
  if(!this.ghost&&contact){
   for(const [i,limit] of [50,60,70,80].entries()){
    if(before<limit&&this.heat>=limit)sound('pan',[62,65,69,77][i])
   }
  }
  this.peak=max(this.peak,this.heat)
  if(this.heat<S.tremor)this.hopClock=0
  else this.hopClock+=dt
 }
 // 水平速度以尾巴朝向为轴；硬碰撞先反射再损失动能，掠过边缘也不会穿入实体。
 movePlanar(dt,air){
  const {body}=this.env
  let vx=sin(this.yaw)*this.v,vz=cos(this.yaw)*this.v,x=this.x+vx*dt,z=this.z+vz*dt
  let blocked=x<S.radius||z<S.radius||x>X-S.radius||z>Z-S.radius||body(x,this.y,z)
  if(!blocked){this.x=x;this.z=z;return}
  let nx=0,nz=0
  if(x<S.radius||x>X-S.radius)nx=x<S.radius?1:-1
  else if(z<S.radius||z>Z-S.radius)nz=z<S.radius?1:-1
  else if(blocked.r){nx=(x-blocked.x)/blocked.r;nz=(z-blocked.z)/blocked.r;const n=hypot(nx,nz)||1;nx/=n;nz/=n}
  else if(body(x,this.y,this.z))nx=vx>0?-1:1
  else nz=vz>0?-1:1
  if(!air){this.v=0;this.crawling=false;return}
  if(blocked&&blocked[4]===2.14&&this.echo<=0){
   this.vy=abs(this.vy)*S.rebound;this.v*=S.rebound;this.yaw=diff(PI-this.yaw)
   this.lastPlate=-2;this.combo++;this.best=max(this.best,this.combo);this.echo=.10;this.comboLeft=S.comboShow
   if(!this.ghost)sound('pan',S.notes[4]);return
  }
  let dot=vx*nx+vz*nz
  if(dot<0)this.yaw=atan2(vx-2*dot*nx,vz-2*dot*nz)
  this.v*=S.wall;this.vy*=S.wall
 }
 hitPlate(oldX,oldY,oldZ){
  if(max(oldY,this.y)<this.env.minPlate||min(oldY,this.y)>S.railHeight)return
  for(let q of this.env.plates){
   if(q.index===this.lastPlate&&this.echo>0)continue
   let d0=(oldX-q.x)*q.nx+(oldZ-q.z)*q.nz,d1=(this.x-q.x)*q.nx+(this.z-q.z)*q.nz
   let side=d0<0?-1:1,margin=S.radius+.006
   if(side*d1>margin||side*d1>=side*d0)continue
   let fraction=clamp((d0-side*margin)/(d0-d1))
   let u=(mix(oldX,this.x,fraction)-q.x)*q.nz-(mix(oldZ,this.z,fraction)-q.z)*q.nx
   let v=mix(oldY,this.y,fraction)+S.bodyHeight*.5-q.y
   if(u*u+v*v>(q.r+S.radius)**2)continue
   let push=side*(margin+.0005)-d1,x=this.x+q.nx*push,z=this.z+q.nz*push
   if(!this.env.body(x,this.y,z)){this.x=x;this.z=z}
   this.yaw=diff(2*q.yaw+PI-this.yaw)
   this.v*=S.rebound;this.vy*=S.rebound
   this.echo=.055;this.lastPlate=q.index;this.combo++;this.best=max(this.combo,this.best)
   this.comboLeft=S.comboShow
   if(!this.ghost)this.env.ring(q,this.combo)
   return
  }
 }
 // 实弹和轨迹调用同一积分器。根据速度进一步细分，防止高速越过薄物件。
 fly(dt){
  let count=max(1,Math.ceil(hypot(this.v,this.vy)*dt/.012)),step=dt/count,g=this.gravity
  for(let i=0;i<count;i++){
   let x=this.x,z=this.z,y=this.y
   this.echo=max(0,this.echo-step)
   this.movePlanar(step,true)
   if(checkSteam(this)){liftOn(this);return true}
   let floor=this.env.floor(this),next=y+(this.vy-g*step*.5)*step
   this.vy-=g*step
   if(!run6.flood&&this.vy<=0&&y>=WOK.y&&next<=WOK.y&&dist(this,WOK)<S.wokCatch){
    this.x=WOK.x;this.z=WOK.z;floor=WOK.y
   }
   if(next<=floor&&this.vy<=0){
    this.y=floor;this.air=false;this.v=this.vy=0;this.crawling=false
    return true
   }
   if(next>y&&(next>H-S.bodyHeight||this.env.body(this.x,next,this.z))){
    if(next>H-S.bodyHeight)this.y=H-S.bodyHeight
    this.vy=-abs(this.vy)*S.wall;this.v*=S.wall
   }else this.y=next
   this.hitPlate(x,y,z)
  }
  return false
 }
 trace(){
  const p=Object.assign(Object.create(Shrimp.prototype),this,{ghost:true})
  if(p.air&&p.auto){
   for(let i=0;p.air&&i<6/C.tick;i++){p.fly(C.tick);p.heatStep(C.tick)}
  }
  if(preToss()){
   let clock=max(run6.clock,S.flipBeat+S.flipTime*.5)
   if(run6.clock>=S.flipBeat)clock=run6.clock
   if(run6.clock<S.flipBeat){potPosition(p,.5);p.heat=min(99,p.heat+S.wokRate*(clock-run6.clock))}
   launchPot(p,clock)
  }else if(onCollar(p)&&p.rail)jumpToBulb(p)
  else p.fire(p.strength,p.angle)
  let path=[V(p.x,p.y+S.radius,p.z)],contacts=[],high=p.y
  for(let k=0;k<6/C.tick;k++){
   let before=p.combo,stop=p.fly(C.tick)
   high=max(high,p.y)
   if(k%3===0||stop||before!==p.combo)path.push(V(p.x,p.y+S.radius,p.z))
   if(before!==p.combo)contacts.push({p:path.at(-1),index:p.lastPlate})
   if(stop)break
  }
  return {path,contacts,high:high-this.y,land:path.at(-1),complete:!p.air}
 }
 update(dt,keys){
  for(let k of ['stun','late','comboLeft','liftLock'])this[k]=max(0,this[k]-dt)
  if(!this.comboLeft&&!this.air)this.combo=0
  this.turning=(this.stun||this.toBulb||this.boarding||this.rail&&inPipe(this)&&!run6.flood&&(!run6.crossed||onCollar(this)||latch(this)))?0:+!!keys.KeyA-!!keys.KeyD
  if(this.turning)this.rail=false
  if(!this.boarding&&!this.toBulb)this.yaw+=this.turning*dt*(this.air?S.airTurn:S.turn)
  if(!this.stun&&this.load>=0&&!this.queued){
   this.angle=clamp(this.angle+(+!!keys.KeyW-!!keys.KeyS)*dt*S.angleSpeed,S.angle[0],S.angle[2])
   this.load=min(1,this.load+dt/S.charge)
  }
  if(!this.air){
   this.crawling=!this.stun&&this.load<0&&!!keys.KeyW
   this.v=this.crawling?S.crawl:0
   if(this.crawling){
    if(this.rail&&inPipe(this)&&!run6.flood){pipeStep(this,dt);this.v=S.pipeWalk}
    else this.movePlanar(dt,false)
   }
   if(this.env.floor(this)<this.y-.00001){
    this.air=true;this.vy=0;this.power=this.buffer=0;this.auto=false;this.crawling=false
   }else if(!this.stun&&this.heat>=S.tremor&&this.hopClock>=S.twitchEvery&&!latch(this))this.twitch()
  }
  if(this.air){
   if(this.fly(dt)){
    let twitch=this.auto
    this.auto=this.boarding=this.wokLaunch=false;this.env.land(this)
    if(this.toBulb){this.toBulb=false;this.late=this.buffer=this.power=0}
    if(inPipe(this)&&!run6.flood)this.rail=true
    if(this.lift)return
    if(boarding(this)&&this.buffer>0)assistedHop(this,boarding(this))
    else if(this.queued)this.release()
    else if(!twitch&&this.power>0){
     if(this.buffer>0&&!this.stun)this.rebound()
     else this.late=S.late
    }
    this.buffer=0
   }else this.buffer=max(0,this.buffer-dt-1e-12)
  }
  this.idle=this.air||this.crawling||this.stun||this.turning||keys.KeyW||keys.KeyS||keys.Space||this.load>=0?0:this.idle+dt
  this.heatStep(dt)
 }
 pose(t){
  this.mesh.position.set(this.x,this.y,this.z)
  let tremble=this.heat>=S.tremor&&this.load>=0?sin(t*53)*S.wobble*radian:0
  const slide=run6.phase==='pour'?clamp((run6.clock-S.pourAt)/S.pourTime):0
  const roll=slide?-basinFrame(slide).tip*(1-smooth(slide,.622,.91)):0
  this.mesh.rotation.set(0,this.bearing+tremble,roll,'ZXY')
  const balance=run6.balance
  const counter=balance?clamp((balance.lean+.109*balance.velocity)*(1-(balance.brace||0)),-1,1):0
  let tuck=0
  if(run6.phase==='wok'&&!run6.flip){
   const age=time-S.pourAt-S.pourTime
   const snap=smooth(age,0,.052)*(1-smooth(age,.085,.292))
   const hop=clamp((age-.046)/.198),charge=max(0,this.load)
   this.mesh.position.y+=.039*4*hop*(1-hop)
   const hot=smooth(age,.116,.344)*(1-smooth(run6.clock,S.flipBeat-.287,S.flipBeat))
   const twitch=.5+.5*sin(run6.clock*(11+.079*this.heat))
   tuck=max(snap,hot*(.129+.211*twitch+charge*(.347+.203*twitch)))
  }
  const side=balance?rescueSide(run6.rescue,this):0
  const reach=side?side*smooth(side*balance.lean,.053,.301):0
  this.mesh.animate(t,this.heat,max(0,this.load),this.air,this.crawling,0,balance?.brace||0,counter,tuck,reach)
  if(run6.balance){
   const b=run6.balance
   const flick=b.flick*(b.flash/O.flash)**2
   this.mesh.rotation.z=b.lean*.94+O.flick*flick
   this.mesh.rotation.y+=O.flick*flick*.46
   this.mesh.position.y-=O.width*.21*b.lean*b.lean
  }else if(run6.slip?.landed===null)this.mesh.rotation.z=run6.slip.sign*(1-this.y/S.pipeY)*2*PI
 }
}
const prawn=new Shrimp({...shrimpRoom,minPlate:min(...plates.map(p=>p.y-p.r))-.04,
 launch(p,chain){sound(chain?'chain':'flick',min(1,p.power/5))},
 land(p){sound(surface(p)===2?'splash':'tapDown',.69)},
 twitch(){sound('flick',.26)},
 ring(q,count){panRack.flash(q.index,time);sound('pan',S.notes[q.index],q)}
})
// 盆、握柄、虾脚共用同一刚体变换。先把盆抽出相邻两口锅的间隙，
// 过锅沿再旋腕。倒完按原路收回，虾已经落锅时仍能看见手在放盆。
function basinFrame(u){
 const draw=smooth(u,0,.183)*(1-smooth(u,.37,.585))
 const carry=smooth(u,.334,.579)
 return {
  x:mix(BASIN.x,WOK.x-.214,carry),
  y:mix(BASIN.y,1.37,smooth(u,.131,.47)),
  z:mix(BASIN.z,WOK.z+.092,carry)+.187*draw,
  tip:1.226*smooth(u,.371,.64)
 }
}
function pourPrawn(p,u){
 const bowl=basinFrame(u),slide=smooth(u,.464,.728),drop=clamp((u-.728)/.272)
 const x=.222*slide,y=.01+.13*smooth(slide,.475,.91)
 const c=cos(bowl.tip),s=sin(bowl.tip)
 p.x=mix(bowl.x+x*c+y*s,WOK.x,drop)
 p.y=mix(bowl.y+y*c-x*s,WOK.y,drop*drop)
 p.z=mix(bowl.z-.082,WOK.z,drop)
}
// 手腕先向下压，锅沿随即抬起。虾离开油面后自己走抛物线。
function wokFrame(off){
 const wind=smooth(off,-.37,-.092)*(1-smooth(off,-.092,.028))
 const lift=smooth(off,-.026,.122)*(1-smooth(off,.146,.51))
 const settle=smooth(off,.47,.566)*(1-smooth(off,.57,.697))
 return {wind,lift,tip:.093*wind-.291*lift+.027*settle,
  y:.008*wind+.098*lift+.002*settle,z:-.041*wind+.086*lift-.012*settle}
}
// 炒锅、配虾盆与笊篱的局部原点都在内底，柄朝 +Z，独立于灶台和角色动画。
function makeWokKit(){
 const wok=new T.Group(),bowl=new T.Group(),net=new T.Group(),
  tin=0xa1c1c7,rim=0xe8f3e0,slate=0x65828d,iron=0x314048,ink=0x151f27,
  dark=0x4f271b,brass=0xd19953,wood=0x994821,red=0xb5341c,Q=PI/2
 function spin(rows,col,n=40){
  put(new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),n),0,0,0,col)
 }
 function hoop(r,y,t,color,n=40){ring3(0,y,0,r,t,color,Q,0,0,n)}
 function handle(z,end,rise,diam,grip){
  const height=t=>rise+(t-end)*(end>.7?.20:1/3),R=diam*.5
  function bar(a,b,r,c,x=0,y=0){
   rod(x,height(a)+y,a,x,height(b)+y,b,r,c,12)
  }
  bar(z,grip+.019,R*.73,iron)
  bar(z+.018,z+.039,R*.91,slate)
  bar(grip-.023,grip+.011,R*1.12,tin)
  bar(grip-.012,grip-.007,R*1.14,brass)
  bar(grip,end-.007,R,wood)
  bar(end-.021,end,R*.93,dark)
  for(let p of [grip+.008,grip+.015,end-.029,end-.024])bar(p,p+.0025,R*1.019,dark)
  for(let j of [-1,1]){
   bar(grip+.028,end-.046,.0012,0xba6736,j*.82*R,.49*R)
   bar(grip+.043,end-.038,.0011,0x77311d,j*.94*R,-.19*R)
  }
  bar(end-.009,end-.005,R*.951,brass)
  bar(end-.002,end+.0002,R*.43,ink)
  bar(end-.001,end+.0004,R*.28,tin)
 }
 // 厚壁铁锅。内外壁的旋转轮廓相反，锅底中央的油面与角色的立足面齐平。
 wok.add(pieces(()=>{
  spin([[0,-.009],[.105,-.009],[.146,-.002],[.18,.011],[.22,.036],[.25,.065],[.274,.1],[.282,.124],[.278,.125]],ink)
  spin([[.278,.125],[.269,.101],[.245,.07],[.215,.041],[.177,.017],[.145,.005],[.10,-.0015],[0,-.0015]],0x222c30)
  hoop(.279,.125,.0043,tin)
  hoop(.277,.127,.0018,rim)
  hoop(.273,.106,.0021,slate)
  hoop(.124,.0018,.00085,0x93642f)
  // 钢制柄座与铆钉
  handle(.239,.64,.202,.041,.445)
  for(let s of [-1,1]){
   rod(.031*s,.085,.259,.008*s,.103,.337,.0098,iron)
   for(let z of [.244,.261]){
    let y=z===.244?.074:.099
    ell(.026*s,y,z,.0066,.0068,.006,tin)
   }
  }
  // 油边的葱段、干椒、姜丝和细小油珠
  for(let i=0;i<19;i++){
   let a=i*2.4,r=.083+.042*(.5+.5*sin(i*4.375)),x=r*sin(a),z=r*cos(a),
    y=.0017+max(0,r-.1)*.15
   if(i%4===0){
    const t=i*2.9,p=cos(t),q=sin(t)
    rod(x-.014*p,y+.004,z-.014*q,x+.002*p,y+.005,z+.002*q,.0059,red,8)
    rod(x,y+.004,z,x+.013*p-.003*q,y+.006,z+.013*q+.003*p,.0049,0xd54419,8)
    rod(x-.014*p,y+.004,z-.014*q,x-.02*p,y+.008,z-.02*q,.0024,0x625528,6)
   }else if(i%4===1){
    ring3(x,y+.0009,z,.0053,.002,i%3?0x76ae3c:0xb7d965,1.37,.1*i,0,9)
   }else if(i%4===2){
    box(x,y+.002,z,.005,.003,.022,0xf1bc59,4*i,.16)
   }else{
    rod(x,y+.002,z,x+.01*cos(i),y+.005,z+.018*sin(i),.0041,i%3?0x5b922e:0x8dc746,7)
   }
  }
  for(let i=0;i<14;i++){
   let a=2.27*i,r=.109+.017*sin(i*3.81),w=.0008+.0018*(.5+.5*sin(5.11*i))
   ell(r*sin(a),max(.0005,(r-.1)*.15),r*cos(a),w,w*.75,w,i%3?0xad7328:0xffdc83)
  }
 },paintActor))
 const oil=pieces(()=>{
  cyl(0,-.00068,0,.111,.102,.00132,0x80421e,40)
  for(let i=0;i<5;i++)ell(.087*sin(i*2),-.00006,.085*cos(i*2),.002,.00032,.009,0xe2a443,2*i)
 },paintActor)
 oil.castShadow=false;wok.add(oil)

 // 不锈钢配菜盆的圈足、两道冲压线和卷边。
 bowl.add(pieces(()=>{
  spin([[0,-.004],[.146,-.004],[.163,.001],[.176,.012],[.197,.071],[.205,.098],[.203,.101]],slate,36)
  spin([[.203,.101],[.199,.098],[.189,.063],[.171,.014],[.161,.004],[.145,0]],0x8fa7ad,36)
  spin([[.145,0],[0,0]],0x57757d,36)
  hoop(.204,.1,.005,tin,36);hoop(.205,.103,.002,rim,36)
  for(let i=0;i<2;i++)hoop(.193+i*.003,.062+.009*i,.002,tin,36)
  hoop(.134,-.004,.0028,iron,36)
  // Swing handle fixed to the near rim. Hand and bar use the same local frame.
  for(let end of [-.132,.044])rod(end,.069,Math.sqrt(.193**2-end**2),end,.069,.277,.0074,slate)
  rod(-.137,.069,.277,.049,.069,.277,.019,tin)
 },paintActor))
 const stock=bowl.stock=new T.Group()
 bowl.add(stock)
 // 盆中小虾沿不同曲率的脊线一次烘焙。负 Z 方向给玩家和触须留空。
 const pile=[
  [-.111,-.057,.33],[-.074,-.014,-.53],[.098,.003,.68],
  [-.053,.047,.51],[-.103,.052,-.23],[.056,.041,.58],[.06,.098,1.55],
  [.002,.009,1.63],[-.038,.102,1.27]]
 function shrimp(data,index,outer){
  let [x,z,y,h=0]=data,F=sin(y),B=cos(y),scale=.00084+.00009*cos(index*2.1)
  const p=(u,v,w)=>[x+scale*(u*B+w*F),h+scale*v,z+scale*(w*B-u*F)],
   e=(u,v,w,a,b,c,color,angle=0)=>ell(...p(u,v,w),a*scale,b*scale,c*scale,color,y+angle),
   line=(a,b,r,c)=>rod(...p(...a),...p(...b),r*scale,c,5),
   sea=index%2?0x61969c:0x719588,pearl=0xcce0cc
  if(outer)e(0,10,-15,9.3,8.6,15,sea)
  else{
   e(0,9,-15,7.4,7,13,0x386063)
   e(1,0,-5,11,.62,25,0x3b545d)
  }
  for(let s of [-1,1]){
   if(!outer){
    e(s*7,14,-26,2.67,2.6,2.52,0x0d1a21)
    line([s*4,9,-23],[s*13,8,-35],.94,0xb86c34)
    line([s*13,8,-35],[s*28,4,-39],.59,0xd78d52)
    line([s*28,4,-39],[s*36,2,-32],.43,0xc48152)
    for(let i=0;i<4;i++)line([s*5,8,-23+i*5],[s*13,.82,-26+i*7],.96,i%2?0xe2ac73:pearl)
   }
  }
  let u=0,v=10,w=-4,t=0
  for(let i=0;i<6;i++){
   t=(index%2?1:-1)*(.11+.055*sin(index*2))*i
   u+=5.21*sin(t);w+=5.21*cos(t);v-=i*.28
   let r=8-i*.74
   if(outer)e(u,v,w,r,r,5.41,i%3===0?0x87b0ad:sea,t)
   else e(u,v-.52,w,r*.8,r*.84,4.64,pearl,t)
  }
  if(outer)for(let j=-1;j<=1;j++){
   let a=t+.53*j
   e(u+7*sin(a),4,w+7*cos(a),3.6,1.29,8,j?0x538484:0x9eab87,a)
  }
 }
 // 各只虾先后滑到下沿，沿盆壁叠起，在收盆时散回盆底。
 // 内层和虾壳各保留一次绘制，按顶点区间平移，静止时不上传。
 const bank=[
  [.117,-.027,.018],[.108,.011,.005],[.149,.007,.022],
  [.104,.051,.002],[.096,.082,.006],[.136,.044,.026],[.113,.092,.032],
  [.124,.006,.041],[.094,.071,.019]]
 const batches=[]
 for(let outer of [false,true]){
  const ranges=[]
  const mat=outer?new T.MeshPhongMaterial({vertexColors:true,flatShading:true,
   specular:0x4c5554,shininess:46,transparent:true,opacity:.68}):enamel
  const m=pieces(()=>pile.forEach((row,i)=>{
   const start=pos.length
   shrimp(row,i,outer)
   ranges.push([start,pos.length])
  }),mat)
  const attr=m.geometry.attributes.position
  attr.setUsage(T.DynamicDrawUsage)
  m.geometry.boundingSphere=new T.Sphere(V(),.234)
  batches.push({ranges,attr,base:attr.array.slice()})
  m.castShadow=!outer;stock.add(m)
 }
 let lastSlide=null
 stock.slide=age=>{
  const u=1+age/S.pourTime,key=age>=.34||u<.423?null:age
  if(key===lastSlide)return
  lastSlide=key
  for(let i=0;i<pile.length;i++){
   const [x,z]=pile[i],[endX,endZ,endY]=bank[i],lag=i%3*.018
   const push=smooth(u,.423+lag,.695+lag-x*.51)*(1-smooth(age,.056+lag,.296+lag))
   const dx=(endX+.011-x)*push,dz=(endZ-z)*push,dy=endY*smooth(push,.58,1)
   for(const {ranges,attr,base} of batches){
    for(let j=ranges[i][0];j<ranges[i][1];j+=3){
     attr.array[j]=base[j]+dx;attr.array[j+1]=base[j+1]+dy;attr.array[j+2]=base[j+2]+dz
    }
    attr.needsUpdate=true
   }
  }
 }

 // 不铺底片，笊篱的网眼是真正的空隙。用同心环与拱形经线模拟金属编网。
 net.add(pieces(()=>{
  const h=r=>.075*(r/.165)**2
  hoop(.165,.075,.0048,tin,48);hoop(.164,.078,.0019,rim,48)
  for(let j=1;j<15;j++){
   let r=j*.011
   hoop(r,h(r),.00102,j%4?slate:tin,40)
  }
  for(let i=0;i<64;i++){
   let a=PI*i/32,x=cos(a),z=sin(a)
   for(let k=i%2?4:i%4?2:0;k<8;k++){
    let r=.165*k/8,f=r+.165/8
    rod(x*r,h(r)-.0008,z*r,x*f,h(f)-.0008,z*f,.00112,i%4?tin:slate,5)
   }
  }
  handle(.156,.725,.187,.033,.306)
  for(let s of [-1,1]){
   rod(.064*s,.075,.152,.007*s,.095,.256,.0048,tin)
   rod(.012*s,.091,.22,.007*s,.106,.318,.0038,rim)
  }
 }))
 return {wok,bowl,net}
}
// 传菜车用真实米制坐标，局部 +X 是送菜方向。车轮绕本地 Z 轴转，白瓷盘单独平移。
function makeExpressCart(){
 const root=new T.Group(),plate=root.plate=new T.Group(),wheels=[],Q=Math.PI/2,
  K=0x18262a,D=0x0b3936,J=0x125948,G=0x27755a,L=0x9fb5b2,M=0x547581,
  brass=0xb97932,gold=0xf5bc62,ivory=0xfff3d7,pale=0xe1d9c7,red=0xb02b1c,
  steps=[[-.70,-.29,.28],[-.29,.07,.58],[.07,.60,.91]],rim=.22
 root.add(plate)
 const wheel=pieces(()=>{
  cyl(0,0,0,.078,.078,.042,K,20,0,Q)
  for(let s of [-1,1]){
   cyl(0,0,s*.021,.061,.061,.005,M,20,0,Q)
   cyl(0,0,s*.024,.047,.047,.004,D,16,0,Q)
   for(let i=0;i<3;i++)box(0,0,s*.027,.09,.01,.003,L,0,i*Math.PI/3)
   cyl(0,0,s*.027,.023,.023,.009,brass,12,0,Q)
   cyl(0,0,s*.032,.012,.012,.004,gold,6,0,Q)
  }
 })
 root.add(pieces(()=>{
  // 底架、脚轮叉及可伸出的西侧小托盘
  box(.015,.203,0,1.056,.056,.746,D)
  box(.015,.181,0,1.065,.015,.752,K)
  box(.015,.219,0,1.06,.012,.753,brass)
  for(let x of [-.44,.465])for(let s of [-1,1]){
   let z=s*.325,m=wheel.clone()
   m.position.set(x,.078,z);wheels.push(m);root.add(m)
   cyl(x+.018,.164,z,.042,.042,.024,M)
   for(let j of [-1,1])box(x+.012,.119,z+j*.032,.039,.088,.009,L,0,-.252)
   cyl(x,.078,z,.009,.009,.081,brass,8,0,Q)
  }
  for(let s of [-1,1]){
   let z=.355*s
   rod(-.653,.226,z,-.457,.157,z,.014,M)
   for(let [x,h] of [[-.262,.56],[.098,.89],[.566,.89]]){
    cyl(x,(h+.212)/2,z,.017,.017,h-.212,brass,10)
    for(let y of [.278,h-.053])cyl(x,y,z,.021,.021,.041,gold,10)
   }
   pipe([[.134,.876,z],[.134,.99,z],[.155,1.01,z],[.515,1.01,z],[.539,.99,z],[.539,.876,z]],.014,gold)
   rod(.204,1.01,z,.465,1.01,z,.019,D,10)
   for(let x of [.196,.474])cyl(x,1.01,z,.02,.02,.017,brass,10,Q)
  }
  // 三道错层台面。中线留空，收边和铆钉都贴在层板侧面。
  for(let [a,b,h] of steps){
   let x=(a+b)/2,w=b-a
   box(x,h-.034,0,w-.004,.064,.777,D)
   box(x,h-.006,0,w,.011,.78,brass)
   box(x,h-.004,0,w-.021,.008,.751,J)
   box(x,h-.058,0,w,.008,.78,gold)
   for(let s of [-1,1]){
    box(x,h-.031,.388*s,w-.012,.033,.005,G)
    box(x,h-.0002,.347*s,w-.047,.0008,.006,brass)
    for(let X of [a+.023,b-.023])cyl(X,h-.03,.391*s,.006,.006,.005,gold,8,0,Q)
   }
  }
  // 墨绿柜体藏在层板下，背面镶嵌铜边与把手
  for(let [x,h,low] of [[-.29,.58,.28],[.07,.91,.58]]){
   let y=(h-.068+low)/2,H=h-.068-low
   box(x+.024,y,0,.047,H,.693,D)
   box(x+.002,y,0,.005,H-.036,.634,J)
   for(let j of [-1,1]){
    box(x-.002,y+j*(H/2-.026),0,.003,.004,.60,brass)
    box(x-.002,y,j*.3,.003,H-.05,.004,brass)
   }
   for(let z of [-.236,.236])cyl(x-.006,y,z,.013,.013,.01,gold,8,Q)
  }
  box(.564,.542,0,.033,.605,.684,D)
  for(let [h,x,w] of [[.28,.153,.803],[.58,.312,.484]]){
   box(x,h-.027,0,w,.045,.693,J)
   box(x,h-.004,0,w-.003,.008,.692,L)
   for(let s of [-1,1])box(x,h-.032,.351*s,w-.015,.025,.014,brass)
  }
  // 下层小餐盘、上层叠好的餐巾
  for(let s of [-1,1]){
   for(let x of [-.083,.286])for(let i=0;i<5;i++){
    let y=.298+i*.037,z=.161*s
    cyl(x,y,z,.137,.093,.036,i%2?ivory:pale,16)
    cyl(x,y+.018,z,.137,.136,.004,i===4?gold:ivory,16)
    if(i===4)cyl(x,y+.02,z,.13,.13,.002,ivory,16)
   }
   for(let i=0;i<5;i++){
    let y=.602+i*.042,w=.327+.007*Math.sin(i)
    box(.318,y,s*.15,w,.04,.273,i%2?pale:ivory,.019*Math.cos(i))
    box(.202,y,s*.29,.018,.04,.006,J)
   }
  }
  // 朱红布巾在车体外沿垂下，逐折收短，保留两道细织边
  for(let s of [-1,1])for(let i=0;i<6;i++){
   let x=.229+i*.042,z=(.394+.006*(i%2))*s,len=.334-.019*Math.cos(i*1.23)
   box(x,.88-len/2,z,.043,len,.013,i%2?0xcd3924:red,.22*s*(i%2?1:-1))
   box(x,.881,s*.377,.043,.012,.052,red)
   for(let v of [.029,.044])box(x,.881-len+v,z+s*.007,.042,.006,.004,0xfcd392,.22*s*(i%2?1:-1))
  }
 }))
 // 西侧为向上箭头，台面与两侧为向东箭头
 const glowMat=new T.MeshBasicMaterial({vertexColors:true})
 const signs=pieces(()=>{
  for(let i=0;i<3;i++){
   let [a,b,h]=steps[i],x=(a+b)/2
   box(a,h-.016,0,.003,.008,.743,gold)
   for(let s of [-1,1]){
    if(i<2)for(let dx of [-.04,.019])box(x+dx,h+.0006,s*.03,.074,.001,.014,gold,s*.575)
    for(let z of [-.275,.275])box(x,h+.0006,z,.17,.001,.003,gold)
    for(let k of [-1,1]){
     box(a-.002,h-.035,k*.187+s*.013,.003,.006,.034,gold,0,0,s*.64)
     for(let p of [-.024,.003])box(x+p,h-.035+k*.008,s*.392,.022,.006,.003,gold,0,-k*.78)
    }
   }
   if(i>0){
    let y=(steps[i-1][2]+h-.065)/2
    for(let s of [-1,1])for(let j of [-1,1])box(a-.005,y+s*.026,j*.042,.003,.018,.106,gold,0,0,j*.54)
   }
  }
 },glowMat)
 signs.castShadow=signs.receiveShadow=false;root.add(signs)
 // 盘足、内底与外翻盘沿共用一条闭合截面，中心高度精确落在盘坐标零点。
 plate.add(pieces(()=>{
  const profile=[[0,-.014],[.074,-.014,pale],[.077,-.030,pale],[.088,-.030,pale],[.091,-.013,ivory],[.144,-.011,pale],[.194,.006,pale],[rim,.012,ivory],[rim,.019,brass],[.216,.022,gold],[.207,.021,0xdf6d17],[.192,.018,ivory],[.159,.004,ivory],[.14,0,pale],[0,0,0xfff6e4]]
  for(let i=1;i<profile.length;i++){
   const [r0,y0]=profile[i-1],[r1,y1,color]=profile[i]
   let g=new T.LatheGeometry([new T.Vector2(r0,y0),new T.Vector2(r1,y1)],36)
   put(g,0,0,0,color)
  }
  ring3(0,.0007,0,.137,.001,gold,Q,0,0,36)
  // 菜叶从盘沿向两边展开，虾的落点保持净空
  for(let s of [-1,1]){
   let z=.163*s
   for(let i=-2;i<=2;i++){
    let x=.03*i,y=.012+.002*(i+2),Z=z-.006*i*i*s
    ell(x,y,Z,.037,.009,.016,[0x537b26,0x9bb530,0x478434,0x719c27,0x498849][i+2],i*.29*s)
    rod(x-.022,y+.008,Z+i*.005*s,x+.022,y+.008,Z-i*.005*s,.0014,0xd9e986,5)
   }
   for(let i=-1;i<=1;i++)ell(.024*i,.031-.003*Math.abs(i),z-.007*s,.014,.012,.014,i?0xdd4820:0xffaf28)
  }
 }))
 const halo=pieces(()=>ring3(0,.021,0,.213,.0036,0xffb737,Q,0,0,36),glowMat)
 halo.castShadow=halo.receiveShadow=false;plate.add(halo)
 const pool=new T.RingGeometry(.197,.255,36,1),rgb=[]
 for(let i=0;i<pool.attributes.position.count;i++){
  let b=i<37?1:0
  rgb.push(b,.45*b,.055*b)
 }
 pool.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const gleam=new T.Mesh(pool,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 gleam.rotation.x=-Q;gleam.position.set(.33,.9115,0);root.add(gleam)
 root.animate=(t,rollDistance=0,serve01=0)=>{
  const q=Math.max(0,Math.min(1,serve01))
  for(let m of wheels)m.rotation.z=-rollDistance/.078
  plate.position.set(.33+1.5*q,.94+.145*Math.sin(Math.PI*q),0)
  let pulse=.5+.5*Math.sin(4*t)
  gleam.material.opacity=(.15+.34*pulse)*Math.max(0,1-8*q)
  glowMat.color.setRGB(1,.72+.56*pulse,.67+.88*pulse)
 }
 root.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.layers.enable(1)})
 root.animate(0)
 return root
}
function makeDeluge(){
 const group=new T.Group(),age={value:0},flash={value:0},source=V(5.4,2.85,3.6)
 group.visible=false;scene.add(group)
 // 保留原始瓷砖材质，喷淋时才换用积水表面。沿用厨房本来的反射缓冲。
 const dry=floor.material,wet=dry.clone(),originalFill=fill.color.clone(),emergency=new T.Color(0xff3725)
 wet.customProgramCacheKey=()=>dry.customProgramCacheKey()+'-spray'
 wet.onBeforeCompile=(shader,renderer)=>{
  dry.onBeforeCompile(shader,renderer)
  Object.assign(shader.uniforms,{sprayAge:age,signalLight:flash})
  shader.fragmentShader='uniform float sprayAge, signalLight;\n'+shader.fragmentShader
    .replace('wet=max(wet,puddle);',`
    float soak=smoothstep(.43,1.89,sprayAge-.042*distance(coord,vec2(5.4,3.6)));
    wet=max(max(wet,puddle),soak);
    // 每个小格一圈入水波纹，按屏幕像素足迹滤掉远处的细环。
    vec2 tilePos=mat2(.857,-.515,.515,.857)*coord*3.93;
    tilePos.x+=.488*floor(tilePos.y);
    vec2 square=floor(tilePos);
    vec3 hash3=fract(square.xyx*vec3(.1031,.1030,.0973));
    hash3+=dot(hash3,hash3.yxz+33.33);
    vec3 rj=fract((hash3.xxy+hash3.yzz)*hash3.zyx);
    vec2 radial=fract(tilePos)-.5-(rj.xy-.5)*.53;
    float distDrop=length(radial);
    float phase=fract(sprayAge*(.83+rj.y*.58)+rj.z);
    float aa=clamp(fwidth(distDrop),.005,.3);
    float ringD=distDrop-(.18+.176*rj.x)*sqrt(phase);
    float pulse=1.-smoothstep(.004,.014+aa,abs(ringD));
    float rim2=1.-smoothstep(.002,.008+aa,abs(ringD+.073));
    float rip=(pulse+.38*rim2)*(1.-phase)*(1.-smoothstep(.024,.17,aa))*soak;
    rip*=.37+.46*rj.z;
    vec2 wave=sin(coord.yx*vec2(18.,26.)+sin(coord*5.)+t*vec2(5.4,6.8));
    `)
    .replace('vec3 reflectedColor=',`
    uv+=vec2(.0018,.003)*wave*soak+.014*rip*radial/max(.01,distDrop);
    vec3 reflectedColor=`)
    .replace('outgoingLight=mix(base,reflectedColor*1.49,k);',`
    k=min(.86,k+.113*soak*strength*grid);
    outgoingLight=mix(base,reflectedColor*1.49,k);
    outgoingLight+=vec3(.23,.54,.63)*rip;
    outgoingLight+=vec3(.075,.16,.19)*soak*pow(max(.0,wave.x*wave.y),14.);
    float redLine=abs(sin((coord.x+.085*wave.x)*.816+coord.y*.22));
    outgoingLight+=vec3(.57,.019,.006)*signalLight*soak*pow(redLine,20.)*(.67+.33*wave.y);
    `)
 }
 // 一批带尖尾的雨丝，外圈是向下冲刷的水幕，内圈从喷头沿抛物线射出。
 // 每根雨丝的数据只上传一次，按游戏时钟在顶点着色器内运动，暂停时不漂移。
 const geo=new T.InstancedBufferGeometry(),sample=[],data=[]
 let seed=17489
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const surfaces=Object.values(G).filter(q=>Array.isArray(q)&&q[4]>.04)
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3))
 geo.setIndex([0,1,2,0,2,3])
 for(let i=0;i<4050;i++){
  let x=random()*X,z=random()*Z,base=0,jet=i<1130
  for(let q of surfaces)if(x>q[0]&&x<q[1]&&z>q[2]&&z<q[3])base=max(base,q[4])
  sample.push(x,base,z,random())
  data.push(jet?1:0,random(),random(),random())
 }
 geo.setAttribute('splash',new T.InstancedBufferAttribute(new Float32Array(sample),4))
 geo.setAttribute('drift',new T.InstancedBufferAttribute(new Float32Array(data),4))
 geo.instanceCount=data.length/4
 const water=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,
  uniforms:{sprayAge:age,nozzle:{value:source},signalLight:flash},
  vertexShader:`
    uniform float sprayAge;
    uniform vec3 nozzle;
    attribute vec4 splash,drift;
    varying vec3 drop;
    vec3 posAt(float u){
     vec3 o=mix(vec3(splash.x+.23*(drift.y-.5),2.77,splash.z+.12*(drift.z-.5)),nozzle,drift.x);
     vec3 p=mix(o,splash.xyz,u*(1.36-.36*u));
     p.y=mix(o.y,splash.y,u*(.16+.84*u));
     return p;
    }
    void main(){
     float life=sqrt(max(.08,(2.81-splash.y)*.17))*(.84+.24*drift.y);
     float age=sprayAge-(1.-drift.x)*.34;
     float u=fract(age/life+splash.w);
     vec4 a=viewMatrix*vec4(posAt(u),1.);
     float trail=(.009+.019*drift.z)/life;
     vec4 b=viewMatrix*vec4(posAt(max(0.,u-trail)),1.);
     vec2 tangent=a.xy-b.xy;
     vec2 side=vec2(-tangent.y,tangent.x)/max(.00001,length(tangent));
     vec4 v=mix(a,b,position.y);
     float w=(.00078+.00079*drift.w+.00087*max(0.,-v.z))*(1.-.65*position.y);
     v.xy+=side*w*position.x;
     float fade=smoothstep(.13,.49,-a.z)*(1.-smoothstep(5.,10.,-a.z));
     fade*=smoothstep(.008,.09,u)*smoothstep(0.,.08,age-u*life);
     drop=vec3(position.xy,fade*(.29+.55*drift.w));
     gl_Position=projectionMatrix*v;
    }`,
  fragmentShader:`
    varying vec3 drop;
    uniform float signalLight;
    void main(){
     float alpha=drop.z*(1.-drop.y*.86)*(1.-drop.x*drop.x);
     vec3 col=vec3(.43,.8,.96)+vec3(.31,.18,.07)*(1.-smoothstep(0.,.22,drop.y));
     col=mix(col,vec3(1.,.32,.22),.24*signalLight);
     gl_FragColor=vec4(col,alpha);
     #include <colorspace_fragment>
    }`
 })
 water.forceSinglePass=true
 const shower=new T.Mesh(geo,water)
 shower.frustumCulled=false;shower.renderOrder=1;group.add(shower)
 // 红色应急灯，保留局部暖色高光，避免给整个画面盖一层红雾。
 const lamps=[[1.63,2.69,1.25],[8.96,2.69,1.25],[2.45,2.69,5.94],[8.68,2.69,5.94]]
 const metal=pieces(()=>{
  for(let [x,y,z] of lamps){
   cyl(x,(H+y)/2,z,.024,.024,H-y,0x375157,8)
   cyl(x,y,z,.122,.114,.068,0x22353a,12)
   cyl(x,y-.037,z,.118,.118,.014,0xb1c8bd,12)
  }
 })
 metal.castShadow=false;group.add(metal)
 const lens=new T.MeshBasicMaterial({color:0xff4118})
 const beacon=pieces(()=>{
  for(let [x,y,z] of lamps){
   cyl(x,y-.102,z,.095,.078,.114,0xff2a23,16)
   cyl(x,y-.164,z,.078,.044,.017,0xff3d21,16)
  }
 },lens)
 beacon.castShadow=false;group.add(beacon)
 const halos=new T.InstancedMesh(new T.PlaneGeometry(.97,.97),new T.ShaderMaterial({
  uniforms:{lit:flash},blending:T.AdditiveBlending,depthWrite:false,transparent:true,
  vertexShader:`varying vec2 v;
    void main(){
     v=uv-.5;
     vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
     p.xy+=position.xy;
     gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`varying vec2 v;uniform float lit;
    void main(){
     float k=max(.0,1.-2.*length(v));
     gl_FragColor=vec4(1.,.044,.008,k*k*k*lit*.87);
    }`
 }),lamps.length)
 lamps.forEach(([x,y,z],i)=>halos.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y-.096,z)))
 group.add(halos)
 return {surface:new T.Mesh(floor.geometry,wet),update(t,elapsed){
  if(!(elapsed>=0)){
   if(group.visible){group.visible=false;floor.material=dry;fill.color.copy(originalFill)}
   return
  }
  if(!group.visible){
   originalFill.copy(fill.color);group.visible=true;floor.material=wet
  }
  age.value=elapsed
  let pulse=.09+.91*(.5+.5*cos(2*PI*elapsed))**3
  flash.value=pulse
  lens.color.setRGB(.56+1.94*pulse,.011+.093*pulse,.003+.029*pulse)
  fill.color.copy(originalFill).lerp(emergency,pulse*.77)
 }}
}
// 虾关高处转角与油管。局部原点是入口上沿中心，管轴沿 +Z，参数全部为世界米。
function makeGreasySpan(x,from,to,h,width){
 const root=new T.Group(),L=to-from,r=width*.5,Q=Math.PI/2,
  steelBlue=0x678793,shadow=0x23414c,ink=0x152429,trim=0xc4d5cd,
  bronze=0x92411e,copper=0xd97936,brass=0xe9ac51,amber=0xfbc131
 root.position.set(x,h,from)
 // 十二边管的最高一面对准脚底。接箍向下偏心，顶面仍然齐平。
 const tube=(z,len,R,col)=>put(new T.CylinderGeometry(R/Math.cos(Q/6),R/Math.cos(Q/6),len,12),0,-R+.003*(R/r-1),z,col,0,Q/6,Q)
 root.add(pieces(()=>{
  box(0,-.064,-.25,.397,.103,.474,shadow)
  box(0,-.023,-.25,.42,.037,.50,steelBlue)
  box(0,-.004,-.25,.415,.008,.497,0x36535c)
  box(0,-.111,-.25,.403,.014,.482,steelBlue)
  for(let sign of [-1,1]){
   let X=sign*.187
   box(X,-.002,-.25,.039,.005,.494,ink)
   box(X,-.001,-.25,.027,.004,.482,amber)
   for(let j=0;j<9;j++)box(X,.0013,-.448+j*.05,.034,.001,.024,ink,sign*.53)
   for(let z of [-.474,-.026]){
    cyl(sign*.148,-.001,z,.011,.011,.004,ink,8)
    cyl(sign*.148,.001,z,.007,.007,.002,trim,6)
   }
   box(sign*.112,-.029,-.002,.179,.019,.006,amber)
   for(let i=-2;i<=2;i++)box(sign*(.112+i*.033),-.029,.001,.016,.021,.004,ink,0,.41)
   for(let i=0;i<8;i++)box(sign*.118,.0004,-.419+i*.047,.049,.001,.007,steelBlue,sign*.41)
  }
  tube(L/2,L+.008,r,0x61472d)
  for(let [base,dir] of [[0,1],[L,-1]]){
   tube(base+dir*.044,.088,r*1.13,copper)
   tube(base+dir*.019,.036,r*1.32,shadow)
   tube(base+dir*.028,.019,r*1.355,trim)
   tube(base+dir*.072,.007,r*1.16,brass)
   for(let j of [-1,1]){
    let X=j*r*1.375
    box(X,-r*1.31,base+dir*.026,.024,.015,.035,steelBlue)
    cyl(X,-r*1.31,base+dir*.026,.007,.007,.025,trim,6)
   }
  }
  for(let z of [.337*L,.694*L]){
   tube(z,.029,r*1.055,bronze)
   tube(z,.02,r*1.076,copper)
   tube(z+.006,.004,r*1.094,brass)
  }
  // 油珠沿下半圈积成细颈。高光留在外缘，不占据虾的站位。
  for(let i=0;i<11;i++){
   let X=(i%2?1:-1)*r*(.86-.18*Math.cos(i*4.1)),z=.11+(L-.22)*(i+.35*Math.sin(i*3.82))/10,
    d=r*(.92+.28*Math.sin(i*1.72)),a=Math.abs(X)>.96*r?.71:1
   cyl(X*a,-r-d*.41,z,.008,.003,d*.96,0xa9681e,7)
   ell(X*a,-r-d*.92,z,.0068,.011,.007,0xd99928)
   ell(X*a+(i%2?1:-1)*.005,-r-d*.92,z-.002,.0018,.004,.002,0xffed96)
  }
 }))
 // 转角的折线只指向唯一的窄管入口。
 const arrow=pieces(()=>{
  box(.062,.001,-.30,.15,.0015,.029,0xffd16c)
  box(0,.001,-.229,.029,.0015,.142,0xffd16c)
  for(let z of [-.15,-.098])for(let s of [-1,1])
   box(.025*s,.0019,z,.016,.0015,.076,0xffda84,-s*.8)
 },new T.MeshBasicMaterial({vertexColors:true}))
 arrow.castShadow=arrow.receiveShadow=false;root.add(arrow)
 // 在管壁的五个平面上铺紧贴金属的油膜，用纵向坐标移动琥珀色反光。
 const filmGeo=new T.BufferGeometry(),vertices=[],uv=[],faces=[]
 for(let i=0;i<6;i++){
  let a=(i-2.5)*Q/3,R=r/Math.cos(Q/6)
  for(let z of [.038,L-.038]){
   vertices.push(R*Math.sin(a),R*Math.cos(a)-r+.0006,z)
   uv.push((i-2.5)/2.5,z)
  }
  let j=i*2
  if(i)faces.push(j-2,j-1,j,j,j-1,j+1)
 }
 filmGeo.setIndex(faces)
 filmGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 filmGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const clock={value:0},contact={value:V(0,-1,0)},film=new T.Mesh(filmGeo,new T.ShaderMaterial({
  uniforms:{clock,contact},
  vertexShader:`
   varying vec2 coord;
   void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
   varying vec2 coord;
   uniform float clock;
   uniform vec3 contact;
   void main(){
    float z=coord.y-clock*.104, u=coord.x+.046*sin(z*32.+clock*.6)+.018*cos(z*64.);
    float stripe=abs(u);
    vec3 oil=mix(vec3(.107,.072,.04),vec3(.56,.273,.026),1.-smoothstep(.26,.98,stripe));
    oil*=.73+.25*cos(14.*u+sin(z*27.+u*4.));
    oil+=vec3(.24,.15,.035)*(1.-smoothstep(.048,.08,abs(stripe-.76)));
    vec3 reflected=mix(vec3(.38,.60,.53),vec3(.98,.91,.60),step(0.,u));
    float line=1.-smoothstep(.029,.065,abs(stripe-.47));
    float pool=sin(21.*z+u*4.)+.36*sin(z*65.-2.*u);
    oil+=reflected*line*(.20+.82*smoothstep(-.5,.6,pool));
    float spark=1.-smoothstep(.026,.060,abs(u-.18-.32*sin(27.*z)));
    oil+=vec3(.94,.85,.47)*spark*smoothstep(.72,.95,sin(z*53.+.5));
    vec2 d=vec2(coord.x-contact.x,coord.y-contact.y);
    float belly=1.-smoothstep(.12,1.,length(d*vec2(2.77,21.)));
    float feet=1.-smoothstep(.19,1.,length(vec2((abs(d.x)-.63)*2.1,(d.y+.026)*43.)));
    oil*=1.-.56*belly-.52*contact.z*feet;
    gl_FragColor=vec4(oil,1.);
    #include <colorspace_fragment>
   }
  `
 }))
 root.add(film)
 root.traverse(m=>{if(m.isMesh)m.layers.enable(1)})
 root.animate=t=>{
  clock.value=t
  if(run6.balance)contact.value.set((fish.x-x)/r,fish.z-from,run6.balance.brace||0)
  else contact.value.y=-1
 }
 return root
}
// 七号桌最后一跳。杯底、杯口和水面共用落点坐标。
function makeTeacup(){
 const root=new T.Group(),jade=0x136862,rim=0xf4bd5b,clay=0xfff0c4,mist=0xa1efda
 root.position.copy(TEA)
 const ceramic=pieces(()=>{
  cyl(0,-.117,0,.163,.128,.017,jade,28)
  ring3(0,-.107,0,.158,.005,rim,PI/2,0,0,28)
  cyl(0,-.098,0,.074,.07,.024,clay,24)
  put(new T.CylinderGeometry(.117,.071,.11,28,1,true),0,-.038,0,jade)
  ring3(0,-.008,0,.107,.004,rim,PI/2,0,0,28)
  ring3(0,.016,0,.116,.005,clay,PI/2,0,0,28)
  ring3(0,.021,0,.116,.0028,rim,PI/2,0,0,28)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   for(const s of [-1,1])ell(.1*sin(a+.047*s),-.027,.1*cos(a+.047*s),.008,.009,.007,clay)
   ell(.092*sin(a),-.044,.092*cos(a),.005,.012,.005,rim)
  }
  // The inside wall has no top cap, so the water stays visible.
  put(new T.CylinderGeometry(.115,.101,.032,28,1,true).scale(-1,1,1),0,.001,0,clay)
  for(let i=0;i<2;i++){
   let x=-.388+.023*i
   rod(x,-.116,-.425,x+.088,-.116,-.112,.006,0x93291e,8)
  }
 })
 const pool=pieces(()=>{
  cyl(0,-.002,0,.109,.108,.004,0x289890,32)
  for(let i=0;i<3;i++){
   const a=i*2.07
   ell(.081*cos(a),.001,.081*sin(a),.011,.002,.022,0x87c43c,a)
  }
 },unlit)
 const wave=pieces(()=>ring3(0,0,0,.078,.0023,0xbafbed,PI/2,0,0,28),unlit)
 const splash=pieces(()=>ell(0,0,0,.006,.013,.006,mist),unlit)
 const drops=Array.from({length:9},()=>splash.clone())
 root.add(ceramic,pool,wave,...drops)
 root.animate=(q,t)=>{
   let k=(q.ride-S.rideTime-S.teaJump)
   const a=clamp(k/.751)
   wave.visible=k>=0&&k<.751
   wave.position.y=.002;wave.scale.setScalar(.092+1.23*a)
   for(let i=0;i<drops.length;i++){
    const j=i*2.399,d=drops[i],u=clamp(k/(.423+.057*(i%4))),r=.036+u*.077
    d.visible=k>=0&&u<1
    if(!d.visible)continue
    d.position.set(r*sin(j),4*u*(1-u)*(.054+.039*(i%3)),r*cos(j))
    d.scale.setScalar((1-u*u)*(.67+.13*(i%3)))
   }
   pool.position.y=.0004*sin(t*4.5)
 }
 return root
}
function makeSecondKitchen(){
 const root=new T.Group(),Q=PI/2,bright=0xffd985,brass=0xd68b48,blue=0x294756,cold=0x8dc3c9,steel6=0x66909a
 let {wok,bowl,net}=makeWokKit(),coach=makeExpressCart(),water=makeDeluge()
 const [x,z]=S.bulb,[u,v]=S.liftAt,Ht=S.pipeY
 // 玻璃泡炸裂，簧座回缩，让出从喷淋头向餐车跃出的通道。
 const nozzle=pieces(()=>{
  cyl(x,2.906,z,.047,.047,.19,steel6)
  cyl(x,2.808,z,.097,.084,.047,brass)
  for(let a=0;a<2*PI;a+=PI/3)rod(x+.074*cos(a),2.796,z+.074*sin(a),x+.049*cos(a),2.682,z+.049*sin(a),.006,brass)
  cyl(x,2.671,z,.084,.092,.017,bright,16)
 })
 root.add(nozzle)
 const metal=pieces(()=>{
  let a=(west+east)/2,w=east-west
  box(a,2.105,.39,w,.35,.78,blue)
  box(a,2.287,.39,w+.012,.026,.788,cold)
  box(a,1.924,.425,w+.05,.039,.88,steel6)
  box(a,1.918,.87,w,.042,.018,bright)
  for(let i=0;i<42;i++){
   let p=west+w*(i+.5)/42
   box(p,2.113,.821,w/42-.006,.398,.033,i%2?cold:steel6,0,0,-.22)
   box(p,1.90,.43,.064,.022,.63,blue)
  }
  for(let p of [west+.5,east-.5])box(p,2.65,.217,.42,.7,.385,steel6)
  // 加高调料架及锅盖上方的三个侧托板。
  for(let h of [.55,1.15,1.8]){
   box(.43,h-.016,mid(G.rack).z,.38,.032,G.rack[3]-G.rack[2],steel6)
   box(.618,h-.012,mid(G.rack).z,.008,.022,G.rack[3]-G.rack[2],bright)
  }
  for(let k of [G.rack[2],G.rack[3]])cyl(.34,.9,k,.022,.022,1.8,cold)
  // 蒸柜侧的泄压口与天花板保温管。
  box(u,1.77,.784,.71,.065,.26,cold)
  for(let i=-3;i<=3;i++)box(u+i*.083,1.805,.779,.063,.016,.16,blue)
  for(let dx of [-.136,0,.136]){
   let col=dx?steel6:brass
   rod(x,Ht-.09,v+dx,u-.286,Ht-.09,v+dx,.082,col,12)
   rod(x+dx,Ht-.09,oilEnd,x+dx,Ht-.09,z,.082,col,12)
  }
  for(let d=.377;d<u-x-.21;d+=.39){
   box(u-d,Ht-.016,v,.027,.029,.44,cold)
   for(let sign of [-1,1])box(u-d,Ht+.001,v+sign*.047,.034,.004,.128,bright,sign*.79)
  }
  // 蒸汽出口是真正的通孔，管道在法兰处截止。虾升起时不需要把管壁擦掉。
  const collar=[[.342,-.094],[.342,-.002],[.238,-.002],[.238,-.094],[.342,-.094]]
  put(new T.LatheGeometry(collar.map(row=>new T.Vector2(...row)),32),u,Ht,v,blue)
  ring3(u,Ht-.011,v,.32,.009,bright,Q,0,0,32)
  ring3(u,Ht-.009,v,.242,.008,cold,Q,0,0,32)
  cyl(x,Ht-.048,z,.31,.31,.094,blue,16)
  ring3(x,Ht-.005,z,.292,.01,bright,Q)
  for(let j=oilEnd;j<z-.26;j+=.068)box(x,Ht-.004,j,.404,.008,.058,j<z-.5?0xeb8343:0xf5b64b)
  for(let i=0;i<3;i++){
   let p=5.4+.9*i
   box(p,.071,.817,.8,.102,.018,blue)
   for(let j=0;j<13;j++)box(p-.345+j*.057,.074,.83,.029,.067,.008,brass)
  }
  let b=mid(G.pass)
  for(let i=0;i<10;i++){
   let j=i*2.399,r=.040+.009*i
   let a=b.x+sin(j)*r,v=b.z+cos(j)*r
   for(let k=0;k<6;k++){
    let th=k*.36+j
    ell(a+.024*cos(th),1.025+.005*sin(j)+.003*k,v+.024*sin(th),.016-.001*k,.012,.012,k%2?0xfe713b:0xe74824,th)
   }
   ell(a+.024*cos(j),1.041,v+.024*sin(j),.005,.005,.005,0x162a31)
  }
  // 窗外的餐厅，送盘结束时能看见暖光、台布与椅背。
  box(11.85,1.1,CART.z,.03,2.2,2.7,0x79402a)
  box(11.07,.875,CART.z,.97,.07,1.59,0xd8924e)
  // The alcove returns behind the cup, including the wide edge of the shot.
  box(11.25,1.08,CART.z+1.04,1.31,2.41,.056,0x174348)
  box(11.25,.844,CART.z+1.0,1.31,.126,.054,0x823d29)
  for(let i=-3;i<=3;i++){
   const a=11.25+.19*i
   box(a,1.45,CART.z+.99,.149,.962,.049,i%2?0x923b28:0x6d3127)
   box(a,1.048,CART.z+.955,.159,.014,.031,bright)
  }
  box(11.151,.914,CART.z+.559,.615,.007,.078,0xcb4229)
  box(11.151,.914,CART.z+.597,.619,.008,.009,brass)
  for(let i=-3;i<=3;i++){
   let pos=CART.z+i*.31
   box(11.75,1.4,pos,.04,.83,.29,i%2?0x973920:0x9c4b32)
   box(11.60,1.23,pos,.11,.47,.235,0x502623)
   cyl(11.39,1.74,pos,.053,.11,.13,bright)
   cyl(11.39,2.02,pos,.009,.009,.441,brass)
  }
 })
 const teacup=makeTeacup();root.add(teacup)
 // 两扇活动风门在虾越过顶面后才从法兰下方合拢。
 const shutters=[-1,1].map(side=>{
  const gate=pieces(()=>{
   put(new T.CylinderGeometry(.242,.242,.009,32,1,false,side<0?PI:0,PI),0,-.009,0,0x4d707b)
   box(side*.004,-.003,0,.008,.004,.471,cold)
   for(let i=-2;i<=2;i++)box(side*.097,-.003,.059*i,.105,.002,.012,blue)
  },paintActor)
  root.add(gate)
  return {gate,side}
 })
 const oil=makeGreasySpan(x,oilStart,oilEnd,Ht,O.width)
 root.add(metal,oil,coach,wok,bowl,net);scene.add(root);root.visible=false
 let lamp=new T.MeshBasicMaterial({color:0xff4235})
 const bulb=pieces(()=>{ell(x,2.736,z,.031,.063,.031,0xffffff);ell(x,2.648,z,.014,.025,.014,0xffffff)},lamp)
 root.add(bulb)
 const ring=(r1,r2,col,opacity=1,arc=PI*2)=>{
  const m=new T.Mesh(new T.RingGeometry(r1,r2,64,1,-PI/2-arc*.5,arc),
   new T.MeshBasicMaterial({color:col,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}))
  m.rotation.x=-Q;root.add(m);return m
 }
 const contact=ring(.22,.243,0xff582e),target=ring(.19,.206,0xffce61)
 const splashRings=[ring(.923,1,0xffd879),ring(.946,1,0xffb954)]
 const sputter=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xffcf72}),9)
 sputter.frustumCulled=false
 wok.add(...splashRings,sputter)
 const warning=ring(.04,S.netRange,0xff661c,.45,S.netArc*radian)
 const edge=ring(S.netRange-.025,S.netRange,0xffe081,.95,S.netArc*radian)
 warning.material.depthTest=edge.material.depthTest=false;warning.renderOrder=6;edge.renderOrder=7
 const flame=pieces(()=>{
  for(let i=0;i<3;i++)for(let k=0;k<17;k++){
   let a=k*PI*2/17,s=i*.9,r=.197+.012*sin(k*6)
   cyl(s+r*cos(a),.061+.017*cos(7*k),r*sin(a),.002,.024,.155+.041*cos(k),0xffffff,6)
  }
 },new T.MeshBasicMaterial({color:0x62deff,transparent:true,opacity:.87}))
 flame.position.set(5.4,.892,.405);root.add(flame)
 const vapour=new T.Group(),ripples=[]
 root.add(vapour)
 for(let i=0;i<8;i++)ripples.push(ring(.284,.294,0xa9ffff,.45))
 // 传菜方向的金色水流标记，以及能从地面看到的红色热浪。
 let arrows=[]
 for(let i=0;i<6;i++){
  let arrow=pieces(()=>{for(let s of [-1,1])box(.066*s,0,0,.035,.002,.174,0xffdf97,-s*.9)},new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
  arrows.push(arrow);root.add(arrow)
 }
 let steam=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xd4fff7,transparent:true,opacity:.14,depthWrite:false}),30)
 let waves=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xff942d,transparent:true,opacity:.47,depthWrite:false}),74)
 let temp=new T.Object3D()
 root.add(steam,waves)
 const haze=new T.Mesh(new T.PlaneGeometry(3.85,1.20),new T.MeshBasicMaterial({color:0xff7738,transparent:true,opacity:.14,depthWrite:false}))
 haze.rotation.x=-Q;haze.position.set(5.98,.003,1.435);root.add(haze)
 let rescueRig
 return {root,wok,bowl,net,coach,water,update(t){
  let q=run6,p=prawn,live=shrimpMode&&state!=='menu',wet=live&&q.flood
  root.visible=live;fishHot.visible=!live;otherHot.visible=live
  water.update(t,wet?t-q.wetAt:-1)
  nozzle.position.y=wet?.225*smooth(t-q.wetAt,0,.122)-.019*smooth(t-q.wetAt,.122,.239):0
  if(rescueRig)rescueRig.root.visible=!!(live&&q.rescue)
  if(!live)return
  if(q.rescue&&!rescueRig){
   rescueRig=makeRescueRig({pieces,put,box,rod,cyl,ell,ring3,paintActor,shrimpArt,S,x:HEAD.x,y:S.pipeY,tea:TEA})
   root.add(rescueRig.root)
  }
  if(q.rescue)rescueRig.animate(q,p,t)
  teacup.animate(q,t);oil.animate(t)
  const open=p.lift||!p.rail&&!q.crossed&&!wet?1:smooth(p.liftLock,.371,.663)
  for(const {gate,side} of shutters){
   gate.position.set(u,Ht-.032*open,v)
   gate.scale.x=1-.998*open
   gate.position.x+=side*.239*open
   gate.visible=open<.996
  }
  let f=q.fire,fl=f===2
  haze.visible=waves.visible=steam.visible=flame.visible=bulb.visible=!wet
  for(let m of steamPuffs)m.visible=!wet
  flame.material.color.set(f===1?0xfff0a1:fl?0xff7336:0x42ccff)
  flame.material.opacity=preToss()?.38:.87
  // The warning still colours the burners and waves on the floor. The
  // burner jets remain underneath the vessels instead of piercing the pans.
  flame.scale.y=(fl?.948:f?.79:.692)*(1+.056*sin(t*28))
  waves.material.color.set(f?0xffb238:0xff7829);haze.material.opacity=(f?.245:.136)+.035*sin(t*6)
  lamp.color.setRGB(1,.03+.58*q.contact/S.bulbTime,.065)
  contact.visible=target.visible=!wet
  contact.position.set(x,Ht+.005,z);contact.geometry.setDrawRange(0,6*Math.floor(64*q.contact/S.bulbTime))
  target.position.set(x,Ht+.008,z);target.material.opacity=.74+.23*sin(8*t)
  for(let i=0;i<8;i++){
   let r=ripples[i],a=(i/8+.46*t)%1;r.visible=!wet
   r.position.set(u,.04+2.59*a,v);r.scale.setScalar(1.03+.23*sin(PI*a))
   r.material.opacity=.44*sin(PI*a)
  }
  if(!wet)for(let i=0;i<74;i++){
   let a=(i*.3197+t*(.47+.11*sin(i*22)))%1,r=.009*sin(a*PI)
   temp.position.set(4.08+(i*.421)%3.68,.037+a*(.32+.22*sin(i*.37)),.85+.08*sin(i+t*4)+i%6*.167)
   temp.scale.set(r*.56,r*(fl?8:3),r*.65);temp.rotation.z=.21*sin(i+t*8);temp.updateMatrix();waves.setMatrixAt(i,temp.matrix)
   if(i>=30)continue
   let h=(i*.1367+t*.37)%1,R=.114*(.54+sin(h*PI))
   temp.position.set(u+.22*sin(i*4+t*2),.09+h*2.58,v+.19*cos(i*33+t))
   temp.scale.set(R,R*1.26,R);temp.updateMatrix();steam.setMatrixAt(i,temp.matrix)
  }
  steam.instanceMatrix.needsUpdate=waves.instanceMatrix.needsUpdate=true
  for(let [i,m] of arrows.entries()){
   m.visible=wet&&q.phase!=='ride'
   let a=(.54*t+i/6)%1
   m.position.set(5.94+a*1.65,.027,2.34-a*.65);m.rotation.y=1.95;m.material.opacity=.91*sin(PI*a)
  }
  const off=q.phase==='wok'?q.clock-S.flipBeat:wokRelease()?q.clock-S.flipBeat+S.netGrace-q.grace:-1
  const flick=wokFrame(off)
  wok.position.copy(WOK);wok.position.z+=flick.z;wok.position.y+=flick.y
  wok.rotation.x=flick.tip
  const age=t-S.pourAt-S.pourTime
  // 入锅的两圈油纹相差一拍，琥珀色的油珠先弹起再落回锅底。
  const landing=q.phase==='wok'&&age>=0&&age<.552
  for(const [i,r] of splashRings.entries()){
   const phase=(age-.11*i)/.442
   r.visible=landing&&phase>=0&&phase<1
   if(!r.visible)continue
   r.position.y=.0016+.00042*i
   r.scale.setScalar(.022+.088*(1-(1-phase)**2))
   r.material.opacity=.91*(1-phase)
  }
  sputter.visible=landing&&age<.354
  if(sputter.visible)for(let i=0;i<9;i++){
   const u=clamp((age-.008*(i%3))/(.228+.039*(i%4))),angle=i*2.402
   const r=.019+u*(.058+.012*(i%3)),w=.00314*(1-u*u)
   temp.position.set(sin(angle)*r,(.112+.033*(i%4))*u*(1-u),cos(angle)*r)
   temp.scale.set(w,w*1.66,w);temp.updateMatrix()
   sputter.setMatrixAt(i,temp.matrix);sputter.instanceMatrix.needsUpdate=true
  }
  const basinTime=q.phase==='pour'||q.phase==='wok'&&age<.35?
   min(.756,1+age/S.pourTime)*(1-smooth(age,-.244*S.pourTime,.35)):0
  const pos=basinFrame(basinTime)
  bowl.position.set(pos.x,pos.y,pos.z);bowl.rotation.set(0,0,-pos.tip)
  bowl.stock.slide(age)
  let roll=S.cartTravel*smooth(q.ride/S.rideTime,0,.54)
  coach.position.set(CART.x+roll,0,CART.z);coach.animate(t,roll,q.served)
  const j=chefs[1],b=q.net
  net.visible=!!b
  warning.visible=edge.visible=!!b&&q.phase!=='net'
  if(b){
   if(q.phase==='net'){
    let pos=q.tossFrom||p
    net.position.set(pos.x,pos.y-.009,pos.z);net.rotation.set(q.tossFrom?-.36:0,j.yaw+PI,0)
   }else{
    let k=clamp((b.age-S.netLead)/S.netTime),yaw=b.yaw+(k-.5)*S.netArc*radian
    for(let m of [warning,edge]){
     m.position.set(b.x,b.floor+.026,b.z);m.rotation.set(-PI/2,b.yaw,0,'YXZ')
    }
    warning.material.opacity=.18+.28*clamp(b.age/S.netLead)
    warning.material.color.set(b.age>S.netLead*.7?0xf13718:0xffb12f)
    net.position.set(b.x+b.r*sin(yaw),max(.012,b.height-.008)+.29*(1-smooth(b.age,0,S.netLead)),b.z+b.r*cos(yaw))
    net.rotation.set(0,yaw+PI,0)
   }
  }
 }}
}
const stage6=makeSecondKitchen()
function flat(inner,color,opacity=1,front=false){
 let m=new T.Mesh(new T.RingGeometry(inner,1,48),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,depthTest:!front,side:T.DoubleSide}))
 m.rotation.x=-PI/2;m.visible=false;scene.add(m);return m
}
function mark(m,p,y,R){
 m.visible=true;m.position.set(p.x,y,p.z);m.scale.setScalar(R)
}
const landing=flat(.78,0xffda73,1,true),shade=flat(0,0x092834,.45),
arc=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xffed9b,dashSize:.057,gapSize:.024,depthTest:false,transparent:true}))
// The longest preview is a six-second shrimp flight, at most one point
// per simulation tick plus its launch point. Reuse both GPU buffers.
const arcLimit=2+Math.ceil(6/C.tick)
const positions=new T.BufferAttribute(new Float32Array(arcLimit*3),3).setUsage(T.DynamicDrawUsage)
const distances=new T.BufferAttribute(new Float32Array(arcLimit),1).setUsage(T.DynamicDrawUsage)
arc.geometry.setAttribute('position',positions)
arc.geometry.setAttribute('lineDistance',distances)
arc.frustumCulled=false
scene.add(arc)
function trail(points){
 let d=0
 for(let i=0;i<points.length;i++){
  const p=points[i]
  if(i)d+=p.distanceTo(points[i-1])
  positions.setXYZ(i,p.x,p.y,p.z)
  distances.setX(i,d)
 }
 positions.needsUpdate=distances.needsUpdate=true
 arc.geometry.setDrawRange(0,points.length)
}
function preview(){
 if(shrimpMode)return previewShrimp()
 for(let dot of bounces)dot.visible=false
 let p=fish
 arc.visible=landing.visible=p.load>=0
 if(arc.visible){
  let line=p.trace(),last=line.at(-1)
  trail(line)
  mark(landing,last,last.y,.116);landing.renderOrder=arc.renderOrder=5
 }
 mark(shade,p,ground(p)+.014,.053);shade.visible=!holder&&state!=='menu';shade.scale.y=.136;shade.material.opacity=.46;shade.rotation.set(-PI/2,p.mesh.rotation.y,0,'YXZ')
}
// 掌心为局部原点，尺寸以毫米标注。沿指节中心线扫出轮廓，整只手只绘制一次。
function articulatedHand(s,skin){
 const hand=new T.Group(),geo=new T.BufferGeometry(),faces=[],rgb=[],points=[],
  base=new T.Color(skin),
  mesh=new T.Mesh(geo,paintActor)
 mesh.castShadow=mesh.receiveShadow=true
 mesh.scale.set(s*.001,.001,.001)
 hand.add(mesh)
 let last=-1,index=0,attr,handle=0
 const vertex=(p,c=base,b=1)=>{
  if(handle){
   // Curl fingertips around a 4 cm shaft, as distinct from the much broader
   // hold used to lift a fish. The palm, wrist seam and upper digits stay fixed.
   const a=smooth(-p.y,9,117)*handle
   p.z*=1-.28*handle-.19*a
   p.y+=max(0,-p.y-25)*.51*handle
  }
  if(!attr){points.push(p.x,p.y,p.z);rgb.push(c.r*b,c.g*b,c.b*b)}
  else attr.setXYZ(index,p.x,p.y,p.z)
  return index++
 }
 // 指根并成一个掌面，错开四根手指的轮廓和收拢时刻。
 function loft(rows,N,thumb=false){
  const start=index
  for(let i=0;i<rows.length;i++){
   let [p,r,h=r]=rows[i],dir=rows[min(i+1,rows.length-1)][0].clone().sub(rows[max(i-1,0)][0]).normalize(),
   up=dir.clone().cross(thumb?V(-1,0,-.58):V(1,0,0)).normalize(),side=up.clone().cross(dir),
   at=(x,y)=>p.clone().addScaledVector(side,r*x).addScaledVector(up,h*y)
   for(let j=0;j<N;j++){
    let a=2*PI*j/N,flat=x=>Math.sign(x)*abs(x)**.61
    let f=vertex(r/h>1.8?at(flat(cos(a)),flat(sin(a))):at(cos(a),sin(a)))
    if(!attr&&i){
     let k=start+N*i+(j+1)%N
     faces.push(f-N,k-N,f,k-N,k,f)
    }
   }
  }
 }
 hand.pose=(curl=0,tool=false)=>{
  let c=clamp(curl),wrap=tool?smooth(c,.2,.78):0
  if(c===last&&wrap===handle)return
  index=0;last=c;handle=wrap
  loft([[-83,0,0],[-75,33,28],[-62,43,31],[-35,51,30],[-9,59,30],[18,60,27],[39,56,21],[52,48,14],[57,0,0]]
   .map(([z,w,h])=>[V(0,2,z),w,h]),12)
  for(let n=0;n<4;n++){
   const q=smooth(c,.036*n,.84+.049*n),x=[-42,-13,15,41][n],w=[.89,.92,.866,.751][n]
   const rows=[[16,0,14,0,1],[31,-1,32,-5,20],[49,-2,48,-18,19],
    [69,-5,55,-46,17.5],[89,-8,53,-69,17],[111,-12,49,-94,16.5],
    [128,-16,44,-112,16],[143,-20,34,-130,15],[152,-22,17,-143,14],
    [158,-24,-1,-147,12],[163,-25,-15,-145,0]]
   loft(rows.map(([a,b,z,y,r],i)=>{
    let t=i/(rows.length-1),f=smooth(t,.31,1),k=q-.43*f*q*(1-q)
    const knuckle=sin(PI*t)*k*(1-handle)
    return [V(x+(n-1.5)*9*(1-q)*t+(1.5-n)*6*f*k+knuckle*8,mix(b,y+[1,-3,2,14][n]*f,k),
     mix(a-[4,0,8,27][n]*t,z+[2,-3,6,22][n]*f,k)+.195*t*a*sin(k*PI)),r*w,r*.94]
   }),12)
  }
  // 拇指先外展，再从手腕一侧对握。
  let a=smooth(c,.03,.96),b=smooth(c,.21,1)
  loft([[-26,0,-44,-28,1,-42,0],[-44,0,-26,-44,-4,-39,26],[-64,-4,-12,-51,-18,-46,23],
   [-82,-7,0,-51,-40,-54,19],[-90,-10,8,-47,-51,-55,20],[-98,-13,18,-41,-66,-54,18],
   [-108,-16,32,-29,-84,-54,17],[-114,-19,42,-21,-99,-53,18],[-117,-20,51,-13,-110,-50,16],
   [-119,-23,61,-5,-121,-45,16],[-119,-25,69,3,-131,-38,15],[-118,-26,75,9,-138,-29,11],[-116,-27,79,12,-142,-23,0]]
   .map(([x,y,z,X,Y,Z,r],i)=>[V(mix(x,X,b)-19*sin(a*PI)*i/12,mix(y,Y,b*b)+21*sin(a*PI)*i/12,
    mix(z,Z,a)-(22*sin(a*PI)+31*sin(b*b*PI))*i/12),r,r*.9]),9,true)
  if(!attr){
   attr=new T.Float32BufferAttribute(points,3).setUsage(T.DynamicDrawUsage)
   geo.setAttribute('position',attr);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   geo.setIndex(faces);geo.boundingSphere=new T.Sphere(V(),230)
  }
  attr.needsUpdate=true;geo.computeVertexNormals()
 }
 hand.pose(0);return hand
}
let grip=null
// 抓捕只设一个局部握点。鱼的中段、掌心和手腕共用同一坐标系。
function bindFish(j){
 const p=fish,a=j.attack,F=dir(j.yaw),low=!!a.low
 const posed=shrimpMode?{yaw:p.yaw,roll:0}:boardPose(p,j)
 const center=V(p.x,p.y+.036,p.z),out=center.clone()
 if(low){
  out.set(a.edge.x-F.x*.295,.092,a.edge.z-F.z*.295)
 }else{
  let dx=F.z*.15,dz=-F.x*.15
  let v=pt(j.x+F.x*.506+dx,j.z+F.z*.506+dz)
  if(p.y>.6||!fences.some(q=>hit(p,v,q,.086)<=1)){
   out.x=clamp(v.x,.19,X-.19);out.z=clamp(v.z,.19,Z-.19)
  }
 }
 grip={age:0,impulse:0,start:center,out,top:max(C.heldHeight,p.y+.355),low,origin:p.y,angle:posed.yaw,roll:posed.roll,
   offset:0,vel:0,rot:new T.Quaternion(),arm:0,wave:0,center:center.clone(),focus:center.clone(),curl:0,rise:0,retreat:0}
 Object.assign(p,{load:-1,v:0,vy:0,stun:0,air:false,wait:0,idle:0})
 for(let b of chefs)if(b!==j&&b.attack){b.lastPalm=b.attack;b.attack=null;b.lock=C.retry;b.retract=.32}
 holdTick(0)
}
function holdTick(dt){
 let g=grip,j=holder,p=fish,t=g.age+=dt,low=g.low,dir0=dir(j.yaw)
 g.impulse*=Math.exp(-dt*8)
 const pulled=low?smooth(t,C.gripClose,C.gripClose+C.pullTime):0
 g.rise=smooth(t-low*C.pullTime,C.gripClose,C.gripClose+C.liftTime)
 g.curl=smooth(t,0,C.gripClose)
 g.wave=t*PI*2*C.wriggleHz+.46*sin(8*t)
 // 尾扇先抽动，手腕跟着回弹，肩膀和另一只手再闪开。两次惊跳之间留出停顿。
 const beat=t-low*C.pullTime
 const jolt=(delay,hold)=>{
  const z=(beat-.368-delay)%.924
  return smooth(z,0,.115)*(1-smooth(z,hold,hold+.237))
 }
 g.strain=.175+.825*max(jolt(0,.232),clamp(g.impulse))
 g.recoil=jolt(.097,.266)*g.rise
 g.flinch=jolt(.18,.304)*g.rise
 g.peek=jolt(.241,.293)*g.rise
 // 第一次摊掌，第二次被尾扇甩到胡须、缩脖护帽，最后试图用空手托住鱼尾。
 g.sprayAge=beat-1.353
 g.duck=shrimpMode?0:smooth(g.sprayAge,.148,.356)*(1-smooth(g.sprayAge,.417,.729))
 g.cup=shrimpMode?0:smooth(beat,2.12,2.429)*(1-smooth(beat,2.685,2.94))
 if(!shrimpMode&&beat>1.19){g.flinch*=.176;g.peek*=.172}
 // 鱼尾的冲量喂给有惯性的腕部，连续按键会放大反冲
 let force=(sin(g.wave)+.45*sin(g.wave*.54))*(1+g.impulse*.61)*g.strain
 g.vel+=(force*46-735*g.offset-28*g.vel)*dt
 g.offset=clamp(g.offset+g.vel*dt,-.112,.112)
 g.arm=C.wristSwing/.054*g.offset*g.curl*(.22+.78*g.rise)
 let lean=g.arm,gain=g.curl*(.13+.87*g.rise)*g.strain
 g.center.lerpVectors(g.start,g.out,low?pulled:g.rise)
 g.retreat=low?smooth(pulled,0,1)*.338:0
 if(low)g.center.addScaledVector(V(dir0.z,0,-dir0.x),.113*g.rise)
 let base=low?mix(g.origin,0,smooth(t,0,C.gripClose)):g.origin
 g.center.y=mix(base+.036+.058*smooth(t,0,C.gripClose*.72),g.top,g.rise)
 g.center.y+=.033*abs(sin(g.roll))*(1-smooth(g.curl,0,.81))
 g.focus.copy(g.center)
 g.center.addScaledVector(V(dir0.z,0,-dir0.x),lean)
 g.center.y+=gain*(.023*sin(g.wave*.54)-.013*sin(g.wave))
 if(shrimpMode&&!low){
  let hit=shrimpRoom.body(g.center.x,g.center.y-.044,g.center.z)
  if(hit){
   const up=(hit.top??hit[4])+.05
   if(up<min(H-.18,g.top+.25)){g.center.y=max(g.center.y,up);g.focus.y=g.center.y}
   else{g.center.x=g.focus.x=g.start.x;g.center.z=g.focus.z=g.start.z}
  }
 }
 g.rot.setFromEuler(new T.Euler(-.384*g.rise+.112*gain*sin(g.wave),j.yaw+lean*1.93+.147*g.rise,
  -.081*g.rise+.074*gain*sin(g.wave-.7)+lean-.097*g.recoil,'YXZ'))
 // 鱼的物理坐标跟着手移动，挣脱从此处起跳
 p.x=g.center.x;p.z=g.center.z;p.y=max(base,g.center.y-.044)
}
function heldPose(hand){
 let g=grip,q=g.curl
 hand.position.copy(V(-.014*q,.081,0).applyQuaternion(g.rot).add(g.center))
 hand.quaternion.copy(g.rot);hand.pose(q)
 let m=fish.mesh
 if(shrimpMode){
  m.position.copy(V(.064*q,.003,.04*q).applyQuaternion(g.rot).add(g.center))
  m.quaternion.copy(g.rot);m.rotateY(-PI*.63)
  m.animate(time,fish.heat,.16,false,false,.82+g.impulse*.18);return
 }
 m.position.copy(g.center)
 m.quaternion.copy(g.rot).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),PI/2))
 if(q<1)m.quaternion.slerp(new T.Quaternion().setFromAxisAngle(V(0,1,0),g.angle),1-smooth(q,0,.71))
 m.pose(time,0,.86,fish.wet/C.max,mix(g.roll,1.43+.053*sin(g.wave),q),1,g.wave,.18+.82*g.rise*g.strain)
}
// 在随机方向中优先选能落到地面、避开厨师和台面器皿的一条弧线。
function escapeYaw(){
 let obstacles=chefs.map(j=>{
  let v=dir(j.yaw),pull=j.release?.retreat||0
  let x=j.x-v.x*pull,z=j.z-v.z*pull
  return [x-.32,x+.32,z-.32,z+.32]
 })
 let start=Math.random()*PI*2,best=start,score=-Infinity
 for(let i=0;i<12;i++){
  let yaw=start+i*2.39996,p=Object.assign(Object.create(Fish.prototype),fish,{yaw})
  p.jump(0,true)
  for(let n=0;n<2/C.tick;n++)if(p.move(C.tick))break
  let d=dist(fish,p),clear=chefs.every((j,k)=>dist(p,j)>.33&&hit(fish,p,obstacles[k])>1)
  if(clear&&p.y<.03&&d>.75)return yaw
  let value=min(d,1)-p.y+(clear?1.6:0)
  if(value>score){score=value;best=yaw}
 }
 return best
}
function dropFish(j){
 j.release={p:grip.center.clone(),q:grip.rot.clone(),prone:grip.low?1-grip.rise:0,retreat:grip.retreat,
  rise:grip.rise,flinch:grip.flinch,peek:grip.peek}
 j.daze=C.daze;j.attack=null;j.retract=min(C.daze,C.crawlRise);j.lock=C.retry
}
function lowPoint(q,p,side){
 let i=side<2?0:2,k=i?'z':'x',o=i?'x':'z'
 return {[k]:q[side],[o]:clamp(p[o],q[2-i]+.183,q[3-i]-.183)}
}
function approach(j,q,p){
 let best=null
 for(let side=0;side<4;side++){
  let edge=lowPoint(q,p,side),depth=dist(edge,p)
  if(depth>C.crawlReach)continue
  let yaw=[PI/2,-PI/2,0,PI][side],v=dir(yaw)
  for(let off of [.478,.392,.34]){
   let pos=pt(edge.x-v.x*off,edge.z-v.z*off)
   if(fences.some(b=>inside(pos,b,.198)||b!==q&&hit(pos,edge,b,.09)<=1))continue
   let score=dist(j,pos)+depth*.86+(.478-off)*1.3
   if(!best||score<best.score)best={pos,score,yaw,edge,side}
   break
  }
 }
 return best
}
// 视线和导航共用线段裁剪
function hit(p,t,q,pad=0){
 let lo=0,hi=1
 for(let i=0;i<4;i+=2){
  let k=i?'z':'x',s=p[k],v=t[k]-s||1e-9,u=(q[i]-pad-s)/v,w=(q[i+1]+pad-s)/v
  lo=max(lo,min(u,w));hi=min(hi,max(u,w))
 }
 return lo<=hi?lo:2
}
const fences=[...blocks,sink,island,cart,[B[0]-B[2],B[0]+B[2],B[1]-B[2],B[1]+B[2],B[3]]],
home=pt(spawn.x,d+.41),spice=pt(G.rack[1]+.35,G.rack[2]+.22),path=C.path.map(([x,z])=>pt(x*sx,z*sz))
function route(p,t){
 const ok=(o,v)=>!fences.some(q=>hit(o,v,q,.19)<=1)
 if(ok(p,t))return t
 let seen=new Set(),open=[{p,cost:0}],best=p,score=Infinity
 while(open.length){
  open.sort((a,b)=>b.cost-a.cost)
  let {p:u,cost,first}=open.pop(),id=Math.round(u.x*5)+Math.round(u.z*5)*1000
  if(seen.has(id))continue
  seen.add(id)
  let D=dist(u,t)
  if(D<score){best=first||u;score=D}
  if(ok(u,t))return first||t
  if(D<.25||seen.size>1400)break
  for(let [x,z] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   let v=pt(u.x+x*.2,u.z+z*.2)
   if(v.x>.2&&v.z>.2&&v.x<X-.2&&v.z<Z-.2&&ok(u,v))open.push({p:v,cost:cost-D+dist(v,t)+dist(v,u),first:first||v})
  }
 }
 return best
}
// 厨师用封闭的截面建模。服装纸样以毫米标注，每个关节一批顶点。
function pattern(rows,color,N=12){
 let bins={}
 function point(i,j){
  let [y,x,r=x,z=0]=rows[i],a=j*2*PI/N
  return [x*sin(a),y,z+r*cos(a)]
 }
 for(let i=1;i<rows.length;i++)for(let j=0;j<N;j++){
  let c=typeof color==='function'?color(i,j):color,p=point(i-1,j),q=point(i-1,j+1),f=point(i,j),g=point(i,j+1)
  ;(bins[c]??=[]).push(...p,...q,...f,...q,...g,...f)
 }
 for(let [c,p] of Object.entries(bins)){
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.scale(.001,.001,.001);g.computeVertexNormals();put(g,0,0,0,+c,0,0,0)
 }
}
function link(m,p,t){
 m.position.copy(p);m.scale.y=p.distanceTo(t)
 m.quaternion.setFromUnitVectors(V(0,1,0),t.clone().sub(p).normalize())
}
class Cook{
 constructor(id){
  this.id=id
  const makeHand=(s,skin)=>{let m=articulatedHand(s,skin);scene.add(m);return m}
  const white=0xfff9f2,fold=0xdddde0,dark=0x14242a,skin=id?0xc88663:0xe0936d,apron=id?0x235260:0x00615e,trim=id?0x102f42:0x003e40,
  k=C.height/1.8,w=id?.84:1,
  mesh=fn=>{let m=pieces(fn,clothing);m.scale.set(k*w,k,k*w);m.castShadow=m.receiveShadow=true;scene.add(m);return m}
  this.body=mesh(()=>{
   pattern([[-70,0],[-60,199,145],[74,209,175,9],[171,244,183,16],[213,234,173,21],[352,253,154,15],[412,213,130],[455,101,87],[458,0]],white)
   cyl(0,.478,0,.074,.086,.11,skin)
   cyl(0,.457,0,.104,.141,.069,white)
   cyl(0,.492,0,.105,.105,.009,trim)
   for(let y of [.203,.283,.363])for(let s of [-1,1])cyl(.078*s,y,y>.34?.16:.19,.014,.014,.018,trim,8,0,PI/2)
   pipe([[-.123,.096,.163],[-.127,.206,.175],[-.129,.39,.14],[-.067,.424,.116],[.036,.478,.102]],.006,trim)
   pipe([[-.068,.424,.115],[-.053,.494,.094]],.005,trim)
  })
  this.head=mesh(()=>{
   ell(0,.605,0,.106,.123,.104,0x392b28)
   for(let s of [-1,1])ell(.097*s,.572,.019,.021,.034,.024,skin)
   pattern([[477,0,0,68],[489,42,48,58],[530,77,82,36],[627,101,99,22],[682,91,85,21],[690,0]],skin,10)
   cyl(0,.684,.008,.119,.111,.098,white,16)
   if(id){
    // 高帽师傅把头发束在帽后。两人的轮廓从背后也能辨认。
    ell(0,.574,-.105,.078,.068,.065,0x392b28)
    cyl(0,.645,.008,.117,.114,.015,apron,16)
    cyl(0,.8,.008,.115,.118,.171,white,18)
    cyl(0,.868,.008,.12,.124,.032,white,18)
   }else{
    for(let s of [-1,1]){
     put(new T.SphereGeometry(1,12,7).scale(.039,.018,.017),s*.031,.544,.115,0x34292a,s*.23,-s*.29)
    }
    pattern([[700,89],[754,163],[818,171],[878,112],[900,42],[902,0]],white,10)
    for(let i=0;i<5;i++)ell(.106*sin(i*PI*.4),.795,.106*cos(i*PI*.4),.093,.099,.094,white)
   }
  })
  this.skirt=mesh(()=>{
   pattern([[-270,0],[-270,273,199,29],[-120,243,186,21],[-14,232,181,7],[95,210,180,14],[99,0]],(i,j)=>j%4===1?trim:apron,16)
   pattern([[53,226,191,9],[58,239,202,11],[111,238,202,16],[114,210,174,16]],trim,16)
   for(let i=0;i<2;i++){
    let x=-.091+i*.047,y=-.056-i*.022,z=.228+i*.01
    box(x,y,z,.049,.301,.022,white,.12,0,-.2)
    for(let d of [.079,.105])box(x,y-d,z+.013+d*.2,.051,.012,.004,apron,.12,0,-.2)
    pipe([[-.2,.06,0],[-.29,.02,.03],[-.33+i*.04,-.16,.04],[-.391+i*.08,-.202,.015]],.022,apron)
   }
  })
  this.limbs=[-1,1].map(s=>{
   const leg=upper=>mesh(()=>{
    const r=upper?99:84
    pattern([[-65,0],[0,r],[125,r+5],[746,r+9],[944,r+7],[1030,r-6],[1080,0]],id?0x243643:0x252634)
    ell(0,upper?0:.98,0,.085,.142,.09,id?0x243643:0x252634)
   })
   return {s,calf:leg(false),thigh:leg(true),contact:flat(0,0x0a2531,.38),shoe:mesh(()=>{
    pattern([[6,0],[9,74,150],[32,82,152],[57,79,146],[80,71,136],[128,64,88,-42],[151,67,74,-51],[140,0]],i=>i<=2?0x10171c:i===3?0x36454b:i===6?0x475255:0x1c2b31,16)
    cyl(0,.006,0,.076,.076,.012,0x10171c,12)
   }),
   sleeve:mesh(()=>{
    pattern([[-190,0],[-115,96],[126,119],[350,112],[548,99],[698,108],[724,107],[888,99],[892,0]],i=>i===7?fold:white,10)
    cyl(0,.747,0,.111,.112,.036,white,10)
   }),
   arm:mesh(()=>{
    ell(0,0,0,.079,.24,.079,skin)
    pattern([[-106,0],[5,79],[230,75],[693,49],[961,42],[1060,0]],skin,9)
   }),
   hand:makeHand(s,skin)}
  })
  this.foot=flat(0,0x062437,.54);this.shadow=flat(0,0x071729);this.ring=flat(.961,0xff4b25)
  this.ring.renderOrder=6
  this.reset()
 }
 reset(){
  Object.assign(this,this.id?path[0]:home,{yaw:this.id?PI/2:PI,mode:0,trip:0,index:1,wait:0,lock:0,react:0,next:null,step:null,attack:null,lastPalm:null,retract:0,release:null,poseLow:0,lost:0,scan:0,nav:0,side:0,daze:0})
  this.lure=null;this.poseStamp=null
  this.limbs.forEach(l=>{l.pos=this.shoePos(l.s,0);l.pole=null})
 }
 shoePos(s,w){
  let {x,z}=dir(this.yaw);return pt(this.x+s*.112*z+w*x,this.z-s*.112*x+w*z)
 }
 suspect(p){
  if(this.mode===2||this.daze)return
  if(!this.mode)sound('mutter',.5,this)
  this.mode=1;this.target=pt(p.x,p.z);this.scan=this.nav=0
 }
 hunt(){
  if(this.mode!==2){
   this.mode=2;sound('alert');chefs[1-this.id].suspect(fish);this.nav=0
  }
  this.lost=0;this.target=pt(fish.x,fish.z)
 }
 see(){
  if(shrimpMode&&(run6.phase!=='free'||run6.grace>0||fish.lift||run6.flood||fish.y>=S.safeHeight||dist(this,fish)>S.sight||!fish.crawling&&!fish.air))return false
  if(hidden(fish)||holder||dist(this,fish)>C.sight||abs(diff(angle(this,fish)-this.yaw))>C.view*PI/360)return false
  return !fences.some(q=>{
   let t=hit(fish,this,q)
   return t<=1&&!inside(fish,q)&&mix(fish.y+.047,C.height*.86,t)<q[4]
  })
 }
 strike(back=false){
  if(this.lock||this.attack||holder||hidden(fish))return
  this.attack={t:0,back,x:fish.x,z:fish.z,y:shrimpMode?shrimpRoom.floor(fish):ground(fish),duration:C.wind,follow:C.track,limit:C.catch}
  teach('shadow','圆影收紧前跳开，红圈锁定后就不会再追你。',true)
 }
inspect(q,dt){
  if(shrimpMode&&(dist(this,fish)>S.sight||!fish.crawling&&!fish.air))return false
  let D=dist(this,fish)
  if(!this.mode&&(fish.dead||D>C.crawlSense||abs(diff(angle(this,fish)-this.yaw))>1.55))return false
  if(this.mode===1&&D>C.crawlSense&&dist(this.target,fish)>1.4)return false
  if(!this.mode&&fences.some(b=>b!==q&&hit(this,fish,b)<=1))return false
  let other=chefs[1-this.id]
  if(other.attack?.low||this.lock)return false
  let candidate=approach(this,q,fish)
  if(!candidate)return false
  if(this.mode!==2)this.hunt()
  let {pos,yaw,edge,side}=candidate
  this.lost=0;this.target=pt(fish.x,fish.z)
  if(dist(this,pos)>.055){
   this.walk(pos,dt,C.chase);return true
  }
  if(this.step)return true
  this.yaw=yaw
  this.attack={low:true,table:q,edge,side,t:0,x:fish.x,z:fish.z,y:0,duration:C.crawlTime,follow:C.crawlTrack,limit:C.crawlCatch}
  this.nav=0
  teach('reach','手影变红后落点锁定。横着跳出圈，别堵在桌腿旁。',true)
  sound('mutter',.68,this);sound('reach',1,this)
  return true
 }
 palm(dt){
  let a=this.attack
  if(a.t<a.follow){
   if(a.low){
    if(cover(fish)===a.table){
     let edge=lowPoint(a.table,fish,a.side),f=dir(this.yaw)
     let left=clamp((edge.x-a.edge.x)*f.z-(edge.z-a.edge.z)*f.x,-.32,.32)
     let depth=clamp((fish.x-a.edge.x)*f.x+(fish.z-a.edge.z)*f.z,.018,C.crawlReach)
     a.x=a.edge.x+f.x*depth+f.z*left;a.z=a.edge.z+f.z*depth-f.x*left
    }
   }else if(!hidden(fish)){
    a.x=fish.x;a.z=fish.z;a.y=shrimpMode?shrimpRoom.floor(fish):ground(fish)
   }
  }
  if(!a.low&&a.t<a.follow&&dist(a,this)>.09){
   this.yaw+=diff(angle(this,a)-this.yaw)*min(1,dt*9)
  }
  if(a.t<a.follow&&a.t+dt>=a.follow)sound('lock')
  a.t+=dt
  if(a.t>=a.duration&&!a.hit){
   a.hit=true;sound('slam',volume(dist(this,fish)),this)
   const available=a.low?cover(fish)===a.table:!hidden(fish)
   if(!holder&&available&&dist(a,fish)<=a.limit&&(!shrimpMode||fish.y<S.safeHeight&&abs(fish.y-a.y)<S.handReach)){
    if(a.back&&onTable(fish)&&fish.dead){
     let wet=fish.wet;fish.reset();fish.wet=wet;fish.idle=C.still;tell('已重新摆盘',1.6);sound('plate')
    }else grab(this)
   }
  }
  if(a.t>=a.duration+C.stay){
   this.lastPalm=a;this.attack=null;this.lock=C.retry;this.retract=a.low?C.crawlRise:.28
  }
 }
 walk(t,dt,speed){
  if(!t)return
  this.nav-=dt
  if(this.nav<=0||!this.next||dist(this,this.next)<.028){
   this.next=route(this,t);this.nav=this.next===this?.45:.15
  }
  let D=dist(this,this.next)
  if(D<.001)return
  this.yaw=angle(this,this.next)
  let m=min(D,speed*dt),v=dir(this.yaw)
  this.x+=v.x*m;this.z+=v.z*m
  if(!this.step){
   this.side=1-this.side
   let l=this.limbs[this.side],p=this.shoePos(l.s,min(dist(this,t),speed*C.step))
   this.step={...p,t:0,l,from:l.pos}
  }
 }
 update(dt){
  let s=this.step,D=dist(this,fish)
  if(s){
   s.t+=dt
   if(s.t>=C.step){
    s.l.pos=pt(s.x,s.z);this.step=null;sound('foot',volume(D),this);shake=max(shake,.015*volume(D))
    if(!holder&&fish.y<.095&&!under(fish)&&dist(s,fish)<C.sole){
     fish.stun=C.stun;fish.load=-1;if(!shrimpMode)fish.wet-=C.damage
    }
   }
  }
  this.lock=max(0,this.lock-dt);this.retract=max(0,this.retract-dt)
  if(shrimpMode&&!holder&&run6.slip){
   if(this.id)catchFall(this,dt)
   return
  }
  if(shrimpMode&&!holder&&fish.y>=S.safeHeight){
   if(this.attack){this.lastPalm=this.attack;this.attack=null;this.lock=C.retry;this.retract=.28}
   if(this.mode)this.mode=this.lost=this.scan=this.nav=0
  }
  if(this.daze>0){this.daze-=dt;return}
  if(this.attack){if(holder!==this)this.palm(dt);return}
  if(holder)return
  if(this.lure&&!this.soaked&&!this.dodge){
   const e=this.lure
   if(time-e.at<.139)return
   if(time-e.at<3.117){
    this.yaw+=clamp(diff(angle(this,e)-this.yaw),-4.61*dt,4.61*dt)
    return
   }
   this.lure=null
   for(const l of this.limbs)l.pos=this.shoePos(l.s,0)
   this.mode=0;this.suspect(e)
  }
  if(this.react>0){
   this.react-=dt
   if(this.dodge){
    const r=this.dodge,slide=smooth(time-r.start,.246,.553)
    this.x=r.x+slide*r.dx;this.z=r.z+slide*r.dz
    if(this.react<=0){
     for(const l of this.limbs)l.pos=this.shoePos(l.s,0)
     this.dodge=null
    }
   }
   if(this.soaked){
    const v=dir(this.yaw),r=this.soaked,back=wipePose(time-r.start).back*r.retreat
    this.x=r.x-v.x*back;this.z=r.z-v.z*back
    if(this.react<=0){
     for(const l of this.limbs)l.pos=this.shoePos(l.s,0)
     this.soaked=null
    }
   }
   return
  }
  if(this.retract>0)return
  if(shrimpMode&&this.id&&!run6.flood&&inPipe(fish)&&!run6.crossed){
   const stoveFront=pt(HEAD.x+.94,2.14)
   if(dist(this,stoveFront)>.05)this.walk(stoveFront,dt,C.walk)
   else this.yaw=angle(this,WOK)
   return
  }
  let table=cover(fish)
  if(table&&this.inspect(table,dt))return
  let seen=this.see()
  if(seen&&(this.mode===2||!fish.dead||this.mode===1&&D<C.near))this.hunt()
  let target
  if(this.mode===2){
   if(!seen){
    this.lost+=dt
    if(this.lost>=C.lost){
     this.mode=0;this.suspect(this.target);return
    }
   }
   if(shrimpMode&&this.id&&seen&&D<=S.netRange&&netZone(fish)){beginNet(this);return}
   if(seen&&D<=C.reach){this.strike();return}
   target=this.target
   if(!seen&&(dist(this,target)<.27||this.next===this&&this.nav>0)){this.yaw=angle(this,fish);return}
  }else if(this.mode===1){
   target=this.target
   if(this.scan||dist(this,target)<.48||this.nav>0&&this.next===this){
    if(!this.scan)this.base=this.yaw
    this.scan+=dt;this.yaw=this.base+sin(this.scan/C.look*PI*2)*2.4
    if(this.scan>=C.look){this.mode=this.scan=this.nav=0}
    return
   }
  }else if(this.id){
   target=path[this.index]
   if(dist(this,target)<.04){this.index=(this.index+1)%path.length;this.nav=0}
  }else{
   if(this.trip===1){
    if((this.wait-=dt)>0)return
    this.trip=2;this.nav=0
   }
   target=this.trip===2?spice:home
   if(dist(this,target)<.04){
    if(this.trip===2){this.trip=3;this.wait=C.visit;this.yaw=-PI/2}
    else{
     this.yaw=PI
     if(this.trip===4){
      this.trip=0
      if(shrimpMode){if(this.see())this.hunt();return}
      if(!onTable(fish)||hidden(fish))this.suspect(spawn)
      else if(!fish.dead)this.hunt()
      else if(this.see())this.strike(true)
     }
    }
    return
   }
   if(this.trip===3){
    if((this.wait-=dt)>0)return
    this.trip=4;this.nav=0
   }
  }
  this.walk(target,dt,this.mode===2?C.chase:C.walk)
 }
draw(){
  let {x,z,yaw,attack:a,step:s}=this,k=C.height/1.8,w=this.id?.84:1
  const afterToss=this.id&&shrimpMode?wokRelease():0
  if(afterToss){
   x=mix(x,COOK.x,afterToss);z=mix(z,COOK.z,afterToss)
   yaw+=diff(angle(COOK,WOK)-yaw)*afterToss
  }
  const elapsed=this.poseStamp===null||state==='menu'?1:max(0,time-this.poseStamp)
  // 寻路会在过角时瞬间改向，肩髋留出转身的时间。
  if(this.poseStamp!==null&&elapsed<.27)yaw=this.poseYaw+clamp(diff(yaw-this.poseYaw),-12*elapsed,12*elapsed)
  this.poseYaw=yaw;this.poseStamp=time
  const v=dir(yaw)
  if(a)this.lastPalm=a
  const wet=this.soaked,rinse=wet?wipePose(time-wet.start):null
  let holding=holder===this,g=holding?grip:null,p=a||this.lastPalm
  let recoil=!a&&this.retract?clamp(this.retract/(this.release?min(C.daze,C.crawlRise):p?.low?C.crawlRise:.28)):0
  let u=a?clamp(a.t/(a.duration||C.wind)):0
  const low=!!p?.low,prone=low?(holding?1-g.rise:wet?smooth(wet.u,0,.49)*rinse.reach:a?smooth(u,0,.49):this.release?this.release.prone*recoil:smooth(recoil,0,.68)):0
  const swing=a&&!low&&!holding?smooth(u,.35,.988):0
  let reach=holding?1:wet?(low?wet.u**2:smooth(wet.u,.35,.988))*rinse.reach:a?low?u*u:swing:recoil,sink=reach*clamp(1-(holding?g.focus.y:p?.y||0)/(.89*k)),
  phase=s?s.t/C.step:0,bob=sin(phase*PI)*(1-afterToss),sway=s?bob*s.l.s*.86:0,
  daze=this.daze>0?sin(time*18)*.09:0,feedback=g?g.arm:0,
  tilt=.042+sink*.96+reach*.23+(this.mode===2?.115:0)+daze,
  pivot=V(x,.9*k,z).addScaledVector(V(v.x,0,v.z),sink*.034*k)
  pivot.y+=k*(.006*sin(time*3)+.024*bob-.419*sink-.035*reach)
  // 远处的扑空要跨出髋部。手先停在半空，膝和肩先于掌心下沉。
  const chasePoint=g?.focus||this.release?.p||p
  let lunge=0,peek=0
  if(chasePoint&&!low&&reach){
   const d=dist(this,chasePoint)
   lunge=clamp(d-.79*k,0,.43*k)*reach
   if(lunge){
    const along=lunge/d
    pivot.x+=(chasePoint.x-x)*along-.34*lunge*v.z
    pivot.z+=(chasePoint.z-z)*along+.34*lunge*v.x
    pivot.y-=.096*lunge
   }
  }
  const recover=this.release?smooth(recoil,.34,1):0
  const flinch=g?.flinch||this.release?.flinch*recover||0
  if(holding||recover){
   peek=holding?g.rise:this.release.rise*recover
   tilt-=.167*peek+.138*flinch
   pivot.y+=.044*peek+.031*flinch
  }else if(a?.hit){
   const wait=a.t-a.duration
   peek=smooth(wait,.09,.26)*(1-smooth(wait,.33,C.stay))
   tilt-=.079*peek
  }
  if(wet){
   tilt+=-.342*rinse.shock+.117*rinse.wipe
   pivot.y+=.043*rinse.shock-.06*rinse.wipe
   sway+=.76*rinse.shock-.58*rinse.wipe
  }
  if(g?.duck){
   pivot.y-=.069*g.duck
   tilt+=.144*g.duck;sway-=1.26*g.duck
  }
  if(shrimpMode&&run6.flood&&state!=='menu'){
   tilt+=.28*sin(time*5.1+this.id);sway+=2.4*cos(time*4.8)
  }
  if(shrimpMode&&this.id&&run6.net) {
   let amount=clamp(1.1-stage6.net.position.y)*.76
   pivot.y-=amount*.45;tilt+=amount*1.16
  }
  if(prone){
   let back=p.table===cart?.292:.214
   pivot.lerp(V(x-v.x*back,.246*k,z-v.z*back),prone)
  }
  // 收肘时髋部后移，给挣扎中的鱼留出与胸口的间距
  let withdraw=g?g.retreat:this.release?recoil*this.release.retreat:0
  pivot.addScaledVector(V(v.x,0,v.z),-withdraw)
  if(shrimpMode&&this.id&&(preToss()||afterToss)&&state!=='menu'){
   // Pick the near lip of the bowl up with a lean from the hips. The fingers
   // close before it leaves the counter, then ease off after setting it down.
   const lean=pourWeight()
   tilt+=lean*.277
   pivot.x-=lean*.047;pivot.z-=lean*.058;pivot.y-=lean*.031
   if(run6.phase==='wok'||afterToss){
    const {wind,lift}=wokFrame(run6.clock-S.flipBeat+(afterToss?S.netGrace-run6.grace:0))
    tilt+=.119*wind-.14*lift
    pivot.y+=.037*lift-.047*wind;pivot.z+=.053*lift-.038*wind
   }
  }
  const hearAt=this.lure&&!a&&!holding&&!recoil&&!wet&&!this.dodge?time-this.lure.at:-1
  const startledByDuck=smooth(hearAt,.309,.499)*(1-smooth(hearAt,.518,.794))
  const listen=smooth(hearAt,.552,1.032)*(1-smooth(hearAt,1.86,2.477))
  const crouch=listen*(this.lure?(.44+.56*smooth(dist(this,this.lure),.527,1.014)):0)
  if(hearAt>0){
    tilt+=.716*crouch-.227*startledByDuck
    pivot.y-=.231*crouch-.046*startledByDuck
    pivot.addScaledVector(V(v.x,0,v.z),-.112*crouch)
  }
  this.body.position.copy(pivot)
  this.body.rotation.set(mix(tilt,1.618,prone),yaw-.15*sway-.2*reach*(1-prone)+feedback*.95-.116*flinch,
    .05*sway-.12*reach*(1-prone)-feedback*.8+.16*flinch,'YXZ')
  this.skirt.position.copy(pivot);this.skirt.rotation.set(mix(-.27*sink,1.46,prone),yaw+.076*sway,.03*sway,'YXZ')
  if(peek)this.skirt.quaternion.slerp(this.body.quaternion,peek)
  this.head.quaternion.copy(this.body.quaternion)
  let neck=V(0,.486,0)
  this.head.position.copy(this.body.localToWorld(neck.clone()))
  const startled=g?.peek||this.release?.peek*recover||0
  this.head.rotateX(mix(.13+.12*(this.mode===2)-sink*.43+daze+.09*peek-.17*startled,-1.16,prone))
  this.head.rotateY(this.mode===1?.17*sin(time*3):daze-.31*prone+.32*peek)
  this.head.rotateZ((holding||recover?-.147:.24)*peek+.269*startled)
  if(g?.duck){
   this.head.rotateX(.279*g.duck);this.head.rotateY(.421*g.duck)
   this.head.rotateZ(-.37*g.duck)
  }
  if(wet){
   this.head.rotateX(-.37*rinse.shock+.136*rinse.wipe)
   this.head.rotateZ(.336*rinse.shock-.222*rinse.wipe)
   this.head.rotateY(-.47*rinse.shield+.295*rinse.sweep*rinse.wipe)
   this.head.rotateX(.267*rinse.settle)
   this.head.rotateY(.184*rinse.settle)
  }
  if(hearAt>0){
   this.head.rotateX(.241*listen-.07*crouch-.146*startledByDuck)
   this.head.rotateY(-.347*listen+.155*startledByDuck)
   this.head.rotateZ(.445*listen-.189*startledByDuck+.107*listen*sin(8*hearAt))
  }
  if(afterToss){
   const glance=smooth(S.netGrace-run6.grace,0,.269)*afterToss
   this.head.rotateX(-.92*glance);this.head.rotateY(-.86*glance)
  }
  this.head.position.sub(neck.multiplyScalar(k).applyQuaternion(this.head.quaternion))
  this.foot.visible=!!s
  if(s)mark(this.foot,s,.024,C.sole)
  const ghost=wet?1-smooth(time-wet.start,.066,.166):0
  this.shadow.visible=this.ring.visible=!!a&&!a.hit&&!holding||ghost>0
  if(this.shadow.visible){
   const hit=a||this.lastPalm,phase=wet?wet.u:u
   let R=mix(C.radius,hit.limit||C.catch,phase)
   mark(this.shadow,hit,hit.y+(shrimpMode?.003:.023),R);mark(this.ring,hit,hit.y+(shrimpMode?.004:.026),R)
   this.shadow.material.opacity=(.167+.439*phase)*(wet?ghost:1)
   this.ring.material.opacity=(.632+.32*smooth(phase,.335,.81))*(wet?ghost:1)
   this.ring.material.color.set(hit.t<hit.follow?0xffbd35:0xff4125)
  }
  const bend=(start,end,normal,len,arm)=>{
   let axis=end.clone().sub(start).normalize()
   normal.addScaledVector(axis,-axis.dot(normal)).normalize()
   if(arm){
    // 抬手护脸时，肩腕连线会越过肘部方向。沿上一帧的法向转过去，避免肘翻面。
    const pole=arm.pole
    if(pole&&elapsed<.19){
     pole.addScaledVector(axis,-axis.dot(pole)).normalize()
     if(pole.lengthSq()>.5){
      const theta=atan2(axis.dot(pole.clone().cross(normal)),pole.dot(normal))
      normal.copy(pole.applyAxisAngle(axis,clamp(theta,-14*elapsed,14*elapsed)))
     }
    }
    arm.pole=normal
   }
   return start.clone().lerp(end,.5).addScaledVector(normal,sqrt(max(.0009,(k*len)**2-start.distanceToSquared(end)*.25)))
  }
  for(let l of this.limbs){
   let side=l.s,dx=side*v.z,dz=-side*v.x,o=l.pos,t=s&&s.l===l?phase:0,
   stride=(1-cos(t*PI))*.5,up=sin(t*PI),shoe=l.shoe
   shoe.position.set(mix(o.x,s?s.x:o.x,stride),.103*k*up,mix(o.z,s?s.z:o.z,stride))
   if(afterToss)shoe.position.lerp(V(COOK.x+dx*.112,0,COOK.z+dz*.112),afterToss)
   if(wet){
    const start=side===1?.358:.573,step=smooth(time-wet.start,start,start+.252)
    shoe.position.lerp(V(x+dx*.112,0,z+dz*.112),step)
    shoe.position.y+=.085*sin(PI*step)
   }
   if(this.dodge){
    const step=smooth(time-this.dodge.start,side>0?.206:.463,side>0?.477:.72)
    shoe.position.lerp(V(x+dx*.112,0,z+dz*.112),step)
    shoe.position.y+=.061*sin(PI*step)
   }
   if(hearAt>0){
    const start=side===1?.23:.515
    const w=smooth(hearAt,start,start+.28)
    shoe.position.lerp(V(x+dx*.112,0,z+dz*.112),w)
    shoe.position.y+=.08*sin(PI*w)
   }
   if(prone){
    let foot=V(x-v.x*.96+dx*.212,.183,z-v.z*.96+dz*.212)
    let room=1
    for(let obstacle of fences)room=min(room,hit(this,foot,obstacle,.107))
    if(room<1){foot.lerpVectors(V(x,.42,z),foot.clone(),max(0,room-.07))}
    shoe.position.lerp(foot,prone)
   }
   shoe.position.addScaledVector(V(v.x,0,v.z),-withdraw*.67)
   shoe.rotation.set(.27*sin(t*PI*2)+1.21*prone,yaw+side*.12,0,'YXZ')
   const sole=l.contact
   sole.visible=shoe.position.y<.138
   sole.material.opacity=.47*clamp(1-shoe.position.y/.138)
   sole.rotation.set(-PI/2,yaw+side*.12,0,'YXZ')
   sole.position.set(shoe.position.x,.0022,shoe.position.z)
   sole.scale.set(.097*k*w,.173*k*w,1)
   let ankle=shoe.localToWorld(V(0,.119,-.046)),hip=this.skirt.localToWorld(V(side*.111,0,0)),
   knee=bend(ankle,hip,V(v.x+dx*(.31+sink),.04,v.z+dz*(.31+sink)),.409)
   if(prone)knee.lerp(V(pivot.x-.35*v.x+.226*dx,.112,pivot.z-.35*v.z+.226*dz),prone)
   link(l.calf,ankle,knee);link(l.thigh,knee,hip)
   let shoulder=this.body.localToWorld(V(.229*side,.35,0)),hand=l.hand.position,
   arm=.115+.234*side*sway-.31*reach+.042*sin(time*3+side),out=.324*w+.097*reach
   hand.set(x+(dx*out+v.x*arm)*k,(.766+.038*bob+.128*reach+.032*sin(time*3+side))*k,z+(dz*out+v.z*arm)*k)
   let pitch=1.17-abs(arm),turn=yaw-side*.31,curl=0
   if(side===1&&(a||holding||recoil)){
    if(holding)heldPose(l.hand)
    else if(this.release&&recoil){
     hand.lerp(this.release.p.clone().add(V(0,.11+.11*sin(recoil*PI),0)),recoil)
     l.hand.rotation.set(pitch,turn,0,'YXZ');l.hand.quaternion.slerp(this.release.q,recoil)
     curl=smooth(recoil,.72,1)
    }else if(low){
     let slide=a?smooth(u,.39,1):smooth(recoil,.68,1)
     let wrist=V(p.edge.x-.22*v.x+.168*dx,.112,p.edge.z-.22*v.z+.168*dz)
     wrist.lerp(V(p.x,.124,p.z),slide)
     wrist.y+=sin(PI*slide)*.029
     if(a&&!a.hit&&cover(fish)===a.table&&dist(a,fish)<a.limit+.06)
      wrist.y+=max(0,min((a.table===cart?C.cartGap:C.gap)-.044-wrist.y,fish.y))*smooth(slide,.5,1)
     hand.lerp(wrist,prone)
     l.hand.rotation.set(pitch*(1-prone),yaw-.17*(1-slide),0,'YXZ')
    }else{
     let weight=a?smooth(u,0,.275):recoil,startY=hand.y
     let y=p.y+.055
     if(!p.hit&&!hidden(fish))y+=max(0,fish.y+.117-y)*(1-smooth(dist(fish,p),p.limit||C.catch,(p.limit||C.catch)+.16))
     const extend=a?smooth(u,.296,.918):reach
     hand.lerp(V(p.x,y,p.z),extend)
     if(a){
      const lift=1.635*k+.052*k*sin(PI*smooth(u,.19,.565))
      const sweep=.19*k*weight*(1-smooth(u,.545,.94))
      hand.x+=dx*sweep;hand.z+=dz*sweep
      hand.y=mix(startY,mix(lift,y,smooth(u,.554,1)),weight)
      curl=.317*weight*(1-smooth(u,.49,.789))+.37*peek
     }
     pitch*=1-weight;turn=yaw+diff(atan2(hand.x-shoulder.x,hand.z-shoulder.z)-yaw)*weight*(1-.82*extend)
     l.hand.rotation.set(pitch,turn,0,'YXZ')
    }
   }else{
    if(prone)hand.lerp(V(x+.33*v.x+.32*dx,.051,z+.33*v.z+.32*dz),prone)
    if(flinch)hand.lerp(V(x+v.x*.223+dx*.374,1.158*k,z+v.z*.223+dz*.374),flinch)
    l.hand.rotation.set(mix(pitch*(1-prone),-1.226,flinch),turn-.44*flinch,.224*flinch,'YXZ')
    if(g?.duck){
     hand.lerp(this.head.localToWorld(V(-.177,.672,.104)),g.duck)
     const arc=sin(PI*g.duck)
     hand.x+=(.233*dx+.127*v.x)*arc
     hand.z+=(.233*dz+.127*v.z)*arc
     l.hand.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-1.26,yaw+.72,-.576,'YXZ')),g.duck)
     curl=.318*g.duck
    }
    if(g?.cup){
     hand.lerp(V(-.151,-.135,-.026).applyQuaternion(g.rot).add(g.center),g.cup)
     const catchTail=g.rot.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(0,.37,PI,'YXZ')))
     l.hand.quaternion.slerp(catchTail,g.cup)
     curl=.21*g.cup
    }
   }
   if(wet){
    const {reach,shock,shield,wipe,sweep}=rinse
    const saved=wet.hands[side>0?1:0]
    hand.lerp(saved.p,reach)
    l.hand.quaternion.slerp(saved.q,reach)
    if(side>0&&!low){
     const age=time-wet.start
     const dip=smooth(age,0,.126)*(1-smooth(age,.126,.239))
     const dodge=smooth(age,.096,.267)*(1-smooth(age,.336,.544))
     hand.y-=min(.083,max(0,hand.y-this.lastPalm.y-.119))*dip
     hand.x+=dx*.226*dodge;hand.z+=dz*.226*dodge
     hand.y+=.087*dodge
    }
    const open=side<0?shield:shock
    if(open){
     const outer=shoulder.clone().add(V(dx*.263+v.x*.26,.071,dz*.263+v.z*.26))
     hand.lerp(outer,open)
     l.hand.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-1.326,yaw-side*.39,.461*side,'YXZ')),open)
    }
    if(side>0&&wipe){
     const cheek=this.head.localToWorld(V(.014+.201*sweep,.598-.052*sweep,.173))
     hand.lerp(cheek,wipe)
     l.hand.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-.011,yaw-1.81,1.47,'YXZ')),wipe)
     curl=.157*wipe
    }
   }
   let mount=hand6(this,side)
   if(mount){
    const alpha=side>0&&preToss()?pourWeight():afterToss?1-smooth(S.netGrace-run6.grace,.082,.319):1
    hand.lerp(mount.point,alpha)
    l.hand.quaternion.slerp(mount.rotation,alpha)
    curl=.994*smooth(alpha,.47,.974)
   }
   if(shrimpMode&&run6.flood&&state!=='menu'){
    // Short steps and flailing arms, without lengthening the forearm.
    hand.copy(shoulder).add(V(dx*.369+v.x*(.225+.162*sin(4*time+side)),.023+side*.271*sin(time*5),dz*.369+v.z*(.225+.162*sin(4*time+side))))
    l.hand.rotation.set(-.459*side*sin(time*5),yaw+side*.81,0,'YXZ')
   }
   if(hearAt>0){
     if(startledByDuck){
       hand.addScaledVector(V(.228*dx,.263,.228*dz),startledByDuck)
       l.hand.rotateX(-.692*startledByDuck)
     }
     if(listen>0){
       const q=side<0?this.head.localToWorld(V(-.218,.533,.021)):
         this.body.localToWorld(V(.384,-.051,.327))
       hand.lerp(q,listen)
       const reachToEar=new T.Quaternion().setFromEuler(new T.Euler(side<0?-.717:.887,yaw+side*.717,side*.529,'YXZ'))
       l.hand.quaternion.slerp(reachToEar,listen);curl+=.241*listen
     }
   }
   if(!holding||side!==1)l.hand.pose(curl,!!mount)
   let wrist=l.hand.localToWorld(V(0,0,-.064))
   if(!mount&&!(holding&&side===1)&&!prone){
    const delta=wrist.clone().sub(shoulder),length=delta.length()
    if(length>.653*k){
     delta.multiplyScalar(.653*k/length-1)
     wrist.add(delta);hand.add(delta)
    }
   }
   const lifted=holding&&side===1?g.rise*(.74+g.offset):0
   const wing=side===1&&!low&&!shrimpMode?(holding?1-g.rise:wet?smooth(wet.u,.331,.73)*rinse.reach:a?smooth(u,.331,.73):0):0
   const flare=.68+2.36*wing,behind=1-.92*wing
   let elbow=bend(shoulder,wrist,V(dx*flare-v.x*behind,-.38+lifted+.786*wing,dz*flare-v.z*behind),.322,l)
   if(prone){
    let joint=shoulder.clone().lerp(wrist,.44)
    joint.y=.119;joint.x+=dx*.102;joint.z+=dz*.102
    elbow.lerp(joint,prone)
   }
   link(l.sleeve,shoulder,elbow);link(l.arm,elbow,wrist)
  }
  if(this.release&&!recoil)this.release=null
 }
}
const chefs=[new Cook(0),new Cook(1)],volume=d=>1/(1+d*d*.27)
const tailSpray=makeTailSpray(scene)
let splash=null
function resetFishSplash(){
 splash=null;tailSpray.clear()
 for(const j of chefs)j.soaked=j.dodge=null
}
function fishSplash(){
 if(state!=='play'||stage||shrimpMode||holder||fish.air||fish.stun>0||fish.wait>0)return 0
 const active=chefs.filter(j=>j.attack&&!j.attack.hit)
 const side=active.length&&sin(angle(fish,active[0])-fish.yaw)<0?-1:1
 const yaw=boardPose(fish).yaw,back=dir(yaw+side*.614)
 const from=V(fish.x-.127*back.x,fish.y+.047,fish.z-.127*back.z)
 const targets=[]
 for(const j of active){
  // 保留取消瞬间的握姿，让飞出的水抵达脸颊后厨师才退开。
  j.draw()
  const a=j.attack,v=dir(j.yaw),end=pt(j.x-v.x*.229,j.z-v.z*.229)
  let space=1
  for(const fence of fences)space=min(space,hit(j,end,fence,.174))
  const struck={start:time,face:j.head.localToWorld(V(0,.574,.122)),x:j.x,z:j.z,
   retreat:.229*clamp(space-.046),u:clamp(a.t/a.duration),
   hands:j.limbs.map(l=>({p:l.hand.position.clone(),q:l.hand.quaternion.clone()}))}
  targets.push(struck)
  j.soaked=struck;j.lastPalm=a;j.attack=j.step=j.next=null
  j.nav=j.retract=0;j.release=null;j.react=1.654;j.lock=max(j.lock,1.941)
 }
 // 旁边的厨师先停步躲水，等同伴擦到脸颊才补位。
 if(targets.length)for(const j of chefs)if(!j.attack&&!j.soaked&&dist(fish,j)<1.89){
  const side=dir(angle(targets[0],j)),end=pt(j.x+.348*side.x,j.z+.348*side.z)
  let room=1
  for(const fence of fences)room=min(room,hit(j,end,fence,.185))
  const move=.348*clamp(room-.08)
  j.dodge={start:time,x:j.x,z:j.z,dx:move*side.x,dz:move*side.z}
  j.react=max(j.react,1.027);j.lock=max(j.lock,1.242)
 }
 splash={start:time,from,ground:fish.y,low:under(fish),side,targets,yaw}
 fish.idle=0
 return active.length?2:1
}
const menu=$('#menu'),hud=$('#hud'),end=$('#end'),info=$('#info'),hint=$('#hint'),dead=$('#dead'),struggle=$('#struggle')
const dishes=C.dishes.map(([k,...row])=>[G[k],...row])
let state='menu',keys={},time=0,ticket,holder,count,remaining,progress,need,dish,shake=0,known,tip=0,note='',until=0,heading=0,aim=0
// 同一时刻只更新一道菜。切换菜单保留几何体，不保留上一局的输入与碰撞状态。
let invitation=false,closing=false,relay=null
let night=false,nightInvited=false
const returns=dishBook()
let trays=null,pranks=false,pendingSpray=null
function washDay(on){
 if(pranks===on)return
 pranks=on
 if(on&&!trays)trays=dishTubs(scene,returns)
 if(trays)trays.root.visible=on
 // Keep the bucket at the end of fences: the camera and the cooks share it.
 for(const {block} of returns.entries)for(const set of [solids,fences]){
   if(on)set.unshift(block)
   else set.splice(set.indexOf(block),1)
 }
}
function duckTarget(){
 if(!pranks)return null
 const e=returns.target(fish)
 if(!e)return null
 // A counter, wall or leg between the tail and the tub must stop the jet.
 for(const q of solids){
   if(q===e.block||q[4]<=fish.y+.03||q[5]>.51||inside(fish,q))continue
   if(hit(fish,e,q,.007)<1)return null
 }
 return e
}
function waitForDish(){
 if(!pranks||holder||fish.stun||!(fish.wait||fish.air))return false
 const tub=returns.nearest(fish)
 if(!tub||fish.air&&(fish.vy>=0||fish.y>.381)||dist(fish,tub)>1.73)return false
 pendingSpray={tub,end:time+.432}
 return true
}
function springTail(){
 const job=pendingSpray
 if(!job)return
 if(time>job.end||holder||fish.stun||!pranks||job.tub.at!==null){pendingSpray=null;return}
 if(fish.wait||fish.air)return
 pendingSpray=null
 if(duckTarget()===job.tub)tryMove()
}
function squeak(e){
 sound('rubberDuck',e.i,e)
 fish.wet=C.max
}
function listen(e){
 // Hold on the tail flick. The sound reaches the cook before the duck pops.
 for(const j of chefs)if(dist(j,e)<5.81&&!j.attack){
   j.lure=e;j.nav=0;j.next=null;j.lock=max(j.lock,.42)
 }
}
let selected=0,nextCourse=null,stage=null,passed=0,assisted=false,graceMash=0
let toastEnd=0,settingsIndex=0,photoFrom=null
const dishes3D=new Map(),statusPanel=$('#status'),toast=$('#flash'),prefs=$('#prefs')
const desk=window.kitchenDesktop
const album=makeAlbum(startCourse,sound)
const furnishings=servicePortraits({pieces,box,cyl,ell,scene})
function focusShadow(p){
 const c=sun.shadow.camera
 if(p){
   const w=shrimpMode?.312:1.29
   sun.target.position.set(p.x,p.y,p.z)
   sun.position.copy(sun.target.position).add(V(4,12,2.5))
   Object.assign(c,{left:-w,right:w,top:w,bottom:-w})
   sun.shadow.normalBias=shrimpMode?.00045:.0028
 }else{
   sun.position.set(10,12,6.5);sun.target.position.set(6,0,4)
   Object.assign(c,{left:-7.6,right:7.6,top:6,bottom:-6})
   sun.shadow.normalBias=.007
 }
 c.updateProjectionMatrix()
}
function resetPortrait(){
 bassFish.mesh.gaze()
 focusShadow(null)
 furnishings.bass.visible=furnishings.prawn.visible=false
 if(cam.view?.enabled){cam.fov=C.fov;cam.clearViewOffset()}
}
function notify(text,duration=1.55){
 toast.textContent=text;toastEnd=time+duration
}
function checkpoint(point,msg){
 if(point>passed){
  passed=point;sound('oilSafe');notify('检查点　·　'+msg,1.45)
 }
}
const chit=$('#pickup'),paid=$('.watch')
let received=null
function receive(){received={start:time}}
function locateReceipt(){
 const p=stage.player
 const at=selected===4?V(p.x,2.18+p.y,-p.s):
   selected===2?V(p.x+1.205,p.y+.823,0):
   (stage.view.scene.getObjectByName('porter-crab')?.position.clone()||V(0,0,0)).add(V(0,.72,0))
 stage.view.camera.updateMatrixWorld()
 at.project(stage.view.camera)
 received.x=clamp((at.x+1)*.5,.08,.86);received.y=clamp((1-at.y)*.5,.17,.87)
}
function fileReceipt(){
 const t=received?time-received.start:2
 const market=selected===3
 const length=market?.29:.66
 const visible=t>=0&&t<length&&!options.reduce
 chit.toggleAttribute('hidden',!visible)
 paid.classList.toggle('paid',!market&&t>=(options.reduce?0:.6)&&t<(options.reduce?.46:.93))
 if(!visible)return
 if(received.x===undefined)locateReceipt()
 const k=t/length,u=k*k*(3-2*k),a=sin(PI*k)
 const x=received.x+(.925-received.x)*u+.102*a,y=Math.max(.069,received.y+(.088-received.y)*u-.086*a)
 chit.style.left=100*x+'%';chit.style.top=100*y+'%'
 chit.style.transform='rotate('+(-18+38*u+8*a)+'deg) scale('+(market?.67-.51*u:1+.25*a-.56*u)+')'
}
const venueIO={
 help:()=>options.help,sound,checkpoint,notify,
 collect(){sound('pan',81);receive()},
 win(){result(true)}
}
function getStage(i,late=false){
 if(i<2)return null
 const id=i+(late?5:0)
 if(!dishes3D.has(id)){
  const Player=[Flight,Wharf,Banquet][i-2],player=new Player(venueIO,late)
  const view=[teaView,coldView,hallView][i-2](player,{fishArt,shrimpArt,cleared})
  dishes3D.set(id,{player,view})
 }
 return dishes3D.get(id)
}
function printBoard(){
 $('aside').innerHTML=stats(selected)+nightKey(selected)
 $('#choices').innerHTML=courses.map(([num,name,type],i)=>
  '<button data-dish="'+i+'" class="dish'+(i===selected?' chosen':'')+'" aria-pressed="'+(i===selected)+'"><span class="num">'+num+'</span><b>'+name+'</b>'+
   (cleared.has(i)?stars(records[i].bits)+'<span class="stamp">沽清</span>':'<em>'+type+'</em>')+'</button>').join('')
 $('#tagline').textContent=courses[selected][3]
 $('#guide').innerHTML=courses[selected][4].map(s=>'<span>'+s+'</span>').join('')
 $('#start').textContent=options.help?'舒缓模式　出发 →':'按空格开始　→'
 $('#audioLabel').textContent='M　声音'+(silent()?'关':'开')
 $('#musicLabel').textContent='N　配乐'+(options.music?'开':'关')
 $('#quit').hidden=!desk
 $('#quit').textContent=(usingPad?'Ｂ　':'')+'退出'
 $('#photoKey').hidden=$('#relayKey').hidden=cleared.size!==courses.length
}
function changeCourse(index){
 resetPortrait()
 resetTricks()
 run6={phase:'menu',flood:false,clock:0,wetAt:0}
 selected=index;shrimpMode=index===1
 washDay(night&&index===0)
 stage=getStage(index,night)
 if(stage)stage.player.reset()
 fish=shrimpMode?prawn:bassFish
 bassFish.mesh.visible=!shrimpMode
 panRack.visible=prawn.mesh.visible=shrimpMode
 cam.near=shrimpMode?.003:.012;cam.updateProjectionMatrix()
 arc.material.dashSize=shrimpMode?.028:.057;arc.material.gapSize=shrimpMode?.012:.024
 fish.reset()
 for(let j of chefs)j.reset()
 if(!shrimpMode)attract()
 else{
  Object.assign(prawn,{x:6.75,y:.911,z:.372,yaw:1.235,heat:54})
  station(chefs[1],8.8,2.14,PI)
  focusShadow(prawn)
 }
 cutaway.value.w=-1;postMask.value.w=0
 printBoard()
}
function showMenu(){
 night=nightInvited=false
 album.clear(true)
 relay=null;invitation=closing=false
 nextCourse=null;displayPrefs(false)
 state='menu';keys={};acc=0;time=aim=blend=shake=until=0;holder=grip=viewMode=null
 hud.hidden=end.hidden=true;menu.hidden=false
 changeCourse(selected)
 sound('resume');sound('menu');sound.menuMusic=true
}
function grade(){
 C.pxLimit=[1100,1680,2880][options.quality];C.reflection=[0,.42,.57][options.quality]
 document.body.classList.toggle('still',options.reduce)
 onresize()
}
function action(key,label,main=false){
 return '<button data-act="'+key+'" class="'+(main?'action':'')+'">'+label+'</button>'
}
function slip(top,title,body,buttons,stamp=''){
 end.hidden=false
 end.innerHTML='<article class="paper"><small>'+top+'</small><h2>'+title+'</h2>'+
 (stamp?'<span class="stamp">'+stamp+'</span>':'')+'<hr>'+body+'<hr><div class="actions">'+buttons+'</div></article>'
}
function confirmExit(){
 if(!desk)return
 closing=true;menu.hidden=true
 slip('金海大酒店　·　晚市','准备打烊？',
  '<p>'+(canSave?'已保存通关记录和设置。':'此设备无法保存进度，退出后记录可能丢失。')+'</p>',
  action('Space','空格　退出游戏',true)+action('Menu','Esc　再玩一局'))
}
function offerSupper(){
 nightInvited=true;menu.hidden=true
 slip('金 海 大 酒 店　/　夜宵加单',orders[selected].name,supperIntro(selected),
  action('Space','空格　接单',true)+action('Menu','Esc　返回选菜'))
 sound('ticket')
}
function offerRelay(){
 showMenu();invitation=true;menu.hidden=true
 const {splits,wins,sweep}=relayRecord
 slip('七号桌　·　加急单','连台挑战',
  '<p>五道菜一口气上齐，能多快逃到码头？</p>'+
  '<div class="lines">'+courses.map((c,i)=>'<div><span>'+(splits.length?clock(splits[i]):'—')+'</span>'+c[1]+'</div>').join('')+'</div>'+
  '<p>最快全程　'+(splits.length?clock(total(splits)):'—')+'　·　完赛 '+wins+' 次　·　满星 '+sweep+' 次</p><hr>'+
  '<p>重试、重开单关都会累计用时。暂停、结算和终点表演不计时。中途返回菜单会结束挑战。</p>'+
  (options.help?'<p>当前为舒缓模式。可以完赛，不更新最快纪录。</p>':''),
  action('Space','空格　开席！',true)+action('Menu','Esc　返回菜单'))
}
function relaySummary(){
 const r=relay
 nextCourse='menu'
 const n=r.bits.reduce((a,b)=>a+marks(b),0)
 const headline=r.assisted?'舒缓完赛':n===15?'满星出逃':'全席沽清'
 slip('七号桌　·　连台挑战',headline,
  '<p>全程　'+clock(r.clock())+(r.best?'　刷新纪录':'')+(r.delta()?'　·　'+r.delta():'')+'</p><div class="lines">'+
  courses.map((c,i)=>'<div>'+stars(r.bits[i])+c[1]+'　'+clock(r.splits[i])+'</div>').join('')+'</div><hr>'+
  '<p>本轮 '+n+' / 15 星　·　重开单关 '+r.restarts+' 次</p>'+
  (r.assisted?'<p>使用过舒缓模式，未计入最快纪录。</p>':'')+
  (!canSave?'<p>本地存储不可用，本次记录仅在本窗口保留。</p>':''),
  action('KeyT','T　再来一席',true)+action('KeyG','G　码头合影')+action('Menu','空格　返回菜单'))
}
function displayPrefs(show){
 prefs.hidden=!show
 // Prevent keyboard users from operating the ticket behind the settings panel.
 menu.inert=end.inert=show
}
function preferences(){
 const rows=[
 ['总音量',options.volume+'%','用 A / D 调整音量，M 随时静音。'],
 ['游戏声音',silent()?'关':'开','同时控制环境音、动作提示和配乐。'],
 ['背景配乐',options.music?'开':'关','关闭配乐后保留节奏与危险提示。'],
 ['画面精度',['流畅','标准','精细'][options.quality],'流畅模式降低渲染分辨率，关闭地板倒影。'],
 ['减少晃动',options.reduce?'开':'关','关闭镜头震动和菜单弹入效果。'],
 ['舒缓模式',options.help?'开':'关','节奏放慢，自动纠偏与滑翔，长按空格挣脱。保留通关与挑战星，本局不计时竞速。'],
 ['全屏显示',isFull()?'开':'关','F11 随时切换全屏与窗口模式。']
 ]
 prefs.innerHTML='<article class="paper"><small>金海大酒店　/　晚市</small><h2>游戏设置</h2>'+
 rows.map(([label,value],i)=>'<button class="row '+(settingsIndex===i?'chosen':'')+'" data-setting="'+i+'">'+label+'<b>‹　'+value+'　›</b></button>').join('')+
 '<p class="help">'+rows[settingsIndex][2]+'</p><p>W / S 选项　·　A / D 调整　·　Esc 返回</p><div class="actions">'+action('Escape','保存并返回',true)+'</div></article>'
}
let fullWindow=false
const isFull=()=>desk?fullWindow:!!document.fullscreenElement
function fullscreen(){
 if(desk)desk.fullscreen()
 else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else document.documentElement.requestFullscreen?.().catch(()=>{})
}
desk?.onFullscreen(value=>{fullWindow=value;if(!prefs.hidden)preferences()})
document.addEventListener('fullscreenchange',()=>{if(!prefs.hidden)preferences()})
function settingKey(k){
 if(['Escape','KeyQ','KeyP'].includes(k)){
  displayPrefs(false);printBoard();if(state==='pause')pauseTicket()
  return
 }
 if(k==='KeyW'||k==='KeyS')settingsIndex=(settingsIndex+(k==='KeyW'?6:1))%7
 if(['KeyA','KeyD','Space'].includes(k)){
  const d=k==='KeyA'?-1:1
  switch(settingsIndex){
   case 0:options.volume=clamp(options.volume+d*5,0,100);if(options.volume)options.muted=false;break
   case 1:switchVolume();break
   case 2:options.music=!options.music;break
   case 3:options.quality=(options.quality+3+d)%3;grade();break
   case 4:options.reduce=!options.reduce;grade();break
   case 5:options.help=!options.help;if(state==='pause'){assisted=true;if(relay)relay.assisted=true}break
   case 6:fullscreen();break
  }
  save();sound('mix');sound('page')
 }
 preferences()
}
function boardCues(){
 if(holder)return
 const p=fish,attack=chefs.find(j=>j.attack&&!j.attack.hit)?.attack
 const table=onTable(p)
 const aimed=diff(angle(p,goal)-p.yaw)
 if(pranks&&!p.stun){
   if(pendingSpray){hint.textContent='落地后甩水';return}
   if(returns.flight(time)){
    info.textContent=''
    hint.textContent=time-lastMove<.821?'':returns.done===3?'三只都找到了　·　溜进黄边的地沟！':'小鸭叫住了师傅　·　趁现在跳开！'
    return
   }
   const close=duckTarget()
   if(close&&!p.air){
     hint.textContent=p.wait>0?'落地站稳，按 F 甩水':'按 F 冲走盘子　·　小鸭会引开师傅'
     return
   }
   if(!attack&&returns.done<2){
     const e=returns.nearest(p)
     hint.textContent=p.air?'':dist(p,e)<1.4?'绕开障碍，贴近那摞盘子':'A / D 朝向盘子　·　按住空格蓄力，松开跳'
     return
   }
   if(!attack&&returns.done===2&&dist(p,goal)>1.3){
     hint.textContent=p.air?'':dist(returns.nearest(p),p)<2.94&&dist(p,goal)>2.7?'再冲一摞盘子，多拿一星　·　也能直接走':'可以去地沟了　·　再找一摞盘子，多拿一星'
     return
   }
 }
 const full=p.load>.94
 if(p.air){
  hint.textContent=attack?'躲过手影　·　落地后还能继续跳':under(p)?'穿过桌底　·　保持朝向，继续跳':''
  return
 }
 if(splash?.targets.length&&time-splash.start<1.51&&!attack){
  info.textContent=''
  hint.textContent=time-splash.start<.55?'':'趁师傅擦脸，按住空格蓄力，松开跳！'
  return
 }
 if(attack){
  if(table&&p.load<0&&moveWait()<=0){
   info.textContent='师傅伸手了！'
   hint.textContent='按 F 甩水反击　·　或按住空格，松开跳开'
  }else hint.textContent=attack.t<attack.follow?'按住空格蓄力　·　等手影变红':p.load>=0?'松开空格，跳出红圈！':'按住空格蓄力，松开跳开！'
  return
 }
 if(p.stun){
  hint.textContent=p.carry>0?'蓄力 '+Math.round(100*p.carry)+'%　·　稳住后松开空格跳':'落地失衡　·　现在可以按住空格蓄力'
  return
 }
 if(!table&&dist(p,goal)<1.3&&p.load<0){
  hint.textContent=Math.abs(aimed)<.232?'地沟就在前面　·　轻点 W 小扑腾，别蓄力跳':'对准黄边的缺口　·　轻点 '+(aimed>0?'A 向左':'D 向右')
  return
 }
 if(table&&time>=C.first+C.delay&&time<13&&chefs[0].trip){
  if(p.load<0){
   hint.textContent='按住空格蓄力　·　松开跃过挡水沿'
   if(time<C.first+C.delay+1.5)info.textContent='师傅转身了！'
  }else{
   info.textContent=full?'已蓄满':'蓄力 '+Math.round(p.load*100)+'%'
   const mark=landing.position
   const clear=mark.y<.652&&!inside(mark,G.sink)&&!inside(mark,G.crate)
   const basket=inside(mark,G.greens)&&mark.y>.52
   if(clear&&Math.abs(aimed)<.30&&full){
    hint.textContent=basket?'落点在葱筐　·　松开空格，跳下案板！':'落点在地上　·　松开空格，跳下案板！'
   }else if(Math.abs(aimed)<.24&&!full)hint.textContent='瞄准缺口　·　蓄满后看落点'
   else hint.textContent='保持蓄力　·　轻按 '+(aimed>0?'A 向左':'D 向右')+'，朝地沟瞄准'
  }
 }else if(!table&&p.load>=0){
  hint.textContent=(full?'蓄满了':'蓄力 '+Math.round(p.load*100)+'%')+'　·　A / D 瞄准，松开空格跳'
  if(dist(p,goal)<1.3&&Math.abs(aimed)<.34)info.textContent='地面湿滑，轻跳就够了'
 }else if(!table&&p.queued>=0)hint.textContent='落地后起跳'
 else if(!table&&time<9)hint.textContent='A / D 扭身，W 小扑腾　·　按住空格，朝地沟跳'
}
// The dark grates also occur next to puddles, so mark just the open drain.
const outletFlag=pieces(()=>{
 for(const s of [-1,1]){
  box(s*.064,.047,0,.174,.052,.032,0xffcd35,0,s*.641)
  box(s*.064,.109,0,.174,.027,.024,0xfff4b1,0,s*.641)
 }
},new T.MeshBasicMaterial({vertexColors:true}))
outletFlag.visible=outletFlag.castShadow=false
scene.add(outletFlag)
const bearing=$('#bearing')
function aimGuide(){
 const p=fish
 outletFlag.visible=false
 bearing.hidden=selected!==0||!!holder||(onTable(p)&&time<C.first+C.delay)
 if(bearing.hidden)return
 // This compass is relative to the direction of the next hop. Swapping
 // camera shoulders under a table must not swap the player's turn keys.
 const tub=pranks&&returns.nearest(p)
 const close=duckTarget()
 const optional=tub&&returns.done===2
 const object=tub&&(!optional||close||dist(p,tub)<2.94&&dist(p,goal)>2.7)
 const at=object?tub:goal
 const angleTo=diff(p.yaw-angle(p,at)),turn=Math.abs(angleTo)>.232,d=dist(p,at)
 const hot=d<1.3
 if((object?d<5.71&&d>1.02:d<4.1&&d>.63)&&!under(p)&&!(pranks&&returns.flight(time))){
   outletFlag.visible=true
   outletFlag.position.set(at.x,(object?.709:.151)+(options.reduce?0:.027*sin(4.2*time)),at.z)
   outletFlag.quaternion.copy(cam.quaternion)
 }

 const label=close?(p.air||p.wait>0?'落地后甩水':'F 冲盘子'):turn?angleTo>0?'D 向右':'A 向左':hot?'W 小扑腾':'朝前跳'
 const point=bearing.querySelector('em'),action=bearing.querySelector('strong')
 const text=(object?'盘子 ':'地沟 ')+d.toFixed(1)+' 米'
 if(point.textContent!==text)point.textContent=text
 if(action.textContent!==label)action.textContent=label
 bearing.querySelector('svg').style.transform='rotate('+angleTo+'rad)'
 bearing.classList.toggle('facing',!!close||!turn)
}
const trickBadge=$('#trick')
let lastMove=-10
function resetTricks(){
 album.clear()
 pendingSpray=null;received=null;lastMove=-10
 resetFishSplash()
}
function moveWait(){
 if(duckTarget())return Math.max(0,lastMove+.5-time)
 return selected===4?stage.player.silence:Math.max(0,lastMove+moves[selected].cool-time)
}
function canMove(){
 if(holder||state!=='play')return false
 if(stage)return stage.player.canTrick()
 if(shrimpMode)return run6.balance&&!run6.balance.coast&&run6.balance.hold<=0
 return !fish.air&&!(fish.stun>0)&&!(fish.wait>0)
}
function tryMove(){
 if(waitForDish())return
 pendingSpray=null
 const wait=moveWait()
 if(wait>0||time-lastMove<.32&&selected===2)return
 const ok=canMove()&&(stage?stage.player.trick():shrimpMode?brake(run6.balance):fishSplash())
 if(!ok){
  if(!holder)notify(night&&selected===4?'等醒狮靠近，按 F 鸣铃':moves[selected].miss,1.1)
  return
 }
 lastMove=time
 const e=duckTarget()
 if(e){
   returns.drown(e,time,fish);listen(e)
   splash.targets.push({face:V(e.x,.369,e.z)})
   tip=time;until=time
 }
 sound('trick'+selected,ok)
 if(!selected&&ok===2)tip=time
 album.arm(selected,time,ok)
}
function badge(){
 const wait=moveWait()
 const allowed=canMove()
 const recent=time-lastMove<.5
 // Show a prompt at the moment an action matters, not five static key guides.
 const relevant=selected===0?duckTarget()||chefs.some(j=>j.attack&&!j.attack.hit):
   selected===1?run6.balance&&!run6.balance.coast:
   selected===2?stage.player.glide||stage.player.vy<1:
   selected===3?allowed:stage.player.canTrick()&&!stage.player.curtainPrompt?.()
 trickBadge.hidden=!!(holder||stage?.player.done||stage?.player.crash||stage?.player.fall||(!recent&&!(allowed&&relevant)&&!(wait>0&&selected!==3)))
 if(trickBadge.hidden)return
 const key=selected===3?'空格':'F'
 const label=(duckTarget()?'冲盘子':night&&selected===4?'鸣铃醒狮':moves[selected].short)+(wait>.01&&!recent?'　'+Math.ceil(wait)+' 秒':'')
 const k=trickBadge.firstElementChild,v=trickBadge.lastElementChild
 if(k.textContent!==key)k.textContent=key
 if(v.textContent!==label)v.textContent=label
 trickBadge.classList.toggle('spent',wait>0&&!recent)
 trickBadge.classList.toggle('used',recent)
}
function stageHUD(){
 statusPanel.hidden=state!=='play';toast.hidden=state!=='play'||time>=toastEnd
 document.body.classList.toggle('playing',state==='play')
 const arrival=selected===4&&stage?.player.done||0
 const fade=arrival>.72?(options.reduce?+(arrival>=1.27):smooth(arrival,.72,1.27)):0
 const opacity=fade?String(1-fade):''
 for(const panel of [statusPanel,hud,toast])if(panel.style.opacity!==opacity)panel.style.opacity=opacity
 if(state!=='play'){outletFlag.visible=false;return}
 badge();fileReceipt();aimGuide()
 const c=courses[selected]
 let value,ratio,danger=false,bonus=assisted?'舒缓模式':'目标 '+c[5]+' 秒'
 if(stage){
  const player=stage.player,read=player.read()
  value=read.resource;ratio=read.progress
  hint.textContent=read.hint;info.textContent=read.title
  info.classList.toggle('signal',!!read.cue)
  bonus='金单 '+marks(player.collected)+' / 3'+(assisted?'　舒缓':'')
  if(selected===4&&night)bonus='醒狮 '+player.rung.size+' / 8　·　金单 '+marks(player.collected)+' / 3'
  danger=selected===4&&player.life<=1
 }else if(shrimpMode){
  value=run6.flood?'喷淋已启动':'熟度 '+Math.floor(prawn.heat)+'°'+(onCollar(prawn)?' / 80°':'')
  ratio=prawn.heat/S.maxHeat;danger=prawn.heat>=85
  if(night&&run6.rescue)bonus=shrimpNightHUD()
  if(run6.flood){
   const out=run6.phase==='ride'
   value=out?'已搭上餐车':'喷淋已启动'
   ratio=out?1:clamp(1-dist(prawn,BOARD)/3.1)
  }
  if(run6.phase==='free'&&!run6.flood&&!prawn.lift&&!holder&&!run6.balance&&!run6.slip&&prawn.y<2.56&&time>13&&!run6.net&&time>until){
    hint.textContent='找白色蒸汽柱　·　退格键可回到最近的检查点'
  }
 }else{
  value='湿度 '+Math.ceil(fish.wet)+'%';ratio=fish.wet/C.max;danger=fish.wet<C.low
  if(pranks)bonus='小鸭 '+returns.done+' / 3'
  boardCues()
  if(!pranks&&time>6&&!hint.textContent&&!holder&&!onTable(fish))hint.textContent='朝地沟箭头前进　·　按住空格瞄准，松开跳'
 }
 $('#where').textContent=(night?'夜宵':c[0])+'　'+letters[selected]+(selected===3?' '+(stage.player.point+1)+'/5':'')+'　·　P 暂停'
 $('#value').textContent=value
 $('.meter').classList.toggle('hot',danger)
 $('.meter u').style.width=100*clamp(ratio)+'%'
 $('#watch').textContent=relay?'连台 '+clock(relay.clock(scoreTime())):clock(scoreTime())
 $('#bonus').textContent=bonus
}


// 颠锅、笊篱与最后一次送餐都只使用物理时钟，暂停时停在当前动作上。
function station(j,x,z,yaw){
 Object.assign(j,{x,z,yaw,mode:0,step:null,next:null,nav:0,trip:0,attack:null,lastPalm:null,retract:0,release:null,scan:0})
 for(let l of j.limbs)l.pos=j.shoePos(l.s,0)
}
function placeCook(){station(chefs[1],COOK.x,COOK.z,angle(COOK,WOK))}
function startShrimpNight(){
 run6.phase='free';run6.grace=1.2;run6.rescue=rescueRun(oilStart,oilEnd)
 passed=2;heading=0
 Object.assign(prawn,{x:HEAD.x,z:oilStart-.135,y:S.pipeY,yaw:0,heat:64,peak:64,rail:true,liftLock:.66})
}
function shrimpNightHUD(){
 return run6.rescue.saved===2?'三只到齐':'救回同伴 '+run6.rescue.saved+' / 2'
}
function newTrip(opening=true){
 run6={phase:opening?'basin':'free',clock:0,flip:0,pending:0,knock:0,wetAt:0,flood:false,
    balance:null,slip:null,crossed:false,net:null,lastNet:0,netAge:0,grace:0,contact:0,lastSteam:-1,rainBeat:-1,alarm:-1,fire:0,perfect:0,
    ride:0,served:0,lastZone:'',scooped:false,firstLaunch:false}
 if(opening){
  let p=prawn
  Object.assign(p,{x:BASIN.x,y:BASIN.y+.01,z:BASIN.z-.082,yaw:angle(WOK,VENT),idle:0})
  heading=p.yaw;placeCook()
  if(night)startShrimpNight()
 }
}
function anchorWok(p,returned=false){
 let q=run6
 q.phase='wok';q.clock=0;q.flip=0;q.knock=q.pending=0;q.net=null
 placeCook()
 for(let j of chefs){j.mode=0;j.attack=null;j.lastPalm=null;j.retract=0}
 Object.assign(p,{x:WOK.x,y:WOK.y,z:WOK.z,yaw:angle(WOK,VENT),v:0,vy:0,air:false,auto:false,turning:0,crawling:false,stun:0,
  idle:0,lift:false,late:0,buffer:0,queued:false,hopClock:0,angle:S.angle[1],rail:false,boarding:false})
 if(returned){
  p.heat=min(S.maxHeat,p.heat+S.returnHeat)
  p.peak=max(p.peak,p.heat);p.load=-1
  q.scooped=true;count++;tell('回锅了　·　下一次颠锅再弹',1.25)
 }
 sound('splash',.74)
}
function potPosition(p,u,kick=0){
 let a=4*u*(1-u)
 Object.assign(p,{x:WOK.x,y:WOK.y+S.flipHeight*a+.074*kick,z:WOK.z+.21*a+.069*kick})
}
function preToss(){return ['basin','pour','wok'].includes(run6.phase)}
function potPress(){
 let q=run6
 if(q.phase==='wok'&&q.clock>=S.flipBeat){
  if(q.clock<S.flipBeat+.12){prawn.load=.8;q.pending=1;return}
  shootWok();return
 }
 prawn.load=0;q.pending=0
}
function potRelease(){
 let q=run6
 if(prawn.load<0)return
 if(q.phase==='wok'&&q.clock>=S.flipBeat){
  if(q.clock<S.flipBeat+.12){q.pending=1;return}
  shootWok();return
 }
 if(q.phase==='wok'&&q.clock>=S.flipBeat-S.flipBuffer){
  q.pending=1;return
 }
 q.knock=.27;prawn.load=-1
 if(q.phase==='wok'){sound('tapDown');tell('锅沿太高　·　等颠起来再松手',1)}
}
function launchPot(p,clock){
 let sweet=abs(clock-S.flipBeat-S.flipTime*.5)<=S.sweetSpot
 let power=max(p.strength,sqrt(2*p.gravity*shrimpRise(p.heat))*.86)*S.flipPush*(sweet?S.sweetPush:1)
 p.fire(power,p.angle)
 p.wokLaunch=true
 return sweet
}
function shootWok(){
 let q=run6,p=prawn
 q.phase='free';q.pending=0;q.firstLaunch=true;q.scooped=false;q.grace=S.netGrace;p.liftLock=0
 let sweet=launchPot(p,q.clock)
 if(sweet){q.perfect++;sound('pan',S.notes[5]);tell('正中节拍！',.78)}
 else tell('出锅了！',.63)
}
function openingTick(dt){
 let q=run6,p=prawn,b=q.phase
 q.clock+=dt
 if(p.load>=0)p.load=min(1,p.load+dt/S.charge)
 if(b==='basin'||b==='pour'){
  if(q.clock<S.pourAt)return
  q.phase='pour'
  const u=clamp((q.clock-S.pourAt)/S.pourTime)
  pourPrawn(p,u)
  if(u>=1){
   const held=p.load
   anchorWok(p)
   if(keys.Space&&held>=0)p.load=held
  }
  return
 }
 p.turning=q.pending?0:+!!keys.KeyA-!!keys.KeyD
 p.yaw+=p.turning*S.turn*dt
 if(p.load>=0&&!q.pending)p.angle=clamp(p.angle+(+!!keys.KeyW-!!keys.KeyS)*S.angleSpeed*dt,S.angle[0],S.angle[2])
 p.heatStep(dt);q.knock=max(0,q.knock-dt)
 if(q.clock>=S.flipBeat+S.flipTime){q.clock-=S.flipBeat;q.flip=0}
 let u=clamp((q.clock-S.flipBeat)/S.flipTime)
 if(u>0&&!q.flip){q.flip=1;sound('wokFlip',1,WOK)}
 potPosition(p,u,sin(PI*q.knock/.27))
 if(!u){
  const base=wokFrame(q.clock-S.flipBeat)
  p.z+=base.z;p.y+=base.y
 }
 if(q.pending&&u>=.32)shootWok()
}
function aim6(p){
 if(run6.balance||run6.slip?.landed===null||nearOil(p)||latch(p)||p.toBulb||p.rail&&inPipe(p)&&!run6.crossed&&!run6.flood)return
 if(p.lift||p.stun||run6.phase==='ride')return
 if(preToss())return potPress()
 if(run6.phase==='net'){return mashNet()}
 if(onCollar(p)&&p.rail){
  if(p.heat>=S.bulbHeat)jumpToBulb(p)
  else p.press()
  return
 }
 let step=boarding(p)
 if(step){assistedHop(p,step);return}
 p.press()
}
function release6(p){
 if(run6.balance||run6.slip?.landed===null||p.toBulb||latch(p))return
 if(preToss())return potRelease()
 if(onCollar(p)&&p.rail&&p.load>=0){
  if(p.heat>=S.bulbHeat)jumpToBulb(p)
  else{p.load=-1;tell('还不够烫',.72)}
  return
 }
 if(run6.phase==='free'&&!p.lift)p.release()
}
function heatFailure(p){
 return run6.scooped&&run6.clock<.18?1:run6.phase==='wok'||p.env.zone(p)==='炒锅'?0:p.lift||p.env.zone(p)==='蒸汽柱'||run6.lastZone==='蒸汽柱'?2:4
}

function beginNet(j){
 let q=run6,p=prawn
 if(q.net||j.lock||q.grace>0||hidden(p)||holder||q.phase!=='free'||p.y>=S.safeHeight)return
 j.yaw=angle(j,p)
 q.net={x:j.x,z:j.z,yaw:j.yaw,floor:p.env.floor(p),height:p.y,r:clamp(dist(j,p),.32,S.netRange),age:0}
 j.step=null;tell('笊篱要扫过来了　·　跳开或搭便车',S.netLead)
 sound('sweep',.9,j)
}
// A checkpoint can follow several trips back to the wok. Keep late grabs
// recoverable within three seconds, including the hold-to-escape rhythm.
function struggleGoal(){return 100*(1+C.extra*min(2,count))}
function castNet(dt){
 const j=chefs[1],p=prawn,q=run6,a=q.net
 a.age+=dt
 let u=clamp((a.age-S.netLead)/S.netTime)
 if(holder||p.y>=S.safeHeight||q.flood){q.net=null;j.lock=C.retry;return}
 if(u>.0&&u<1){
  let sweep=a.yaw+(u-.5)*S.netArc*radian
  let d=dist(j,p),theta=angle(j,p)
  if(d<=S.netRange&&abs(diff(theta-a.yaw))<=S.netArc*radian*.5&&abs(diff(theta-sweep))<.24&&
   abs(p.y-a.height)<.205&&!hidden(p)){
   q.phase='net';q.net.heading=j.yaw;q.tossFrom=null;q.clock=0;q.caught=V(p.x,p.y,p.z);q.grace=0
   Object.assign(p,{air:false,lift:false,v:0,vy:0,load:-1,idle:0,late:0,buffer:0,stun:0,crawling:false})
   for(let c of chefs){c.attack=null;c.mode=0;c.retract=0;c.lastPalm=null}
   progress=0;remaining=C.limit;need=struggleGoal()
   sound('grip');return
  }
 }
 if(u>=1){q.net=null;j.lock=C.retry;j.daze=.48}
}
function mashNet(){
 progress+=C.tap;sound('mash',min(1,progress/need))
 if(progress>=need-1e-6){
  let q=run6,j=chefs[1]
  q.phase='free';q.tossFrom=null;q.grace=S.netGrace;q.net=null;j.daze=C.daze;j.lock=C.retry
  count++;prawn.escape(j);sound('escape')
 }
}
function carryNet(dt){
 let q=run6,p=prawn,j=chefs[1]
 q.clock+=dt;remaining=max(0,C.limit-q.clock);progress=max(0,progress-C.decay*dt)
 let up=smooth(q.clock,0,.47)
 if(q.clock>.46&&q.clock<C.limit-.55&&dist(j,COOK)>.09)j.walk(COOK,dt,C.chase)
 if(dist(j,COOK)<.12)j.yaw=angle(j,WOK)
 q.net.heading+=diff(j.yaw-q.net.heading)*(1-Math.exp(-dt*6.5))
 j.yaw=q.net.heading
 let F=dir(j.yaw),dest=V(j.x+F.x*.72,1.235+.016*sin(time*11),j.z+F.z*.72)
 let t=clamp((q.clock-C.limit+.55)/.55)
 if(t>0&&!q.tossFrom){q.tossFrom=dest.clone();sound('wokFlip',.7)}
 let m=q.caught.clone().lerp(dest,up)
 if(t>0){m.lerpVectors(q.tossFrom,WOK,t);m.y+=.58*4*t*(1-t)}
 Object.assign(p,{x:m.x,y:m.y,z:m.z,yaw:j.yaw+PI})
 if(remaining<=0){q.tossFrom=null;anchorWok(p,true)}
}
function tripBurst(){
 let q=run6,p=prawn
 checkpoint(4,'喷淋头');q.flood=true;q.wetAt=time;q.net=null;q.phase='free';q.contact=0
 p.heat=0;p.lift=p.rail=false;p.load=-1;p.hopClock=p.stun=0;p.yaw=angle(p,BOARD)
 for(let j of chefs){
  j.reset();j.mode=0;j.trip=0;j.attack=null
  let [x,z]=j.id?[6.98,2.42]:[2.20,1.33]
  station(j,x,z,j.id?2.1:PI)
  j.slipBase=pt(x,z);j.slipAge=.3*j.id
 }
 sound('burst',1,HEAD);shake=.023
 tell('喷淋启动！所有炉火已熄灭',1.7)
}
function slideCook(j,dt){
 let b=j.slipBase,t=j.slipAge+=dt,k=j.id?1:-1,p=prawn
 j.x=b.x+sin(t*3.7)*.253;j.z=b.z+cos(t*2.27)*.188
 j.yaw=.6*sin(t*2.29)+k*1.49
 if(!j.step){
  j.side=1-j.side
  let l=j.limbs[j.side]
  j.step={...j.shoePos(l.s,.18),t:0,l,from:l.pos}
 }
 let s=j.step
 if((s.t+=dt)>=C.step){
  s.l.pos=pt(s.x,s.z);j.step=null
  if(p.y<.08&&dist(s,p)<C.sole&&!p.air){p.stun=C.stun;p.load=-1}
  sound('foot',.54*volume(dist(j,p)),j)
 }
}
function waterStep(p,dt){
 const q=run6
 p.heat=0;p.hopClock=0
 if(time-q.wetAt>q.rainBeat){sound('rain6');q.rainBeat=time-q.wetAt+.5}
 if(time-q.wetAt>q.alarm){sound('alarm6');q.alarm=time-q.wetAt+1}
 for(let j of chefs)slideCook(j,dt)
 if(q.phase==='ride'){
  const age=q.ride
  q.ride+=dt
  let r=clamp(q.ride/S.rideTime)
  q.served=smooth(r,.47,.965)
  let x=CART.x+S.cartTravel*smooth(r,0,.54)
  p.x=x+.33+1.50*q.served;p.y=.94+.145*sin(PI*q.served);p.z=CART.z
  if(r>=1){
   const h=q.ride-S.rideTime,t=clamp(h/S.teaJump),wet=h-S.teaJump
   if(age<S.rideTime)sound('flick',.97)
   p.x=mix(p.x,TEA.x,t);p.z=mix(p.z,TEA.z,t)
   p.y=mix(p.y,TEA.y,t)+.883*t*(1-t)
   p.yaw=PI/2-1.92*smooth(t,0,.77)
   if(wet>=0){
    if(wet<dt)sound('splash',1)
    p.y+=.012-.023*Math.exp(-wet*5)*sin(22*wet)
   }
   if(wet>=S.teaRest)return end6(-1)
  }
  return
 }
 if(!p.air&&abs(p.y-.94)<.01&&dist(p,DISH)<.196){
  q.phase='ride';q.ride=0;p.yaw=PI/2;p.idle=0;p.load=-1;p.v=0
  sound('cart6');return
 }
 if(p.air||p.stun||p.y>.01)return
 // 引向传菜车的水路避开箱筐，中岛下方也能通过。水流不替玩家完成最后三跳。
 let target=BOARD
 if(p.z>4.25&&p.x<7.56)target=pt(7.12,4.05)
 else if(p.x>8.5&&p.z>3.65)target=pt(7.94,3.96)
 else if(p.x<6.1&&p.z<1.83)target=pt(6.24,2.12)
 else if(p.x>8.24)target=pt(7.59,p.z>2?2.32:1.03)
 let d=dist(p,target),f=min(1,S.current*dt/max(.0001,d))
 if(dist(p,BOARD)<.03){p.x=BOARD.x;p.z=BOARD.z;if(!p.turning)p.yaw=PI/2;return}
 let x=mix(p.x,target.x,f),z=mix(p.z,target.z,f)
 if(!p.env.body(x,p.y,p.z))p.x=x
 if(!p.env.body(p.x,p.y,z))p.z=z
 if(!p.turning&&p.load<0&&!keys.KeyW)p.yaw+=diff(angle(p,target)-p.yaw)*min(1,dt*5)
}
function tickShrimp(dt){
 const p=prawn,q=run6
 q.grace=max(0,q.grace-dt)
 if(q.flood){
  if(q.phase!=='ride')p.update(dt,keys)
  return waterStep(p,dt)
 }
 let f=flare()
 if(f===2&&q.fire!==2)sound('flame',.9,WOK)
 q.fire=f
 if(time>=q.lastSteam){sound('steam6',min(1,volume(dist(p,VENT))*1.1),VENT);q.lastSteam=time+.5}
 q.lastZone=p.env.zone(p)
 if(preToss())openingTick(dt)
 else if(q.phase==='net')carryNet(dt)
 else if(holder){
  remaining-=dt;progress=max(0,progress-C.decay*dt);holdTick(dt);p.heatStep(dt)
  if(remaining<=0)return end6(q.captureDish)
 }else if(q.balance)balanceTick(p,dt,keys)
 else if(q.slip)fallenTick(p,dt)
 else if(p.lift)moveSteam(p,dt)
 else{
  p.update(dt,keys)
  oilCourse(p)
  if(!p.air&&!p.lift&&checkSteam(p))liftOn(p)
  if(!p.air&&!p.lift&&dist(p,WOK)<S.wokCatch&&abs(p.y-WOK.y)<.02)anchorWok(p)
 }
 if(p.heat>=S.maxHeat)return end6(heatFailure(p))
 if(onCollar(p)&&p.rail){
  q.warmAt??=time
  if(options.help&&p.load>=0&&p.heat>=S.bulbHeat)jumpToBulb(p)
 }
 if(q.phase==='free'){
  if(latch(p)){
   if(p.heat>=S.bulbHeat){
    q.contact+=dt
    if(q.contact>=S.bulbTime)return tripBurst()
   }else q.contact=0
  }else q.contact=0
  if(q.net)castNet(dt)
  if(!q.net&&q.phase==='free'){
   for(let j of chefs)j.update(dt)
  }
 }else if(q.phase!=='net'&&!chefs[0].attack)chefs[0].update(dt)
 if(time>=tip)hint.textContent=''
}

const gauge=$('#balance')
gauge.style.setProperty('--rim',50*(1-O.danger)+'%')
function oilUI(p,b){
 dead.hidden=true;hint.textContent=''
 if(b.coast){info.textContent='站稳了！';return}
 info.textContent='油管平衡　·　还剩 '+max(0,oilEnd-p.z).toFixed(2)+' 米'
 gauge.hidden=false
 const ready=b.age<O.ready,correct=ready?'':oilCue(b)
 const needle=gauge.querySelector('i')
 needle.style.left=50*(1+b.lean)+'%'
 const f=b.flash/O.flash
 needle.style.setProperty('--pulse',1+.28*f)
 gauge.classList.toggle('risk',abs(b.lean)>=O.danger)
 gauge.querySelectorAll('kbd').forEach(key=>{
  const sign=key===gauge.querySelector('kbd')?-1:1
  key.classList.toggle('need',(sign<0?'A':'D')===correct)
  key.classList.toggle('down',b.flash>0&&b.flick===sign)
 })
 gauge.querySelector('.cue').textContent=b.hold>0?'抓稳了！　·　松开后继续爬':options.help?'舒缓模式　·　自动保持平衡':'点按亮起的键　·　按住只算一次'
 if(run6.rescue){
  const r=run6.rescue,side=rescueSide(r,p),cup=r.stations[r.saved],cue=gauge.querySelector('.cue')
  const turn=cup?.side<0?'左':'右'
  if(r.back){
   info.textContent='错过了！　·　滑回勺边'
   cue.textContent='再试一次　·　留意黄色箭头'
  }else if(side){
   info.textContent='拨开'+turn+'边的卡扣'
   const lean=correct===(side<0?'A':'D')
   if(!b.hold)cue.textContent=correct?'点按 '+correct+'　·　'+(lean?'向'+turn+'侧探身':'往回收一点'):'稳一下　·　别滑下去'
  }else if(cup){
   info.textContent='下一只在'+turn+'边　·　'+max(0,cup.z-p.z).toFixed(2)+' 米'
  }else info.textContent='沿油管爬向喷淋头'
 }
}
function fallUI(a){
 dead.hidden=true
 const hand=chefs[1].attack
 if(a.landed===null){info.textContent='脚底打滑！';hint.textContent='落地会惊动师傅，准备蓄力';return}
 const left=hand?hand.duration-hand.t:O.catchDelay-(time-a.landed)
 info.textContent=(hand?hand.t<hand.follow?'手影跟随':'落点锁定！':'师傅冲过来了')+'　·　'+max(0,left).toFixed(1)+' 秒'
 hint.textContent=hand&&hand.t>=hand.follow?'快松开空格，弹出红圈！':'按住空格蓄力，等手影锁定再松开'
}
function travelUI(){
 const p=prawn,q=run6,b=q.phase,m=$('#way'),meter=$('#beat')
 gauge.hidden=m.hidden=meter.hidden=true
 if(!shrimpMode||state!=='play')return
 if(q.balance)return oilUI(p,q.balance)
 if(q.slip)return fallUI(q.slip)
 let top='',line='',poi=null,label=''
 function status(text,place){label=text;poi=place}
 if(b==='basin'||b==='pour'){
  top=b==='pour'?'师傅要倒虾了！':'后厨来单　·　白灼虾'
  line='按住空格蓄力，等虾被颠到空中再松开'
 }else if(b==='wok'){
  let u=q.clock-S.flipBeat
  top=u>=0?(p.load>=0?'现在松开空格！':'现在按空格甩尾！'):time<until?note:'距颠锅 '+(-u).toFixed(1)+' 秒'
  line=u>=0?'最高点甩尾，借锅劲飞向蒸汽':'按住空格，颠锅时松开　·　默认方向正对蒸汽'
  meter.hidden=false;meter.className=u>=0?'now':''
  $('#beat span').style.left=(clamp(q.clock/(S.flipBeat+S.flipTime))*100)+'%'
  $('#beat i').style.width=100*S.flipTime/(S.flipBeat+S.flipTime)+'%'
 }else if(b==='net'){
  top='师傅捞到你了'
  struggle.hidden=false;dead.hidden=true
  $('#struggle span').textContent=(options.help?'按住空格':'连按空格')+'挣脱　·　不按则回锅　'+remaining.toFixed(1)+' 秒'
  $('u').style.width=100*progress/need+'%'
 }else if(b==='ride'){
  top=q.ride>S.rideTime?'七号桌的虾呢？':'七号桌，走菜！';dead.hidden=true
 }else if(holder)return
 else if(p.toBulb){
  top='跳向喷淋头';line='落在金圈里，松开所有键'
 }else if(q.net){
  top='笊篱横扫！';line='跳开躲避　·　也可以让师傅捎你回锅'
 }else if(q.flood){
  dead.hidden=true
  if(p.boarding||boarding(p)){
   const hop=p.boarding?q.boardHop:p.y<.1?1:p.y<.4?2:3
   top='送餐车　·　第 '+hop+' / 3 跳'
   line=p.boarding?(hop<3?'落稳后，再按一次空格':'快到白盘了！'):
    hop===1?'按空格跳上金边托盘':hop===2?'再按空格，跳上第二层':'最后按一次空格，跳进白盘'
  }else{
   top=time<until?note:'搭送餐车逃出去'
   line=p.air?'跟着金色箭头去传菜口':p.y>.01?'按住 W 爬下去，或按住空格蓄力跳远':'水流会带你靠近餐车，遇到障碍就弹过去'
   status('送餐车',BOARD)
  }
 }else if(p.lift){
  top='蒸汽上升中';line='蒸汽也会把虾蒸熟。到顶后，按 W 离开蒸汽口'
 }else if(inPipe(p)){
  if(latch(p)){
   top=p.heat<S.bulbHeat?'还不够烫':'玻璃泡即将炸开　'+max(0,S.bulbTime-q.contact).toFixed(1)+' 秒'
   line=p.heat<S.bulbHeat?'回到橙色铜管上加热':'别动，贴紧喷淋头'
  }else if(onCollar(p)&&p.rail){
   let ready=p.heat>=S.bulbHeat
   top=ready?(p.load>=0?'现在松开空格！':'现在按空格！'):(p.load>=0?'贴紧铜管　·　加速升温':'铜管加热中')
   line=ready?'贴到红色玻璃泡上，别等到熟透':options.help?'按住空格加热　·　80° 时自动弹起':'按住空格加快升温　·　到 80° 松开，弹向喷头'
  }else{
   const near=nearOil(p)
   top=near?'前方油管　·　小心打滑':'沿管道去喷淋头'
   line=near?'按 W 上管后可松开　·　快速点按 A / D':p.rail?'按住 W 爬到转角，准备保持平衡':'转向后可自由爬行，贴住喷淋头触发机关'
   status('喷淋头',HEAD)
   if(near&&q.rescue){
    top='一盘三虾　·　救出勺里的同伴'
    line='按 W 爬上油管　·　看到黄箭头，向那边探身'
    poi=null
   }
  }
 }else{
  let zone=p.env.zone(p)
  let danger=chefs.some(j=>j.attack&&!j.attack.hit)
  if(!danger)top=p.heat>=S.tremor?'太烫了！快离开热源':hidden6(p)?'混入虾堆':time<until?note:
   zone==='自然降温'?'':zone==='炉前热浪'?'热浪升温　·　越热弹得越高':zone
  if(!danger&&time>=tip){
   line=zone==='炉前热浪'?'不用跳进锅。靠近热浪升温，朝白色蒸汽弹射':p.y<.4&&p.heat<30?'靠近炉前热浪，或让炒锅师傅捞你回锅':'按住空格瞄准，W / S 调仰角　·　落地再按空格连弹'
  }
  if(p.y>=2.24)status('管道',pt(HEAD.x,VENT.z))
  else if(p.y<.6&&p.heat<25&&p.z>2.55)status('炉前热浪',pt(6.55,1.77))
  else status('蒸汽柱',VENT)
 }
 if(b==='basin'||b==='pour'||b==='wok'||p.lift||b==='net'||p.air||latch(p))dead.hidden=true
 if(!q.flood&&q.fire===1&&b==='free'&&inside(p,[4,8,0,2.08])&&!q.net&&!chefs.some(j=>j.attack&&!j.attack.hit))top='灶火即将蹿起！'
 if(top)info.textContent=top
 if(line||b!=='free'||q.flood||p.lift)hint.textContent=line
 if(poi&&dist(p,poi)>.25&&!q.net){
  m.hidden=false
  m.textContent=label+'　'+['↑','↗','→','↘','↓','↙','←','↖'][Math.round(diff(heading-angle(p,poi))*4/PI)+8&7]+'　'+dist(p,poi).toFixed(1)+' 米'
 }
}
function panShot(p,rise=0){
 const forward=dir(p.yaw),view=dir(p.yaw-.524-.286*rise)
 const range=.342-.089*rise
 const eye=V(clamp(p.x-view.x*range,6.85,7.62),p.y+.278-.159*rise,
  max(.113,p.z-view.z*range))
 const target=V(p.x+.047*forward.x,p.y+.05-.057*rise,p.z+.047*forward.z)
 return {eye,target}
}
// 出锅后沿烟罩侧面连续跟拍，越过蒸汽口再交还常规机位。
function steamShot(p){
 const q=run6
 if(q.phase!=='free'||q.flood||holder)return false
 const flight=p.wokLaunch&&p.air&&p.vy>0&&q.grace>0&&p.x<VENT.x+.32
 if(!p.lift&&!(flight&&abs(diff(p.yaw-angle(WOK,VENT)))<.52))return false
 const age=S.netGrace-q.grace
 const clear=smooth(p.y,1.43,1.94)
 const through=smooth(p.y,2.068,2.454)
 const rim=smooth(p.y,2.393,2.6)
 const track=smooth(age,0,.126)
 const {eye,target}=panShot(p,1)
 const follow=V(p.x-.069+.211*clear+.208*rim,
  p.y+.107-.066*clear+.128*rim,p.z-.23+.083*through+.147*rim)
 cam.position.copy(eye).lerp(follow,track)
 cam.lookAt(target.lerp(V(p.x+.041-.18*rim,p.y+.016,p.z+.016*(1-rim)),track))
 cutaway.value.set(p.x,p.y+.017,p.z,-2);postMask.value.w=0
 heading=p.yaw;viewMode=null;aim=0
 return true
}
function film6(p){
 const q=run6
 if(shrimpMode&&state!=='menu'&&steamShot(p))return true
 if(shrimpMode&&state!=='menu'&&onCollar(p)&&p.rail){
  const a=options.reduce?1:smooth(time-(q.warmAt??time),0,.48)
  const wide=q.rescue?1-a:0
  cam.position.set(p.x+.124*a,p.y+.171-.097*a+.062*wide,p.z-.247+.102*a-.095*wide)
  cam.lookAt(p.x-.011*a,p.y+.003+.009*a,p.z+.069-.021*a-.048*wide)
  cutaway.value.set(p.x,p.y+.02,p.z,-2)
  postMask.value.w=0;heading=0;viewMode=null;aim=0;return true
 }
 if(shrimpMode&&state!=='menu'&&(q.rescue&&nearOil(p)||q.balance||q.slip&&!p.lift&&p.load<0&&!p.turning&&(!p.air||q.slip.landed===null))){
  if(q.rescue&&(q.balance||nearOil(p))){
   cam.position.set(HEAD.x,p.y+.233,p.z-.342)
   cam.lookAt(HEAD.x,p.y+.003,p.z+.021)
  }else if(q.balance){
   cam.position.set(HEAD.x,p.y+.171,p.z-.247)
   cam.lookAt(HEAD.x,p.y+.003,p.z+.069)
  }else{
   const a=smooth(p.y,0,1)
   cam.position.set(p.x,p.y+.193+.091*a,p.z-.345+.03*a)
   cam.lookAt(p.x,p.y+.014,p.z+.07)
  }
  cutaway.value.set(p.x,p.y+.02,p.z,-2);postMask.value.w=0
  heading=0;viewMode=null;aim=0;return true
 }
 if(!shrimpMode||state==='menu'||!['basin','pour','wok','ride','net'].includes(q.phase))return false
 if(q.phase==='ride'){
  let k=clamp(q.ride/S.rideTime),finish=smooth(q.ride-S.rideTime,-.26,.87)
  const leap=q.ride-S.rideTime
  const trio=q.rescue?smooth(leap,-.26,.34)*(1-smooth(leap,.45,.97)):0
  cam.position.set(p.x-.611+.309*k+.143*finish-.081*trio,1.258-.058*k-.035*finish+.047*trio,p.z-.501+.191*k+.216*finish-.054*trio)
  const lift=clamp((q.ride-S.rideTime)/S.teaJump)
  cam.lookAt(p.x+.056*(1-finish),p.y+.016-.584*lift*(1-lift)+.047*trio,p.z)
 }else if(q.phase==='net'){
  let j=chefs[1],F=dir(j.yaw)
  cam.position.set(p.x+.42*F.z,max(.42,p.y+.28),p.z-.42*F.x)
  cam.lookAt(p.x,p.y+.013,p.z)
 }else if(q.phase==='wok'&&(q.scooped||time-S.pourAt-S.pourTime>=.573)){
  const {eye,target}=panShot(p,clamp((p.y-WOK.y)/S.flipHeight))
  cam.position.copy(eye);cam.lookAt(target)
 }else{
  let mixIn=q.phase==='basin'?0:clamp((time-S.pourAt)/S.pourTime)
  const tip=smooth(mixIn,.209,.536),down=smooth(time-S.pourAt-S.pourTime,-.078,.573)
  const close=q.phase==='basin'&&!options.reduce?1-smooth(q.clock,.65,1.96):0
  const {eye,target}=panShot(p)
  const returnBowl=smooth(mixIn,.758,.972)
  cam.position.set(p.x+.078-.033*close+.208*tip,p.y+.413-.301*close-.094*tip+.068*returnBowl,max(.111,p.z-.278+.189*close-.026*tip))
  cam.position.lerp(eye,down)
  cam.lookAt(V(p.x+.044-.042*close-.072*tip,p.y+.018-.01*close+.064*tip+.056*returnBowl,p.z+.054-.046*close).lerp(target,down))
 }
 cutaway.value.set(p.x,p.y+.022,p.z,q.phase==='basin'||q.phase==='pour'?-1:-2);postMask.value.w=0
 heading=p.yaw;viewMode=null;aim=0
 return true
}
function pourWeight(){
 return smooth(time,S.pourAt-.55,S.pourAt-.067)*(1-smooth(time-S.pourAt-S.pourTime,.35,.766))
}
function wokRelease(){
 const q=run6
 if(!shrimpMode||q.phase!=='free'||!q.firstLaunch||q.clock<S.flipBeat||q.net||q.flood)return 0
 return 1-smooth(S.netGrace-q.grace,.115,.522)
}
function hand6(j,side){
 if(!shrimpMode||state==='menu'||!j.id)return null
 const q=run6
 // 局部 X 轴沿着木柄。锅翻起时，掌心和指尖也绕同一根轴运动。
 function clasp(prop,center,yaw,slope){
  const rotation=prop.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(0,yaw,slope,'YXZ')))
  const point=prop.localToWorld(center).add(V(0,.046,0).applyQuaternion(rotation))
  return {point,rotation}
 }
 if(side===1&&q.net)return clasp(stage6.net,V(0,.187-(.725-.636)*.20,.636),PI/2,-Math.atan(.20))
 if(side===1&&preToss()&&pourWeight()>0)return clasp(stage6.bowl,V(-.044,.069,.277),PI,0)
 if(side===-1&&(preToss()||wokRelease()))return clasp(stage6.wok,V(0,.202-(.64-.557)/3,.557),-PI/2,Math.atan(1/3))
 return null
}

// 预览采用世界空间虚线，侧面的折线图把超出屏幕的高抛和折返点放在同一张图里。
const flight=$('#flight'),comboLabel=$('#combo')
const bounces=plates.map(()=>{
 let dot=flat(0,0xf45b23,1,true)
 let rim=new T.Mesh(new T.RingGeometry(.67,1,24),new T.MeshBasicMaterial({color:0xfff4be,transparent:true,depthWrite:false,depthTest:false}))
 dot.renderOrder=7;rim.renderOrder=8;dot.add(rim)
 return dot
})
function previewShrimp(){
 let p=prawn,charging=state==='play'&&p.load>=0&&!holder&&!onCollar(p)&&(!p.air||p.auto)&&['free','wok'].includes(run6.phase)
 mark(shade,p,p.env.floor(p)+.002,.013);shade.visible=!holder&&run6.phase==='free'
 shade.scale.y=.034;shade.material.opacity=.54;shade.rotation.set(-PI/2,p.yaw,0,'YXZ')
 for(let dot of bounces)dot.visible=false
 arc.visible=landing.visible=charging
 if(!charging)return
 const {path,contacts,land,high,complete}=p.trace()
 for(let i=0;i<min(contacts.length,bounces.length);i++)mark(bounces[i],contacts[i].p,contacts[i].p.y,.015)
 trail(path)
 mark(landing,land,land.y-.007,.058);landing.visible=complete
 landing.renderOrder=arc.renderOrder=5
 let range=0,low=0,top=0
 let points=path.map((q,i)=>{
  if(i)range+=dist(path[i-1],q)
  const y=q.y-path[0].y
  low=min(low,y);top=max(top,y)
  return [range,y]
 })
 let scale=min(208/max(range,.01),66/max(.03,top-low)),x=113-range*scale*.5,y=40+(top+low)*.5*scale
 let xy=points.map(([d,h])=>[(x+d*scale).toFixed(1),(y-h*scale).toFixed(1)])
 $('#guideLine').setAttribute('d','M4 '+y+' H222')
 $('#profile').setAttribute('points',xy.join(' '))
 $('#stop').setAttribute('cx',xy.at(-1)[0]);$('#stop').setAttribute('cy',xy.at(-1)[1])
 const hitPoints=$('#ricochets')
 while(hitPoints.childElementCount<contacts.length)hitPoints.appendChild(document.createElementNS('http://www.w3.org/2000/svg','circle'))
 for(let i=0;i<hitPoints.childElementCount;i++){
  let dot=hitPoints.children[i],c=contacts[i]
  dot.setAttribute('r',c?4:0)
  if(c){let [x,y]=xy[path.indexOf(c.p)];dot.setAttribute('cx',x);dot.setAttribute('cy',y)}
 }
 $('#slope').textContent=Math.round(p.angle)+'° '+Math.round(p.load*100)+'%'
 $('#height').textContent='↑ '+high.toFixed(2)+' 米'
}
function practiceUI(){
 let p=prawn
 if(shrimpMode&&arc.visible)for(let b of bounces)b.quaternion.copy(cam.quaternion)
 flight.hidden=!shrimpMode||!arc.visible
 hud.classList.toggle('aiming',!flight.hidden)
 comboLabel.hidden=!shrimpMode||holder!=null||!(p.combo&&p.comboLeft>0||p.chain&&p.air)
 if(!comboLabel.hidden)comboLabel.textContent=p.combo?'连击 × '+p.combo:'连弹 × '+p.chain
}
function tell(s,t=2){note=s;until=time+t}
function teach(id,s,force=false){
 if(known.has(id)||tip>time&&!force)return
 known.add(id);hint.textContent=s;tip=time+3
}
function startCourse(index){
 if(index!==selected)changeCourse(index)
 reset();sound('resume')
}
function reset(){
 resetPortrait()
 resetTricks()
 nextCourse=null;displayPrefs(false)
 state='play';keys={};acc=0;time=count=tip=shake=until=aim=blend=0;holder=null;grip=null;viewMode=null
 passed=toastEnd=graceMash=0;assisted=options.help
 known=new Set();ticket=C.first;fish.reset();fish.idle=C.still;heading=fish.yaw
 for(let j of chefs)j.reset()
 sound('reset')
 menu.hidden=end.hidden=true;hud.hidden=false
 hint.hidden=false;hint.textContent=info.textContent='';hud.classList.remove('aiming');info.classList.remove('signal')
 for(let e of [dead,struggle,gauge,flight,comboLabel,$('#way'),$('#beat')])e.hidden=true
 $('#veil').style.background=''
 if(stage){stage.player.reset();return}
 if(shrimpMode){newTrip();return}
 if(pranks){
  returns.reset()
  Object.assign(fish,{x:1.31,z:1.179,y:0,yaw:.325,idle:0})
  heading=fish.yaw
  station(chefs[0],3.041,1.117,PI)
  chefs[0].trip=1;chefs[0].wait=9.8
  station(chefs[1],7.162,2.42,PI/2)
  ticket=9.8
  return
 }
 teach('wait','先别动。听到打票声，等师傅转身去取料。')
}
function restart(){
 if(relay)relay.restart(scoreTime())
 startCourse(selected)
}
function retry(){
 resetTricks()
 if(!stage&&(!shrimpMode||!passed))return restart()
 if(state==='end')sound('reset')
 sound('resume');state='play';end.hidden=true;hud.hidden=false;keys={};holder=grip=viewMode=null
 acc=aim=shake=tip=until=blend=0
 if(stage){stage.player.restore();notify(selected===3?'本区已重置':'已回到检查点',1);return}
 const p=prawn,{peak,best}=p,perfect=run6.perfect,rescue=run6.rescue
 p.reset();Object.assign(p,{peak,best})
 for(const j of chefs)j.reset()
 newTrip(false);run6.perfect=perfect
 if(night&&rescue)run6.rescue=rescueRun(oilStart,oilEnd,rescue)
 const [x,z,yaw,heat]=[[0,0,0,0],[VENT.x,VENT.z,-PI/2,58],[HEAD.x,oilStart-.135,0,64],[HEAD.x,HEAD.z-.59,0,68],[HEAD.x,HEAD.z,0,84]][passed]
 Object.assign(p,{x,z,y:S.pipeY,yaw,heat,peak:max(peak,heat),rail:true,liftLock:.66})
 run6.crossed=passed>=3;run6.grace=1.2;heading=p.yaw
 if(passed===4)tripBurst()
 notify('返回检查点　·　'+['','高空管道','油管入口','加热铜管','喷淋头'][passed],1.15)
}
function pauseTicket(){
 const c=courses[selected]
 const resume=action('KeyP','P　继续出逃',true)
 const back=(stage||passed)?action('Backspace',selected===3?'退格　重置本区':'退格　回检查点'):''
 if(night){
  const order=orders[selected]
  return slip('夜 宵 加 单　/　'+clock(scoreTime()),order.name,
   '<p>'+order.route+'</p><p class="signature">'+order.help+'</p>'+
   '<div class="lines">'+order.goals.map(g=>'<div>☆ '+g+'</div>').join('')+'</div>',
   resume+back+action('KeyR','R　重开')+action('KeyQ','Q　设置')+action('Menu','Esc　选菜'))
 }
 slip(relay?'连 台 挑 战　/　'+clock(relay.clock(scoreTime())):'暂 缓 出 菜　/　'+clock(scoreTime()),c[1],
  '<p>'+c[3]+'</p><p>'+c[4].join('　·　')+'</p><p class="signature">'+moves[selected].tip+'</p><p>★ '+c[6]+'　★ '+c[5]+' 秒内通关</p>'+
  (assisted?'<p>本局使用过舒缓模式，不计竞速成绩。</p>':'')+
  (relay?'<p>重开单关会累计用时，选菜将结束连台挑战。</p>':''),
  resume+back+action('KeyR','R　重开')+action('KeyQ','Q　设置')+action('Menu','Esc　选菜'))
}
function pause(){
 if(state==='play'){
  state='pause';keys={};pendingSpray=null;fish.load=-1;if(shrimpMode)run6.pending=0;else{fish.queued=-1;fish.carry=0}
  if(stage)stage.player.cancelInput?.()
  sound('pause');pauseTicket()
 }else if(state==='pause'){
  state='play';end.hidden=true;sound('resume');steppedTo=last=performance.now()
 }
}
function finish(i){
 const [,name,price,line]=dishes[i]||[]
 result(i<0,[name,price,line])
}
function end6(i){result(i<0,S.dishes[i])}
// 不把终点表演算进计时。计时在越过出口这一刻停下。
function scoreTime(){
 const p=stage?.player
 let elapsed=max(0,(p?.done||0)-C.tick)
 if(shrimpMode&&run6.phase==='ride')elapsed=run6.ride
 if(selected===3&&p?.point===4&&p.q.at===p.map.exit)elapsed=.85-p.ending
 return max(0,Math.round((time-elapsed)/C.tick)*C.tick)
}
function result(win,loss){
 if(state!=='play')return
 state='end';sound(win?'win':'lose');hud.hidden=true;end.hidden=false
 nextCourse=win?(selected<courses.length-1?selected+1:'summary'):null
 keys={};toastEnd=0
 const c=courses[selected],player=stage?.player
 const replay=(relay&&win?'':action('KeyR','R　重新挑战'))+action('Menu',relay?'Esc　结束连台':'Esc　选菜')
 if(!win){
  const [name,price,line]=loss
  const help=pranks?'贴近盘子按 F 甩水。小黄鸭会叫住师傅，还能补满湿度。':shrimpMode?(passed?'退格键可以从检查点再来。':'听到颠锅声，松开空格，先别转向。'):
   (fish.wet<=0?'水洼能补水。对准地沟，蓄满力再跳。':'落点锁定后跳开，被抓时连按空格。')
  slip('本 店 招 牌　/　¥ '+price,name,'<p>'+line+'</p><p>'+help+'</p>',
   action('Space',passed?'空格　从检查点重试':'空格　再来一次',true)+replay,'售出')
  return
 }
 if(night){
  let extra=false,clean=false,detail=''
  if(pranks){
   extra=returns.done===3;clean=!count
   detail='找出 '+returns.done+' 只小鸭　·　被抓 '+count+' 次'
  }else if(selected===1){
   const r=run6.rescue
   extra=r.saved===2&&!r.misses;clean=!r.falls
   detail='救回 '+r.saved+' 只　·　滑落 '+r.falls+' 次'
  }else if(selected>=2){
   extra=player.collected===7
   clean=selected===2?!player.misses:selected===3?player.moves<=140:player.rung.size===8
   detail=selected===2?'失足 '+player.misses+' 次':
     selected===3?'共 '+player.moves+' 步　·　问路 '+player.hints+' 次':'醒狮 '+player.rung.size+' / 8　·　碰撞 '+player.dents+' 次'
  }
  nextCourse='menu'
  slip('夜宵加单　·　'+c[1],orders[selected].name,finishOrder(selected,scoreTime(),assisted,extra,clean,detail),
   action('Menu','空格　回到选菜',true)+action('KeyR','R　再来一份'),'沽清')
  return
 }
 const special=selected===0?!count:selected===1?run6.perfect>0:player.collected===7
 if(!cleared.has(selected)&&cleared.size===courses.length-1)nextCourse='summary'
 const {bits,newBest}=award(selected,scoreTime(),special,assisted)
 relay?.submit(selected,scoreTime(),bits,assisted)
 const caption=['鲈鱼从地沟滑进了河里。','盘子刚端上桌，虾一个甩尾藏进了茶盏。','天窗外，最后一笼蒸汽还托着你。','秤上多了几箱冰，少了一只蟹。','车到码头，七号桌的客人只等来了空盘。'][selected]
 const detail=['被抓 '+count+' 次','正中节拍 '+run6.perfect+' 次','失足 '+(player?.misses||0)+' 次',
  '走了 '+(player?.moves||0)+' 步，提示 '+(player?.hints||0)+' 次','铜钱 '+(player?.coins||0)+' 枚，碰撞 '+(player?.dents||0)+' 次'][selected]
 const continueTo=Number.isInteger(nextCourse)?'空格　下一道 · '+courses[nextCourse][1]+'　→':'空格　查看晚市总账'
 const row=(text,yes)=>'<div><span class="'+(yes?'':'faint')+'">'+(yes?'★':'☆')+'</span>'+text+'</div>'
 slip('晚 市 结 算　/　'+(selected+1)+' · 5',c[1],
  '<p>'+caption+'</p><p>'+clock(scoreTime())+(newBest?'　个人最佳':'')+'　·　'+detail+'</p><div class="lines">'+
  row('成功出逃',true)+row(c[6],bits&2)+row(c[5]+' 秒内通关'+(assisted?'（舒缓模式不计）':''),bits&4)+'</div>'+
  (relay?'<p>连台累计　'+clock(relay.clock())+'　'+relay.delta()+'</p>':'')+
  (!canSave?'<p>本地存储不可用，本次记录仅在本窗口保留。</p>':''),
  action('Space',continueTo,true)+replay,'沽清')
}
function summary(){
 if(relay)return relaySummary()
 const total=records.reduce((sum,r)=>sum+marks(r.bits),0),all=cleared.size===courses.length
 const missing=records.findIndex(r=>!r.bits)
 nextCourse='menu'
 slip('金海大酒店　·　晚市总账',all?'今日沽清':'本晚已逃 '+cleared.size+' 道菜',
  '<div class="lines">'+courses.map((c,i)=>'<div>'+stars(records[i].bits)+c[1]+'　'+(records[i].best?clock(records[i].best):'')+'</div>').join('')+'</div><hr>'+
  '<p>'+total+' / 15 星　·　'+(total===15?'全席满星！七号桌，明天请早。':all?'五道菜全跑了。今晚，师傅改吃素。':'还有客人在等菜，快去帮忙！')+'</p>',
  (missing>=0?action('FirstMissing','继续挑战 · '+courses[missing][1],true):action('KeyG','G　码头合影',true)+action('KeyT','T　连台挑战'))+action('Menu','空格　返回菜单'))
}


function land(fell){
 sound(surface(fish)===2?'splash':'flop',fell?1.32:fish.small?.72:1)
 if(fell){
  for(let j of chefs)if(dist(j,fish)<=C.hear&&j.mode!==2){j.suspect(fish);j.react=C.react}
 }
}
function grab(j){
 if(shrimpMode)run6.slip=null
 if(shrimpMode)run6.captureDish=inside(fish,G.sink,.52)?3:1
 pendingSpray=null;holder=j;progress=0;remaining=C.limit;need=struggleGoal();count++
 let D=Infinity
 dishes.forEach(([q],i)=>{
  if(!q)return
  let t=dist(fish,pt(clamp(fish.x,q[0],q[1]),clamp(fish.z,q[2],q[3])))
  if(t<D){D=t;dish=i}
 })
 bindFish(j);sound('grip')
}
function mash(){
 grip.impulse=min(1.45,grip.impulse+.67);progress+=C.tap;sound('mash',min(1,progress/need))
 if(progress>=need){
  let caughtBy=holder;dropFish(caughtBy);holder=null;grip=null
  if(shrimpMode)fish.escape(caughtBy)
  else{fish.wet-=C.cost;fish.yaw=escapeYaw();fish.jump(0,true)}
  sound('escape')
 }
}
function tick(dt){
 time+=dt;shake*=Math.exp(-dt*16)
 if(stage)return stage.player.tick(dt,keys)
 if(options.help&&keys.Space&&(holder||shrimpMode&&run6.phase==='net')&&time>graceMash){
  graceMash=time+.121
  if(holder)mash()
  else mashNet()
 }
 if(time>=ticket&&(!shrimpMode||!run6.flood)){
  ticket+=C.period;sound('ticket');tell('来单了　·　'+courses[selected][1],1)
  let j=chefs[0]
  if(!j.mode&&!j.trip){j.trip=1;j.wait=C.delay}
 }
 if(shrimpMode)return tickShrimp(dt)
 if(pranks)returns.tick(time,squeak)
 if(holder){
  fish.wet-=C.dry*dt;remaining-=dt;progress=max(0,progress-C.decay*dt)
  holdTick(dt)
  if(remaining<=0)return finish(fish.wet<=0?dishes.length-1:dish)
 }else{
  fish.update(dt,keys)
  if(inside(fish,G.exit)&&fish.y<.025&&(!pranks||returns.done>=2))return finish(-1)
  let w=surface(fish)
  fish.wet=min(C.max,fish.wet+dt*(w===2?C.soak:w?0:-C.dry))
 }
 for(let j of chefs)j.update(dt)
 if(fish.wet<=0)return finish(dishes.length-1)
 if(time>=tip&&!fish.air&&!pranks){
  hint.textContent=''
  if(onTable(fish)&&time>C.first+C.delay-.1){
   teach('jump','按住空格蓄力　·　松开跃过挡水沿')
   teach('still','松开所有键，停稳 '+C.still+' 秒装死。冰盆里也能躲。')
  }else if(!onTable(fish)){
   teach('move','A / D 扭身，W 小扑腾　·　按住空格，朝地沟跳')
   teach('wet','鱼身发白就是快干了。水洼和桶里的水能救命。')
   teach('hide','桌下会切到侧视。师傅趴下后，等红圈锁定再跳开。')
   teach('still','松开所有键，停稳 '+C.still+' 秒装死。')
   if(inside(fish,G.wash))teach('slide','地滑！轻按 A / D 修正，滑进黄线间的地沟。')
  }
 }
}
function togglePhoto(){
 if(state==='photo'){
  state=photoFrom;photoFrom=null;$('#photoHint').hidden=true
  menu.hidden=state!=='menu';end.hidden=state!=='end'
  sound('page')
 }else if((state==='menu'||state==='end')&&cleared.size===5&&prefs.hidden){
  photoFrom=state;state='photo'
  end.hidden=menu.hidden=hud.hidden=true;$('#photoHint').hidden=false
  $('#veil').style.background=''
  sound('ticket')
 }
}
const remap={ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowUp:'KeyW',ArrowDown:'KeyS',Enter:'Space',NumpadEnter:'Space'}
const physical=new Set()
let usingPad=false,blurred=false,interrupted=false
function usePad(value){
 if(value===usingPad)return
 usingPad=value;document.body.classList.toggle('pad',value)
 $('#quit').textContent=(usingPad?'Ｂ　':'')+'退出'
 updatePrompts(true)
}
function updatePrompts(force=false){
 if(!usingPad&&!force)return
 for(const root of [statusPanel,hud,menu,end,prefs,toast,$('#album'),$('#photoHint'),$('#audioTip')]){
  if(force&&!usingPad&&root.hidden){
   // Old text nodes can outlive hidden sections. Restore them before the
   // keyboard can make their sections visible again.
   prompts(root,false)
  }else if(!root.hidden)prompts(root,usingPad)
 }
}
const controller=new Pad((key,down)=>{
 const code='Pad'+key
 remap[code]=key
 keyboard({code,gamepad:true,type:down?'keydown':'keyup',preventDefault(){}})
},()=>{
 for(const code of physical)if(code.startsWith('Pad'))physical.delete(code)
 if(usingPad&&state==='play')pause()
 usePad(false)
})
function pollInput(){
 if(blurred||!navigator.getGamepads)return
 let list
 try{list=navigator.getGamepads()}catch{return}
 controller.poll(list,!prefs.hidden?'settings':state==='play'&&selected!==3?'action':state)
}
document.addEventListener('pointerdown',()=>usePad(false))
function keyboard(e){
 if(interrupted)return
 const k=remap[e.code]||e.code,down=e.type==='keydown'
 if(!/^(Key[ADWSRPMNQHZGTFCE]|Space|Escape|Backspace|F11)$/.test(k))return
 if(down&&(e.altKey||e.ctrlKey||e.metaKey))return
 e.preventDefault()
 if(e.repeat)return
 // Keyboard events and rAF share the same monotonic time origin. Apply time
 // under the previous key state first, including presses shorter than a frame.
 if(e.isTrusted){
  const wasPlaying=state==='play'
  // Some hosts resume native input a frame before the animation clock.
  // An input cannot already have happened in a future simulation frame.
  advanceThrough(min(e.timeStamp,performance.now()))
  if(down&&wasPlaying&&state!=='play')return
 }
 if(down){
  usePad(!!e.gamepad)
  if(physical.has(e.code))return
  physical.add(e.code)
  // Enter and Space should activate the button reached with Tab.
  if(!e.gamepad&&k==='Space'&&e.target?.matches?.('button:focus-visible')){
   e.target.click()
   return
  }
  if(!e.gamepad&&e.target?.dataset?.setting!==undefined)settingsIndex=Number(e.target.dataset.setting)
 }else{
  physical.delete(e.code)
  if([...physical].some(code=>(remap[code]||code)===k))return
 }
 input(k,down)
}
function input(k,down=true){
 if(!down){
  const was=keys[k]
  keys[k]=false
  if(was&&state==='play'&&!stage&&!holder&&k==='Space'){
   if(shrimpMode)release6(prawn)
   else fish.release()
  }
  return
 }
 if(state!=='pause')sound('start')
 if(k==='F11'){fullscreen();return}
 if(album.visible)return album.input(k)
 if(nightInvited){
  if(k==='Escape'||k==='Menu')showMenu()
  else if(k==='Space'){
   nightInvited=false;night=true
   changeCourse(selected);startCourse(selected)
  }
  return
 }
 if(state==='menu'&&!menu.hidden&&prefs.hidden){
  if(k==='KeyC')return album.open(selected)
  if(k==='KeyE'&&available(selected))return offerSupper()
 }
 if(state==='photo'){
  if(['KeyG','Space','Escape'].includes(k))togglePhoto()
  return
 }
 if(closing){
  if(k==='Escape'||k==='Menu')showMenu()
  if(k==='Space')desk?.quit()
  return
 }
 if(invitation){
  if(k==='Escape'||k==='Menu')showMenu()
  if(k==='Space'){invitation=false;relay=new Relay(options.help);startCourse(0)}
  return
 }
 if(k==='KeyT'&&cleared.size===courses.length&&prefs.hidden&&(state==='menu'||state==='end'&&nextCourse==='menu'))return offerRelay()
 if(k==='KeyG')return togglePhoto()
 if(k==='Quit'&&state==='menu')return confirmExit()
 if(k==='Menu'){showMenu();return}
 if(k==='FirstMissing'){startCourse(records.findIndex(r=>!r.bits));return}
 if(k==='KeyM'||k==='KeyN'){
  toggleAudio(k);save();printBoard();if(!prefs.hidden)preferences();return
 }
 if(!prefs.hidden)return settingKey(k)
 if(k==='KeyQ'&&state!=='end'){
  if(state==='play')pause()
  displayPrefs(true);settingsIndex=0;preferences();return
 }
 if(k==='Escape'){
  if(state==='play')pause()
  else if(state!=='menu')showMenu()
  else if(desk)confirmExit()
  return
 }
 if(state==='menu'){
  if(k!=='Space'&&!sound.menuMusic&&sound.engine){sound.menuMusic=true;sound('menu')}
  if(['KeyA','KeyD','KeyW','KeyS'].includes(k)){
   const dir=k==='KeyD'||k==='KeyS'?1:-1
   changeCourse((selected+dir+courses.length)%courses.length)
   sound('page')
  }
  if(k==='Space')startCourse(selected)
  return
 }
 if(k==='KeyR'&&!(relay&&state==='end'&&nextCourse!==null))return restart()
 if(k==='Backspace'&&(stage||passed)&&!(state==='end'&&nextCourse!==null))return retry()
 if(state==='end'){
  if(k!=='Space')return
  if(nextCourse==='menu')return showMenu()
  if(nextCourse==='summary')return summary()
  if(nextCourse!==null)return startCourse(nextCourse)
  return retry()
 }
 if(k==='KeyP'||state==='pause'&&k==='Space')return pause()
 if(state!=='play')return
 if(k==='KeyF'||k==='Space'&&selected===3)return tryMove()
 if(stage){
  keys[k]=true;stage.player.press(k);return
 }
 if(shrimpMode&&run6.balance&&!keys[k]&&(k==='KeyA'||k==='KeyD')){
  tapOil(run6.balance,k==='KeyA'?-1:1)
 }
 keys[k]=true
 if(!shrimpMode&&k==='KeyW'&&!holder&&!fish.wait&&!fish.cd&&!fish.air&&!fish.stun&&fish.load<0)fish.jump(-1)
 if(k==='Space'){if(holder)mash();else if(shrimpMode)aim6(prawn);else fish.press()}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.dish!==undefined&&state==='menu'&&prefs.hidden){
  const i=Number(b.dataset.dish)
  if(i===selected)input('Space')
  else{sound('start');changeCourse(i);sound('menu');sound.menuMusic=true;sound('page')}
 }else if(b.dataset.setting!==undefined){
  settingsIndex=Number(b.dataset.setting)
  const rect=b.getBoundingClientRect()
  const byKey=e.detail===0
  settingKey(!byKey&&e.clientX<rect.left+rect.width*.5?'KeyA':'KeyD')
  if(byKey)prefs.querySelector('.row.chosen')?.focus()
 }else if(b.dataset.act)input(b.dataset.act)
 b.blur()
})
onkeydown=onkeyup=keyboard
onblur=()=>{
 blurred=true;controller.suspend();physical.clear();keys={}
 if(state==='play')pause()
 else if(state==='menu'||state==='end'||state==='photo')sound('pause')
}
onfocus=()=>{blurred=false;if(!interrupted&&(state==='menu'||state==='end'||state==='photo'))sound('resume')}
document.onvisibilitychange=()=>{if(document.hidden)onblur();else if(document.hasFocus())onfocus()}
// On a driver reset, let Three recreate its resources. Don't let the timer
// or controller advance a run behind the recovery message.
renderer.domElement.addEventListener('webglcontextlost',ev=>{
 ev.preventDefault()
 interrupted=true;controller.suspend();physical.clear();keys={}
 if(state==='play')pause()
 else sound('pause')
 menu.inert=end.inert=prefs.inert=$('#album').inert=true
})
renderer.domElement.addEventListener('webglcontextrestored',()=>{
 interrupted=false;steppedTo=last=performance.now()
 end.inert=!prefs.hidden;menu.inert=!prefs.hidden||album.visible
 prefs.inert=$('#album').inert=false
 $('#loading').hidden=true
 grade()
 if(!blurred&&state!=='pause')sound('resume')
})


// 侧视保持桌边水平，沿鱼的位置横移，尽量从来手的对侧观察。
let viewMode=null,sideSign=1,sideBias=0,camYaw=0,camRange=1,camLift=0,blend=0,clearance=1
// 虾的机位距离只有 35 厘米，按毫米采样同一套锅沿、架底和墙体，避免方盒四角把镜头挤到眼睛里。
function shrimpSight(eye,to){
 const n=max(1,Math.ceil(eye.distanceTo(to)/.005)),dx=(to.x-eye.x)/n,dy=(to.y-eye.y)/n,dz=(to.z-eye.z)/n
 const start=shrimpRoom.body(eye.x,eye.y-.01,eye.z)
 for(let i=1;i<=n;i++){
  let x=eye.x+dx*i,y=eye.y+dy*i,z=eye.z+dz*i
  if(x<.005||z<.005||x>X-.005||z>Z-.005||y<.008||y>H-.01)return max(0,(i-2)/n)
  let b=shrimpRoom.body(x,y-.01,z)
  if(b&&b!==start)return max(0,(i-2)/n)
 }
 return 1
}
function shrimpCamera(eye,to){
 let f=shrimpSight(eye,to)
 if(f>.51)return {f,pos:to.lerpVectors(eye,to.clone(),f)}
 let x=to.x-eye.x,z=to.z-eye.z,best=eye.clone().lerp(to,f),score=best.distanceTo(eye)
 // 靠着灶台、碰到吊柜或墙角时，优先升高或压低，最后才向一侧错开。
 for(let [turn,lift,zoom] of [[0,.19,.18],[0,-.026,.86],[0,.165,0],[.87,.095,.66],[-.87,.095,.66],[1.55,.05,.56],[-1.55,.05,.56]]){
  let alt=V(eye.x+zoom*(x*cos(turn)+z*sin(turn)),eye.y+lift,eye.z+zoom*(z*cos(turn)-x*sin(turn)))
  let k=shrimpSight(eye,alt)
  alt.lerpVectors(eye,alt.clone(),k)
  let grade=min(.18,eye.distanceTo(alt))*(1-.33*abs(turn))*(lift<0?.86:1)
  if(grade>score){score=grade;best=alt}
  if(score>=.18)break
 }
 return {f:min(.51,max(f,score)),pos:best}
}
function safeRange(eye,to,list){
 let f=1
 for(let q of list){
  let u=hit(eye,to,q,.025)
  if(u<=1&&mix(eye.y,to.y,u)<q[4]+.016&&mix(eye.y,to.y,u)>(q[5]||0)-.018)f=min(f,u)
 }
 for(let [k,limit] of [['x',X],['z',Z]]){
  let bound=clamp(to[k],k==='z'&&onTable(fish)?-2:.04,limit-.04)
  if(bound!==to[k])f=min(f,(bound-eye[k])/(to[k]-eye[k]))
 }
 return clamp(f-.017,.06,1)
}
function camera(dt,t){
 let p=fish
 if(film6(p)){
  // 特写由锅、笊篱和送餐车的实际位置驱动。
 }else if(state==='menu'){
  portraitCamera(cam,p,shrimpMode,t,options.reduce)
 }else{
  heading+=diff(p.yaw-heading)*(1-Math.exp(-dt/C.lag))
  let table=cover(p),front=dir(heading),mode=holder?'grip':table?'side':'follow',
      fresh=!viewMode,enter=mode!==viewMode
  const leaving=!holder&&!table&&!shrimpMode&&p.air&&p.y<C.gap&&p.origin<.1&&
   inside(p,island,.441)&&(p.x>island[1]&&front.x>.21||p.x<island[0]&&front.x<-.21)
  const framing=table||(leaving?island:null)
  let cut=!!framing||!!(grip?.low&&grip.rise<.52)
  let field=cut?fences.filter(q=>q!==cart&&q!==island):shrimpMode?[]:solids.concat(fences.slice(-1))
  // 从地面跳向长桌时，鱼会短暂高于桌底，贴着抽屉再落下。
  // 沿来路提前压低，不因这一小段高度越过扑来的厨师头顶。
  const skim=!shrimpMode&&!holder?skimCounter(p):0
  const skew=front.x>0?.413:-.413,approach=front.z>0?-1:1
  const ease=shrimpMode?C.sideEase:.31
  if(enter&&!fresh)blend=ease
  if(mode==='side'&&enter){
   let threat=chefs.reduce((a,b)=>dist(p,a)<dist(p,b)?a:b)
   let eye=V(p.x,.09,p.z),best=-1
   for(let sign of [-1,1])for(let skew of [0,-.37,.37]){
    let pos=V(p.x+skew,.19,p.z+sign*(shrimpMode?S.side:C.sideRange))
    let clarity=safeRange(eye,pos,field)
    let score=clarity+(sign*(p.z-threat.z)>0?.33:0)-abs(skew)*.27
    if(score>best){best=score;sideSign=sign;sideBias=skew}
   }
   if(skim){sideSign=approach;sideBias=skew}
  }
  viewMode=mode
  let aimTo=mode==='follow'&&p.load>=0?.57+.45*p.load:0
  aim=mix(aim,aimTo,1-Math.exp(-dt*15))
  let eye=V(p.x,p.y+.064,p.z),look=V(front.x*(.55+aim*.45),.031,front.z*(.55+aim*.45))
  let offset=V(-front.x*C.back+front.z*aim*.72,C.up-.064+aim,-front.z*C.back-front.x*aim*.72)
  // On the long edge of the counter, use the open shoulder for a charge.
  // Keep the camera the same side of the slab as the fish.
  if(!shrimpMode&&mode==='follow'&&p.y<.39&&aim>.01){
   const edge=smooth(p.x,island[0]-.48,island[0]+.39)*(1-smooth(p.x,island[1],island[1]+.65))
   const side=p.z>mid(island).z?1:-1
   const rim=side>0?p.z-island[3]:island[2]-p.z
   const k=edge*(1-smooth(rim,.226,.961))*smooth(aim,.1,.6)*(1-smooth(p.y,.18,.39))
   offset.z+=side*max(0,.247*aim-offset.z*side)*k
  }
  if(pranks&&mode==='follow'){
   const start=(1-smooth(p.z,1.28,2.102))*(1-smooth(p.x,1.46,2.158))
   if(start){
    offset.lerp(V(-.768,.421+aim*.121,-.456),start)
    look.lerp(V(.184,.041,.56),start)
   }
   const e=returns.flight(t)
   if(e){
    const u=t-e.at,w=smooth(u,0,.322)*(1-smooth(u,.951,1.399))*(1-smooth(dist(p,e),1.43,2.24))*(1-.63*aim)
    const gesture=options.reduce?w*.51:w
    look.x=mix(look.x,.61*(e.x-p.x),gesture)
    look.z=mix(look.z,.61*(e.z-p.z),gesture)
    look.y+=(e.i===1?.208:.293)*gesture
    offset.y+=(e.i===1?.246:.329)*gesture
    if(e.i===2)offset.z+=gesture*.493*smooth(p.z,island[3]-.086,island[3]+.123)
    if(e.i===1){
     const clear=gesture*(1-smooth(p.x,3.24,3.75))*smooth(p.z,3.41,3.673)
     offset.z+=.319*clear;offset.x-=.146*clear
    }
   }
  }
  if(shrimpMode){
   eye.y=p.y+.016
   look.set(front.x*.19,.003+aim*.094,front.z*.19)
   offset.set(-front.x*S.back+front.z*aim*.154,S.up-.016+aim*.064,-front.z*S.back-front.x*aim*.154)
   if(run6.flood&&p.y>2.21){
    const wide=smooth(p.y,2.21,2.60)*smooth(t-run6.wetAt,.084,.53)
    // 离开喷头时从侧边看跃出的轨迹，镜头留在吊顶下。
    offset.lerp(V(-front.x*.256+front.z*.245,min(.173,H-.065-eye.y),-front.z*.256-front.x*.245),wide)
    look.lerp(V(front.x*.047,-.018+aim*.047,front.z*.047),wide)
   }
   if(run6.flood&&p.y>.32&&p.y<2.51){
    // 不蓄力也能从喷淋台爬下来，在料盆和叠盘之间落脚。
    // 提前越过夹单架，保留桌沿和下一段积水的方向。
    const land=smooth(p.y,.32,.61)*(1-smooth(p.y,1.08,2.51))*
     smooth(p.x,5.375,5.687)*(1-smooth(p.x,6.43,6.74))*
     smooth(p.z,2.655,2.811)*(1-smooth(p.z,3.369,3.704))
    offset.lerp(V(-.149,.226+.053*aim,-.038),land)
    look.lerp(V(front.x*.028,.003+aim*.023,front.z*.047),land)
   }
   if(run6.flood&&p.y>1.32&&p.y<2.79){
    // 沿黄铜圈步行离开时，从管托外侧看落差。
    const edge=smooth(p.x,HEAD.x+.072,HEAD.x+.274)*(1-smooth(p.x,HEAD.x+.428,HEAD.x+.65))*
     smooth(p.y,1.32,2.19)*(1-smooth(p.y,2.611,2.79))
    offset.lerp(V(-.022,.171,-.291),edge)
    look.lerp(V(front.x*.035,-.032,front.z*.035),edge)
   }
   if(inPipe(p)&&!run6.flood){
    offset.y+=.069
    look.x*=.731;look.z*=.731
   }
  }
  if(mode==='side'){
   let slab=table===cart?C.cartGap:C.gap
   eye.y=clamp(.049+p.y,.094,slab-.075)
   offset.set(sideBias,slab*.49-eye.y,sideSign*C.sideRange)
   if(!shrimpMode&&table===island){
    // 靠近短边时绕过近侧支脚，优先保持金属整根可见。
    offset.x=mix(offset.x,-.648,smooth(p.x,island[1]-.526,island[1]-.153))
    offset.x=mix(offset.x,.648,1-smooth(p.x,island[0]+.153,island[0]+.526))
   }
   look.set(0,.022,0)
   if(shrimpMode){eye.y=min(p.y+.019,slab-.026);offset.set(sideBias*.42,slab*.34-eye.y,sideSign*S.side);look.y=.014}
  }else if(mode==='grip'){
   let g=grip,F=dir(holder.yaw)
   eye.copy(g.focus)
   offset.set(F.x*C.gripView-.163*F.z,.052,F.z*C.gripView+.163*F.x)
   if(g.low){
    // 贴着桌沿跟拍抽手。镜头在抬臂前就离开桌底，越过台面再回正。
    let around=smooth(g.age,C.gripClose,C.gripClose+C.pullTime)*(1-smooth(g.age,C.gripClose+C.pullTime+C.liftTime,C.gripClose+C.pullTime+C.liftTime+.56))
    let along=mix(C.gripView,.186,around),across=mix(.075,.411,around)
    offset.set(F.x*along+F.z*across,mix(.041,.113,g.rise),F.z*along-F.x*across)
   }
   look.set(0,.025,0)
   if(shrimpMode){offset.multiplyScalar(.67);look.y=.012}
  }else{
   for(let j of chefs){
    let v=dir(j.yaw),back=(j.release?.retreat||0)*clamp(j.retract/C.crawlRise)
    let x=j.x-v.x*back,z=j.z-v.z*back
    if(hypot(x-p.x,z-p.z)>.35)field.push([x-.22,x+.22,z-.22,z+.22,C.height])
   }
   // 挣脱的第一段先沿抛物线跟拍，避免绕进厨师的肩背。
   if(p.ejected&&p.air){
    look.multiplyScalar(.31)
    offset.y+=min(.56,H-p.y-.5)
   }
   if(skim){
    offset.lerp(V(skew,.361-eye.y,approach*.998),skim)
    look.multiplyScalar(1-skim)
   }
  }
  if(!shrimpMode&&mode==='follow'&&onTable(p)){
   const frame=(1-smooth(aim,0,.443))*(1-smooth(p.y-G.board[4],.096,.32))
   const alert=chefs.find(j=>j.attack&&!j.attack.hit)?.attack
   const hand=alert?1-smooth(alert.t/alert.duration,.443,.829):0
   offset.lerp(V(-.571*front.z-.685*front.x,.374,.571*front.x-.685*front.z),frame)
   look.lerp(V(-.029,.135+.119*hand,.134),frame)
  }
  let yaw=atan2(offset.x,offset.z),rad=hypot(offset.x,offset.z)
  // In this area the board and the narrow splash lip are below a high
  // over-the-sink shot. A zero-distance hit would snap the lens to the fish.
  if(!shrimpMode&&!cut&&onTable(p)){
   field=field.filter(q=>!lips.includes(q)&&q!==G.board)
   if(mode==='grip')offset.y+=.265*(1-grip.rise)
  }
  let k=blend>0?clamp(dt*(shrimpMode?3.2:1.84)/blend):1
  const turn=diff(yaw-camYaw)*k
  camYaw+=fresh||shrimpMode?turn:clamp(turn,-dt*9.2,dt*9.2)
  camRange=mix(camRange,rad,k)
  camLift=mix(camLift,offset.y,k)
  let v=eye.clone().add(V(sin(camYaw)*camRange,camLift,cos(camYaw)*camRange))
  let f
  if(shrimpMode&&!cut){
   let shot=shrimpCamera(eye,v);f=shot.f;v=shot.pos
  }else{
   f=safeRange(eye,v,field)
   if(!shrimpMode){
    // Follow a continuous boom around kitchen furniture. A cheap AABB hit
    // can disappear in one step as a moving cart or a cook clears the line.
    clearance=mix(clearance,f,fresh?1:1-Math.exp(-dt*(f<clearance?9.5:8.5)))
    const pull=1-smooth(clearance,.13,.95)
    f=max(clearance,mode==='grip'?.83:table?.79:.73)
    if(skim)f=mix(f,max(f,.952),skim)
    v.lerpVectors(eye,v.clone(),f)
    if(!table)v.y+=min(H-.12-v.y,.637*pull*(mode==='follow'?1:.54))
   }else v.lerpVectors(eye,v.clone(),f)
  }
  if(table){
   const ceiling=(table===cart?C.cartGap:C.gap)-.035
   v.y=clamp(v.y+.065*(1-f),.06,ceiling)
  }
  if(!shrimpMode&&!fresh&&!holder){
   if(!table&&p.air)for(const [q,gap] of [[island,C.gap],[cart,C.cartGap]]){
    if(p.y>=gap+.032||!inside(p,q,.36))continue
    const edge=max(0,q[0]-p.x,p.x-q[1],q[2]-p.z,p.z-q[3])
    v.y=min(v.y,gap-.038+.78*smooth(edge,.05,.36))
   }
   if(skim&&!table)v.y=mix(v.y,.367,skim)
   // Start dipping before crossing under a counter. The eye is outside the
   // table at entry, so there is no need to snap it below the slab.
   v.y=clamp(v.y,cam.position.y-9*dt,cam.position.y+9*dt)
   if(framing&&inside(v,framing,.036))v.y=min(v.y,(framing===cart?C.cartGap:C.gap)-.035)
  }
  if(dt)v.y+=(options.reduce?0:shake)*sin(t*134)*(shrimpMode?.36:1)
  if(shrimpMode)v.y=min(H-.018,v.y)
  let target=eye.clone().addScaledVector(look,min(1,f*1.37)*clamp(1-blend/ease))
  if(skim){
   target.x-=skew*.572*skim
   target.y+=(.214*smooth(p.vy,-.353,.631)-.072)*skim
  }
  if(mode==='grip'&&grip.low&&table)v.y=min(v.y,(table===cart?C.cartGap:C.gap)-.04)
  // A raised hand can be behind a stack of plates, even if the cook's
  // feet have a clear path. Clear the scenery, keep the hand and sleeve.
  cutaway.value.set(eye.x,eye.y,eye.z,cut?(holder||leaving?2:1):shrimpMode?-2:onTable(p)?0:skim>.73?-1:holder?-4:-3)
  if(shrimpMode&&run6.flood&&(p.y>2.78&&dist(p,HEAD)>.314||
      p.y>=island[4]&&p.y<1.32&&p.x>5.81&&p.x<6.25&&p.z<3.25&&p.z>island[2]-.02))cutaway.value.w=-1
  // 按整根支脚到视线的距离淡出，避免镜头抽近，桌脚碰撞仍在。
  postMask.value.w=0
  if(cut){
   let q=framing||holder.attack.table,dx=v.x-eye.x,dz=v.z-eye.z
   for(let x of [q[0]+.06*sx,q[1]-.06*sx])for(let z of [q[2]+.06*sz,q[3]-.06*sz]){
    let u=((x-eye.x)*dx+(z-eye.z)*dz)/max(.001,dx*dx+dz*dz)
    if(u<=0||u>1.1)continue
    let offset=hypot(x-eye.x-u*dx,z-eye.z-u*dz)
    let fade=leaving?1-smooth(offset,.13,.167):(1-smooth(offset,holder?.162:.068,holder?.275:.18))*(holder?1:.87)
    if(fade>postMask.value.w)postMask.value.set(x,z,q===cart?C.cartGap:C.gap,fade)
   }
  }
  cam.position.copy(v);cam.lookAt(target)
  blend=max(0,blend-dt)
 }
 roof.visible=!shrimpMode&&cam.position.y<H-.12;bareRoof.visible=shrimpMode&&cam.position.y<H-.012;wall.visible=cam.position.z>(shrimpMode?.002:.04)
 cam.updateMatrixWorld()
}
function ui(){
 let p=fish,a=chefs.find(j=>j.attack&&!j.attack.hit)?.attack,chase=chefs.some(j=>j.mode===2)
 info.textContent=holder?'':a?a.low?(a.t<a.follow?'师傅趴下了　·　留意手影':'手已伸入　·　跳出红圈！'):a.t<a.follow?'手影跟随　·　快躲':'落点锁定！':time<until?note:chase?'追捕中':p.stun?'扑腾失控':shrimpMode?p.heat>=S.tremor?'太烫了　·　快降温':p.env.zone(p)==='自然降温'?'':p.env.zone(p):''
 dead.hidden=!p.dead||!!holder||!!a||(!shrimpMode&&!!splash&&time-splash.start<1.2)
 let xy=V(p.x,p.y+(shrimpMode?.044:.125),p.z).project(cam)
 dead.style.left=(1+xy.x)*50+'%';dead.style.top=(1-xy.y)*50+'%'
 hint.hidden=!!holder;struggle.hidden=!holder
 if(holder){
  $('#struggle span').textContent=(options.help?'按住空格挣脱　':'连按空格挣脱　')+remaining.toFixed(1)+' 秒'
  $('u').style.width=100*progress/need+'%'
 }
 $('#veil').style.background=!shrimpMode&&p.wet<C.low?'radial-gradient(ellipse,transparent 38%,rgba(255,255,255,'+clamp(1-p.wet/C.low)+'))':''
 practiceUI();travelUI()
}
// 标题画面由关卡原模实时演出，空格键复原开场站位
scene.traverse(m=>{
 if(m.isMesh&&m!==floor&&!m.material.transparent)m.layers.enable(1)
})
function attract(){
 Object.assign(fish,{x:1.97,y:G.board[4],z:.354,yaw:-1.85})
 let [j,k]=chefs
 station(j,2.15,1.086,PI)
 station(k,6.76,2.16,-2.51)
 focusShadow(fish)
 j.attack={t:C.wind*.86,duration:C.wind,x:fish.x+.096,y:fish.y,z:fish.z+.12,hit:true,limit:C.catch}
}
attract()
let last=performance.now(),steppedTo=last,acc=0
function advanceThrough(now){
 if(!(now>steppedTo))return
 const dt=min(.1,(now-steppedTo)*.001)
 steppedTo=now
 advanceSimulation(dt)
}
function advanceSimulation(dt){
 if(state!=='play')return
 acc+=dt*(options.help?.8:1)
 // Round the accumulated time to the nearest simulation tick. Keep the
 // signed residual so a slightly early refresh cannot shorten a turn.
 while(acc>=C.tick*.5&&state==='play'){tick(C.tick);acc-=C.tick}
}
// Link hidden effects after the first preview has drawn. In particular
// the sprinkler floor is swapped in the middle of an input window.
let kitchenPass,panPass,teaPass,wetPass,panReflection
function prepareKitchen(){
 if(kitchenPass!==renderer.info){
  for(const m of [arc,landing,drops[0],tailSpray.spray,bassFish.mesh])renderer.compile(m,cam,scene)
  kitchenPass=renderer.info
 }
 if(shrimpMode&&panPass!==renderer.info){
  renderer.compile(scene,cam)
  renderer.compile(stage6.water.surface,cam,scene)
  panPass=renderer.info
 }
 if(C.reflection&&(wetPass!==renderer.info||shrimpMode&&panReflection!==renderer.info)){
  reflected.layers.set(1)
  renderer.setRenderTarget(waterRT)
  for(const m of [drops[0],tailSpray.spray,bassFish.mesh])renderer.compile(m,reflected,scene)
  wetPass=renderer.info
  if(shrimpMode){
   renderer.compile(stage6.root,reflected,scene)
   renderer.compile(prawn.mesh,reflected,scene)
   panReflection=renderer.info
  }
  renderer.setRenderTarget(null)
 }
}
function frame(now){
 if(interrupted){requestAnimationFrame(frame);return}
 pollInput()
 const dt=clamp((now-last)*.001,0,.1)
 last=now
 advanceThrough(now)
 if(state==='photo'){
  const i=getStage(4).view
  i.camera.aspect=cam.aspect;i.camera.updateProjectionMatrix()
  lighting(4,now*.001);i.draw(now*.001,false,options.reduce,true)
  i.reflect?.(renderer,i.camera,0)
  renderer.render(i.scene,i.camera)
  stageHUD();updatePrompts()
  requestAnimationFrame(frame);return
 }
 let t=state==='menu'?now*.001:time
 if(stage){
  const {camera,scene:room,draw}=stage.view
  camera.aspect=cam.aspect;camera.updateProjectionMatrix()
  lighting(selected,t)
  draw(t,state==='menu',options.reduce)
  stage.view.reflect?.(renderer,camera,options.quality,state==='menu')
  stageHUD();updatePrompts()
  renderer.render(room,camera)
  if(state==='play')album.frame(renderer.domElement,selected,time)
  if(selected===2&&teaPass!==renderer.info){
   renderer.compile(room,camera);teaPass=renderer.info
  }
  requestAnimationFrame(frame);return
 }
 if(!holder)fish.pose(t,false)
 if(pranks)trays.draw(t,fish,options.reduce)
 if(shrimpMode&&run6.phase==='wok'&&run6.flip)fish.mesh.animate(t,fish.heat,max(fish.load,0),true,false)
 if(shrimpMode)panRack.animate(t)
 stage6.update(t)
 for(let puff of steamPuffs)puff.visible=!shrimpMode||!run6.flood
 preview()
 if(state==='menu')posePortrait(shrimpMode,fish,chefs[0],shade,mark,furnishings,t,options.reduce)
 for(let j of chefs)j.draw()
 camera(state==='pause'?0:dt,t);ui();stageHUD();updatePrompts()
 accents(t);reflectFloor(t)
 renderer.render(scene,cam)
 if(state==='play')album.frame(renderer.domElement,selected,time)
 prepareKitchen();requestAnimationFrame(frame)
}
grade();printBoard()
if(previewOrder!==null){changeCourse(previewOrder);offerSupper()}
// Open the output device during native loading. Hold audio suspended until
// user input. On the web, create AudioContext only inside a user gesture.
if(desk){
 sound.prepared=createSoundBus()
 sound.prepared?.ctx.suspend().catch(()=>{})
}
$('#loading').hidden=true
requestAnimationFrame(frame)
