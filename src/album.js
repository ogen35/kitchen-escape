import {cameo} from './souvenir.js'
import {courses,letters,options} from './service.js'
import {moves} from './tricks.js'

// Only the game's WebGL colour buffer is copied. There is no screen, camera,
// microphone or network API. Keep each negative in its own local key so a
// full disk can never invalidate the user's campaign progress.
const prefix='jinri-guqing.snap.v1.'
const photos=[
  ['给师傅洗把脸','师傅，今天就不劳您下水了。',.282,.9],
  ['烫手也不撒钳','这根管子，今晚算是抱对了。',.196,.76],
  ['鸡也能飞','鸡毛飞得比我慢一点。',.242,.8],
  ['倒着走也行','师傅说横着走，没说不能往后。',.162,.77],
  ['借过，赶船','七号桌的客人，还在等我。',.337,.92]
]
const okUrl=s=>typeof s==='string'&&s.length<560000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(s)
const read=i=>{try{const s=localStorage.getItem(prefix+i);if(okUrl(s))return s}catch{}return ''}
const $=s=>document.querySelector(s)
function button(c,k,label){
  return '<button class="'+c+'" data-act="'+k+'">'+label+'</button>'
}
const shade=['#215857','#294955','#7f3d2a','#163d46','#20524e']
const label=i=>String(i+1).padStart(2,'0')
const sourceImage=src=>new Promise((resolve,reject)=>{
  const im=new Image()
  im.onload=()=>resolve(im);im.onerror=()=>reject(Error('image unavailable'))
  im.src=src
})
// A single postcard doubles as the printable version and the viewer.
// A small in-game negative is sufficient for a 5-card local album.
export async function printCard(i,data){
  const sheet=document.createElement('canvas')
  sheet.width=1600;sheet.height=1200
  const c=sheet.getContext('2d',{alpha:false})
  const [art,mascot]=await Promise.all([sourceImage(data),sourceImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(cameo(i)))])
  await document.fonts.ready
  const accent='#b23621',teal='#103b3b'
  c.fillStyle='#fff3d3';c.fillRect(0,0,1600,1200)
  c.fillStyle=teal;c.fillRect(47,47,1506,850)
  c.drawImage(art,50,50,1500,844)
  const line=(str,x,y,size,colour=teal,style='700',song=false)=>{
    c.fillStyle=colour;c.font=style+' '+size+'px '+(song?'KitchenSong':'KitchenText')+', sans-serif'
    c.fillText(str,x,y)
  }
  line('金 海 大 酒 店    /    晚 市    ·    '+letters[i]+'      '+label(i)+'   —   05',61,961,33,accent)
  line(photos[i][0],57,1053,77,teal,'900',true)
  line(photos[i][1],60,1129,43,teal,'500')
  c.fillStyle=teal;c.fillRect(1156,951,335,185)
  c.drawImage(mascot,1168,966,207,148)
  c.save();c.translate(1479,1047);c.rotate(-.084)
  c.strokeStyle='#ffb74b';c.lineWidth=3;c.strokeRect(-93,-80,89,162)
  line('今',-83,-9,35,'#fff1cb');line('日',-50,-9,35,'#fff1cb')
  line('沽',-83,36,35,'#fff1cb');line('清',-50,36,35,'#fff1cb')
  c.restore()
  return sheet.toDataURL('image/png')
}
export function makeAlbum(play,sfx){
 const root=$('#album'),entry=$('#albumKey'),negatives=photos.map((_,i)=>read(i))
 const jobs=new Set(),volatile=new Set()
 let next=null,cursor=0,retake=-1,busy=false,lastShot=-1
 const count=()=>negatives.filter(Boolean).length
 function tag(){
   entry.querySelector('b').textContent=count()+'/5'
   entry.classList.toggle('newPrint',lastShot>=0)
 }
 tag()
 const status=()=>volatile.size?'部分照片仅在本次游玩保留，记得洗印。':
    count()===5?'五道菜都到齐了。点开照片，洗印带走。':'出招自动抓拍，相片只存本机。'
 function draw(){
   const got=!!negatives[cursor],i=cursor
   const list=photos.map((p,j)=>'<button data-act="Leaf'+j+'" aria-pressed="'+(i===j)+'" class="leaf">'+
    '<i>'+label(j)+'</i><span>'+courses[j][1]+'</span><b>'+(negatives[j]?'已拍':'待拍')+'</b></button>').join('')
   root.innerHTML='<div class="jacket"><div class="strip">'+
      '<div class="studio">金海大酒店　·　留影处</div><h2>夜班相册</h2>'+
      '<div class="indexes">'+list+'</div><p class="camStatus" role="status"></p></div>'+
      '<div class="albumDesk"><div class="print" data-item="'+i+'"><div class="negative" style="background:'+shade[i]+'">'+
      (got?'<img alt="'+photos[i][0]+'">':'<div class="poster">'+cameo(i)+'</div>')+
      '</div><div class="signatureRow"><div><small>'+label(i)+'　/　'+letters[i]+'</small><div class="snapTitle">'+photos[i][0]+'</div>'+
      '<p>'+(got?photos[i][1]:moves[i].tip)+'</p></div>'+
      (got?'<div class="mini" style="background:'+shade[i]+'">'+cameo(i)+'</div>':'<i class="waiting">待拍</i>')+
      '</div></div><div class="direct">'+button('exit','Escape','Esc　返回')+'<span>A / D　翻页</span>'+
      (got?button('saveCard','KeyH','H　洗印图片'):'')+button('shoot','Space',got?'空格　重拍':'空格　去拍照')+'</div></div></div>'
   if(got){
     const image=root.querySelector('img')
     image.onerror=()=>{
       if(root.contains(image)&&cursor===i){
         negatives[i]='';tag();draw()
         tell('这张底片损坏了，可以重拍。')
       }
     }
     image.src=negatives[i]
   }
   tell(jobs.has(i)?'照片正在冲洗。':status())
 }
 function tell(text){if(!root.hidden)root.querySelector('.camStatus').textContent=text}
 async function print(){
   const i=cursor
   if(!negatives[i]||busy)return
   busy=true;tell('正在洗印…')
   try{
     const url=await printCard(i,negatives[i])
     if(root.hidden||i!==cursor)return
     if(window.kitchenDesktop?.postcard){
       const done=await window.kitchenDesktop.postcard(i,url)
       if(i===cursor)tell(done?'照片已保存。':status())
     }else{
       const a=document.createElement('a')
       a.download='金海留影-'+label(i)+'-'+courses[i][1]+'.png'
       a.href=url;a.click()
       tell('已交给浏览器保存。')
     }
   }catch{if(i===cursor)tell('图片未能保存，底片仍在相册里。')}
   finally{busy=false}
 }
 function close(){
   root.hidden=true;root.innerHTML=''
   $('#menu').inert=false
   lastShot=-1;tag();sfx('page')
 }
 function capture(source,i){
   const canvas=document.createElement('canvas')
   const w=canvas.width=960,h=canvas.height=540
   const sw=source.width,sh=source.height
   const scale=photos[i][3],iw=Math.min(sw,sh*16/9)*scale,ih=iw*9/16
   // The platformer leads the bird to the right, leaving the subject on the left.
   const x=(sw-iw)*(i===2?.24:.5),y=(sh-ih)*(i===1?.77:i===0?.25:.54)
   const ctx=canvas.getContext('2d',{alpha:false})
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(source,x,y,iw,ih,0,0,w,h)
   jobs.add(i)
   canvas.toBlob(blob=>{
     if(!blob){jobs.delete(i);return}
     const reader=new FileReader()
     reader.onloadend=()=>{
       jobs.delete(i)
       const image=reader.result
       if(!okUrl(image))return
       negatives[i]=image
       try{localStorage.setItem(prefix+i,image);volatile.delete(i)}catch{volatile.add(i)}
       if(retake===i)retake=-1
       lastShot=i;tag()
       if(!root.hidden)draw()
     }
     reader.readAsDataURL(blob)
   },'image/jpeg',.91)
 }
 return {
   get visible(){return !root.hidden},
   get count(){return count()},
   get recent(){return lastShot},
   open(i){
     $('#menu').inert=true;root.hidden=false
     cursor=lastShot>=0?lastShot:i
     sfx('ticket');draw()
   },
   input(k){
     if(k==='KeyC'||k==='Escape'){close();return}
     if(k==='Space'){
       const i=cursor
       close();play(i);retake=i;return
     }
     if(k==='KeyH'){print();return}
     if(/^Leaf[0-4]$/.test(k))cursor=Number(k.at(-1))
     else if(['KeyA','KeyW'].includes(k))cursor=(cursor+4)%5
     else if(['KeyD','KeyS'].includes(k))cursor=(cursor+1)%5
     else return
     sfx('page');draw()
   },
   clear(menu=false){next=null;if(menu)retake=-1},
   arm(i,time,ok){
     if(next||jobs.has(i)||(!i&&ok!==2)||(negatives[i]&&retake!==i))return
     next={i,at:time+photos[i][2]}
   },
   frame(source,i,time){
     if(!next||i!==next.i||time<next.at)return
     next=null
     try{capture(source,i)}catch{jobs.delete(i)}
   }
 }
}

