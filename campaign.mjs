import {arts,mineBonus} from './advances.mjs'
export * from './advances.mjs'
export const DAY=60, DAYS=33, LIMIT=DAY*DAYS, RITUAL=30
export const day=s=>Math.min(DAYS,Math.floor(s.time/DAY)+1)
export const sites=[
 ['腐土坑','#bbeb42',-6.6,4.35],['矿坑','#ffc44d',-5.1,-4.6],
 ['兵营','#ff6952',5,-4.7],['传送门','#e1a0ff',6.75,4.1],
 ['祭坛','#51f4d1',0,.25],['铜锣','#ffcc35',2.12,.95]
]
export const levelCaps=[10,10,10,10,10]
export const genes=['劳动','战斗','交易','信仰']
export const prayer={gold:40,faith:2}
export const offeringFaith=(s,p)=>2+Number(s.levels[4]>=3)+Number(p?.trait===3)+Number(s.path==='faith')
export const wars=[
 ['村庄骚扰',30,1,5],['正面冲锋',65,2,12],['巨龙讨伐',90,3,20],['勇者拦截',100,5,30]
]
export const battleGenes=(s,war,p)=>wars[war][2]+Number(s.heat>=80)+Number(s.path==='war')+Number(s.tech[6])+Number(p?.trait===1)
export const traits=[
 ['天生矿工','采金 +50%'],['战争狂','战死多得 1 战斗'],['长寿','晚 25 秒变老'],
 ['虔诚信徒','老体献祭多得 1 信仰'],['怕死鬼','不会主动插队或暴走'],
 ['加班狂','加班时额外增收 50%'],['社交达人','传送多赚 20 金币'],['天选之子','作为老体开启仪式只需 15 秒']
]
export const nameOf=p=>['石耳','铁豆','阿锈','咕噜','蒜头','毛栗','大福','黑牙','小算盘','灰帽','铜鼻'][p.id%11]+' #'+p.id
// 名称、四种基因成本、金币、效果、前置研究
export const recipes=[
 ['永动血脉',[4,0,3,0],80,'矿坑收益翻倍',[]],
 ['殉道血脉',[0,5,0,3],80,'老体献祭多得 3 孢子',[]],
 ['繁殖基因',[0,0,3,2],70,'孵化加速 40%',[]],
 ['商贾基因',[2,0,4,0],90,'传送基础报酬 +30%',[]],
 ['再生基因',[3,0,0,4],100,'矿难和战死额外返还 1 孢子',[2]],
 ['麻木基因',[4,2,0,0],120,'疲劳增长减半',[0]],
 ['狂战基因',[0,7,2,0],120,'战死额外获得 1 战斗',[1]],
 ['羊群基因',[0,0,4,3],120,'画饼额外降低 10 狂热',[3]],
 ['不朽血脉',[16,0,12,9],500,'新孵化的成年体延寿 20 秒',[0,4]],
 ['混沌血脉',[0,22,12,9],500,'暴走中成年体献祭返还 1 孢子',[1,6]],
 ['禁忌基因',[28,30,24,18],1200,'开启造神仪式',[8,9]],
 ...arts
]
export function missing(s,i){
 const [,cost,g,,deps]=recipes[i],need=deps.filter(k=>!s.tech[k]).map(k=>recipes[k][0])
 cost.forEach((n,k)=>{if(n>s.genes[k])need.push(genes[k]+' '+(n-s.genes[k]))})
 if(g>s.gold)need.push((g-s.gold)+' 金币')
 return need
}
const jobs=[
 ['恶龙的晚餐','请送来会自己走上餐桌的食物。',3,128,3],
 ['巫师的药方','缺两份新鲜的制药原料。对，就是哥布林。',2,95,2],
 ['地精快递','只送单程。包裹会自己敲门。',1,42,1],
 ['勇者训练营','征召四名会躲的木桩。',4,205,4],
 ['魔王筑城队','需要一支包吃住的施工队。',5,240,6],
 ['沼泽合唱团','招两位尖叫声足够响的男高音。',2,108,3],
 ['巨人牙医','补一颗会喊疼的蛀牙。',1,63,2],
 ['幽灵船长','船上没有救生艇，包上船。',3,171,4],
 ['狼人陪跑团','只需要跑得比客户慢一点。',2,88,3]
]
export function tasksFor(d){
 return [0,1,2].map(i=>{
  const [title,desc,count,pay,reward]=jobs[((d-1)*2+i)%jobs.length]
  return {title,desc,count,pay:pay+5*((d-1)%5),reward,done:false,id:d*10+i}
 })
}
export const events=[
 ['矿工申请双休','代表发言：“我们已经连续工作了八十七秒。”','准假 · 停矿 10 秒，狂热 −20','双倍休想 · 加班 12 秒，狂热 +24'],
 ['优秀员工评选','本月的奖品是一张不记名的免死券。','全员优秀 · 孢子 +4，狂热 +10','取消评选 · 狂热 −12'],
 ['神明托梦','一只哥布林说神让它转告你，神很缺钱。','奉上 60 金币 · 信仰 +2','叫它回去再睡 · 狂热 −6'],
 ['会说话的石头','矿车里传来一句：“让我当工头！”','批准任命 · 劳动 +2，狂热 +12','送去拍卖 · 金币 +80']
]
export function heatTier(s){
 const h=s.heat
 if(s.rush)return ['暴走',2]
 if(h>=90&&!s.calm)return ['暴走预警',2]
 return h>=80?['极度狂热',2]:h>=65?['狂热',1.6]:h>=40?['积极奉献',1.3]:h>=20?['平稳',1]:['怠工',.8]
}
export const old=p=>p.age>=p.mature
export const life=p=>Math.max(0,Math.ceil(p.mature+35-p.age))
const capacities=[0,20,32,50,75,100]
export const cap=s=>capacities[Math.min(5,s.level)]
export const batchSize=s=>s.level
export const compost={gold:40,spores:5}
export const policies=[
 {id:'rotate',name:'矿坑监工',level:1,cost:90,desc:'疲劳达到 35% 时由排队矿工或休息完的空闲成年体接班。'},
 {id:'placate',name:'萨满助理',level:2,cost:140,desc:'狂热达到 80% 自动画饼，每次 15 金币，保留 40 金币。'},
 {id:'bell',name:'自动铜锣',level:3,cost:240,desc:'暴走时自动敲锣，与手动共用 20 秒冷却。'}
]
export const slots=s=>Math.min(5,s.levels[1]+2)
export const recovering=s=>s.people.length<=cap(s)/4
export const hatchTime=s=>(recovering(s)?2.5:5)/(1+.35*(s.level-1))/(s.tech[2]?1.4:1)/(1+s.lineage.fertility*.08)
export const price=(s,i=0)=>i===0?s.level*80:s.levels[i]*120
export const queue=(s,j)=>s.people.filter(p=>p.job===j).sort((a,b)=>a.order-b.order)
export const available=s=>queue(s,0).filter(p=>!old(p)&&!p.stun&&!p.safe)
export const elders=s=>queue(s,0).filter(p=>old(p)&&!p.stun).sort((a,b)=>life(a)-life(b))
export const risk=(s,p)=>(.004+p.work*.0011)*(s.over?4:1)*(s.heat>=80?1.25:1)
export const income=(s,p)=>s.rest||p.travel?0:(s.over?3:1)*(1+mineBonus(s)/100)*(s.tech[0]?2:1)*heatTier(s)[1]*(s.path==='industry'?1.35:1)*(p.trait===0||p.trait===5&&s.over?1.5:1)
export const portalPool=s=>[4,0,2,1].flatMap(j=>s.sources[j]?queue(s,j):[]).filter(p=>!old(p)&&!p.stun&&!p.safe)
export const tradeGenes=(s,t)=>t.reward+Number(s.path==='trade')
export const payment=(s,t,list=portalPool(s))=>Math.round(t.pay*(s.path==='trade'?1.3:1)*(s.tech[3]?1.3:1)*(1+.15*(s.levels[3]-1)))+list.slice(0,t.count).filter(p=>p.trait===6).length*20
export function record(s,text){
 s.log.unshift('第'+day(s)+'天 · '+text)
 s.log.length=Math.min(s.log.length,50)
}
export const milestones=s=>[
 ['先派一只哥布林去矿坑',s.stats.sent>0,1],
 ['累计挖出 50 金币',s.stats.mined>=50,1],
 ['孵化第一只成年体',s.stats.born>0,0],
 ['完成一次传送委托',s.stats.orders>0,3],
 ['获得劳动基因',s.stats.flat>0,1],
 ['让老体荣耀献祭',s.stats.offer>0,4],
 ['用铜锣制止暴走（选修）',s.stats.stopped>0,5],
 ['研究永动与殉道血脉',s.tech[0]&&s.tech[1],6],
 ['合成不朽与混沌血脉',s.tech[8]&&s.tech[9],6],
 ['解锁禁忌基因',s.tech[10],6],
 ['保留一只老体，完成造神',s.won,4]
]
