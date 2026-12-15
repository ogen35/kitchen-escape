import * as T from '../vendor/three.module.min.js'
const time={value:0},level={value:0}
export function lighting(style,t){
  time.value=t
  level.value=style
}
// 平涂材质。大面的固有色优先，影子只交代前后、脚底接触和主要光源。
export function enamel(mat,actor=false){
  mat.customProgramCacheKey=()=>actor?'cast-flat-v1':'hotel-flat-v1'
  mat.onBeforeCompile=s=>{
    s.uniforms.kitchenClock=time;s.uniforms.hall=level
    s.vertexShader='varying vec3 posW;\n'+s.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nposW=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader='varying vec3 posW; uniform float kitchenClock,hall;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=posW, n=inverseTransformDirection(normal,viewMatrix), c=diffuseColor.rgb;
      float key=dot(n,normalize(vec3(-.6,1.,.45)));
      float shade=smoothstep(-.27,-.21,key);
      float value=dot(c,vec3(.236,.671,.093));
      vec3 opaque=mix(vec3(.72,.829,.918),vec3(1.018,1.,.945),shade);
      // A narrow band of darker paint on down-facing planes.
      opaque*=.929+.071*smoothstep(-.68,-.21,n.y);
      outgoingLight=mix(c*opaque,outgoingLight,.224);
      if(${actor?'true':'false'}){
        outgoingLight=mix(outgoingLight,c,.24);
        outgoingLight*=vec3(1.06,1.014,1.);
        outgoingLight+=.82*totalEmissiveRadiance;
      }else{
        if(hall<2.5){
          float back=smoothstep(1.65,3.7,-p.z);
          float windowLight=1.-smoothstep(4.82,4.99,abs(mod(p.x+.63*p.y+7.1,24.)-12.));
          float ray=windowLight*smoothstep(-1.27,.22,p.y);
          vec3 amber=mix(vec3(1.18,1.05,.92),vec3(1.29,1.21,.99),back);
          outgoingLight*=mix(vec3(.93,.97,1.),amber,ray);
          outgoingLight*=mix(.59,1.,smoothstep(-2.04,1.05,p.y));
          outgoingLight=mix(outgoingLight,vec3(.021,.09,.104),.18*back);
        }else if(hall<3.5){
          float water=1.-smoothstep(-1.06,-.96,p.y);
          float ripple=sin(p.z*4.17+sin(p.x*.87+kitchenClock*.66)*.369+kitchenClock*1.13)
             *smoothstep(.48,.927,cos(p.x*.971+p.z*2.19+sin(p.z*1.636)-kitchenClock*.42));
          outgoingLight*=vec3(.904,.976,1.014);
          outgoingLight+=water*step(.933,ripple)*vec3(.039,.104,.096);
          outgoingLight=mix(outgoingLight,vec3(.024,.102,.12),.181*smoothstep(6.44,8.1,abs(p.x)));
        }else{
          float port=smoothstep(431.,461.,-p.z);
          float fromWindow=1.-smoothstep(1.93,2.05,abs(mod(p.z+p.x*.46,15.)-7.5));
          float light=fromWindow*max(0.,n.y)*(1.-port);
          vec3 house=mix(vec3(.98,.88,.83),vec3(1.316,1.13,.95),light);
          outgoingLight*=mix(house,vec3(.703,.866,1.06),port);
          outgoingLight=mix(outgoingLight,vec3(.068,.023,.027),.156*smoothstep(4.1,7.18,abs(p.x))*(1.-port));
        }
      }
      #include <opaque_fragment>
    `)
  }
}
let haloMap
export function halo(parent,x,y,z,r,color=0xff872e,opacity=.42){
  if(!haloMap){
    const cv=document.createElement('canvas');cv.width=cv.height=128
    const g=cv.getContext('2d'),fade=g.createRadialGradient(64,64,0,64,64,64)
    fade.addColorStop(0,'white');fade.addColorStop(.158,'rgba(255,255,255,.65)')
    fade.addColorStop(.476,'rgba(255,255,255,.167)');fade.addColorStop(1,'rgba(255,255,255,0)')
    g.fillStyle=fade;g.fillRect(0,0,128,128)
    haloMap=new T.CanvasTexture(cv)
  }
  const m=new T.Sprite(new T.SpriteMaterial({map:haloMap,blending:T.AdditiveBlending,transparent:true,depthWrite:false,color,opacity,fog:false}))
  m.position.set(x,y,z);m.scale.set(r,r,1)
  parent.add(m);return m
}
// 只反射家具与角色，单独一层，避开同一地板反馈；流畅预设不会做第二次渲染。
export function mirror(scene,{width,length,zone=0,y=.024,alpha=.22,preload=null}){
  const target=new T.WebGLRenderTarget(8,8)
  const size=new T.Vector2(),eye=new T.PerspectiveCamera(),look=new T.Vector3()
  const uniforms={tex:{value:target.texture},alpha:{value:alpha},size:{value:size},zone:{value:zone},clock:time}
  const pane=new T.Mesh(new T.PlaneGeometry(width,length),new T.ShaderMaterial({
    transparent:true,uniforms,depthWrite:false,
    vertexShader:`varying vec3 P;void main(){vec4 v=modelMatrix*vec4(position,1.);
      P=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}`,
    fragmentShader:`varying vec3 P;
      uniform sampler2D tex;
      uniform float alpha,zone,clock;
      uniform vec2 size;
      void main(){
        vec2 uv=gl_FragCoord.xy/size;
        uv.y=1.-uv.y;
        float k=zone<.5?1.:2.;
        vec2 a=floor(P.xz*k);
        float s=fract(.372*a.x+.653*a.y+.109*a.x*a.y);
        float blur=sin(P.z*32.+.84*sin(P.x*23.))*.001;
        uv+=vec2(.004*(s-.5),blur);
        vec3 f=texture2D(tex,uv).rgb;
        float l=1.-abs(normalize(cameraPosition-P).y);
        float coat=zone<.5?.42+.76*l:.65+.28*s;
        float edge=1.-smoothstep(.93,1.,max(max(uv.x,1.-uv.x),max(uv.y,1.-uv.y)));
        gl_FragColor=vec4(f*1.25,alpha*coat*edge);
        #include <colorspace_fragment>
      }`
  }))
  pane.rotation.x=-Math.PI/2;pane.position.y=y;pane.visible=false;scene.add(pane)
  // The kitchen cast enters at the last jump. Queue the shader links while
  // the route is still clear, for the screen and mirror separately. Three
  // replaces renderer.info on WebGL context restoration.
  let mainPass,mirrorPass
  return function render(renderer,cam,quality,z,preview=false){
    if(preload&&mainPass!==renderer.info){
      renderer.compile(preload,cam,scene)
      mainPass=renderer.info
    }
    if(quality===0){pane.visible=false;return}
    if(preview&&mirrorPass===renderer.info){pane.visible=false;return}
    scene.traverseVisible(m=>{if(m.isMesh&&m!==pane&&!m.userData.matte&&!m.material.transparent)m.layers.enable(1)})
    pane.visible=true;pane.position.z=z
    renderer.getDrawingBufferSize(size)
    const frac=quality===2?.47:.328
    target.setSize(Math.max(8,Math.round(size.x*frac)),Math.max(8,Math.round(size.y*frac)))
    eye.copy(cam);cam.getWorldDirection(look)
    eye.position.y=2*y-cam.position.y;look.y*=-1;eye.lookAt(eye.position.clone().add(look));eye.layers.set(1)
    renderer.shadowMap.autoUpdate=false
    renderer.setRenderTarget(target)
    if(preload&&mirrorPass!==renderer.info){
      renderer.compile(preload,eye,scene)
      mirrorPass=renderer.info
    }
    if(!preview)renderer.render(scene,eye)
    else pane.visible=false
    renderer.setRenderTarget(null)
    renderer.shadowMap.autoUpdate=true
  }
}
