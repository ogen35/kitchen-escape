// Follow a gap or a ticket. Every move uses a regular key event.
export function ferryRoute(gongs=true){
 const logs=[]
 let index=0,last=0
 const send=(k,d=true)=>{logs.push([index,k,d]);input(k,d)}
 const tap=k=>{send(k);send(k,false)}
 return {logs,get index(){return index},advance(to){
   while(index<to&&qa.v.state==='play'){
    const p=qa.stage.player
    if(!index)send('KeyW')
    if(gongs&&p.canTrick()&&p.bellRow()-p.s<=14.2)tap('KeyF')
    const row=p.objects.find(o=>!o.used&&o.s>p.s+.8)
    if(row){
     const d=row.s-p.s,r=p.objects.filter(o=>o.s===row.s)
     const target=r.find(o=>o.type==='*')||r.find(o=>o.type==='o'&&o.x===p.target*2.7)||r.find(o=>o.type==='o')
     if(target&&d<5.52&&d>2.08&&Math.abs(p.target*2.7-target.x)>1)tap(target.x>p.target*2.7?'KeyD':'KeyA')
     const obstacle=r.find(o=>o.x===p.target*2.7&&'_^'.includes(o.type))
     if(d<3.11&&d>1.64&&row.s!==last&&obstacle){
       last=row.s;tap(obstacle.type==='_'?'Space':'KeyS')
     }
    }
    step();index++
   }
   if(qa.v.state==='end')send('KeyW',false)
 }}
}
