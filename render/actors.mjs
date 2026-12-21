import * as T from 'three'
import { old, queue, slots, cap } from '../sim.mjs'
import { rand, pi, TAU, geos, group, box, cyl, gem, point, ring, batch, pool, oak, dark, gold } from './models.mjs'

export function createActors(scene) {
  const actors=new Map(),effects=[],freeModels=[[],[]],picks=[]
  for(let i=0;i<5;i++){
   let tool=group(scene)
   box(tool,oak,0,.24,0,.052,.67,.052)
   box(tool,0x9694aa,0,.55,0,.39,.084,.1)
   for(let j of [-1,1])point(tool,0xced9eb,j*.25,.51,0,.061,.19).rotation.z=-j*2.09
   batch(tool);picks.push(tool)
  }
  function goblin(elder){
   if(freeModels[+elder].length)return freeModels[+elder].pop()
   let g=group(scene),skin=elder?0x97aa6c:0x79c936
   let face=group(g,0,.69,0);face.rotation.x=-.23
   gem(face,skin,0,0,0,.385,.344,.316)
   for(let j of [-1,1]){
    point(face,skin,j*.42,.065,0,.151,.47).rotation.z=-j*1.06
    point(face,0xce8c51,j*.42,.064,.063,.091,.32).rotation.z=-j*1.06
    gem(face,0x26203a,j*.141,.026,.264,.107,.123,.066)
    gem(face,0xffec60,j*.145,.021,.311,.056,.074,.028,true)
    box(face,0x35541b,j*.151,.104,.314,.235,.058,.047,j*.32)
    point(face,0xfff7c0,j*.105,-.157,.27,.044,.12)
    gem(g,skin,j*.212,.296,0,.086,.16,.1)
    gem(g,dark,j*.111,.114,.047,.106,.106,.154)
   }
   gem(face,0x51982a,0,-.046,.298,.09,.074,.077)
   gem(g,0x8a4326,0,.32,0,.23,.245,.18)
   box(g,gold,0,.288,.173,.085,.067,.05)
   if(elder){
    point(face,0xffefd2,0,-.303,.2,.18,.39).rotation.x=pi
    gem(face,0xeae7c7,0,.287,-.08,.27,.14,.23)
   }else for(let i=-1;i<=1;i++)point(face,0x33462d,i*.07,.34,-.06,.067,.2).rotation.z=-i*.36
   batch(g);return g
  }
  // Each rigid part shares a draw call across the tribe. Transient actors
  // keep separate models so their death animations can outlive a simulation tick.
  const capacity=cap({level:5}),matrix=new T.Matrix4()
  function crowd(elder){
   const template=goblin(elder)
   scene.remove(template)
   const parts=template.children.filter(m=>m.isInstancedMesh).map(part=>{
    const mesh=new T.InstancedMesh(part.geometry,part.material,capacity*part.count)
    mesh.castShadow=true
    mesh.receiveShadow=true
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    const color=new T.Color(),offsets=[]
    for(let i=0;i<part.count;i++){
     const offset=new T.Matrix4()
     part.getMatrixAt(i,offset)
     offsets.push(offset)
     part.getColorAt(i,color)
     for(let j=0;j<capacity;j++)mesh.setColorAt(j*part.count+i,color)
    }
    return {mesh,offsets}
   })
   return parts
  }
  const groups=[crowd(false),crowd(true)]
  const shade=pool(scene,0,0,1.35,.93)
  scene.remove(shade)
  const shadows=new T.InstancedMesh(shade.geometry,shade.material,capacity)
  shadows.frustumCulled=false
  scene.add(shadows)
  const batches=[shadows,...groups.flat().map(part=>part.mesh)]
  function instance(g,elder){
   g.updateMatrix()
   for(const {mesh,offsets} of groups[+elder]){
    for(const offset of offsets)mesh.setMatrixAt(mesh.count++,matrix.multiplyMatrices(g.matrix,offset))
   }
   shade.position.set(g.position.x,.074,g.position.z)
   shade.scale.set(1.35*g.scale.x,.93*g.scale.x,1)
   shade.updateMatrix()
   shadows.setMatrixAt(shadows.count++,shade.matrix)
  }
  const alarm=ring(scene,0xff4321,0,.095,0,.58,.04)
  alarm.rotation.x=-pi/2
  const plaza=[]
  for(let row=0;row<11;row++)for(let col=0;col<17;col++){
   const x=(col-8)*.81+(row%2)*.31,z=-2.8+row*.9
   if(z<-.9&&Math.abs(x)>2.5||z>2.1&&Math.abs(x)>4.1)continue
   if(z<0&&Math.abs(x)<1.1)continue
   if(Math.hypot(x,z)<1.6||Math.hypot(x-2.12,z-.95)<1.05)continue
   plaza.push([x,z])
  }
  // Hand out distinct spaces to idle members and queue overflow.
  // Keep the same space until departure so one death doesn't move the whole crowd.
  const spaces=plaza.sort(([x,z],[u,v])=>Math.hypot(u,v-4.4)-Math.hypot(x,z-4.4))
  let clock=0
  function destination(p,s,idx,space){
   const a=p.id*2.4,r=2.75+(p.id%4)*.59
   if(s.people.length>30&&(!p.job||idx>=(p.job===1?slots(s):p.job===2?5:3))){
    const [x,z]=space
    return [x+.1*Math.sin(clock+a),z+.12*Math.cos(clock+a)]
   }
   if(p.job===1)return idx<slots(s)?[-7+idx*3.9/(slots(s)-1),-2.04+idx*.1]:[-6.28+(idx-slots(s))%5*.78,-.86+Math.floor((idx-slots(s))/5)*.84]
   if(p.job===2)return [3.53+idx%5*.8,-2.46+Math.floor(idx/5)*.89]
   if(p.job===4)return idx===0?[0,.65]:[Math.sin(idx*2.4)*(1.51+idx*.154),.36+Math.cos(idx*2.4)*(1.51+idx*.154)]
   if(old(p))return [-2.65+(idx%7)*.88,2.82+Math.floor(idx/7)*.81]
   let x=Math.sin(a)*r*1.28+Math.sin(clock*.57+a)*.58,z=Math.cos(a)*r+1.24+Math.sin(clock*.71+a)*.58
   if(z<-.86&&Math.abs(x)>2.7)z+=2.4
   if(z>2.2&&Math.abs(x)<2)z+=1.05
   if(x>1&&x<3.1&&z>-.6&&z<2) x+=1.25
   return [x,z]
  }
  function transient(duration,frame,done=()=>{}){
   effects.push({start:clock,duration,frame,done})
  }
  function burst(x,y,z,c,count=22){
   let b=new T.InstancedMesh(geos.b,new T.MeshBasicMaterial({color:c}),count),obj=new T.Object3D()
   scene.add(b)
   let dots=Array.from({length:count},()=>[rand()*TAU,rand()*2+.4,rand()*3.4+1])
   transient(1,t=>{
    dots.forEach(([a,r,h],i)=>{
     obj.position.set(x+Math.sin(a)*r*t,y+t*h-3*t*t,z+Math.cos(a)*r*t)
     obj.rotation.set(t*5,a,t*4);obj.scale.setScalar((1-t)*.136);obj.updateMatrix();b.setMatrixAt(i,obj.matrix)
    });b.instanceMatrix.needsUpdate=true;b.frustumCulled=false
   },()=>{scene.remove(b);b.dispose();b.material.dispose()})
  }
  function visual(type,p){
   if(type==='birth'){
    const a=addActor(p,-6.6,4.35);a.g.position.y=.55
    burst(-6.6,.65,4.35,0xc3ff51,10);return
   }
   if(type==='gong'||type==='pie'){
    for(let i=0;i<3;i++){
     let m=ring(scene,type==='gong'?0xffd535:0xffa445,type==='gong'?2.12:0,.51,.95,1,.018)
     m.rotation.x=pi/2
     transient(1.3,t=>m.scale.setScalar(Math.max(.001,t*10-i)),()=>scene.remove(m))
    }
   }
   if(type==='god'){
    const king=goblin(false);king.scale.setScalar(3.8);king.position.set(0,1,1)
    let crown=group(king,0,1,0);cyl(crown,gold,0,0,0,.36,.14)
    for(let j=-2;j<=2;j++)point(crown,0xffd539,j*.134,.16,.19,.1,.28)
    batch(crown);burst(0,3,1,0xffcc25,80)
   }
   const a=actors.get(p.id)
   if(!a||!['sacrifice','blast','flat','shame','export'].includes(type))return
   actors.delete(p.id)
   spaces.push(a.space)
   const g=goblin(a.elder)
   scene.add(g)
   g.position.copy(a.g.position)
   g.rotation.copy(a.g.rotation)
   g.scale.copy(a.g.scale)
   const {x,z}=g.position
   if(type==='sacrifice'&&old(p)){
    burst(0,2,0,0x4fffff,46);burst(0,2,0,0xffab31,40)
    for(let i=0;i<15;i++){
     let m=gem(scene,0xd7ff46,0,1,0,.11,.11,.11,true),v=rand()*2.2
     transient(1.35+rand()*.54,t=>m.position.set(-6.6*t+Math.sin(t*pi)*v,1.2+Math.sin(t*pi)*(1.2+v)-t*.7,4.35*t+Math.sin(t*pi*i)*.36),()=>scene.remove(m))
    }
   }
   transient(type==='export'?.68:1,t=>{
    if(type==='flat'){g.scale.set(1+t,.035,1+t);g.position.y=.12}
    else if(type==='blast'){
     g.position.set(x-3*t,.21+12*t*(1-t),z+3*t);g.rotation.z=t*11
    }else if(type==='export'){
     g.position.set(x+(6.75-x)*t,1.65*t+Math.sin(pi*t),z+(4.1-z)*t);g.scale.setScalar(1-t)
    }else g.scale.setScalar(1-t)
   },()=>{burst(g.position.x,.52,g.position.z,type==='export'?0xd382ff:0x8ce535,14);scene.remove(g);freeModels[+a.elder].push(g)})
  }
  function addActor(p,x,z){
   const g=new T.Object3D()
   g.position.set(x,0,z)
   const a={g,elder:old(p),space:spaces.pop()}
   actors.set(p.id,a)
   return a
  }
  function update(s,dt,time){
   clock=time
   for(let i=effects.length-1;i>=0;i--){
    let e=effects[i],t=(clock-e.start)/e.duration
    if(t>=1){e.done();effects.splice(i,1)}else e.frame(t)
   }
   alarm.visible=false
   for(const mesh of batches)mesh.count=0
   const indices=new Map()
   for(const job of [0,1,2,4])queue(s,job).forEach((p,i)=>indices.set(p.id,i))
   for(const [id,a] of actors)if(!indices.has(id)){
    spaces.push(a.space)
    actors.delete(id)
   }
   const size=Math.max(.67,1-Math.max(0,s.people.length-20)*.006)
   for(let tool of picks)tool.visible=false
   for(let p of s.people){
    let a=actors.get(p.id)
    if(a)a.elder=old(p)
    const fresh=!a
    if(fresh)a=addActor(p,0,0)
    const idx=indices.get(p.id),[x,z]=destination(p,s,idx,a.space)
    if(fresh)a.g.position.set(x,0,z)
    let g=a.g,v=g.position,dx=x-v.x,dz=z-v.z,r=Math.hypot(dx,dz)
    if(!p.stun&&r>.01){
     let k=Math.min(1,dt*(p.travel?r/Math.max(.06,p.travel):p.job?4:1.34)/r)
     v.x+=dx*k;v.z+=dz*k
    }
    v.y=.085+(p.stun?0:Math.abs(Math.sin(clock*(r>.35?10:4)+p.id))*(r>.35?.143:.035))
    g.rotation.z=p.stun?1.5:p.job===1&&idx<slots(s)&&!s.rest?.23*Math.sin(clock*(s.over?18:7)):0
    g.rotation.y=p.stun?0:Math.sin(p.id)*.37+Math.sign(dx)*Math.min(.58,r)
    if(p.job===2&&s.heat>=65){
     v.y+=.14*Math.abs(Math.sin(clock*7+p.id))
     g.rotation.z=.17*Math.sin(clock*6+p.id)
    }
    if(p.job===1&&idx<slots(s)&&!p.travel&&!s.rest){
     let tool=picks[idx];tool.visible=true;tool.position.set(v.x+.23,v.y+.33,v.z+.21)
     tool.rotation.z=-1+.97*Math.sin(clock*(s.over?18:7)+idx)
    }
    g.scale.setScalar(size)
    if(s.rioter===p.id){
     alarm.visible=true
     alarm.position.set(v.x,.095,v.z)
     alarm.scale.setScalar(1+.2*Math.sin(time*9))
     v.y+=.16*Math.abs(Math.sin(time*8))
    }
    instance(g,a.elder)
   }
   for(const mesh of batches)mesh.instanceMatrix.needsUpdate=true
  }
  function pickActor(ray){
   let distance=Infinity, selected
   const pos=new T.Vector3()
   for(const [id,{g}] of actors){
    pos.copy(g.position);pos.y+=.58*g.scale.x
    const d=ray.origin.distanceTo(pos)
    if(ray.distanceSqToPoint(pos)<.19*g.scale.x**2&&d<distance){distance=d;selected=id}
   }
   return selected
  }
  return { update, visual, pickActor }
}
