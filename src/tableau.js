// The two kitchen portraits share an enamel rim, a handful of greens and
// the same actors as the playable levels. The garnish is a single draw per dish.
export function servicePortraits({pieces,box,cyl,ell,scene}){
 const porcelain=0xfff5d2,petrol=0x005463,saffron=0xffac26,leaf=0x368339,mint=0x84ba48
 function citrus(x,z,y,r){
   cyl(x,y+.083*r,z,r,r,.163*r,saffron,14)
   cyl(x,y+.175*r,z,.88*r,.88*r,.029*r,porcelain,14)
   cyl(x,y+.199*r,z,.78*r,.78*r,.03*r,0xffcf42,14)
   for(let i=0;i<3;i++)box(x,y+.22*r,z,1.61*r,.006*r,.078*r,porcelain,i*1.0472)
 }
 function spring(x,z,y,r,turn){
   for(let i=0;i<4;i++){
     const angle=turn+i*1.007,c=Math.cos(angle),s=Math.sin(angle)
     ell(x+r*.47*c,y+r*.154,z+r*.47*s,r*.566,r*.135,r*.305,i%2?leaf:mint,-angle)
   }
 }
 const bass=pieces(()=>{
   citrus(.199,-.082,.0003,.055)
   spring(.232,-.024,0,.043,1)
   spring(-.241,.146,0,.045,-1)
   for(const [x,z,r,a] of [[-.231,-.11,.071,.27],[-.195,-.134,.079,-.19],[-.23,-.162,.057,-.35]]){
     box(x,.0052,z,r,.01,.011,leaf,a)
     box(x+.012,.0052,z-.015,r*.69,.01,.011,mint,a)
   }
 })
 const prawn=pieces(()=>{
   cyl(0,.004,0,.081,.057,.008,petrol,40)
   cyl(0,.0085,0,.082,.081,.0018,porcelain,40)
   cyl(0,.0096,0,.078,.078,.0007,petrol,40)
   cyl(0,.0103,0,.076,.076,.0008,porcelain,40)
   cyl(0,.0109,0,.064,.064,.0008,0x98cfc6,40)
   cyl(0,.0116,0,.062,.062,.0008,0x276877,40)
   citrus(.029,.041,.012,.016)
   spring(-.035,.021,.012,.016,.65)
   spring(.003,.042,.012,.011,.58)
   spring(-.045,-.024,.012,.009,1)
   for(const [x,z] of [[.021,-.039],[-.022,.046],[.031,-.038]])
     ell(x,.014,z,.005,.0028,.0028,0xcd3916,.37)
 })
 bass.name='menu.ginger';prawn.name='menu.enamel'
 bass.visible=prawn.visible=false;scene.add(bass,prawn)
 return {bass,prawn}
}
export function posePortrait(i,p,chef,shade,mark,furniture,clock,still){
 const t=still?1.33:clock,u=Math.sin(t*2.18),cycle=t%4.95
 const ease=(a,b)=>{const v=Math.min(1,Math.max(0,(cycle-a)/(b-a)));return v*v*(3-2*v)}
 const q=furniture[i?'prawn':'bass']
 q.visible=true;q.position.set(p.x,p.y-(i?.012:0),p.z)
 if(!i){
   const a=chef.attack,reach=ease(.16,1.88)-ease(2.27,2.61)
   const dart=ease(1.97,2.21)-ease(2.3,2.64)
   const slap=ease(1.94,2.17)-1.68*ease(2.17,2.32)+.68*ease(2.32,2.62)
   if(a){
     a.t=a.duration*(.841+.048*reach-.043*(ease(2.28,2.52)-ease(2.63,3.88)))
     a.x=p.x+.118-.11*reach;a.z=p.z+.105
   }
   p.mesh.gaze(ease(.89,1.17)-ease(2.71,3.02),ease(.95,1.19)-ease(2.76,3.08))
   p.mesh.rotation.y=-1.83+.024*u-.09*dart
   p.mesh.pose(t,.048*dart,.033+.014*u,1,1.044+.046*u-.19*dart,0,0,1,slap*.31)
   p.mesh.position.y=p.y+p.mesh.groundOffset()+.025*Math.sin(Math.PI*(ease(2.19,2.56)))
 }else{
   const over=ease(.61,1.43)-ease(2.38,3.19),flick=ease(1.6,1.79)-ease(1.85,2.15)
   p.mesh.animate(t,54,.32*flick,false,false,0,0,-.13*over,.51*flick)
   p.mesh.rotation.y=1.363+.037*u-.917*over
   p.mesh.position.y=p.y+.004*flick
 }
 mark(shade,p,p.y+(i?.0006:.0018),i?.0125:.051)
 shade.material.opacity=i?.41:.33
 shade.scale.y=i?.033:.149
 shade.rotation.set(-Math.PI/2,p.mesh.rotation.y,0,'YXZ')
}
export function portraitCamera(cam,p,i,clock,still){
 const a=cam.aspect,m=still?0:Math.cos(clock*.671)
 const reach=Math.min(1.52,Math.max(.89,1.71/a))
 const x=i?.078:-.134,y=i?.113:.184,z=i?-.11:-.445
 cam.fov=i?47:51
 cam.position.set(p.x+(x+(i?.004:.023)*m)*reach,p.y+y*reach,p.z+z*reach)
 cam.lookAt(p.x,p.y+(i?.01:.044),p.z)
 // Offset the principal point instead of rotating the hero off-axis.
 const center=(i?.654:.677)+Math.max(0,1.65-a)*.058
 cam.setViewOffset(a,1,(.5-center)*a,i?-.068:-.118,a,1)
}

