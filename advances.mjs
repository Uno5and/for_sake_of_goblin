// Append only: the first eleven bloodlines are part of the v2 save format.
export const skills={pie:19,coolant:20}
export const tactics=[null,16,17,18]
export const permits=[[11,2,4],[12,0,5],[13,1,6],[14,3,7],[15,1,9]]
export function upgradeGate(s,i){
 const tier=Math.floor((s.levels[i]-1)/3)
 return permits[i].slice(0,tier+1).find(k=>!s.tech[k])
}
export function unlockedSites(i){
 return permits.flatMap((steps,site)=>{
  const tier=steps.indexOf(i)
  return tier===-1?[]:[{site,level:[4,7,10][tier]}]
 })
}
export const battleTime=s=>[0,3,2.5,2,1.85,1.7,1.55,1.4,1.25,1.1,1][s.levels[2]]
export const mineBonus=s=>Math.max(0,s.levels[1]-3)*15
export const godChance=s=>Math.min(95,65+3*(s.levels[4]-1)+s.failures*10)
export const arts=[
 ['育床菌丝',[0,0,0,1],25,'腐土坑 2–4 级',[]],
 ['嗅金触须',[1,0,0,0],25,'矿坑 2–4 级',[]],
 ['铁皮骨骼',[0,1,0,0],25,'兵营 2–4 级',[]],
 ['折跃瞳孔',[0,0,1,0],25,'传送门 2–4 级',[]],
 ['通灵耳骨',[0,0,0,1],25,'祭坛 2–4 级',[]],
 ['列阵本能',[0,1,0,0],30,'正面冲锋',[]],
 ['屠龙反射',[1,3,0,0],60,'巨龙讨伐',[16]],
 ['猎勇血统',[0,6,1,0],90,'勇者拦截',[17]],
 ['甜言腺体',[0,0,1,0],35,'画大饼 · Q',[]],
 ['霜息器官',[0,0,2,1],60,'冷却剂 · R',[19]]
]

// Each discovery has a distinct dilemma. Outcomes are numeric, never save-supplied HTML.
export const tales=[
 ['铁镐不肯下班','半夜，矿车自己排起长队。','加开一班','卖掉矿车'],
 ['一座空神龛','有人把自己的名字刻在了明天的祭品上。','留名','拆下木板'],
 ['会唱歌的卵','第一声合唱震裂了罐盖。','留种','卖门票'],
 ['门税','异界商人递来一张写着负数的账单。','收过路费','换种子'],
 ['新芽','断掉的耳朵在泥里长出了叶子。','移栽','交给医师'],
 ['不痛的脚趾','工头提议用这只脚试试新矿车。','让他休息','收试车费'],
 ['擂鼓者','出征的队伍在洞口等最后一声鼓。','敲响战鼓','拆鼓种菇'],
 ['一张大饼','没人吃过它，但每个人都知道它很香。','分给大伙','拍卖配方'],
 ['第九十九个生日','老族长许愿再看一次日出。','办庆典','留作种金'],
 ['倒流的影子','影子先一步跑上祭坛，又偷偷走了回来。','安抚影子','收集残片'],
 ['神的回信','神在信上只写了两个字，包邮。','备祭品','退运费'],
 ['育床争夺战','两窝幼崽同时宣布自己拥有最暖的泥。','扩建菌床','唱摇篮曲'],
 ['一鼻子黄金','新来的矿工打了个喷嚏，墙上露出一条金线。','追踪矿脉','封墙休息'],
 ['铁骨试音','士兵敲着肋骨为队伍伴奏。','编成军乐','换成轻音乐'],
 ['门缝里的零钱','一枚金币每天从同一条门缝滚回来。','收进钱袋','买菌种'],
 ['地底回声','祭司听见岩壁另一侧有人回答祷词。','静听','售卖神谕'],
 ['盾墙','第一排举起盾，第二排在后面开了小卖部。','征营业税','分发口粮'],
 ['龙的乳牙','巨龙留下了一颗牙，还有一张牙医账单。','磨成骨粉','出售龙牙'],
 ['迟到的勇者','拦截队在路口等到了勇者的请假条。','收违约金','全军放假'],
 ['饼的背面','新饼的背面印着下个月的加薪承诺。','公开承诺','卖给邻村'],
 ['夏天的雪','第一瓶冷却剂让天花板下起了雪。','办冰灯会','冷藏孢子']
]
const effects={
 gold:['金币 +25',s=>s.gold+=25],seeds:['孢子 +3',s=>s.spores+=3],
 peace:['狂热 −12',s=>s.heat=Math.max(0,s.heat-12)],
 faith:['信仰 +1',s=>s.genes[3]++],work:['劳动 +1',s=>s.genes[0]++],
 war:['战斗 +1',s=>s.genes[1]++],souls:['英灵 +3',s=>s.spirits+=3]
}
const outcomes=[
 ['work','gold'],['faith','seeds'],['seeds','gold'],['gold','seeds'],
 ['seeds','work'],['peace','gold'],['war','seeds'],['peace','gold'],
 ['peace','gold'],['peace','souls'],['faith','gold'],['seeds','peace'],
 ['work','peace'],['war','peace'],['gold','seeds'],['faith','gold'],
 ['gold','seeds'],['seeds','gold'],['gold','peace'],['peace','gold'],['peace','seeds']
]
export const storyEffect=(i,n)=>effects[outcomes[i][n]]
export const idleWarning=40, idleLimit=60
export const moraleDefaults=()=>({story:-1,failures:0,odds:0,rioter:0,attacks:0,
 strike:0,quiet:0,suicides:0,riots:0,victims:0,frost:0})
export function calmIdle(s){
 s.rioter=s.attacks=s.strike=0
 for(const p of s.people)p.idle=0
}
export function morale(s,dt,random,death,fx){
 s.quiet=Math.max(0,s.quiet-dt)
 for(const p of s.people){
  if(p.job)p.idle=0
  else if(!p.travel&&!p.stun)p.idle=Math.min(idleLimit,p.idle+dt)
 }
 if(s.rioter){
  const leader=s.people.find(p=>p.id===s.rioter)
  if(!leader||leader.job||s.people.length<2){calmIdle(s);return}
  s.strike-=dt
  if(s.strike>1e-6)return
  const others=s.people.filter(p=>p!==leader)
  death(others[Math.floor(random()*others.length)],'victims','死于暴乱。')
  s.strike=3
  if(!--s.attacks)calmIdle(s)
  return
 }
 if(s.quiet||s.rush)return
 const p=s.people.find(p=>p.idle>=idleLimit-1e-6)
 if(!p)return
 s.quiet=15
 p.idle=0
 const roll=random()
 if(roll<.2)death(p,'suicides','因长期无聊而自杀。')
 else if(roll<.5&&s.people.length>1){
  s.rioter=p.id;s.riots++;s.strike=5;s.attacks=3
  fx('riot',p)
 }
}
