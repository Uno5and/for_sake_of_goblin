import {group,box,cyl,point,gem,pool,batch,rand,pick,pi,torch,shroom,wood,oak} from './models.mjs'

const greens=[0x829c29,0x708e21,0x92ac2f,0xa4b932],stone=[0xa99070,0xb69e7d,0xdbc5a0,0x8a785e],bark=0x61341c
function tree(g,x,z,h){
 const t=group(g,x,0,z)
 t.scale.setScalar(h)
 pool(t,0,0,2.8,2.1)
 cyl(t,bark,0,.5,0,.21,1,6,.52)
 for(let j=0;j<3;j++){
  const c=pick([0x436a20,0x688522,0x93a729])
  cyl(t,c,0,.95+j*.44,0,.87-.14*j,1.2,7,.04)
 }
}
function house(g,x,z,a,roof){
 const t=group(g,x,0,z)
 t.rotation.y=a
 pool(t,0,0,5,4)
 box(t,0xffd287,0,.85,0,2.62,1.7,2.1)
 for(let i=0;i<4;i++)box(t,bark,0,i*.43,1.075,2.75,.093,.12)
 for(let j of [-1,1]){
  for(let k of [.49,1.29])box(t,bark,j*k,.89,1.09,.15,1.81,.15)
  box(t,0xffbc42,j*.89,1,1.1,.53,.59,.08,0,true)
  box(t,bark,j*.89,1,1.17,.058,.68,.09)
  box(t,bark,j*.89,1,1.17,.62,.056,.09)
  box(t,bark,j*.89,1.58,1.16,.1,.83,.1,-j)
  for(let i=0;i<3;i++){
   const w=1.61-i*.42
   box(t,roof,j*(w-.23),1.68+i*.33,0,.85,.16,2.78-i*.09,-j*.64)
   box(t,bark,j*(w-.23),1.68+i*.33,1.42-i*.045,.88,.14,.13,-j*.64)
  }
 }
 cyl(t,bark,0,.62,1.12,.52,.1,10).rotation.x=pi/2
 cyl(t,oak,0,.62,1.21,.43,.1,10).rotation.x=pi/2
 gem(t,0xffb633,.18,.62,1.31,.073)
 box(t,bark,0,2.59,0,.75,.16,2.6)
 box(t,0xc1aa86,.68,2.39,-.36,.42,1.18,.46)
 box(t,0xffda9a,.68,3,-.36,.59,.18,.63)
}
function fence(g,x,z,a,n){
 const t=group(g,x,.03,z)
 t.rotation.y=a
 for(let j=0;j<=n;j++){
  box(t,wood,j*.65,.29,0,.13,.66+rand()*.19,.16,rand()*.12)
  if(j<n)for(const y of [.22,.49])box(t,oak,j*.65+.33,y,0,.71,.121,.07,.04)
 }
}
function path(g,x,z,X,Z,width){
 const angle=Math.atan2(Z-z,X-x),len=Math.hypot(X-x,Z-z)
 for(let i=0;i<=len;i+=.32){
  const k=i/len
  const m=cyl(g,pick([0xe3af5f,0xedbd68,0xedc170]),x+(X-x)*k,.003,z+(Z-z)*k,width*(.86+rand()*.18),.026+rand()*.002,9)
  m.rotation.y=-angle
  if(rand()<.7){
   const dx=(rand()-.5)*width*1.4
   cyl(g,0xc98b45,x+(X-x)*k+dx,.022,z+(Z-z)*k+rand()*.5,.089+rand()*.15,.012,5).scale.z*=.52
  }
 }
}
export function buildCave(scene){
 const g=group(scene),stream=group(scene)
 box(g,0x91a837,0,-.53,0,90,1,70)
 for(let i=0;i<180;i++){
  const x=rand()*42-21,z=rand()*27-13
  const r=.4+rand()*1.8
  cyl(g,pick(greens),x,-.046+rand()*.012,z,r,.041,7).scale.z*=.66
 }
 for(const route of [[-17,1,15,-1,1.15],[-5,-4,-2,0,1.03],[5,-5,2,0,1.08],[-6,4,-2,.25,.94],[7,4,1,0,.93],[-3,12,0,.3,1.23],[0,-11,0,.3,.83]])path(g,...route)
 for(let i=0;i<90;i++){
  const x=rand()*35-17.5,z=rand()*22-11
  if(Math.hypot(x/11,z/8)<.95)continue
  const r=rand()*1.9+1.28,h=z<-6?1.34+rand()*2:.55
  gem(g,pick([0x806449,0x604934,0x71553e]),x,-.35,z,r,h,r*.8)
  gem(g,pick(greens),x,h*.62-.21,z,r*.92,h*.54,r*.76)
 }
 for(let j=-8;j<=8;j++){
  const x=j*2.4
  const h=2.3+rand()*2.6
  cyl(g,pick([0x534030,0x725438,0x8c6b4c]),x,.7,-10,2.18,h,7,.82)
  gem(g,pick(greens),x,h/2+.56,-10,2.55,.77,2.02)
 }
 // Spring, broken stone banks and a timber crossing.
 const curve=z=>z<-5?2.74:z<-.9?2.74+(z+5)*1.84:10.46+Math.sin(z*.64)*.53
 for(let i=0;i<112;i++){
  const z=-10+i*.2,x=curve(z)
  const w=z>=-5&&z<-.9?1.46:1
  for(const [c,r,y] of [[0xb38951,1.22,.03],[0x3fb6cb,1,.065],[0x58ccdf,.73,.073]]){
   let m=cyl(g,c,x,y+i*.0001,z,w*r,.021,9);m.scale.z*=1/w
  }
  const j=pick([-1,1])
  gem(g,pick(stone),x+j*w*(.86+rand()*.32),.095,z,.14+rand()*.23,.12+rand()*.18,.25)
  if(i%3===0)box(stream,0xa5f6ed,x+rand()*.61-.3,.108,z,.18+rand()*.24,.012,.041,0,true)
 }
 // The barracks stand on a landing over the stream.
 for(let i=0;i<14;i++)box(g,i%2?0x965326:0x8a4822,3.17+i*.318,.075,-3.83,.304,.12,3.9)
 for(let j=0;j<5;j++)cyl(g,bark,3.2+j*1.02,.15,-1.97,.099,.42)
 for(let i=0;i<9;i++){
  const x=2.18+i*.152
  box(g,i%3?0x43bfd6:0x85ebe3,x,1.16,-6.65,.18,2.15,.29)
  gem(g,0xc5fffb,x,.19,-6.26,.31,.21,.35)
 }
 for(let i=0;i<11;i++)box(g,oak,8.76+i*.295,.18+.13*Math.sin(i*pi/10),-.4,.279,.16,1.58)
 for(let j of [-1,1])fence(g,8.82,-.4+j*.81,0,5)
 for(const [x,z,a,r] of [[-.75,-6.39,.04,0xb54c25],[-9,-4.12,.64,0x8da127],[9,-5,-.5,0xbe5427],[-12.5,3,1.12,0x91411d],[13,3,-.95,0xb74922]])house(g,x,z,a,r)
 for(let i=0;i<95;i++){
  const x=rand()*38-19,z=rand()*24-12
  if((Math.abs(x)>12||z<-7||z>8.5)&&Math.abs(x-curve(z))>1.9)tree(g,x,z,.76+rand()*1.23)
 }
 for(const f of [[-9.6,2.5,1.12,4],[-5,6,-.45,4],[2.6,7.2,.41,4],[-4,-5.96,0,3],[7.6,1.09,-.35,3],[7,-3.71,0,3]])fence(g,...f)
 for(let i=0;i<115;i++){
  const x=rand()*26-13,z=rand()*18-9
  if(Math.abs(x-curve(z))<1.3||Math.abs(z+x*.07)<1.3||Math.abs(x)<1.5||Math.abs(Math.abs(x)-1.28*Math.abs(z))<1.32)continue
  const r=.26+rand()*.5
  gem(g,pick(greens),x,0,z,r,r*.65,r*.83)
  for(let j=-1;j<=1;j++){
   const h=.11+rand()*.2
   point(g,pick(greens),x+j*.13,h*.55,z+r*.61,.076,h).rotation.z=-j*.66
   if(i%2)gem(g,i%5?0xfff4d6:0xff86ac,x+j*.13,h,z+r*.61,.085,.08,.08,true)
  }
 }
 for(const [x,z] of [[-8,2],[-4,5.7],[8,-1],[3.4,-6.4],[-2.4,-5.3],[3,6.7],[-9,-1]]){
  shroom(g,x,z,.58,0xd93416);shroom(g,x+.42,z+.2,.32,0xf86723)
 }
 for(const [x,z] of [[-8.6,-1.6],[-2.9,6.3],[3,6.3],[8.3,-2.6]])torch(g,x,0,z)
 // Red and ochre festival pennants along the entrance to the village.
 for (const [x,z] of [[-8.5,1.25],[7.36,1.88]]) {
  const rope=group(g,x,0,z)
  rope.rotation.y=x<0?.17:-.22
  for(const i of [0,1])cyl(rope,bark,i*2.48,1,0,.045,2.1)
  for(let i=0;i<8;i++){
   const h=1.91-.29*Math.sin(pi*i/7)
   box(rope,bark,.16+i*.31,h,0,.34,.031,.035,(i-3.5)*.093)
   if(i%2===0)continue
   const flag=point(rope,i%4===1?0xc1351b:0xffbe39,.16+i*.31,h-.19,0,.18,.38)
   flag.rotation.z=pi;flag.scale.z=.042
  }
 }
 batch(g);batch(stream)
 const smoke=[]
 for(const [x,z] of [[-.07,-6.75],[9.79,-4.99],[-8.68,-4.8]]){
  for(let i=0;i<4;i++){
   const puff=group(scene,x,3,z)
   gem(puff,0xffeccb,0,0,0,1)
   batch(puff)
   const cloud=puff.children[0]
   cloud.material=cloud.material.clone()
   cloud.material.transparent=true;cloud.material.depthWrite=false;cloud.castShadow=false
   smoke.push(t=>{
    const k=(i/4+t*.31)%1
    puff.position.set(x+k*.43,3.1+k*1.46,z)
    puff.scale.setScalar(.11+k*.31)
    cloud.material.opacity=(1-k)*.53
   })
  }
 }
 return t=>{stream.position.z=Math.sin(t*1.9)*.09;for(const puff of smoke)puff(t)}
}
