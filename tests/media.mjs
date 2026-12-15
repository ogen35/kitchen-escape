import {resolve,join,dirname} from 'node:path'
import {readFile,readdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const root=resolve(process.env.MEDIA||'.cache/Steamworks')
const ffmpeg=process.env.FFMPEG||'ffmpeg'
const probe=process.env.FFPROBE||(process.env.FFMPEG?join(dirname(ffmpeg),process.platform==='win32'?'ffprobe.exe':'ffprobe'):'ffprobe')
const list={
 'Store/Header.png':[920,430],'Store/Main.png':[1232,706],'Store/Small.png':[462,174],
 'Store/Vertical.png':[748,896],'Store/Background.png':[1438,810],
 'Library/Header.png':[920,430],'Library/Capsule.png':[600,900],'Library/Logo.png':[1280,626],
 'Library/Hero.png':[3840,1240],'Icons/kitchen.png':[512,512],
 'Social.png':[1200,630],'EndCard.png':[1920,1080]
}
const files=(await readdir(join(root,'Screenshots'))).filter(x=>x.endsWith('.png')).sort()
assert.equal(files.length,13)
for(const f of files)list['Screenshots/'+f]=[1920,1080]
const seen=new Set()
for(const [name,size] of Object.entries(list)){
 const b=await readFile(join(root,name))
 assert.equal(b.subarray(1,4).toString(),'PNG',name)
 assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],size,name)
 assert.equal(b.subarray(-8,-4).toString(),'IEND')
 assert.ok(b.length>3500,name)
 if(name==='Library/Logo.png')assert.equal(b[25],6,'expected RGBA logo')
 if(name.startsWith('Screenshots/'))seen.add(createHash('sha256').update(b).digest('hex'))
}
assert.equal(seen.size,13)
const info=file=>JSON.parse(execFileSync(probe,['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}))
for(const [path,w,h] of [[join(root,'Icons/community.jpg'),184,184],[join(root,'TrailerPreview.jpg'),1920,1080],['share.jpg',1200,630]]){
 const [s]=info(path).streams
 assert.deepEqual([s.codec_name,s.width,s.height],['mjpeg',w,h])
}
console.log('PASS · '+Object.keys(list).length+' PNGs including '+files.length+' unique gameplay screenshots, logo with alpha, 3 JPEGs')
const film=join(root,'Gameplay.mp4')
const {streams:[v,a],format}=info(film)
assert.deepEqual([v.codec_name,v.width,v.height,v.pix_fmt,v.avg_frame_rate,v.nb_frames],['h264',1920,1080,'yuv420p','60/1','2052'])
assert.deepEqual([a.codec_name,a.channels,a.sample_rate],['aac',2,'48000'])
assert.ok(Math.abs(Number(format.duration)-34.2)<.02)
execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-xerror','-i',film,'-map','0:v','-map','0:a','-f','null','-'])
console.log('PASS · full trailer decode · 34.2 s · 1080p60 + stereo audio')
