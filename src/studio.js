import * as T from '../vendor/three.module.min.js'
import crafts from './crafts.js'
import {enamel} from './light.js'

// Compact, deterministic mesh format. One draw call per independently animated
// part. Split normals stay crisp at palette and facet boundaries.
const porcelain=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
enamel(porcelain,true)
const memory=new Map()
function unpack(encoded){
  const raw=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
  const view=new DataView(raw.buffer)
  let i=0
  function count(){const n=view.getUint16(i,true);i+=2;return n}
  function point(){const n=view.getInt16(i,true);i+=2;return n/7600}
  const vertices=count(),faces=count(),n=raw[i++],colors=[]
  for(let j=0;j<n;j++)colors.push(new T.Color((raw[i++]<<16)+(raw[i++]<<8)+raw[i++]))
  const verts=[],shade=[]
  for(let j=0;j<vertices;j++){
    verts.push(point(),point(),point())
    shade.push(raw[i++]/255)
  }
  const p=new Float32Array(faces*9),rgb=new Float32Array(faces*9)
  let off=0
  for(let j=0;j<faces;j++){
    const c=colors[raw[i+6]]
    for(let a=0;a<3;a++){
      const v=count(),ao=shade[v]
      p[off]=verts[v*3];p[off+1]=verts[v*3+1];p[off+2]=verts[v*3+2]
      rgb[off]=c.r*ao;rgb[off+1]=c.g*ao;rgb[off+2]=c.b*ao
      off+=3
    }
    i++
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(p,3))
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  g.computeVertexNormals()
  return g
}
export function craft(key,material=porcelain){
  if(!memory.has(key))memory.set(key,unpack(crafts[key]))
  const m=new T.Mesh(memory.get(key),material)
  m.name=key;m.castShadow=m.receiveShadow=true
  return m
}
