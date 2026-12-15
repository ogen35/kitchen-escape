// Browser-side input driver. It follows the same highlighted keys as a player.
// The closure has no module dependencies, so it can be passed via toString().
export function shrimpNightRoute(interval=18){
 let index=0
 const logs=[]
 function key(code,down=true){
  logs.push([index,code,down]);input(code,down)
 }
 function tap(code){key(code);key(code,false)}
 function advance(to){
  while(index<to&&qa.v.state==='play'){
   const {fish:p,keys,run6:q}=qa.v
   if(!index)key('KeyW')
   if(q.balance&&index%interval===0){
    const cue=qa.oilCue(q.balance)
    if(cue)tap('Key'+cue)
   }
   if(qa.onCollar(p)&&p.heat>=81)tap('Space')
   if(q.flood){
    if(keys.KeyW){key('KeyW',false);key('Space')}
    if(p.y===2.6&&p.load>=.92)key('Space',false)
    if(qa.boarding(p)&&index%24===0)tap('Space')
   }
   step();index++
  }
  if(qa.v.state==='end')for(const code of ['KeyW','Space'])if(qa.v.keys[code])key(code,false)
 }
 return {logs,get index(){return index},advance}
}
