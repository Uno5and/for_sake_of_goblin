// Offline score. A short look-ahead clock keeps the tempo independent of game speed.
const tunes={
 village:[.29,[-12,-5,-9,-7],[12,16,19,21,19,16,14,9,12,14,16,7,9,12,14,7]],
 pit:[.33,[-7,-5,-12,-12],[7,14,19,23,21,19,14,9,7,12,16,19,16,14,12,7]],
 pick:[.245,[-15,-15,-17,-19],[4,9,4,12,4,9,7,4,2,5,9,5,4,11,8,4]],
 march:[.22,[-19,-12,-17,-19],[4,4,11,16,12,7,12,16,14,9,14,17,16,11,8,4]],
 portal:[.36,[-15,-11,-18,-20],[9,16,21,24,25,20,13,8,6,13,18,21,20,16,11,8]],
 book:[.42,[-15,-12,-17,-19],[9,12,16,19,16,12,7,4,5,9,12,16,14,11,7,2]],
 ritual:[.32,[-15,-17,-20,-19],[9,16,21,16,9,14,17,14,5,12,17,12,4,11,16,11]],
 danger:[.19,[-15,-15,-14,-20],[9,10,9,4,9,12,10,9,10,13,10,5,4,8,11,8]],
 victory:[.36,[-12,-8,-7,-5],[12,16,19,24,23,19,16,12,14,17,21,26,24,21,19,16]],
 loss:[.53,[-15,-17,-19,-20],[21,16,12,9,17,14,9,5,16,12,7,4,11,8,4,-3]]
}
const settingsKey='for-sake-of-goblin.audio'
const hz=n=>261.626*2**(n/12)
export function createAudio(){
 const prefs={music:38,effects:72,mute:false}
 try{
  const saved=JSON.parse(localStorage.getItem(settingsKey))
  for(const key of ['music','effects'])if(saved?.[key]>=0&&saved[key]<=100)prefs[key]=Number(saved[key])
  prefs.mute=saved?.mute===true
 }catch{}
 let ctx,music,effects,noise,master,step=0,next=0,mode='',lastSite,ambienceAt=0
 const recent=new Map()
 function volume(){
  if(!ctx)return
  const t=ctx.currentTime
  music.gain.setTargetAtTime(prefs.music/100,t,.04)
  effects.gain.setTargetAtTime(prefs.effects/100,t,.025)
  master.gain.setTargetAtTime(prefs.mute||document.hidden?0:.83,t,.02)
 }
 function adjust(key,value){
  prefs[key]=value
  volume()
  try{localStorage.setItem(settingsKey,JSON.stringify(prefs))}catch{}
 }
 function unlock(){
  if(!window.AudioContext)return
  if(!ctx){
   ctx=new AudioContext()
   const limiter=ctx.createDynamicsCompressor()
   master=ctx.createGain();master.connect(limiter);limiter.connect(ctx.destination)
   music=ctx.createGain();effects=ctx.createGain()
   music.connect(master);effects.connect(master)
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   volume()
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 document.addEventListener('visibilitychange',()=>{
  if(!ctx)return
  if(document.hidden)ctx.suspend().catch(()=>{})
  else {volume();unlock()}
 })
 function voice(f,d,v,type='sine',delay=0,finish=f,bus=effects,attack=.007){
  const at=ctx.currentTime+delay,env=ctx.createGain()
  let source
  if(type==='noise'){
   source=ctx.createBufferSource();source.buffer=noise;source.loop=true
   const band=ctx.createBiquadFilter()
   band.type='bandpass';band.frequency.value=f;band.Q.value=.9
   source.connect(band);band.connect(env)
  }else{
   source=ctx.createOscillator();source.type=type
   source.frequency.setValueAtTime(f,at)
   source.frequency.exponentialRampToValueAtTime(finish,at+d)
   source.connect(env)
  }
  env.gain.setValueAtTime(.00001,at)
  env.gain.linearRampToValueAtTime(v,at+attack)
  env.gain.exponentialRampToValueAtTime(.00001,at+d)
  env.connect(bus);source.start(at);source.stop(at+d+.02)
 }
 function score(delay){
  const [,roots,notes]=tunes[mode],i=step%8,bar=Math.floor(step/8)%4
  const pluck=(n,d,v)=>voice(hz(n),d,v,'triangle',delay,hz(n),music)
  const urgent=mode==='danger',quiet=mode==='book'||mode==='loss'
  if(i===0||i===5)pluck(roots[bar]+(i?7:0),1.65,.18)
  if(step%2===0){
   const n=notes[(step/2)%16]+(step%64>=32&&i===6?12:0)
   pluck(n,quiet?2.25:1.34,.115)
   voice(hz(n+12),.55,.032,'sine',delay,hz(n+12),music)
  }else if(!quiet&&i!==7)pluck(roots[bar]+19,.74,.046)
  if(!quiet&&(i%4===0||urgent&&i%2===0)){
   voice(126,.31,.15,'sine',delay,48,music)
   voice(850,.14,.048,'noise',delay,850,music)
  }
  if(urgent||mode==='ritual'||mode==='loss'){
   if(!i)voice(hz(roots[bar]),2.8,.082,'sine',delay,hz(roots[bar])*.99,music,.32)
  }
  step++
 }
 function play(type){
  if(!ctx||prefs.mute||document.hidden||!prefs.effects)return
  const now=ctx.currentTime
  if(now-(recent.get(type)??-1)<.095)return
  recent.set(type,now)
  const sequence=(arr,d=.45,v=.125,gap=.09)=>arr.forEach((n,i)=>voice(hz(n),d,v,'sine',gap*i))
  const rustle=(f,d,v,delay=0)=>voice(f,d,v,'noise',delay)
  const thump=(f,d,v)=>voice(f,d,v,'sine',0,f*.28)
  switch(type){
   case 'paper':rustle(1850,.32,.17);rustle(780,.23,.18,.105);break
   case 'click':thump(490,.07,.08);rustle(1320,.04,.065);break
   case 'gong':
    rustle(2200,.34,.24)
    ;[115,172,231,238,326,482,751].forEach((f,i)=>voice(f,3.7-i*.39,.22/(i*.41+1),'sine',0,f*.986))
    break
   case 'pit':case 'birth':
    voice(190,.24,.13,'sine',0,650);voice(320,.18,.08,'sine',.13,920);break
   case 'pick':thump(215,.19,.14);rustle(1840,.16,.21)
    voice(1258,.44,.05);voice(1775,.24,.035);break
   case 'march':case 'fight':case 'cut':
    thump(181,.25,.25);rustle(900,.18,.13,.14);voice(166,.18,.16,'triangle',.26,65);break
   case 'portal':case 'export':
    voice(144,.84,.15,'triangle',0,744);voice(783,.7,.106,'sine',.16,198);rustle(860,.7,.15);break
   case 'delivery':case 'coin':sequence([19,24],.48,.09,.075);break
   case 'altar':case 'sacrifice':case 'pray':sequence([0,7,12,16,19,24],1.85,.115,.12);break
   case 'refill':case 'mine':rustle(630,.16,.13);rustle(835,.18,.1,.13);break
   case 'flat':thump(166,.33,.26);rustle(574,.29,.26);break
   case 'blast':thump(158,.68,.34);rustle(374,.86,.47);rustle(2350,.22,.18);break
   case 'over':case 'rush':sequence([4,4,11,10],.65,.22,.16);break
   case 'lost':case 'shame':sequence([4,0,-3,-8],1.35,.14,.21);break
   case 'god':case 'upgrade':case 'craft':sequence([0,4,7,12,16,19,24],1.38,.14);break
   case 'dawn':case 'event':sequence([7,12,19],1.2,.147,.18);break
   case 'pie':case 'survive':sequence([9,14,12],.32);break
   case 'bird':voice(1770,.19,.026,'sine',0,2480);voice(1950,.2,.022,'sine',.24,1460);break
  }
 }
 const sites=['pit','pick','march','portal','altar']
 function update(s,opened,page,paused){
  if(!ctx||ctx.state!=='running'||prefs.mute||document.hidden)return
  const now=ctx.currentTime
  const local=opened===4?'ritual':sites[opened]||'village'
  const theme=s.won?'victory':s.lost?'loss':page!==null?'book':paused?'':s.rush?'danger':s.ritual?'ritual':local
  if(mode!==theme){mode=theme;next=now;step=0}
  if(mode&&prefs.music){
   if(next<now)next=now
   while(next<now+.15){score(next-now);next+=tunes[mode][0]}
  }
  if(page!==null||paused){lastSite=undefined;return}
  if(opened!==lastSite){
   lastSite=opened;ambienceAt=now+2.4
   if(sites[opened])play(sites[opened])
  }
  if(now>=ambienceAt){
   const active=sites[opened]
   if(active==='pick'&&!s.rest&&s.people.some(p=>p.job===1))play('pick')
   else if(active==='march'&&s.people.some(p=>p.job===2))play('march')
   else if(active==='pit'||active==='portal'||active==='altar')play(active)
   else if(mode==='village')play('bird')
   ambienceAt=now+(active==='pick'?1.42:active?5:10)
  }
 }
 return {prefs,unlock,adjust,play,update}
}
