// Optional export from the orbit tests. Geometry and actor transforms only.
// Never loaded in the release. Geometry is snapshotted when the buffer changes.
import {writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

export async function poseCache(page,folder){
 if(!process.env.POSE_LIBRARY)return ()=>{}
 await page.evaluate(()=>{
   const poses=[],chunks=[],versions=new WeakMap()
   function store(a){
     if(!a)return -1
     if(a.isInterleavedBufferAttribute||a.normalized)throw Error('unsupported attribute')
     const prev=versions.get(a)
     if(prev?.v===a.version)return prev.n
     const raw=new Uint8Array(a.array.buffer,a.array.byteOffset,a.array.byteLength)
     const copy=raw.slice(),n=chunks.length
     versions.set(a,{v:a.version,n})
     chunks.push({type:a.array.constructor.name,data:copy})
     return n
   }
   window.freezePose=(who,action,tick,group)=>{
     const list=[]
     group.updateMatrixWorld(true)
     group.traverseVisible(m=>{
       if(!m.isMesh||m.material.depthWrite===false)return
       if(m.isInstancedMesh||m.isSkinnedMesh||Array.isArray(m.material))throw Error('unexpected actor')
       const g=m.geometry,{position,color}=g.attributes
       const a=m.material
       const paint=[...a.color.toArray(),a.opacity,a.side,a.isMeshBasicMaterial?1:0]
       const matrix=m.matrixWorld.toArray()
       const geo=[store(position),store(color),store(g.index)]
       list.push([geo,matrix,paint,m.name])
     })
     if(!list.length)throw Error('empty cast')
     poses.push({who,action,tick,list})
   }
   window.poseIndex=()=>({poses,types:chunks.map(d=>d.type)})
   window.poseBuffers=(start,n)=>{
     const out=[]
     let bytes=0
     for(let i=start;i<chunks.length&&bytes<n;i++){
       const raw=chunks[i].data
       let part=''
       for(let j=0;j<raw.length;j+=8192)part+=String.fromCharCode(...raw.subarray(j,j+8192))
       out.push(btoa(part))
       bytes+=raw.length
     }
     return out
   }
 })
 return async()=>{
   const meta=await page.evaluate(()=>poseIndex())
   const buffers=[]
   while(buffers.length<meta.types.length){
     const chunk=await page.evaluate(i=>poseBuffers(i,1024*1024),buffers.length)
     assert.ok(chunk.length)
     buffers.push(...chunk)
   }
   const data=gzipSync(Buffer.from(JSON.stringify({...meta,buffers})),{level:9})
   await writeFile(resolve(folder,'poses.gz'),data)
   console.log('Pose library',meta.poses.length,'poses',buffers.length,'buffers',data.byteLength,'bytes')
 }
}
