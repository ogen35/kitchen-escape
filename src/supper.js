import {courses,cleared,marks,clock,stars} from './service.js'
import {cameo} from './souvenir.js'

// Bonus orders belong to the same five dishes. A guest can retry one order
// as often as they like, without changing the regular clock, chain or stars.
const key='jinri-guqing.supper.v1'
export const orders=[
  {name:'今晚不洗碗',route:'谁在盘子底下叫？找出两只小鸭，再趁师傅分心，跳进地沟。',help:'A / D 扭身，按住空格蓄力，松开跳。靠近红盆按 F 甩水，顺便补满湿度。',goals:['找出两只鸭再逃走','三只鸭全找到','全程没被抓'],note:'七号桌退回三摞盘子，投诉说会叫。'},
  {name:'一盘三虾',route:'左右漏勺里各有一只同伴。顺着油管，把它们都捎上。',help:'点按 A / D，向漏勺一侧倾斜救虾。倾斜过头时按 F 抱紧。',goals:['三只一起逃走','两次都一把接住','全程没滑落'],note:'七号桌点了盘虾，茶盏里却多了六只眼睛。'},
  {name:'一盏两路',route:'青瓷盏藏着一股蒸汽。站稳一拍，借它飞上花盏，也能沿下层蒸笼走。',help:'D 向右跑，空格跳起或滑翔。空中按 F 再扑翅，落脚后恢复。',goals:['从天窗逃走','找齐三张金单','全程没失足'],note:'这盏花茶飞得真高。'},
  {name:'逆风卸货',route:'五个新货台。先把贴墙的货箱拉出来，再绕到另一边推上地秤。',help:'贴着箱子按空格回拉，身后要留一格。W A S D 推箱，Z 撤步，H 问路。',goals:['通过五个货台','找齐三张金单','140 步内完成'],note:'卸货单最下面，有个小小的蟹钳印。'},
  {name:'末班渡轮',route:'末班船要开了。路上有八座醒狮灯架，鸣铃把它们叫醒，让餐车退到两边。',help:'A / D 换道，空格跳，S 钻帘。看见金色提示时按 F 鸣铃。',goals:['赶上末班船','找齐三张金单','叫醒全部八只狮子'],note:'最后一班渡轮，差一点就开走了。'}
]
const published=new Set([0,1,2,3,4])
const read=()=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
const stored=read()
export const nightBills=orders.map((_,i)=>{
 const b=stored?.[i]
 const num=Number.isInteger(b?.bits)&&b.bits>0&&b.bits<8&&(b.bits&1)?b.bits:0
 return {bits:num,best:num&&Number.isFinite(b?.best)&&b.best>0&&b.best<1e6?b.best:0,
   wins:num&&Number.isInteger(b?.wins)&&b.wins>0&&b.wins<1e7?b.wins:0}
})
// This constant is set only for a standalone development playtest.
export const previewOrder=typeof __NIGHT_PREVIEW__==='number'?
 (published.has(Number(location.hash.slice(1))-1)?Number(location.hash.slice(1))-1:__NIGHT_PREVIEW__):null
export const available=i=>published.has(i)&&(previewOrder!==null||cleared.has(i))
export const supperStars=()=>nightBills.reduce((n,row)=>n+marks(row.bits),0)
export function nightKey(i){
 if(!available(i))return ''
 return '<button data-act="KeyE" id="supperKey">E　夜宵加单　'+stars(nightBills[i].bits)+'</button>'
}
export function supperIntro(i){
 const o=orders[i],r=nightBills[i]
 return '<div class="order-image">'+cameo(i)+'<div>'+courses[i][1]+'<br>'+stars(r.bits)+'</div></div>'+
   '<p>'+o.route+'</p><p class="signature">'+o.help+'</p>'+
   '<div class="lines">'+o.goals.map((g,k)=>'<div><span>'+(r.bits&1<<k?'★':'☆')+'</span>'+g+'</div>').join('')+'</div>'+
   '<p>'+(r.wins?'完成 '+r.wins+' 次　·　最快 '+(r.best?clock(r.best):'—'):'单独记星，可随时重试。')+'</p>'
}
export function finishOrder(i,t,assisted,special,clean,detail){
 const r=nightBills[i],o=orders[i],bits=1|(special?2:0)|(clean?4:0)
 const first=!r.wins,wasFull=supperStars()===15
 r.bits|=bits;r.wins++
 if(!assisted&&(!r.best||t<r.best))r.best=t
 let saved=true
 try{localStorage.setItem(key,JSON.stringify(nightBills))}catch{saved=false}
 const extra=supperStars()===15&&!wasFull?'夜宵满星，金海大酒店终于打烊！':
   first&&nightBills.every(q=>q.wins)?'夜宵全部出逃。':o.note
 return '<p>'+extra+'</p><p>'+clock(t)+'　'+detail+'</p>'+
  '<div class="lines">'+o.goals.map((g,k)=>'<div><span>'+(bits&1<<k?'★':'☆')+'</span>'+g+'</div>').join('')+'</div>'+
  '<p>这道加单　'+stars(r.bits)+'　·　夜宵共 '+supperStars()+' 星</p>'+
  (saved?'':'<p>本机无法保存本次记录。</p>')
}

