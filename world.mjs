import * as T from 'three'
import { buildCave } from './render/cave.mjs'
import { buildBuildings } from './render/buildings.mjs'
import { createActors } from './render/actors.mjs'

const scene=new T.Scene(),cam=new T.OrthographicCamera(-12,12,8,-8,.1,100)
const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
scene.background=new T.Color(0x20162e)
cam.position.set(0,24,32);cam.lookAt(0,0,0)
scene.add(new T.HemisphereLight(0xfff2dc,0x997655,1.5))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
function sun(color,x,y,z,i){
 let l=new T.DirectionalLight(color,i);l.position.set(x,y,z);scene.add(l)
 if(x<0){
  l.castShadow=true;l.shadow.mapSize.set(2048,2048)
  Object.assign(l.shadow.camera,{left:-15,right:15,bottom:-14,top:14,near:.1,far:38})
  l.shadow.camera.updateProjectionMatrix()
  l.shadow.normalBias=.03;l.shadow.bias=-.0002
 }
}
sun(0xffedc4,-7,12,5,2.27);sun(0xffc572,3,5,-8,.82)

const water=buildCave(scene)
const { targets, animate } = buildBuildings(scene)
const { update, visual, pickActor } = createActors(scene)
export { visual }

export function project(x,y,z){
 let v=new T.Vector3(x,y,z).project(cam);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
}
let zoom=1,offsetX=0,offsetY=0
export function view(dx=0,dy=0,factor=1){
 if(!factor){zoom=1;offsetX=offsetY=0}
 else{
  zoom=Math.min(2.25,Math.max(.87,zoom*factor))
  offsetX=Math.max(-8,Math.min(8,offsetX-dx*cam.right*2/innerWidth))
  offsetY=Math.max(-5,Math.min(5,offsetY+dy*cam.top*2/innerHeight))
 }
 resize()
}
export function resize(){
 let w=innerWidth,h=innerHeight
 let unit=Math.min(w/22.6,(h-(w<760?156:146))/11.85)
 unit=Math.max(14,unit)*zoom
 cam.left=-w/(2*unit);cam.right=-cam.left;cam.top=h/(2*unit);cam.bottom=-cam.top
 cam.position.set(offsetX,24+(w<760?0:.04)+offsetY*.8,32-offsetY*.6);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 renderer.setSize(w,h,false)
}
const ray=new T.Raycaster()
export function hit(x,y){
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)
 const actor=pickActor(ray.ray)
 if(actor)return 'person:'+actor
 for(const {object} of ray.intersectObjects(targets,true)){
  if(object.isPool||object.isSprite)continue
  let m=object;while(m&&m.userData.site===undefined)m=m.parent
  if(m)return m.userData.site
 }
 return -1
}

let clock = 0
export function draw(s, dt,selected) {
  clock += dt
  water(clock)
  animate(clock,s,selected)
  update(s, dt, clock)
  renderer.render(scene, cam)
}
