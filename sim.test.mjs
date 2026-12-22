import test from 'node:test'
import assert from 'node:assert/strict'
import {skills,tactics,permits,godChance,tales,levelCaps,special,nextCampaign,reward,hatchTime,growth,populationFlow,heatTier,newGame,cap,queue,risk,act,tick,day,tasksFor,LIMIT,available,elders,old,portalPool,slots,recipes,missing,ending,income} from './sim.mjs'
import {restore} from './save.mjs'
import {battleGenes} from './sim.mjs'

function fresh(){
 const s=newGame(()=>.15)
 act(s,'start',0)
 return s
}
function advance(s,seconds,roll=.99){
 for(let i=0;i<Math.round(seconds*20);i++)tick(s,.05,()=>{},()=>roll)
}
test('旧战役默认关闭自动补充，启用后存档保留各项设置',()=>{
 const s=fresh()
 for(const k of ['autoMine','autoCamp','autoPortal','campTarget','portalKeep','dispatchWait'])delete s[k]
 const state=restore(JSON.stringify(s))
 for(const k of ['autoMine','autoCamp','autoPortal']){
  assert.equal(state[k],false);act(state,k)
 }
 act(state,'campTarget',1);act(state,'portalKeep',1)
 assert.deepEqual(restore(JSON.stringify(state)),state)
})
test('战斗收益预览和战死结算计入狂热、流派、研究和队首特性',()=>{
 const s=fresh(),fighter=queue(s,2)[0]
 assert.equal(battleGenes(s,0),1)
 fighter.trait=1
 s.tech[6]=true;s.path='war';s.heat=82;s.gate=true;s.battle=0
 const gain=battleGenes(s,0,fighter),before=s.genes[1]
 assert.equal(gain,5)
 advance(s,.05,0)
 assert.equal(s.genes[1]-before,gain)
})
test('新局一个战术一项技能，所有建筑逐段验证研究门槛',()=>{
 const s=fresh()
 assert.equal(s.war,0)
 act(s,'war',1);act(s,'pie')
 assert.equal(s.war,0);assert.equal(s.gold,120)
 s.coolant=1;act(s,'coolant');assert.equal(s.coolant,1)
 for(const [j,key] of tactics.entries()){
  if(!j)continue
  act(s,'war',j);assert.equal(s.war,j-1)
  s.tech[key]=true;act(s,'war',j);assert.equal(s.war,j)
 }
 for(const [i,steps] of permits.entries()){
  const r=fresh();r.gold=10000
  for(const key of steps){
   const gold=r.gold
   assert.match(act(r,'upgrade',i),/先研究/)
   assert.equal(r.gold,gold)
   r.tech[key]=true
   for(let j=0;j<3;j++)act(r,'upgrade',i)
  }
  assert.equal(r.levels[i],10)
 }
})
test('21 次研究各触发一次故事，刷新保持暂停，无法重复领奖',()=>{
 let s=fresh()
 s.gold=99999;s.genes.fill(500)
 assert.equal(tales.length,recipes.length)
 for(let i=0;i<recipes.length;i++){
  act(s,'craft',i);assert.equal(s.story,i)
  s=restore(JSON.stringify(s))
  const before=JSON.stringify(s)
  advance(s,2);act(s,'gong');act(s,'craft',i)
  assert.equal(JSON.stringify(s),before)
  assert(act(s,'resolve',i%2))
  assert.equal(s.story,-1)
  const after=JSON.stringify(s)
  act(s,'resolve',0);act(s,'craft',i)
  assert.equal(JSON.stringify(s),after)
 }
})
test('旧 11 节点档保留当前轮回、战术、技能和进行中的造神',()=>{
 const s=fresh()
 s.lineage.cycles=1;s.lineage.wealth=2;s.lineage.points=3
 s.tech=s.tech.slice(0,11);s.tech[10]=true;s.war=3;s.ritual=5
 for(const p of s.people)delete p.idle
 const r=restore(JSON.stringify(s))
 assert.equal(r.odds,100);assert.equal(r.tech.length,21)
 assert.deepEqual(r.lineage,s.lineage)
 assert(r.tech[skills.pie]&&r.tech[skills.coolant]&&r.tech[tactics[3]])
 advance(r,5);assert(r.won)
 const next=nextCampaign(r,true)
 assert.equal(next.war,0);assert(!next.tech.some(Boolean))
 assert.equal(next.lineage.wealth,2);assert.equal(next.lineage.cycles,2)
})
test('造神概率开始时锁定，失败不结局，重试提升，最后一刻失败则战败',()=>{
 const s=fresh()
 s.gold=400;s.tech[10]=true
 act(s,'god');assert.equal(s.odds,65);assert.equal(s.gold,200)
 s.ritual=.05;s.levels[4]=2
 advance(s,.05,.65)
 assert.equal(s.failures,1);assert(!ending(s));assert.equal(s.ritual,0)
 assert.equal(godChance(s),78)
 act(s,'god');assert.equal(s.gold,0)
 s.ritual=.05;advance(s,.05,.77);assert(s.won)
 const r=fresh();r.time=LIMIT-.05;r.ritual=.05;r.odds=95
 advance(r,.05,.99);assert(r.lost);assert(!r.won)
})
test('无聊自杀与派工清除，暴乱随机伤及其他岗位，敲锣停止',()=>{
 const s=fresh(),p=available(s)[0]
 p.idle=59.95;act(s,'worker',p.id);assert.equal(p.idle,0)
 const idle=available(s)[0]
 idle.idle=59.95
 advance(s,.05,.1)
 assert.equal(s.suicides,1);assert(!s.people.includes(idle))
 assert.equal(s.spirits,0)
 const r=fresh(),leader=available(r)[0]
 leader.idle=59.95
 advance(r,.05,.3)
 assert.equal(r.rioter,leader.id)
 const saved=restore(JSON.stringify(r))
 advance(saved,4.95,.21);assert.equal(saved.victims,0)
 const target=queue(saved,1)[0]
 advance(saved,.05,.21)
 assert.equal(saved.victims,1);assert(!saved.people.some(p=>p.id===target.id))
 assert(saved.people.some(p=>p.id===leader.id))
 act(saved,'gong');advance(saved,8)
 assert.equal(saved.victims,1);assert(!saved.rioter)
 advance(r,12,.99);assert.equal(r.victims,3);assert.equal(r.rioter,0)
})

test('矿坑优先补位，兵营保留劳力，全撤关闭对应自动补充',()=>{
 const s=fresh()
 act(s,'return',1);act(s,'return',2)
 act(s,'autoMine');act(s,'autoCamp');act(s,'campTarget',8)
 advance(s,2.2)
 assert.equal(queue(s,1).length,3);assert.equal(queue(s,2).length,5)
 assert.equal(available(s).length,2)
 advance(s,1.1)
 assert.equal(queue(s,1).length,3)
 act(s,'return',2);advance(s,1.5)
 assert.equal(queue(s,2).length,0);assert(!s.autoCamp)
 act(s,'return',1);advance(s,2)
 assert(!queue(s,1).length);assert(!s.autoMine)
})
test('自动传送只用空闲成年体，不抽取在岗、保护和眩晕成员，遵循来源开关',()=>{
 const s=fresh()
 const [a,b]=available(s)
 act(s,'protect',a.id);b.stun=6
 act(s,'source',1);act(s,'source',2);act(s,'autoPortal')
 advance(s,.1)
 assert.equal(s.stats.export,2);assert(s.tasks[1].done)
 assert.equal(queue(s,1).length,3);assert.equal(queue(s,2).length,1)
 assert(s.people.includes(a)&&s.people.includes(b));assert.equal(available(s).length,2)
 act(s,'source',0);advance(s,4)
 assert.equal(s.stats.orders,1)
})
test('自动交付跨天继续、暴走暂停、造神期间不消耗最后三人',()=>{
 const s=fresh()
 act(s,'autoPortal');act(s,'portalKeep',-2)
 s.time=59.95;s.tasks.forEach(t=>t.done=true)
 advance(s,.05);assert.equal(day(s),2);assert.equal(s.stats.orders,1)
 s.heat=95;advance(s,.2);assert.equal(s.stats.orders,1)
 const r=fresh();r.people=available(r).slice(0,3);r.ritual=9
 act(r,'autoPortal');act(r,'portalKeep',-2);advance(r,1)
 assert.equal(r.people.length,3);assert.equal(r.stats.orders,0)
})
test('没有孢子和人口时保底复活，关闭孵化也生效，满员停孵',()=>{
 const s=fresh()
 s.people=[];s.spores=0;act(s,'auto')
 advance(s,7.95);assert.equal(s.people.length,0)
 advance(s,.05);assert.equal(s.people.length,1);assert(!old(s.people[0]))
 act(s,'auto');s.spores=60;s.nextEvent=110;advance(s,85);assert.equal(s.people.length,cap(s))
 s.tech[11]=true
 act(s,'upgrade',0);advance(s,4);assert.equal(s.people.length,22)
})
test('扩建支持百人，旧目标不被覆盖，买孢子可补足下一批',()=>{
 const s=fresh()
 s.gold=3000;s.target=16;s.tech[11]=s.tech[2]=true
 for(const n of [32,50,75,100]){
  act(s,'upgrade',0);assert.equal(cap(s),n);assert.equal(s.target,16)
 }
 act(s,'fullTarget')
 assert.equal(s.target,100)
 for(let i=0;i<18;i++)act(s,'compost')
 advance(s,45)
 assert.equal(s.people.length,100);assert.equal(s.peak,100)
 assert.equal(s.spores,8)
 assert.deepEqual(restore(JSON.stringify(s)),s)
})
test('管理科技按等级研发，只付一次，疲劳轮班保留受保护者',()=>{
 const s=fresh()
 act(s,'policy',2);assert.equal(s.bell,0)
 act(s,'policy',0);assert.equal(s.gold,30)
 act(s,'policy',0);assert.equal(s.rotate,1)
 const miner=queue(s,1)[0],safe=available(s)[0]
 act(s,'protect',safe.id);miner.work=35
 advance(s,.1);assert.equal(miner.job,1)
 act(s,'policy',0);advance(s,.1)
 assert.equal(s.gold,30);assert.equal(miner.job,0)
 assert.equal(safe.job,0);assert.equal(queue(s,1).length,3)
 assert.equal(restore(JSON.stringify(s)).rotate,2)
})
test('自动画饼保留40金币，暴走自动敲锣共用冷却',()=>{
 const s=fresh()
 s.gold=1000;s.tech[11]=s.tech[skills.pie]=true
 act(s,'upgrade',0);act(s,'upgrade',0)
 act(s,'policy',1);act(s,'policy',2)
 s.heat=81;s.gold=54;advance(s,.05);assert.equal(s.pie,0)
 s.gold=55;advance(s,.05);assert.equal(s.gold,40);assert(s.pie>0)
 s.heat=100;advance(s,5)
 assert.equal(s.stats.stopped,1);assert.equal(s.stats.panic,0)
 assert.equal(s.gong,20);assert.match(act(s,'gong'),/冷却/)
})
test('最近60秒净变化包含手动支出、孵化和收入，旧存档从空流水开始',()=>{
 const s=fresh()
 for(const k of ['ledger','peak','bell','rotate','placate'])delete s[k]
 const r=restore(JSON.stringify(s))
 assert.deepEqual(growth(r),{gold:0,spores:0,population:0})
 act(r,'compost');advance(r,5)
 assert.deepEqual(growth(r),{gold:-25,spores:4,population:1})
 act(r,'return',1);act(r,'return',2);r.auto=false
 advance(r,60)
 assert.deepEqual(growth(r),{gold:0,spores:0,population:-2})
})
test('加班提高收益和风险，只有矿位内的矿工产金',()=>{
 const s=fresh()
 act(s,'mine',3);advance(s,2)
 assert.equal(s.gold,126);assert.equal(queue(s,1)[3].work,0)
 const p=queue(s,1)[0],r=risk(s,p)
 act(s,'over');assert.equal(risk(s,p),r*4)
 assert(income(s,p)>3)
 advance(s,.05,0);assert.equal(s.genes[0],3);assert.equal(s.spores,14)
})
test('兵营插队、画饼、暴走、传送分流和敲锣',()=>{
 const s=fresh()
 s.heat=68;advance(s,.1);assert.equal(queue(s,2).length,2)
 s.tech[skills.pie]=true
 act(s,'pie');s.heat=75;advance(s,4);assert.equal(queue(s,2).length,2)
 s.heat=100;advance(s,4.95);assert(!s.rush);assert.equal(queue(s,4).length,0)
 advance(s,.05);assert(s.rush);assert.equal(queue(s,4).length,3)
 act(s,'deliver',10);assert.equal(queue(s,4).length,0);assert.equal(s.genes[2],3)
 advance(s,.1)
 const runners=queue(s,4)
 assert.equal(runners.length,3)
 act(s,'gong');assert(!s.rush);assert(runners.every(p=>p.stun===5&&p.job===0))
 assert.equal(s.stats.stopped,1);assert.equal(s.calm,10)
 advance(s,6);assert.equal(s.genes[3],0)
})
test('自然老死降狂热，荣耀献祭产出信仰，成年体暴走不能刷信仰',()=>{
 const s=fresh();s.people[0].age=124.99
 advance(s,.05);assert(s.heat<24)
 act(s,'offer');advance(s,2)
 assert.equal(s.genes[3],2);assert.equal(s.spores,14)
 s.heat=100;advance(s,7)
 assert.equal(s.genes[3],2);assert.equal(s.stats.panic,1)
})
test('各档矿产、预警需满百分百、画饼取消预警',()=>{
 const s=fresh()
 for(const [h,m] of [[19,.8],[20,1],[40,1.3],[65,1.6],[80,2],[90,2]]){
  s.heat=h;assert.equal(heatTier(s)[1],m)
 }
 advance(s,6);assert.equal(s.warning,5);assert(!s.rush)
 s.tech[skills.pie]=true
 act(s,'pie');assert.equal(s.warning,0)
 s.heat=100;advance(s,4);assert(!s.rush)
 const loaded=restore(JSON.stringify(s))
 advance(loaded,1);assert(loaded.rush)
 loaded.heat=70;advance(loaded,.05)
 assert(!loaded.rush);assert.equal(queue(loaded,4).length,0)
 loaded.heat=100;advance(loaded,9);assert.equal(loaded.warning,0)
})
test('暴走每两秒最多一人，普通保三名成年体，苦难可灭族',()=>{
 for(const hard of [true,false]){
  const s=fresh()
  s.hard=hard;s.auto=false;s.people=s.people.filter(p=>!old(p))
  s.heat=100;advance(s,6.6)
  assert.equal(s.stats.panic,1)
  advance(s,1.85);assert.equal(s.stats.panic,1)
  advance(s,.15);assert.equal(s.stats.panic,2)
  advance(s,17)
  assert.equal(s.people.length,hard?0:3)
  assert.equal(queue(s,4).length,0)
 }
})
test('四分之一人口时孵化翻倍、降温、暂停自动交付，流水只记最近一分钟',()=>{
 const s=fresh()
 s.people=available(s).slice(0,4);s.heat=68
 s.autoPortal=true;s.portalKeep=0
 advance(s,2.45);assert.equal(s.people.length,4);assert(s.heat<68)
 advance(s,.05);assert.equal(s.people.length,5)
 s.autoPortal=false;s.auto=false;s.gate=true
 act(s,'deliver',10)
 assert.deepEqual(populationFlow(s),{born:1,left:3,net:-2})
 advance(s,60)
 assert.deepEqual(populationFlow(s),{born:0,left:0,net:0})
})
test('旧档暴走队列缩短，保留老体，异常人口流水拒绝加载',()=>{
 const s=fresh()
 delete s.changes;delete s.warning;delete s.calm
 s.rush=true;s.heat=95
 for(const p of s.people)p.job=4
 const r=restore(JSON.stringify(s))
 assert.equal(queue(r,4).length,5)
 assert.deepEqual(r.changes,[])
 r.changes=[[0,5]]
 assert.throws(()=>restore(JSON.stringify(r)),/人口流水/)
})
test('老体信仰奖励与虔诚、满级祭坛叠加',()=>{
 for(const [level,trait,expected] of [[1,0,2],[2,3,3],[3,0,3],[3,3,4]]){
  const s=fresh()
  s.levels[4]=level;elders(s)[0].trait=trait
  act(s,'offer');advance(s,2)
  assert.equal(s.genes[3],expected)
 }
})
test('旧档无老体可祈福，金币不足不扣费，刷新不重置，次日恢复',()=>{
 const oldSave=fresh();delete oldSave.prayedDay
 let s=restore(JSON.stringify(oldSave))
 s.people=s.people.filter(p=>!old(p));s.gold=39
 act(s,'pray');assert.equal(s.gold,39);assert.equal(s.genes[3],0)
 s.gold=80;act(s,'pray')
 s=restore(JSON.stringify(s));act(s,'pray')
 assert.equal(s.gold,40);assert.equal(s.genes[3],2)
 s.time=59.95;advance(s,.05);act(s,'pray')
 assert.equal(s.genes[3],4);assert.equal(s.gold,0)
})
test('研究树检查全部前置、资源阈值和重复点击',()=>{
 const s=fresh();s.gold=10000;s.genes=[100,100,100,100]
 act(s,'craft',10);assert(!s.tech[10]);assert.equal(s.gold,10000)
 act(s,'craft',0);act(s,'resolve',0);act(s,'craft',8);assert(!s.tech[8])
 for(const i of [2,4,8,1,6,9]){act(s,'craft',i);act(s,'resolve',0)}
 s.gold=1200;s.genes=[28,30,24,17];act(s,'craft',10)
 assert(!s.tech[10]);assert.equal(s.gold,1200)
 s.genes[3]++;act(s,'craft',10);act(s,'craft',10)
 assert(s.tech[10]);assert.equal(s.gold,0);assert.deepEqual(s.genes,[0,0,0,0])
})
test('三份每日委托，保护在岗者、拒绝重复/过期、读档恢复进度',()=>{
 let s=fresh()
 act(s,'mine',3);act(s,'deliver',10)
 assert.equal(queue(s,1).length,6);assert.equal(s.stats.orders,1)
 s=restore(JSON.stringify(s))
 act(s,'deliver',10);assert.equal(s.stats.export,3)
 act(s,'deliver',11);assert.equal(s.stats.export,3)
 s.time=59.95;advance(s,.05)
 assert.equal(day(s),2);assert.equal(s.tasks.length,3);assert(s.tasks.every(t=>!t.done))
 act(s,'deliver',10);assert.equal(s.stats.export,3)
 assert.equal(new Set(Array.from({length:33},(_,i)=>tasksFor(i+1)).flat().map(t=>t.id)).size,99)
 assert.throws(()=>restore('{}'));assert.throws(()=>restore('{'))
})
test('第 33 天最后一刻完成算成功，超时失败，结局锁定',()=>{
 for(const ok of [true,false]){
  const s=fresh()
  s.time=LIMIT-.05;s.ritual=ok?.05:.1;s.tasks=tasksFor(33)
  advance(s,.05,.2);assert.equal(s.won,ok);assert.equal(s.lost,!ok)
  const final=JSON.stringify(s);act(s,'pie');advance(s,1);assert.equal(JSON.stringify(s),final)
 }
})
test('仪式暴走暂停，族人不足时暂停，保护对象不被自动献祭',()=>{
 const s=fresh();const p=elders(s)[0];act(s,'protect',p.id)
 s.autoOffer=true;p.age=120;s.ritual=10;s.heat=99;advance(s,.5)
 assert.equal(s.ritual,10);assert.equal(p.job,0)
 act(s,'gong');s.people=s.people.slice(0,2);advance(s,1);assert.equal(s.ritual,10)
})
test('从初始资源正常经营，完成研究与仪式',t=>{
 const s=fresh()
 let seed=99
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 act(s,'gate');act(s,'autoOffer')
 for(let step=0;step<LIMIT*20&&!ending(s);step++){
  if(s.event>=0)act(s,'choose',1)
  if(s.story>=0)act(s,'resolve',0)
  if(step%20===0){
   if(s.heat>65&&!s.gong)act(s,'gong')
   else if(s.heat>70&&!s.pie)act(s,'pie')
   if(s.level<3&&s.gold>=160)act(s,'upgrade',0)
   if(queue(s,1).length<slots(s)&&available(s).length>1)act(s,'mine')
   if(s.genes[1]<30&&!queue(s,2).length&&available(s).length>4&&s.heat<55)act(s,'fight')
   for(const task of s.tasks)if(!task.done&&portalPool(s).length>=task.count+4&&s.genes[2]<24)act(s,'deliver',task.id)
   if(s.tech[16])act(s,'war',1)
   for(const j of [11,16,19,0,1,2,4,6,8,9,10])if(!s.tech[j]&&!missing(s,j).length)act(s,'craft',j)
   if(s.tech[10]&&elders(s).length&&!s.ritual)act(s,'god')
  }
  tick(s,.05,()=>{},random)
 }
 t.diagnostic('第 '+day(s)+' 天，研究 '+s.tech.filter(Boolean).length+'/'+recipes.length+'，完成 '+s.stats.orders+' 单')
 assert(s.won)
})
test('五类建筑封顶不扣款，矿位最多五个',()=>{
 const s=fresh()
 s.gold=40000;s.tech.fill(true)
 for(const [i,max] of levelCaps.entries()){
  for(let j=1;j<max;j++)act(s,'upgrade',i)
  const gold=s.gold
  assert.equal(act(s,'upgrade',i),'已满级')
  assert.equal(s.gold,gold)
 }
 assert.deepEqual(s.levels,[10,10,10,10,10])
 assert.equal(slots(s),5);assert.equal(cap(s),100)
})
test('特派限时、跨日、防重复、防过期，手动来源与留人限制',()=>{
 let s=fresh()
 s.time=44.95
 assert(!special(s).active)
 advance(s,.05)
 const task=special(s)
 assert(task.active);assert.equal(task.count,3)
 s.sources.fill(false)
 act(s,'special',task.id);assert.equal(s.coolant,0)
 s.sources[0]=true
 const safe=available(s)[0];act(s,'protect',safe.id)
 s.time=59.95;advance(s,.05)
 assert.equal(special(s).id,task.id)
 act(s,'special',task.id)
 assert(s.people.includes(safe));assert.equal(s.people.length,9)
 assert.equal(s.stats.orders,0);assert.equal(s.spirits,0)
 assert(s.tasks.every(t=>!t.done))
 s=restore(JSON.stringify(s))
 act(s,'special',1);assert.equal(s.coolant,1)
 s.time=90;assert(!special(s).active)
 s.time=135;assert.equal(special(s).count,4)
 act(s,'special',1);assert.equal(s.specialOrders,1)
 s.people=s.people.slice(-6)
 for(const p of s.people){p.job=0;p.safe=false}
 act(s,'special',2);assert.equal(s.specialOrders,1)
 s.time=180;assert(!special(s).active)
 s.time=225;assert.equal(special(s).count,5)
})
test('冷却剂可在铜锣冷却时止暴，自动交付不动特派',()=>{
 const s=fresh()
 s.time=45;s.autoPortal=true;s.tasks.forEach(t=>t.done=true)
 advance(s,1);assert.equal(s.specialOrders,0)
 act(s,'special',1);s.gong=18;s.heat=100
 advance(s,5);assert(s.rush)
 s.tech[skills.coolant]=true
 act(s,'coolant')
 assert.equal(s.gong,0);assert(!s.rush);assert.equal(s.coolant,0)
 assert.equal(queue(s,4).length,0);assert.equal(s.stats.stopped,1)
 const heat=s.heat
 act(s,'coolant');assert.equal(s.heat,heat)
})
test('经营流派每日一次，五种专长和死亡兑换',()=>{
 const s=fresh()
 act(s,'path',0);act(s,'path',1)
 assert.equal(s.path,'industry')
 assert.equal(income(s,queue(s,1)[0]),1.35)
 advance(s,.05,0);assert.equal(s.spirits,3)
 s.time=59.95;advance(s,.05);act(s,'path',1)
 s.tech[16]=true;act(s,'war',1)
 s.battle=0;advance(s,.05,0)
 assert.equal(s.stats.blast,1);assert.equal(s.genes[1],4);assert.equal(s.spirits,4)
 const t=fresh()
 act(t,'path',2);act(t,'deliver',10)
 assert.equal(t.genes[2],4);assert.equal(t.spirits,0)
 const f=fresh()
 act(f,'path',3);act(f,'offer',2);advance(f,4)
 assert.equal(f.spirits,10);assert.equal(f.genes[3],6)
 act(f,'tribute',0);assert.equal(f.spirits,0);assert.equal(f.spores,26)
 act(f,'tribute',0);assert.equal(f.spores,26)
 const c=fresh()
 act(c,'path',4);c.heat=100;advance(c,7)
 assert.equal(c.spirits,4)
 const before=c.spores;act(c,'gong');assert.equal(c.spores,before+2)
})
test('新旧档与轮回，重开不刷点，祝福持久且不会重复结算',()=>{
 const s=fresh()
 for(const k of ['lineage','spirits','coolant','path','pathDay','specialOrders','specialPeople','lastSpecial'])delete s[k]
 const legacy=restore(JSON.stringify(s))
 assert.equal(reward(legacy),0)
 assert.equal(nextCampaign(legacy,true),legacy)
 legacy.lost=true
 assert.equal(reward(legacy),3)
 const r=nextCampaign(legacy,true)
 assert.equal(nextCampaign(r,true),r)
 for(const i of [0,1,2])act(r,'bless',i)
 assert.equal(r.lineage.points,0);assert.equal(r.gold,160);assert.equal(r.spores,12)
 assert(hatchTime(r)<5)
 const loaded=restore(JSON.stringify(r))
 act(loaded,'start',0)
 const reset=nextCampaign(loaded)
 assert.deepEqual(reset.lineage,r.lineage)
 assert.equal(reset.gold,160);assert.equal(reset.spores,12)
 loaded.won=true
 const win=nextCampaign(loaded,true)
 assert.equal(win.lineage.cycles,2);assert.equal(win.lineage.points,8)
 win.lineage.points=-1;assert.throws(()=>restore(JSON.stringify(win)))
})
