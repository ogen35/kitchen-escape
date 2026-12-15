// Extra shifts at the harbour, inside the existing fourth course.
// They introduce pulling, turning a jammed box, then sliding between scales.
export const shiftTitles=['退一步','借条道','对开门','鱼肚白','最后一秤']
export const shifts=[
 [
  '####E####',
  '#   o   #',
  '### @ ###',
  '#   +   #',
  '# #   # #',
  '#       #',
  '#########'
 ],[
  '#######E#',
  '#$ #    #',
  '#o  ~~+ #',
  '# @# ## #',
  '#  #    #',
  '#    ## #',
  '#########'
 ],[
  '####E####',
  '#  # #  #',
  '#o  ~+  #',
  '# ## ## #',
  '#  +~  o#',
  '#   @   #',
  '#########'
 ],[
  '####E####',
  '#o #    #',
  '#  ~~ + #',
  '# # ## $#',
  '#   ~o  #',
  '#+## #  #',
  '# @     #',
  '#########'
 ],[
  '#E#######',
  '#  +# $ #',
  '# #   # #',
  '#o  ~~  #',
  '# # # # #',
  '# +~~  o#',
  '#   @#  #',
  '#########'
 ]
]
export function pullDirection(map,q,facing){
  let candidate=-1
  for(let d=0;d<4;d++){
    const shift=map.dirs[d],back=q.at-shift
    if(!q.boxes.includes(q.at+shift)||!map.cells[back]||map.cells[back]==='#'||back===map.exit||q.boxes.includes(back))continue
    if(d===facing)return d
    candidate=candidate===-1?d:-2
  }
  return candidate
}
export function tug(map,q,facing){
  const d=pullDirection(map,q,facing)
  if(d<0)return null
  const at=q.at-map.dirs[d],boxes=q.boxes.slice()
  boxes[boxes.indexOf(q.at+map.dirs[d])]=q.at
  return {at,boxes,got:q.got||map.gold===at}
}
// H calls exactly the same walking, sliding and claw rules as the player.
// d=4 is a single spacebar action. Facing disambiguates adjacent boxes.
export function solveShift(map,step,start=map.start,collect=false,face=1,allowTug=true){
  const id=(q,facing)=>{
    const [a,b=0]=q.boxes
    const key=((q.at*100+Math.min(a,b))*100+Math.max(a,b))*5
    return (key+facing)*2+Number(collect&&q.got)
  }
  const queue=[{q:start,parent:-1,face}]
  const seen=new Set([id(start,face)])
  for(let head=0;head<queue.length;head++){
    const prev=queue[head]
    for(let d=0;d<(allowTug?5:4);d++){
      const q=d<4?step(map,prev.q,d):tug(map,prev.q,prev.face)
      if(!q)continue
      if(q.at===map.exit){
        if(collect&&!q.got&&map.gold>=0)continue
        const path=[d]
        for(let j=head;j>0;j=queue[j].parent)path.push(queue[j].d)
        return path.reverse()
      }
      const face=d===4?pullDirection(map,prev.q,prev.face):d,k=id(q,face)
      if(!seen.has(k)){
        seen.add(k);queue.push({q,parent:head,d,face})
      }
    }
  }
  return null
}
