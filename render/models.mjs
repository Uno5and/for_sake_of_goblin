import * as T from 'three'

let seed=778
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const pick=a=>a[Math.floor(rand()*a.length)],pi=Math.PI,TAU=pi*2
const geos={},lit=new T.MeshStandardMaterial({flatShading:true,roughness:.92}),bright=new T.MeshBasicMaterial()
function group(parent,x=0,y=0,z=0){
 let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function mesh(p,geo,c,x,y,z,w,h,d,glow=false){
 let m=new T.Mesh(geo,glow?bright:lit);m.userData.color=c
 m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
}
function box(p,c,x,y,z,w,h,d,r=0,e=false){
 let m=mesh(p,geos.b??=new T.BoxGeometry(),c,x,y,z,w,h,d,e);m.rotation.z=r;return m
}
function cyl(p,c,x,y,z,r,h,n=8,k=1,e=false){
 return mesh(p,geos['c'+n+'_'+k]??=new T.CylinderGeometry(k,1,1,n),c,x,y,z,r,h,r,e)
}
function gem(p,c,x,y,z,w,h=w,d=w,e=false){
 return mesh(p,geos.g??=new T.DodecahedronGeometry(1),c,x,y,z,w,h,d,e)
}
function point(p,c,x,y,z,r,h,e=false){return cyl(p,c,x,y,z,r,h,5,0,e)}
function ring(p,c,x,y,z,r,t,e=true,n=32){
 const m=mesh(p,geos['r'+t/r+'_'+n]??=new T.TorusGeometry(1,t/r,6,n),c,x,y,z,r,r,r,e);return m
}
// Batch the little facets of each rigid object into instanced draws.
function batch(root){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),sets=new Map(),col=new T.Color()
 root.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||m.isPool)return
  const key=m.geometry.uuid+m.material.uuid
  if(!sets.has(key))sets.set(key,[])
  sets.get(key).push(m)
 })
 for(const a of sets.values()){
  const b=new T.InstancedMesh(a[0].geometry,a[0].material,a.length)
  a.forEach((m,i)=>{
   b.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
   b.setColorAt(i,col.set(m.userData.color));m.removeFromParent()
  });b.castShadow=true;b.receiveShadow=true;root.add(b)
 }
}
const tex=document.createElement('canvas');tex.width=tex.height=128
const ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
for(const [x,a] of [[0,1],[.24,.64],[.57,.19],[1,0]])grad.addColorStop(x,'rgba(255,255,255,'+a+')')
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const map=new T.CanvasTexture(tex)
function pool(p,x,z,w,d,color=0x100824,opacity=.93,y=.053){
 const m=new T.Mesh(geos.pl??=new T.PlaneGeometry(),new T.MeshBasicMaterial({map,color,transparent:true,depthWrite:false,opacity,blending:color===0x100824?T.NormalBlending:T.AdditiveBlending}))
 m.rotation.x=-pi/2;m.position.set(x,y,z);m.scale.set(w,d,1);m.isPool=true;p.add(m);return m
}
function aura(p,c,x,y,z,w,o=.6){
 let m=new T.Sprite(new T.SpriteMaterial({map,color:c,opacity:o,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 m.position.set(x,y,z);m.scale.setScalar(w);p.add(m);return m
}
function light(p,c,x,y,z,power,d){
 const l=new T.PointLight(c,power,d,1.6);l.position.set(x,y,z);p.add(l)
}
const rocks=[0x433855,0x514563,0x594766,0x3a3452,0x665373],wood=0x884726,oak=0xb96b33,dark=0x382034,metal=0x414056,gold=0xf49a25
function boulder(p,x,y,z,w,h,d,c=pick(rocks)){
 let m=gem(p,c,x,y,z,w,h,d);m.rotation.set(rand()*.42,rand()*6,rand()*.4);return m
}
function crystals(p,x,z,size,c){
 let g=group(p,x,0,z);g.scale.setScalar(size)
 for(let i=-1;i<=1;i++){
  let h=i?rand()*.45+.4:1.28,t=group(g,i*.22,.04,i*.12)
  t.rotation.z=-i*.43;t.rotation.y=rand()
  cyl(t,c,0,h*.5,0,.17,h,5,.82)
  point(t,0xffcfff,0,h+.16,0,.14,.32)
  box(t,0xffccff,0,h*.6,.141,.026,h*.62,.02,0,true)
 }
 aura(g,c,0,.78,.2,2.45,.53);pool(g,0,0,3,3,c,.55)
}
function shroom(p,x,z,h,c){
 cyl(p,0xffd79a,x,h*.38,z,h*.14,h*.72,6,.75)
 cyl(p,c,x,h*.84,z,h*.51,h*.45,8,.36)
 for(let i=0;i<3;i++)gem(p,0xffedaa,x+h*(i-1)*.21,h*(i===1?1.058:.94),z+.2*h,h*.085)
}
function torch(p,x,y,z){
 cyl(p,wood,x,y+.58,z,.075,1.13)
 cyl(p,metal,x,y+1,z,.15,.32,7,1.5)
 gem(p,0xff761b,x,y+1.38,z,.19,.38,.19,true)
 point(p,0xffeb77,x,y+1.48,z+.09,.16,.55,true)
 aura(p,0xff7711,x,y+1.41,z,2.6,.8)
 pool(p,x,z,3,3,0xff6c15,.44)
}

export { rand, pick, pi, TAU, geos, group, box, cyl, gem, point, ring, batch, pool, aura, light, rocks, wood, oak, dark, metal, gold, boulder, crystals, shroom, torch }
