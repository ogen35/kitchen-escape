// Send only real controls into a fresh night kitchen. Durations are ticks.
export function fishNightRoute(){
 const actions=[[12,"Space",133],[261,"KeyF"],[381,"Space",502],[381,"KeyA",407],[629,"KeyF"],[760,"Space",881],[760,"KeyA",781],[983,"Space",1103],[1229,"KeyF"],[1351,"KeyD",1358],[1351,"Space",1472],[1565,"KeyD",1595],[1565,"Space",1621]]
 let index=0
 const logs=[]
 const hit=(k,d=true)=>{logs.push([index,k,d]);input(k,d)}
 return {logs,get index(){return index},advance(to){
   while(index<to&&qa.v.state==='play'){
     for(const [start,code,end] of actions){
       if(index===start)hit(code)
       if(index===end||index===start&&end==null)hit(code,false)
     }
     step();index++
   }
 }}
}
