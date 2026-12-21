// Offline score. A short look-ahead clock keeps the tempo independent of game speed.
// Six eighth notes per bar. Leave gaps for workshop sounds.
const phrases=[
 [2,null,5,9,null,12], [9,null,null,7,5,null],
 [0,2,null,5,null,7], [2,null,null,null,null,null],
 [9,null,12,14,null,17], [14,12,null,9,null,7],
 [5,null,7,9,5,null], [2,null,null,null,0,null]
]
const bass=[-10,-15,-12,-10,-10,-19,-12,-10]
const tunes={
 village:[.29,bass],book:[.39,bass],ritual:[.32,[-10,-10,-15,-12]],
 danger:[.205,[-10,-10,-9,-10]],victory:[.31,[-10,-15,-12,-10]],
 loss:[.45,[-10,-12,-15,-17]]
}
const cooldown={birth:.65,export:.85,delivery:.7,coin:.65,sacrifice:1.2,
 refill:.5,cut:.5,flat:.45,blast:.8,survive:.6,shame:1.4}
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
 const recent=new Map(),room=new Map()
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
   // Filtered reflections follow each mixer slider.
   for(const bus of [music,effects]){
    const send=ctx.createBiquadFilter()
    send.frequency.value=1450
    room.set(bus,send)
    for(const [time,level] of [[.073,.15],[.163,.085],[.281,.045]]){
     const echo=ctx.createDelay(),wet=ctx.createGain()
     echo.delayTime.value=time
     wet.gain.value=level
     send.connect(echo).connect(wet).connect(bus)
    }
   }
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   volume()
  }
  if(!document.hidden&&ctx.state==='suspended')ctx.resume().catch(()=>{})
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
  env.connect(bus)
  if(d>.12)env.connect(room.get(bus))
  source.start(at)
  source.stop(at+d+.02)
 }
 function score(delay,site){
  const [beat,roots]=tunes[mode],i=step%6,bar=Math.floor(step/6)
  const root=roots[bar%roots.length],urgent=mode==='danger'
  const quiet=mode==='book'||mode==='loss',ritual=mode==='ritual'
  const village=mode==='village',bright=mode==='victory'
  const pluck=(n,d,v)=>{
   const f=hz(n)
   voice(f,d,v,'triangle',delay,f,music,.012)
   voice(f*2.003,d*.38,v*.31,'sine',delay,f*2,music)
   voice(f*3,.12,v*.13,'sine',delay,f*3,music)
  }
  if(!i){
   pluck(root-12,beat*8,quiet ? .11 : .17)
   if(quiet||ritual||site==='portal'||site==='altar'||bright){
    const f=hz(root+7)
    voice(f,beat*9,.058,'sine',delay,f*.997,music,beat*1.6)
   }
  }
  if(!quiet&&(i===0||i===3||urgent&&i===5)){
   const accent=!i||urgent
   voice(accent?132:175,.32,accent ? .125 : .068,'sine',delay,accent?59:91,music)
   voice(550,.105,.072,'noise',delay,550,music)
  }
  if(village&&(site==='pick'||site==='march')&&(i===2||i===5)){
   voice(site==='pick'?860:380,.09,.048,'triangle',delay,site==='pick'?810:280,music)
  }
  let n=phrases[bar%8][i]
  if(urgent)n=[2,null,2,3,null,-3][i]
  if(ritual)n=[2,null,null,9,null,null][i]
  if(mode==='loss')n=i===0?root+12:null
  if(bright)n=root+[0,4,7,12,7,4][i]+12
  if(n!==null){
   const flute=quiet||ritual||village&&(Math.floor(bar/8)%2===1||site==='pit'||site==='altar')
   if(flute){
    if(i%3===0){
     const f=hz(n)
     voice(f*.994,beat*4,.081,'sine',delay,f,music,.085)
     voice(f*2,beat*2,.013,'sine',delay,f*2,music,.09)
     voice(f*2,beat*2,.025,'noise',delay,f,music,.08)
    }
   }else pluck(n,beat*3.6,urgent ? .079 : .094)
  }
  step++
 }
 function play(type){
  if(!ctx||prefs.mute||document.hidden||!prefs.effects)return
  const now=ctx.currentTime
  if(now-(recent.get(type)??-Infinity)<(cooldown[type]??.095))return
  recent.set(type,now)
  const sequence=(arr,d=.45,v=.125,gap=.09)=>arr.forEach((n,i)=>voice(hz(n),d,v,'sine',gap*i))
  const rustle=(f,d,v,delay=0)=>voice(f,d,v,'noise',delay)
  const thump=(f,d,v)=>voice(f,d,v,'sine',0,f*.28)
  switch(type){
   case 'paper':rustle(1120,.34,.14);rustle(680,.26,.11,.12);break
   case 'click':voice(420,.08,.067,'triangle',0,340);rustle(950,.055,.055);break
   case 'gong':
    rustle(1550,.33,.18)
    for(const [i,f] of [147,221,294,298,419,643,935].entries()){
     voice(f,3.8-i*.43,.17/(1+i*.55),'sine',0,f*.991)
    }
    break
   case 'pit':case 'birth':
    rustle(420,.36,.14)
    voice(126,.17,.104,'sine',0,246)
    voice(232,.21,.072,'sine',.12,390)
    if(type==='birth')voice(360,.2,.06,'triangle',.24,490)
    break
   case 'pick':
    thump(185,.16,.11);rustle(1320,.12,.125)
    voice(887,.36,.037);voice(1372,.19,.018)
    rustle(510,.19,.12,.095);break
   case 'march':case 'fight':case 'cut':
    thump(158,.25,.16);rustle(720,.2,.13,.1)
    voice(143,.21,.11,'triangle',.22,76);break
   case 'portal':case 'export':
    voice(147,.99,.099,'sine',0,73,effects,.09)
    voice(220,.83,.055,'sine',.12,294,effects,.14)
    voice(490,.87,.19,'noise',0,490,effects,.18);break
   case 'delivery':sequence([9,14],.44,.072,.09);break
   case 'coin':voice(880,.21,.042);voice(1319,.14,.026,'sine',.045);break
   case 'altar':case 'sacrifice':
    thump(127,.57,.16);sequence([-10,-3,2],1.42,.088,.17);break
   case 'pray':sequence([2,9,14,17],1.62,.095,.16);break
   case 'refill':case 'mine':rustle(420,.19,.16);rustle(735,.18,.1,.13);break
   case 'flat':thump(166,.33,.26);rustle(574,.29,.26);break
   case 'blast':thump(158,.68,.34);rustle(374,.86,.47);rustle(2350,.22,.18);break
   case 'over':thump(180,.32,.17);sequence([-10,-3],.44,.1);break
   case 'warning':sequence([-10,-3,-10],.42,.15,.18);break
   case 'rush':sequence([2,2,9,8],.62,.166,.16);break
   case 'lost':case 'shame':sequence([4,0,-3,-8],1.35,.14,.21);break
   case 'god':sequence([2,6,9,14,18,21],1.55,.12);break
   case 'upgrade':case 'craft':sequence([2,5,9,14],.78,.099);break
   case 'dawn':case 'event':sequence([-3,2,9],1.2,.094,.18);break
   case 'pie':case 'survive':sequence([9,14,12],.32);break
   case 'drip':voice(590,.32,.032,'sine',0,730);voice(294,.52,.022,'sine',.08);break
  }
 }
 const sites=['pit','pick','march','portal','altar']
 function update(s,opened,page,paused){
  if(!ctx||ctx.state!=='running'||prefs.mute||document.hidden)return
  const now=ctx.currentTime
  const theme=s.won?'victory':s.lost?'loss':page!==null?'book':paused?'':(s.rush||s.warning)?'danger':s.ritual?'ritual':'village'
  if(mode!==theme){mode=theme;next=now;step=0}
  if(mode&&prefs.music){
   if(next<now)next=now
   while(next<now+.15){score(next-now,sites[opened]);next+=tunes[mode][0]}
  }
  if(page!==null||paused||s.lost||s.won){lastSite=undefined;return}
  if(opened!==lastSite){
   lastSite=opened;ambienceAt=now+2.4
   if(sites[opened])play(sites[opened])
  }
  if(now>=ambienceAt&&!s.rush){
   const active=sites[opened]
   if(active==='pick'&&!s.rest&&s.people.some(p=>p.job===1))play('pick')
   else if(active==='march'&&s.people.some(p=>p.job===2))play('march')
   else if(active==='pit'||active==='portal')play(active)
   else if(mode==='village')play('drip')
   ambienceAt=now+(active==='pick'?2.35:active?7:11)
  }
 }
 return {prefs,unlock,adjust,play,update}
}
