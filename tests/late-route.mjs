import {fishNightRoute} from './night-fish.mjs'
import {ferryRoute} from './night-ferry.mjs'
import {shrimpNightRoute} from './acting-night-route.mjs'
import {highRoute,lowRoute} from './night-tea.mjs'
import {layout,move} from '../src/wharf.js'
import {shifts,solveShift} from '../src/claws.js'
const cargo=shifts.map((_,i)=>{const m=layout(i,true);return solveShift(m,move,m.start,true)})
export function lateDriver(i,scripts){
 if(i===0)return eval('('+scripts.fish+')')()
 if(i===4)return eval('('+scripts.ferry+')')()
 if(i===1)return eval('('+scripts.shrimp+')')()
 let index=0,j=0,room=-1,wait=0
 const logs=[]
 const hit=(k,d=true)=>{logs.push([index,k,d]);input(k,d)}
 return {logs,get index(){return index},advance(to){
   while(index<to&&qa.v.state==='play'){
     const p=qa.stage?.player
     if(i===2){
       const entries=scripts.flight
       while(entries[j]?.[0]===index){hit(entries[j][1],entries[j][2]);j++}
     }
     if(i===3){
       if(room!==p.point){room=p.point;wait=index+49;j=0}
       if(!p.busy&&!p.ending&&index>=wait&&j<scripts.cargo[room].length){
         const d=scripts.cargo[room][j++],k=['KeyA','KeyD','KeyW','KeyS','Space'][d]
         hit(k);hit(k,false)
         wait=index+(d===4?48:27)
       }
     }
     step();index++
   }
 }}
}
export async function nightSetup(page,i,low=false){
 const scripts={fish:fishNightRoute.toString(),ferry:ferryRoute.toString(),shrimp:shrimpNightRoute.toString(),flight:low?lowRoute:highRoute,cargo}
 await page.evaluate(({i,scripts,source})=>{
   qa.showMenu()
   for(const k of ['KeyW','KeyA','KeyS','KeyD','Space','KeyE','KeyF'])input(k,false)
   qa.changeCourse(i);input('KeyE');input('KeyE',false);input('Space');input('Space',false)
   render()
   window.driver=eval('('+source+')')(i,scripts)
 },{i,scripts,source:lateDriver.toString()})
}

