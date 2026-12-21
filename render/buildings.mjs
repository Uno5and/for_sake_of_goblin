import { sites } from '../sim.mjs'
import { rand, pick, pi, TAU, group, box, cyl, gem, point, ring, batch, pool, aura, light, rocks, wood, oak, dark, metal, gold, boulder, crystals, shroom, torch } from './models.mjs'

export function buildBuildings(scene) {
  const props = group(scene)
  const animated = []
  const bases=sites.map(([, ,x,z],i)=>{
   let g=group(props,x,0,z);g.userData.site=i;pool(g,0,0,i===5?2:6,i===5?2:4.8);return g
  })
  const [pit,mine,camp,portal,altar,gong]=bases
  // Timber mine with a recessed tunnel, rails, ore and a loaded cart.
  mine.rotation.y=.33
  for(let i=0;i<11;i++){
   const a=i*pi/10
   boulder(mine,1.85*Math.cos(a),1.94*Math.sin(a),-.57,.84,.87,.97)
  }
  box(mine,0x170f21,0,1,-.14,2.58,2.1,.55)
  for(const j of [-1,1]){
   box(mine,wood,j*1.27,1.12,.35,.34,2.28,.48,-j*.057)
   box(mine,oak,j*1.06,1.83,.48,.22,1.07,.24,j*-.77)
   for(let h of [.37,1.93])box(mine,metal,j*1.27,h,.36,.38,.18,.52)
   torch(mine,j*1.77,0,.97)
   for(let a=0;a<7;a++)boulder(mine,j*(1.53+rand()*.54),rand()*.38,.61+rand()*.4,.24,.23,.24,gold)
  }
  box(mine,oak,0,2.29,.44,3.32,.37,.54)
  for(let i=0;i<9;i++)box(mine,wood,0,.085,.25+i*.42,1.47,.094,.23)
  for(let j of [-1,1])box(mine,metal,j*.48,.14,1.9,.089,.12,3.77)
  let cart=group(mine,0,0,1.85)
  box(cart,metal,0,.58,0,1.26,.55,.86)
  box(cart,0x838099,0,.87,0,1.39,.14,.97)
  for(let j of [-1,1]){
   cyl(cart,0x211c30,j*.48,.32,.46,.2,.13).rotation.x=pi/2
   box(cart,0x817684,j*.39,.61,.44,.11,.45,.06)
  }
  for(let i=0;i<12;i++)boulder(cart,rand()-.5,.97+rand()*.17,rand()*.56-.28,.2,.18,.21,pick([gold,0xffca39]))
  light(mine,0xff8811,0,1.6,1.25,6,4)
  function blade(p,x,y,z,r){
   let g=group(p,x,y,z);g.rotation.z=r
   box(g,wood,0,-.48,0,.112,.53,.13);box(g,gold,0,-.26,0,.61,.12,.14)
   box(g,0xdce4f3,0,.17,0,.22,.82,.08);point(g,0xffffff,0,.68,0,.136,.21)
  }
  camp.rotation.y=-.32
  function stake(x,z,h){
   cyl(camp,rand()>.5?wood:oak,x,h/2,z,.146,h,6)
   point(camp,0xffbc73,x,h+.15,z,.146,.31)
  }
  for(let j of [-1,1]){
   for(let i=0;i<5;i++)stake(j*(.99+i*.279),.65,1+rand()*.32)
   for(let i=0;i<6;i++)stake(j*2.1,.35-i*.32,1.25+rand()*.24)
   box(camp,dark,1.57*j,.55,.8,1.53,.16,.13)
   box(camp,wood,j*.9,1,0,.23,2.1,.26)
   torch(camp,j*2.24,0,1.04)
   cyl(camp,metal,j*1.51,.95,.89,.46,.15,8).rotation.x=pi/2
   cyl(camp,0xdd302d,j*1.51,.95,.99,.37,.08,8).rotation.x=pi/2
   gem(camp,gold,j*1.51,.96,1.06,.143)
  }
  for(let j of [-1,1])box(camp,0xcd2b33,j*.77,1.49,-.86,.15,2.5,2.05,j*.73)
  box(camp,0x571d29,0,.85,-.61,1.73,1.7,1.02)
  box(camp,wood,0,1.94,.22,2.4,.25,.28)
  box(camp,0xeb3035,0,1.91,.45,1.19,1.15,.12)
  for(let j of [-1,1])blade(camp,0,1.88,.57,j*.78)
  for(let i=0;i<3;i++)blade(camp,.94+i*.35,1.57,.62,-.25)
  cyl(camp,wood,-1.53,1.51,-.61,.067,3.14)
  box(camp,0xff2739,-.96,2.83,-.61,1.15,.65,.08,.1)
  light(camp,0xff3a16,0,2,1,4,4)
  // Luminous spore pool
  pit.scale.z=.87
  for(let i=0;i<16;i++){
   let a=i*TAU/16
   boulder(pit,1.93*Math.sin(a),.19,1.81*Math.cos(a),.53,.3+rand()*.21,.53,pick([0x745137,0x895834,0x5c6936]))
  }
  cyl(pit,0x85cd26,0,.29,0,1.83,.19,24,1,true)
  pool(pit,0,0,3.5,3.4,0xcaff23,1,.401)
  for(let i=0;i<10;i++){
   let x=rand()*2.55-1.25,z=rand()*2-1
   gem(pit,0xe8ff67,x,.38,z,.14,.16,.14,true)
  }
  for(let [x,z,h] of [[-1.6,-.79,1.58],[-.94,-1.39,.88],[1.45,-1,.79],[-1.97,0,.56]])shroom(pit,x,z,h,0x8ade29)
  light(pit,0xaaff16,0,1,0,6,4);aura(pit,0x89fe12,0,.68,.21,4.2,.43)
  for(let i=0;i<16;i++){
   let g=group(scene,-6.6+rand()*2.55-1.25,0,4.35+rand()*1.8-.9)
   gem(g,0xf6ff99,0,0,0,.052,.08,.052,true);aura(g,0xc3ff38,0,0,0,.39)
   batch(g);animated.push(t=>g.position.y=2.4-(t*.56+i*.29)%1.95)
  }
  portal.rotation.y=-.35
  for(let i=0;i<3;i++)cyl(portal,i===1?0xae50ff:metal,0,.12+i*.17,0,1.87-i*.14,.18,10,1,i===1)
  for(let i=0;i<14;i++){
   let a=TAU*i/14
   box(portal,pick(rocks),1.49*Math.sin(a),1.65+1.49*Math.cos(a),0,.62,.45,.49,-a)
   box(portal,0xc173ff,1.51*Math.sin(a),1.65+1.51*Math.cos(a),.26,.083,.22,.025,-a,true)
  }
  let vortex=group(portal,0,1.65,.05)
  cyl(vortex,0x4513ad,0,0,0,1.33,.08,40,1,true).rotation.x=pi/2
  ring(vortex,0xc976ff,0,0,.11,1.26,.084)
  ring(vortex,0x752dff,0,0,.1,1.13,.093)
  for(let i=0;i<78;i++){
   let a=i*.17,r=.06+i*.013
   box(vortex,i<36?0x258bff:0x9c50ff,r*Math.cos(a),r*Math.sin(a),.16,.09,r*.21,.03,a,true)
   if(i%5===0)gem(vortex,0xfcdfff,r*Math.sin(a),r*Math.cos(a),.22,.043,.043,.043,true)
  }
  batch(vortex);animated.push(t=>vortex.rotation.z=t*1.9)
  for(let j of [-1,1])crystals(portal,j*1.51,.53,.78,0xa442ff)
  aura(portal,0x8822ff,0,1.71,.42,4.75,.72);light(portal,0xa030ff,0,1,.95,8,4)
  function skull(p,x,y,z,s){
   const g=group(p,x,y,z);g.scale.setScalar(s)
   gem(g,0xffe7bd,0,0,0,.66,.56,.44)
   for(let j of [-1,1]){
    gem(g,0x241733,j*.26,0,.38,.174,.18,.11)
    point(g,0xffda94,j*.57,.32,0,.19,.79).rotation.z=-j*.56
   }
   for(let j=-1;j<=1;j++)box(g,0xffedbc,j*.18,-.37,.24,.13,.27,.15)
  }
  for(let i=0;i<4;i++)cyl(altar,i===2?0x26ffe0:rocks[i],0,.135+i*.193,0,1.78-i*.18,.21,10,1,i===2)
  ring(altar,0x62ffef,0,.837,0,1,.043).rotation.x=pi/2
  for(let j of [-1,1]){
   cyl(altar,metal,j*1.15,.9,-.5,.29,1.54,5,.71)
   gem(altar,0x29ffef,j*1.15,1.86,-.5,.21,.41,.21,true)
   aura(altar,0x00ffee,j*1.15,1.87,-.48,1.3)
  }
  skull(altar,0,1.58,0,1.06)
  light(altar,0x19ffdf,0,1.34,.95,4,3.6)
  pool(altar,0,0,5.7,5.7,0x00ffcd,.44)
  for(let j of [-1,1])box(gong,wood,j*.56,.82,0,.11,1.64,.15)
  box(gong,oak,0,1.64,0,1.57,.15,.19)
  cyl(gong,gold,0,.96,.05,.51,.14,20).rotation.x=pi/2
  ring(gong,0xffdf67,0,.96,.14,.44,.039)
  gem(gong,0x9b4716,0,.96,.16,.18)
  aura(gong,0xffaf0d,0,1,.23,1.58,.41)
  batch(cart)
  for(const base of bases){
   base.traverse(m=>{
    if(m.isPointLight){
     const intensity=m.intensity
     animated.push(t=>m.intensity=intensity*(1+.08*Math.sin(8*t+base.id)+.045*Math.sin(19*t)))
    }
   })
  }
  const highlight=ring(scene,0xffde78,0,.15,0,2.22,.053)
  highlight.rotation.x=pi/2
  for (const base of bases) batch(base)
  const flags=bases.slice(0,5).map((base,i)=>{
   const flag=group(base,-1.65,0,-.65)
   cyl(flag,wood,0,1.02,0,.05,2.04)
   box(flag,sites[i][1],.33,1.8,0,.69,.53,.06)
   gem(flag,gold,0,2.14,0,.1)
   batch(flag);return flag
  })
  return { targets: bases, animate(time,s,selected) {
    for (const fn of animated) fn(time)
    cart.position.z=1.48+Math.sin(time*1.63)*.69
    flags.forEach((f,i)=>{
     f.visible=s.levels[i]>1;f.rotation.y=Math.sin(time*3)*.2
     bases[i].scale.y=1+Math.min(4,s.levels[i]-1)*.065
    })
    highlight.visible=Number.isInteger(selected)&&selected>=0&&selected<5
    if(highlight.visible)highlight.position.set(sites[selected][2],.14,sites[selected][3])
    if(s.won)for(const base of bases){base.position.y=-4}
  } }
}
