export const courses=[
 ['壹','清蒸鲈鱼','逃出后厨','等师傅转身，跳下案板，钻进地沟。',['A / D　扭身转向','W　小扑腾','按住空格　松开跳','松开所有键　装死'],26,'全程没被抓'],
 ['贰','白灼虾','搭车出逃','借颠锅弹进蒸汽，烫爆喷头搭车走。',['A / D　转向或纠偏','W　沿管爬行','按住空格　松开弹','蓄力时 W / S　调角度'],48,'命中一次颠锅节拍'],
 ['叁','白切鸡','蒸笼借风','乘蒸汽飞过点心档，别被笼盖扣住。',['A / D　左右跑','空格　起跳','按住空格　展翅滑翔','白色蒸汽　借力升高'],36,'找齐三张金单'],
 ['肆','避风塘炒蟹','冷库开闸','把冰货箱推上地秤，从冷库侧门溜出去。',['W A S D　走动推箱','Z　撤回一步','H　提示下一步','退格　重置本区'],90,'找齐三张金单'],
 ['伍','金牌乳猪','飞车散席','驾餐车冲过宴会厅，直奔金海码头。',['A / D　点按换道','空格　跳过横杆','S　俯身过布帘','按住 W　加速'],68,'找齐三张金单']
]
export const letters=['案板','炉台','点心档','冷库','宴会厅']
const key='jinri-guqing.profile.v2',legacy='jinri-guqing.cleared.v1'
const defaults={volume:80,muted:false,music:true,quality:1,help:false,reduce:false}
export const options={...defaults}
export const records=courses.map(()=>({best:0,bits:0,wins:0}))
export const cleared=new Set()
export let canSave=true
export const relayRecord={splits:[],wins:0,sweep:0}
export const total=splits=>splits.reduce((a,b)=>a+b,0)
const valid=t=>Number.isFinite(t)&&t>=0&&t<1e7
const stored=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
export function save(){
  try{
    localStorage.setItem(key,JSON.stringify({options,records,relay:relayRecord}))
    localStorage.setItem(legacy,JSON.stringify([...cleared]))
    canSave=true
  }catch{canSave=false}
}
const profile=stored(key)
const relay=profile?.relay
if(Array.isArray(relay?.splits)&&relay.splits.length===courses.length&&relay.splits.every(t=>valid(t)&&t>0)){
  relayRecord.splits=relay.splits.slice()
}
for(const k of ['wins','sweep'])if(Number.isSafeInteger(relay?.[k])&&valid(relay[k]))relayRecord[k]=relay[k]
for(const [k,v] of Object.entries(defaults)){
  const value=profile?.options?.[k]
  if(typeof v==='boolean'&&typeof value==='boolean')options[k]=value
}
if([0,1,2].includes(profile?.options?.quality))options.quality=profile.options.quality
if(valid(profile?.options?.volume))options.volume=Math.min(100,Math.round(profile.options.volume))
for(const [i,r] of records.entries()){
  const saved=profile?.records?.[i]
  if(Number.isInteger(saved?.bits)&&saved.bits>=1&&saved.bits<=7&&saved.bits&1){
    r.best=valid(saved.best)?saved.best:0;r.bits=saved.bits
    r.wins=Number.isInteger(saved.wins)&&valid(saved.wins)?saved.wins:1
    cleared.add(i)
  }
}
const stamps=stored(legacy)
if(Array.isArray(stamps))for(const i of stamps){
  if(Number.isInteger(i)&&i>=0&&i<courses.length){
    cleared.add(i);records[i].bits|=1
  }
}
export function award(i,t,special,assisted){
  const r=records[i],bits=1|(special?2:0)|(!assisted&&t<=courses[i][5]?4:0)
  const newBest=!assisted&&(!r.best||r.best>t)
  if(newBest)r.best=t
  r.wins++;r.bits|=bits;cleared.add(i);save()
  return {newBest,bits}
}
export const marks=n=>(n&1)+((n>>1)&1)+((n>>2)&1)
export function stars(bits){
  return '<span class="marks">'+[1,2,4].map(b=>bits&b?'★':'☆').join('')+'</span>'
}
export function clock(t){
  const n=Math.floor(t*10+.00001)
  return String(Math.floor(n/600)).padStart(2,'0')+':'+String(Math.floor(n/10)%60).padStart(2,'0')+'.'+n%10
}
export function stats(i){
  const r=records[i]
  return '<div>七号桌 <b>'+cleared.size+' / 5</b></div><hr><div>'+courses[i][1]+'　'+stars(r.bits)+'</div>'+
  '<p>最快　'+(r.best?clock(r.best):'— —')+'<br>目标　'+courses[i][5]+' 秒内<br>'+courses[i][6]+'</p>'+
  '<span class="stamp">'+(r.bits===7?'满星':r.bits?'沽清':'加急')+'</span>'
}

// 连台计时包含重开前花掉的时间。已过关的小票、暂停和结尾表演不走表。
export class Relay{
  constructor(assisted=false){
    this.assisted=assisted
    this.splits=[];this.bits=[];this.debt=0;this.restarts=0
    this.previous=relayRecord.splits.slice()
    this.best=false;this.finished=false
  }
  restart(t){
    this.debt+=t;this.restarts++
  }
  clock(t=0){
    return total(this.splits)+this.debt+t
  }
  submit(i,t,bits,assisted=false){
    if(this.splits.length!==i||this.finished||!valid(t))return
    this.assisted||=assisted
    this.splits.push(t+this.debt);this.bits.push(bits);this.debt=0
    if(this.splits.length===courses.length){
      this.finished=true
      relayRecord.wins++
      if(!this.assisted){
        this.best=!this.previous.length||this.clock()<total(this.previous)
        if(this.best)relayRecord.splits=this.splits.slice()
        if(this.bits.every(bits=>bits===7))relayRecord.sweep++
      }
      save()
    }
  }
  delta(){
    if(!this.previous.length||!this.splits.length||this.assisted)return ''
    const d=total(this.splits)-total(this.previous.slice(0,this.splits.length))
    return Math.abs(d)<.05?'持平':(d>0?'慢 ':'快 ')+Math.abs(d).toFixed(1)+' 秒'
  }
}
