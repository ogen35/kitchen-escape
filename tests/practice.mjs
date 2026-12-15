import {open} from './browser.mjs'
import {rooms,layout,solve} from '../src/wharf.js'
import {fishPlan,flightJumps,flightWait,playerRoute} from './routes.mjs'
export const paths=rooms.map((_,i)=>{const m=layout(i);return solve(m,m.start,true)})
export const scripts={fishPlan,flightJumps,flightWait,paths}
export const prelude=`oilCue,onCollar,boarding,
 get passed(){return passed},get next(){return nextCourse},get stage(){return stage},
 get records(){return records},get options(){return options},get init(){return last},
 get caught(){return count},get gripped(){return grip},get level2(){return stage6},
 get query(){return {heading,viewMode,blend,aim,paper:!menu.hidden}},
 startCourse,camera,stageHUD,still(){frame(last)},`
export async function practice({size=[1280,720],storage={},hook='',...config}={}){
  const instance=await open({size,manual:true,storage,hook:prelude+hook,...config})
  const {page}=instance
  await page.evaluate(({src,scripts})=>{
    window.setup=i=>{window.driver=eval('('+src+')')(i,scripts)}
    window.render=()=>qa.still()
    window.forward=(to,period=4)=>{
      while(driver.index<to&&qa.v.state==='play'){
        const old=driver.index
        driver.advance(Math.min(to,old+period))
        if(!qa.stage)qa.camera((driver.index-old)/120,qa.v.time)
      }
    }
  },{src:playerRoute.toString(),scripts})
  return {...instance,
    async course(i){
      await page.evaluate(i=>{
        qa.showMenu()
        for(const k of ['KeyW','KeyA','KeyS','KeyD','Space'])input(k,false)
        qa.changeCourse(i);qa.startCourse(i);setup(i);render()
      },i)
    },
    async advance(t){await page.evaluate(t=>forward(t),t)}
  }
}
