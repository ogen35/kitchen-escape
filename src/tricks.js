// Optional actions. All five courses remain completable without them.
export const moves=[
  {short:'甩尾泼水',tip:'师傅伸手时，按 F 甩水吓他一跳',miss:'等师傅伸出手，在落地时甩水',cool:5},
  {short:'抱紧油管',tip:'身子歪了，按 F 抱紧油管，停稳再爬',miss:'爬上油管后才能抱紧',cool:4},
  {short:'再扑一下',tip:'空中按 F 再扑一次，落在笼面后恢复',miss:'等到腾空，再按 F 扑翅借力',cool:0},
  {short:'夹住回拉',tip:'贴着箱子按空格，把它向后拉一格',miss:'贴住箱子，身后留一格空位',cool:0},
  {short:'按铃让道',tip:'一排餐车靠近时按 F 鸣铃，让它们撤开',miss:'前方有餐车时，看左上角的餐铃提示',cool:5.6}
]
export function brake(b){
  if(!b||b.coast||b.hold>0)return false
  b.hold=.85;b.velocity=0;b.flash=0;b.flick=0;b.warning=false
  return true
}
export function gripRail(b,dt){
  if(!(b.hold>0))return false
  b.hold=Math.max(0,b.hold-dt)
  b.brace=Math.min(1,(.85-b.hold)/.1,b.hold/.21)
  b.lean*=Math.exp(-dt*10)
  b.velocity=0
  return true
}
