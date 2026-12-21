import {moraleDefaults,morale,calmIdle,skills,tactics,storyEffect,upgradeGate,battleTime,godChance} from './advances.mjs'
import {defaults,special,paths,spiritsFor,bless,reward} from './legacy.mjs'
export * from './legacy.mjs'
import {levelCaps,tradeGenes,DAY,LIMIT,RITUAL,day,sites,recipes,missing,old,life,cap,recovering,slots,batchSize,policies,compost,price,queue,available,elders,
 risk,income,portalPool,payment,record,tasksFor,wars,hatchTime,nameOf,events,prayer,offeringFaith} from './campaign.mjs'
export * from './campaign.mjs'

export const automationDefaults={
 rotate:0,placate:0,bell:0,autoMine:false,autoCamp:false,autoPortal:false,campTarget:1,portalKeep:2,dispatchWait:0
}
export function newGame(random=Math.random){
 const s={...moraleDefaults(),...defaults(),...automationDefaults,version:2,gold:120,spores:8,heat:32,level:1,levels:[1,1,1,1,1],people:[],next:0,time:0,hatch:0,rescue:0,
 genes:[0,0,0,0],tech:recipes.map(()=>false),rush:false,gong:0,pie:0,over:0,gate:false,
 battle:7,raid:0,altar:0,won:false,lost:false,ritual:0,rest:0,war:0,limit:6,reserve:2,auto:true,
 target:cap({level:1}),autoOffer:false,prayedDay:0,sources:[true,false,false,false,true],tasks:tasksFor(1),
 warning:0,calm:0,changes:[],ledger:[],peak:0,
 stats:{born:0,sent:0,mined:0,flat:0,blast:0,offer:0,shame:0,orders:0,export:0,coins:0,stampede:0,stopped:0,panic:0},
 log:[],event:-1,nextEvent:95,lastEvent:-1,started:false,hard:false}
 for(let i=0;i<12;i++){
  const p=spawn(s,i<2?94:random()*50,random)
  if(i<2)p.mature=90
  if(i>=2&&i<5)p.job=1
  if(i===5)p.job=2
 }
 record(s,'萨满上任。前任的去向无人愿意透露。')
 return s
}
// Commit the reward and reset the run in a single new save.
export function nextCampaign(s,rebirth=false,random=Math.random){
 if(!!rebirth!==ending(s))return s
 const next=newGame(random)
 next.lineage={...s.lineage}
 if(rebirth){
  next.lineage.points+=reward(s)
  next.lineage.cycles++
 }
 next.gold+=40*next.lineage.wealth
 next.spores+=4*next.lineage.seeds
 return next
}
function spawn(s,age,random){
 const id=++s.next,trait=Math.floor(random()*8)%8
 const p={id,idle:0,age,trait,mature:90+(trait===2?25:0)+(s.tech[8]?20:0),job:0,order:id,work:0,earn:0,earned:0,stun:0,travel:0,safe:false}
 s.people.push(p)
 s.peak=Math.max(s.peak,s.people.length)
 return p
}
function assign(s,p,j,front=false){
 if(j)p.idle=0
 p.job=j;p.travel=1.6;p.order=(front?-1:1)*(++s.next)
}
function remove(s,p){
 s.people.splice(s.people.indexOf(p),1)
 s.changes.push([s.time,-1])
}
export function populationFlow(s){
 const born=s.changes.filter(([,delta])=>delta===1).length
 const left=s.changes.length-born
 return {born,left,net:born-left}
}
export const alerting=s=>!s.calm&&!s.rush&&s.heat>=90
const adults=s=>s.people.filter(p=>!old(p)).length
function settle(s){
 s.heat=Math.min(70,s.heat)
 s.rush=false
 s.warning=0
 s.calm=10
 for(const p of queue(s,4))if(!old(p))assign(s,p,0)
 record(s,'暴走平息，成年体已撤回。冷静 10 秒。')
}
function unrest(s,dt,fx){
 s.calm=Math.max(0,s.calm-dt)
 if(s.rush){
  if(s.heat<=70||!s.hard&&adults(s)<=3){
   settle(s)
   return
  }
 }else{
  if(!alerting(s)){s.warning=0;return}
  if(!s.warning)fx('warning',4)
  s.warning=Math.min(5,Math.round((s.warning+dt)*1e6)/1e6)
  if(s.warning<5||s.heat<100)return
  if(!s.hard&&adults(s)<=3){
   settle(s)
   return
  }
  s.warning=0
  s.rush=true
  s.stats.stampede++
  fx('rush',4)
  record(s,'暴走！族人分批奔赴祭坛，快敲锣！')
 }
 // A new wave waits until the previous adults have left the altar.
 if(queue(s,4).some(p=>!old(p)))return
 const limit=s.hard?3:Math.min(3,adults(s)-3)
 const wave=s.people.filter(p=>!old(p)&&!p.stun&&!p.safe&&p.trait!==4)
 for(const p of wave.slice(0,limit))assign(s,p,4)
 if(!wave.length&&!s.people.some(p=>!old(p)&&p.stun)){
  settle(s)
 }
}
function heat(s,n){s.heat=Math.max(0,Math.min(100,s.heat+n*(s.hard&&n>0?1.2:1)))}
export const ending=s=>s.won||s.lost
export const candidate=s=>elders(s).find(p=>p.trait===7)||elders(s)[0]
export const canRush=s=>s.heat>=65&&!recovering(s)&&!s.calm&&!alerting(s)&&!s.gate&&!s.pie&&!s.rush
function deliver(s,t,list,fx,automatic=false){
 const gold=payment(s,t,list)
 list.forEach(p=>{remove(s,p);fx('export',p)})
 s.gold+=gold;s.genes[2]+=tradeGenes(s,t);t.done=true
 s.stats.export+=t.count;s.stats.orders++;s.stats.coins+=gold
 const msg=(automatic?'自动交付 · ':'')+t.title+' · 金币 +'+gold+'，交易 +'+tradeGenes(s,t)
 record(s,msg);fx('delivery',3)
 return msg
}

// Run after departures. Workers on their way to a post already count toward its target.
function replenish(s,dt,fx){
 if(!s.autoMine&&!s.autoCamp&&!s.autoPortal)return
 s.dispatchWait=Math.max(0,s.dispatchWait-dt)
 if(s.rush||alerting(s)||s.dispatchWait>0)return
 s.dispatchWait=1
 const idle=available(s).filter(p=>!p.travel&&!p.work)
 function fill(job,target,keep){
  const shortage=Math.max(0,target-queue(s,job).length)
  const count=Math.min(shortage,Math.max(0,idle.length-keep))
  if(!count)return
  for(const p of idle.splice(0,count))assign(s,p,job)
  if(job===1)s.stats.sent+=count
  fx('refill',job)
 }
 if(s.autoMine&&!s.rest)fill(1,slots(s),0)
 if(s.autoCamp&&!recovering(s))fill(2,s.campTarget,s.reserve)
 if(recovering(s)||!s.autoPortal||!s.sources[0])return
 const task=s.tasks.find(t=>!t.done&&idle.length-t.count>=s.portalKeep&&(!s.ritual||s.people.length-t.count>=3))
 if(task){
  deliver(s,task,idle.slice(0,task.count),fx,true)
  s.dispatchWait=3
 }
}
function choose(s,n){
 const i=s.event
 if(i<0)return
 if(i===0){
  if(n){s.over=12;heat(s,24)}
  else {s.rest=10;heat(s,-20)}
 }
 if(i===1){if(!n)s.spores+=4;heat(s,n?-12:10)}
 if(i===2){
  if(!n&&s.gold<60)return '还差 '+(60-s.gold)+' 金币'
  if(n)heat(s,-6)
  else {s.gold-=60;s.genes[3]+=2}
 }
 if(i===3){
  if(n)s.gold+=80
  else {s.genes[0]+=2;heat(s,12)}
 }
 record(s,events[i][0]+' · '+events[i][2+n])
 s.event=-1
}
// Record actual balance changes, including costs, with the simulation clock.
function balance(s,gold,spores){
 const coins=s.gold-gold,seeds=s.spores-spores
 if(coins||seeds)s.ledger.push([s.time,coins,seeds])
}
export function growth(s){
 let gold=0,spores=0
 for(const [,coins,seeds] of s.ledger){gold+=coins;spores+=seeds}
 return {gold,spores,population:populationFlow(s).net}
}
export function act(s,key,n=1,fx=()=>{}){
 const {gold,spores}=s
 const msg=perform(s,key,n,fx)
 balance(s,gold,spores)
 return msg
}
function perform(s,key,n,fx){
 if(ending(s))return
 if(s.story>=0){
  if(key!=='resolve'||![0,1].includes(n))return '请先裁决研究事件'
  const [text,effect]=storyEffect(s.story,n)
  effect(s)
  record(s,recipes[s.story][0]+' · '+text)
  s.story=-1
  return text
 }
 if(key==='bless')return bless(s,n)
 if(s.event>=0)return key==='choose'?choose(s,n):'请先裁决部落事件'
 const free=available(s)
 switch(key){
 case 'start':s.started=true;s.hard=!!n;break
 case 'path':{
  const path=paths[n]
  if(!path||s.path===path.id)return
  if(s.pathDay===day(s))return '明天才能再选流派'
  s.path=path.id;s.pathDay=day(s)
  record(s,'部落改奉 · '+path.name)
  return '已选择 '+path.name}
 case 'tribute':
  if(s.spirits<10||![0,1].includes(n))return '需要 10 英灵'
  s.spirits-=10
  if(n)s.gold+=50
  else s.spores+=6
  return n?'英灵赐下 50 金币':'英灵赐下 6 孢子'
 case 'special':{
  const task=special(s)
  if(!task.active||task.id!==n)return '特派已结束或已交付'
  const list=portalPool(s).slice(0,task.count)
  if(list.length<task.count)return '可传送成年体不足'
  if(s.people.length-task.count<3)return '特派须保留至少 3 名族人'
  for(const p of list){remove(s,p);fx('export',p)}
  s.lastSpecial=n;s.specialOrders++;s.specialPeople+=task.count;s.coolant++
  const msg=task.name+'出发，冷却剂 +1'
  record(s,msg);fx('delivery',3)
  return msg}
 case 'coolant':
  if(!s.tech[skills.coolant])return '尚未解锁霜息器官'
  if(s.frost)return '冷却剂冷却中'
  if(!s.coolant)return '没有冷却剂'
  if(!s.rush&&!s.gong&&!s.heat)return '无需降温'
  s.coolant--;s.gong=0;s.frost=8
  heat(s,-38);s.warning=0
  if(s.rush){
   s.stats.stopped++
   if(s.path==='chaos')s.spores+=2
   settle(s)
  }
  fx('pie',4)
  record(s,'使用冷却剂，狂热 −38，铜锣已就绪。')
  return '狂热 −38 · 铜锣已就绪'
 case 'upgrade':{
  if(!levelCaps[n]||s.levels[n]>=levelCaps[n])return '已满级'
  const gate=upgradeGate(s,n)
  if(gate!==undefined)return '先研究'+recipes[gate][0]
  if(s.gold<price(s,n))return '金币不足'
  s.gold-=price(s,n);s.levels[n]++
  if(n===0){
   const full=s.target===cap(s)
   s.level++
   if(full)s.target=cap(s)
  }
  fx('upgrade',n);return sites[n][0]+' 升至 '+s.levels[n]+' 级'}
 case 'policy':{
  const rule=policies[n]
  if(!rule)return
  if(rule.id==='placate'&&!s.tech[skills.pie])return '先研究甜言腺体'
  if(!s[rule.id]){
   if(s.level<rule.level)return '请先升级腐土坑'
   if(s.gold<rule.cost)return '金币不足'
   s.gold-=rule.cost
   fx('upgrade',0)
  }
  s[rule.id]=s[rule.id]===2?1:2
  return rule.name+(s[rule.id]===2?'已启用':'已关闭')}
 case 'compost':
  if(s.gold<compost.gold)return '金币不足'
  s.gold-=compost.gold
  s.spores+=compost.spores
  return '购入孢子 +'+compost.spores
 case 'fullTarget':s.target=cap(s);break
 case 'auto':case 'gate':case 'autoOffer':case 'autoMine':case 'autoCamp':case 'autoPortal':
  s[key]=!s[key];break
 case 'campTarget':case 'portalKeep':
  s[key]=Math.max(key==='campTarget'?1:0,Math.min(cap(s),s[key]+n));break
 case 'target':case 'limit':case 'reserve':
  s[key]=Math.max(key==='target'?1:0,Math.min(cap(s),s[key]+n));break
 case 'source':s.sources[n]=!s.sources[n];break
 case 'war':
  if(!wars[n]||n&&!s.tech[tactics[n]])return '战术尚未解锁'
  s.war=n;break
 case 'mine':case 'fight':case 'offer':{
  const list=key==='offer'?elders(s).filter(p=>!p.safe):free
  if(!list.length)return key==='offer'?'暂无未保护的空闲老体':'暂无可调派成年体'
  const selected=list.slice(0,n)
  selected.forEach(p=>assign(s,p,{mine:1,fight:2,offer:4}[key]))
  if(key==='mine')s.stats.sent+=selected.length
  return '已调派 '+selected.length+' 只'}
 case 'return':
  if(n===1)s.autoMine=false
  if(n===2)s.autoCamp=false
  queue(s,n).forEach(p=>assign(s,p,0));break
 case 'rest':case 'protect':case 'worker':case 'soldier':{
  const p=s.people.find(p=>p.id===n)
  if(!p||p.stun||p.job===4)return '当前无法调派'
  if(key==='protect'){p.safe=!p.safe;if(p.safe)assign(s,p,0);break}
  if(key==='rest'){assign(s,p,0);break}
  if(old(p)||p.safe)return '仅可调派未保护的成年体'
  if(key==='worker')s.stats.sent++
  assign(s,p,key==='worker'?1:2);break}
 case 'over':
  if(s.over||s.rest)return '当前无法加班'
  if(!queue(s,1).length)return '先派人挖矿'
  s.over=12;heat(s,24);fx('over',1);break
 case 'deliver':{
  const t=s.tasks.find(t=>t.id===n)
  if(!t||t.done)return '委托已过期或已完成'
  const list=portalPool(s).slice(0,t.count)
  if(list.length<t.count)return '可传送成年体不足'
  return deliver(s,t,list,fx)}
 case 'gong':
  if(s.gong)return '铜锣冷却中'
  if(s.rush){
   s.stats.stopped++
   if(s.path==='chaos')s.spores+=2
  }
  calmIdle(s)
  s.gong=20;heat(s,-38)
  if(s.rush)s.calm=10
  s.rush=false;s.warning=0
  for(const p of s.people)if(p.job===4||p.travel>0){assign(s,p,0);p.stun=5;p.travel=0}
  fx('gong',5);return '下班铃响！奔跑者眩晕 5 秒'
 case 'pie':
  if(!s.tech[skills.pie])return '先研究甜言腺体'
  if(s.pie)return '还在消化上一个饼'
  if(s.gold<15)return '画饼也得有 15 金币'
  s.gold-=15;s.pie=12;heat(s,s.tech[7]?-32:-22)
  s.warning=0
  if(s.rush&&s.heat<=70)settle(s)
  fx('pie',4);return '“明年人人都能当矿长！”'
 case 'pray':{
  if(s.prayedDay===day(s))return '今日已祈福'
  if(s.gold<prayer.gold)return '还差 '+(prayer.gold-s.gold)+' 金币'
  s.prayedDay=day(s);s.gold-=prayer.gold;s.genes[3]+=prayer.faith
  const msg='部落祈福 · 信仰 +'+prayer.faith
  record(s,msg);fx('pray',4);return msg}
 case 'craft':{
  if(!recipes[n])return
  const [name,cost,g]=recipes[n]
  if(s.tech[n])return
  const need=missing(s,n)
  if(need.length)return '还缺 '+need.join('、')
  s.gold-=g;cost.forEach((v,i)=>s.genes[i]-=v);s.tech[n]=true
  s.story=n
  record(s,'解锁了'+name)
  return '合成成功 · '+name}
 case 'god':{
  const p=candidate(s)
  if(s.ritual||!s.tech[10]||s.gold<200||!p)return '需要禁忌基因、200 金币和 1 只空闲老体'
  s.odds=godChance(s)
  s.gold-=200;remove(s,p);s.ritual=p.trait===7?15:RITUAL
  record(s,nameOf(p)+' 登上了神座。');fx('sacrifice',p);return '仪式开始，维持至少 3 人并阻止暴走'}
 }
}

function manage(s,fx){
 if(s.rush){
  if(s.bell===2&&!s.gong){
   perform(s,'gong',1,fx)
   record(s,'自动铜锣打断暴走。')
  }
  return
 }
 if(s.placate===2&&s.heat>=80&&!s.pie&&s.gold>=55){
  perform(s,'pie',1,fx)
  record(s,'萨满助理画饼，花费 15 金币。')
 }
 if(s.rotate!==2||s.rest||alerting(s))return
 const miners=queue(s,1),count=slots(s)
 const tired=miners.slice(0,count).find(p=>p.work>=35&&!p.travel&&!p.stun)
 if(!tired)return
 if(miners.length<=count){
  const relief=available(s).find(p=>!p.travel&&!p.work)
  if(!relief)return
  assign(s,relief,1)
  fx('refill',1)
 }
 assign(s,tired,0)
}
export function tick(s,dt,fx=()=>{},random=Math.random){
 const {gold,spores}=s
 advance(s,dt,fx,random)
 balance(s,gold,spores)
}
function advance(s,dt,fx,random){
 if(ending(s)||s.event>=0||s.story>=0)return
 const before=day(s),previous=s.time
 s.time=Math.min(LIMIT,Math.round((s.time+dt)*1e6)/1e6)
 while(s.ledger.length&&s.ledger[0][0]<=s.time-60)s.ledger.shift()
 while(s.changes.length&&s.changes[0][0]<=s.time-60)s.changes.shift()
 if(s.ritual){
  if(!s.rush&&!alerting(s)&&s.people.length>=3){
   s.ritual=Math.max(0,s.ritual-dt)
   heat(s,dt*1.4)
   if(s.ritual<1e-6){
    s.ritual=0
    if(random()*100<(s.odds||godChance(s))){s.won=true;fx('god',4);return}
    s.failures++
    s.odds=0
    record(s,'造神失败，保留研究，可另选老体重试。')
    fx('failed',4)
   }
  }
 }
 if(s.time>=LIMIT){s.lost=true;fx('lost',4);return}
 const mission=special(s)
 if(mission.active&&mission.id>Math.floor((previous+45)/90)){
  record(s,'传送门特派 · '+mission.name+'，限时 45 秒。')
  fx('eventSpecial',3)
 }
 if(day(s)!==before){
  s.tasks=tasksFor(day(s));record(s,'传送门挂出了三份新委托。');fx('dawn',3)
 }
 if(s.time>=s.nextEvent&&!s.ritual&&s.time<LIMIT-45){
  s.event=(s.lastEvent+1+Math.floor(random()*(events.length-1)))%events.length
  s.lastEvent=s.event;s.nextEvent=s.time+60+Math.floor(random()*60)
  fx('event',s.event);return
 }
 for(const k of ['frost','gong','over','pie','raid','battle','altar','rest'])s[k]=Math.max(0,s[k]-dt)
 function birth(){s.changes.push([s.time,1]);s.stats.born++;fx('birth',spawn(s,0,random))}
 if(!s.people.length){
  s.rescue+=dt
  if(s.rescue>=8-1e-6){birth();s.rescue=0}
 }else s.rescue=0
 if(s.auto&&s.spores&&s.people.length<Math.min(cap(s),s.target)){
  s.hatch+=dt/hatchTime(s)
  if(s.hatch>=1-1e-6){
   s.hatch=0
   const count=Math.min(batchSize(s),s.target-s.people.length,cap(s)-s.people.length,s.spores)
   for(let i=0;i<count;i++){s.spores--;birth()}
  }
 }
 unrest(s,dt,fx)
 manage(s,fx)
 if(recovering(s)&&!s.rush)heat(s,-dt*(1.25-s.people.length*4/cap(s))*2)
 if(!s.rush){
  if(s.autoOffer)for(const p of elders(s))if(!p.safe&&life(p)<=9)assign(s,p,4)
  if(canRush(s)&&!s.raid&&queue(s,2).length<s.limit){
   const pool=[...available(s),...queue(s,1)]
   const p=pool.find(p=>p.trait!==4)
   if(p&&pool.length>s.reserve){assign(s,p,2,true);s.raid=3;fx('cut',p)}
  }
 }
 const miners=queue(s,1).slice(0,slots(s)),fighter=queue(s,2)[0],offering=queue(s,4)[0]
 function death(p,type,desc){
  const spirits=spiritsFor(s,type)
  s.spirits+=spirits
  remove(s,p)
  if(type==='victims'||type==='suicides')s[type]++
  else s.stats[type]++
  record(s,nameOf(p)+' '+desc+' · 英灵 +'+spirits)
  fx(type==='offer'||type==='panic'?'sacrifice':type,p)
 }
 for(const p of [...s.people]){
  p.age+=dt;p.stun=Math.max(0,p.stun-dt);p.travel=Math.max(0,p.travel-dt)
  if(life(p)<=0){heat(s,-9);death(p,'shame','竟然寿终正寝。狂热 −9');continue}
  if(old(p)&&p.job!==0&&p.job!==4)assign(s,p,0)
  if(!p.job||s.rest)p.work=Math.max(0,p.work-dt*(s.heat<20?3:2))
  if(p.stun||p.travel)continue
  const bonus=s.heat>=80?1:0
  if(miners.includes(p)&&p.job===1&&!s.rest){
   p.work+=dt*(s.path==='industry'?1.15:1)*(s.tech[5]?.5:1)*(s.heat>=40?1.2:1)
   p.earn+=dt*income(s,p);heat(s,dt*.095)
   const coins=Math.floor(p.earn)
   if(coins){p.earn-=coins;s.gold+=coins;p.earned+=coins;s.stats.mined+=coins}
   if(random()<dt*risk(s,p)){
    s.genes[0]+=1+bonus;s.spores+=2+Number(s.tech[4]);heat(s,2)
    death(p,'flat','被压成了工牌。劳动 +'+(1+bonus))
   }
  }else if(p===fighter&&p.job===2&&!s.battle&&!s.rush){
   s.battle=battleTime(s)
   const [,chance,reward,delta]=wars[s.war]
   if(random()*100<chance){
    const gain=reward+bonus+Number(s.path==='war')+Number(s.tech[6])+Number(p.trait===1)
    s.genes[1]+=gain;s.spores+=1+Number(s.tech[4])+Number(s.path==='war');heat(s,delta)
    death(p,'blast','壮烈下班。战斗 +'+gain)
   }else {assign(s,p,0);fx('survive',p)}
  }else if(p===offering&&p.job===4&&!s.altar){
   if(!old(p)&&!s.hard&&adults(s)<=3){
    settle(s)
    continue
   }
   s.altar=s.rush?2:1.4
   if(old(p)){
    const gain=offeringFaith(s,p)
    s.genes[3]+=gain;s.spores+=(s.tech[1]?9:6)+s.levels[4]-1;heat(s,6)
    death(p,'offer','获得无上荣耀。信仰 +'+gain)
   }else{
    heat(s,-3);s.spores+=Number(s.tech[9]);death(p,'panic','抢跑献祭。神拒绝签收。')
   }
  }
 }
 const rioting=s.rioter
 morale(s,dt,random,death,fx)
 if(!rioting&&s.rioter)record(s,'暴乱！敲铜锣或调派闹事者。')
 if(s.rush&&(s.heat<=70||!s.hard&&adults(s)<=3))settle(s)
 if(!alerting(s))s.warning=0
 replenish(s,dt,fx)
}
