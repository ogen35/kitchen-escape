// Promotional art uses the fish rig and typography shipped in the game.
// No screen capture, third-party artwork or network I/O.
import {practice} from '../tests/practice.mjs'
import {resolve,dirname} from 'node:path'
import {writeFile,mkdir,copyFile} from 'node:fs/promises'
const output=resolve(process.env.MEDIA||'.cache/Steamworks')
const {page,done}=await practice({size:[1024,576],hook:'T,fishArt'})
const sheet=[
 ['Store/Main',1232,706],['Store/Header',920,430],['Store/Small',462,174,'small'],
 ['Store/Vertical',748,896,'vertical'],['Library/Capsule',600,900,'vertical'],
 ['Library/Logo',1280,626,'logo'],
 ['Store/Background',1438,810,'background'],['Social',1200,630],['EndCard',1920,1080]
]
try{
 await page.evaluate(async()=>{
  const {T,fishArt}=qa
  await Promise.all(['KitchenSong','KitchenText'].map(n=>document.fonts.load('900 120px '+n,'今日沽清后厨大逃亡')))
  const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  r.setSize(2400,1500,false)
  const s=new T.Scene(),cam=new T.OrthographicCamera(-.664,.664,.415,-.415,.1,12)
  cam.position.set(0,0,3.1);cam.lookAt(0,0,0)
  const hemi=new T.HemisphereLight(0xfff5df,0x94cbd4,2.21),sun=new T.DirectionalLight(0xffefcd,2.26),rim=new T.DirectionalLight(0xaef9fe,1.46)
  sun.position.set(-3,6,3);rim.position.set(2,3,-1)
  const fish=fishArt(1)
  fish.rotation.order='ZXY';fish.rotation.set(-.11,1.28,.535)
  fish.pose(4.8,.06,.455,1,1.427)
  s.add(fish,hemi,sun,rim)
  const box=new T.Box3().setFromObject(fish,true),center=box.getCenter(new T.Vector3())
  fish.position.sub(center)
  r.render(s,cam)
  const actor=r.domElement
  window.art=([name,w,h,mode])=>{
    const scale=w<1000?3:w>2000?1:2
    const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
    const page=make(w*scale,h*scale),g=page.getContext('2d')
    g.scale(scale,scale);g.imageSmoothingQuality='high'
    const white='#fff4cf',ink='#062e33',gold='#ffd17c',red='#d33821',orange='#ff6c36'
    function poly(points,c){
      g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p)
      g.closePath();g.fillStyle=c;g.fill()
    }
    function arc(x,y,r,c,th=0,a=0,b=Math.PI*2){
      g.beginPath();g.arc(x,y,r,a,b)
      if(th){g.lineWidth=th;g.strokeStyle=c;g.stroke()}
      else{g.fillStyle=c;g.fill()}
    }
    function ellipse(x,y,rx,ry,col,angle=0){
      g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fillStyle=col;g.fill()
    }
    function stroke(x,y,u,v,c,d){
      g.strokeStyle=c;g.lineWidth=d;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
    }
    // All metrics are in the logotype's 1000 × 474 master grid.
    function title(x,y,width,small=false){
      g.save();g.translate(x,y);g.scale(width/1000,width/1000)
      g.rotate(-.043)
      g.translate(-500,-220)
      g.lineJoin='round';g.textBaseline='alphabetic';g.textAlign='center'
      const glyphs=[...'今日沽清']
      function words(col,offset,outline=0){
        g.fillStyle=col;g.strokeStyle=col;g.lineWidth=outline
        g.font='900 246px KitchenSong'
        for(let i=0;i<4;i++){
          g.save()
          g.translate(130+i*246,[252,259,249,260][i]+offset)
          g.rotate([-.073,.028,-.022,.051][i])
          if(outline)g.strokeText(glyphs[i],0,0)
          g.fillText(glyphs[i],0,0)
          g.restore()
        }
      }
      words(ink,14,20);words(white,0,small?8:1.7)
      g.translate(496,383)
      const rw=small?806:671,rh=small?150:123
      g.rotate(.016)
      g.fillStyle=ink;g.fillRect(-rw*.5-8,-rh*.5+3,rw+16,rh+15)
      g.fillStyle=red;g.fillRect(-rw*.5,-rh*.5,rw,rh)
      if(!small){
        g.strokeStyle='#ffa458';g.lineWidth=3;g.strokeRect(-rw*.5+7,-rh*.5+6,rw-14,rh-12)
      }
      g.fillStyle=white;g.font='900 '+(small?124:92)+'px KitchenText'
      for(const [i,c] of [...'后厨大逃亡'].entries())g.fillText(c,(i-2)*(small?146:122),small?46:33)
      if(!small)for(let s of [-1,1]){
        const x=s*409
        poly([[x,0],[x+s*54,-13],[x+s*54,13]],gold)
        arc(x-s*18,0,7,gold)
      }
      g.restore()
    }
    function tabletop(){
      g.fillStyle='#0b4347';g.fillRect(0,0,w,h)
      poly([[0,0],[w,0],[w,h*.54],[0,h*.903]],'#0e5455')
      const dx=h*.283,dy=h*.294,step=Math.max(.3*h,.165*w)
      g.save()
      g.transform(1,-.106,.254,1,-dx,-dy)
      for(let n=-2;n<=Math.ceil(w/step)+2;n++)stroke(n*step,-dy*3,n*step,h*2,'#0d4a4d',h*.006)
      for(let j=0;j<9;j++)stroke(-w,step*j,w*2,step*j,'#0d4a4d',h*.006)
      g.restore()
      poly([[0,h*.542],[w,0],[w*.478,0],[0,h*.32]],'#31767348')
      poly([[0,h*.255],[w*.347,0],[w*.296,0],[0,h*.193]],'#41847c48')
    }
    function plate(){
      arc(29,62,401,'#082e36')
      arc(0,12,401,'#65a7a6');arc(0,0,400,'#fff0c7')
      arc(0,0,377,'#01838a',8);arc(0,0,364,'#197a83',3.6)
      arc(0,0,334,'#ffc26a');arc(0,0,325,'#0c6168')
      arc(0,10,313,'#12818a')
      arc(0,10,302,'#16737c',4.4)
      for(let n=0;n<8;n++){
        g.save();g.rotate(n*Math.PI/4+.18)
        for(let d of [-1,1])ellipse(350,d*22,5,16,'#bd441f',d*.24)
        arc(350,0,6.8,'#bd441f')
        g.restore()
      }
      // Only the shadow is clipped. The fish leaps across the porcelain rim.
      g.save();g.beginPath();g.arc(0,0,324,0,Math.PI*2);g.clip()
      ellipse(-9,145,223,50,'#0a5e69',-.223)
      g.restore()
    }
    function condiments(){
      for(const [x,y,r] of [[163,158,1.16],[77,229,.22],[-227,166,-.314],[-95,-172,-.35],[-121,204,1.34]]){
        g.save();g.translate(x,y);g.scale(.78,.78);g.rotate(r)
        poly([[0,0],[59,-5],[53,12],[1,14]],'#96c151')
        poly([[2,14],[53,12],[53,25],[2,27]],'#37743a')
        g.restore()
      }
      for(const [x,y,r] of [[-56,229,.65],[211,146,-1.15]]){
        ellipse(x,y,25,13,'#ea4026',r);ellipse(x+1,y-4,22,11,'#ff7237',r);ellipse(x+4,y-4,13,5,'#a32918',r)
      }
    }
    function sticks(){
      for(const s of [-1,1]){
        g.save()
        if(mode==='vertical'){g.translate(-112+93*s,s<0?-231:-77);g.rotate(s<0?-.288:.22)}
        else{g.translate(-112+89*s,-158+22*s);g.rotate(-.981+s*.153)}
        poly([[0,-8],[1260,-22],[1260,22],[0,8]],'#712621')
        poly([[0,-10],[1260,-25],[1260,9],[0,1]],'#ef3922')
        poly([[0,-10],[1260,-25],[1260,-19],[0,-6]],'#ff9551')
        for(const z of [204,221,238])stroke(z,-12,z,10,gold,7)
        ellipse(0,-2,4,10,'#8b2717')
        g.restore()
      }
    }
    function drops(){
      for(const [x,y,r,a] of [[-246,-19,33,-1.24],[-257,-81,12,-.44],[-192,-37,19,-.65],[-143,129,23,-2.1],[291,-105,19,.79],[286,-145,9,.44],[-282,21,11,-1.6]]){
        g.save();g.translate(x,y);g.rotate(a)
        g.beginPath();g.moveTo(0,r);g.quadraticCurveTo(-.97*r,-.94*r,0,-r);g.quadraticCurveTo(.84*r,-r,0,r)
        g.fillStyle='#a1edf0';g.fill();ellipse(-r*.11,-r*.44,r*.16,r*.35,'white',-.042);g.restore()
      }
    }
    function dinner(x,y,d,small=false){
      g.save();g.translate(x,y);g.scale(d/800,d/800)
      plate()
      if(!small){condiments();sticks();drops()}
      const size=small?1107:1092
      g.drawImage(actor,-size/2+(small?0:16),-size*5/16-(small?9:46),size,size*5/8)
      if(!small){
        for(let n=0;n<3;n++){
          g.save();g.translate(316,-234);g.rotate(-.32+n*.545)
          poly([[-5,-64],[5,-64],[14,-119+(n%2?0:15)],[-11,-119+(n%2?0:15)]],gold)
          g.restore()
        }
      }
      g.restore()
    }
    if(mode==='logo')title(w*.5,h*.483,w*.974)
    else{
      tabletop()
      if(mode==='vertical'){
        const ratio=h/w
        dinner(w*.5,h*(ratio>1.3?.708:.783),w*(ratio>1.3?.91:.842))
        title(w*.5,h*(ratio>1.3?.199:.22),w*.887)
      }else if(mode==='small'){
        dinner(w*.786,h*.506,w*.342,true);title(w*.316,h*.476,w*.558,true)
      }else if(mode==='background'){
        dinner(w*.79,h*.497,h*.81)
        g.fillStyle='rgba(3,34,44,.45)';g.fillRect(0,0,w,h)
      }else{
        dinner(w*.752,h*.519,Math.min(w*.442,h*.868))
        title(w*.273,h*.482,w*.456)
      }
    }
    const final=make(w,h),c=final.getContext('2d')
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
    c.drawImage(page,0,0,w,h)
    window.socialJPEG=()=>final.toDataURL('image/jpeg',.97)
    return final.toDataURL('image/png')
  }
 })
 for(const item of sheet){
    if(process.argv.length>2&&!process.argv.slice(2).includes(item[0].split('/').at(-1)))continue
    const file=resolve(output,item[0]+'.png')
    const png=await page.evaluate(item=>art(item),item)
    await mkdir(dirname(file),{recursive:true})
    await writeFile(file,Buffer.from(png.split(',')[1],'base64'))
    console.log(item[0],item[1],item[2])
    if(item[0]==='Social'){
      const jpg=await page.evaluate(()=>socialJPEG())
      await writeFile('share.jpg',Buffer.from(jpg.split(',')[1],'base64'))
    }
    if(item[0]==='Store/Header'){
      await mkdir(resolve(output,'Library'),{recursive:true})
      await copyFile(file,resolve(output,'Library/Header.png'))
    }
 }
 await mkdir(resolve(output,'Icons'),{recursive:true})
 for(const filename of ['kitchen.png','community.jpg'])await copyFile('desktop/'+filename,resolve(output,'Icons',filename))
}finally{await done()}
