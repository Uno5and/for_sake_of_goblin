import {labels} from './english.mjs'
import {stories} from './english-story.mjs'

const messages=`
萨满上任。前任的去向无人愿意透露。|A new shaman takes office. Nobody will say what happened to the last one.
暴走平息，成年体已撤回。冷静 10 秒。|Frenzy over. Adults recalled. Calm for 10s.
暴走！族人分批奔赴祭坛，快敲锣！|Frenzy! Goblins are rushing to the altar. Ring the gong!
请先裁决研究事件|Resolve the discovery first
请先裁决部落事件|Resolve the petition first
明天才能再选流派|Change doctrine tomorrow
部落改奉|New doctrine
需要 10 英灵|Need 10 spirits
英灵赐下 50 金币|Spirits grant 50 gold
英灵赐下 6 孢子|Spirits grant 6 spores
特派已结束或已交付|Special order expired or filled
可传送成年体不足|Too few eligible adults
特派须保留至少 3 名族人|Keep at least 3 goblins
尚未解锁霜息器官|Research Frost Breath first
冷却剂冷却中|Coolant recharging
没有冷却剂|No coolant
无需降温|Already cool
使用冷却剂，狂热 −38，铜锣已就绪。|Coolant used. −38 Fervor. Gong ready.
铜锣已就绪|Gong ready
金币不足|Not enough gold
请先升级腐土坑|Upgrade the hatchery first
战术尚未解锁|Tactic locked
暂无未保护的空闲老体|No free unprotected elder
暂无可调派成年体|No available adults
当前无法调派|Cannot assign now
仅可调派未保护的成年体|Only unprotected adults can work
当前无法加班|Overtime unavailable
先派人挖矿|Assign a miner first
委托已过期或已完成|Order expired or filled
铜锣冷却中|Gong recharging
下班铃响！奔跑者眩晕 5 秒|Quitting time! Runners stunned for 5s
还在消化上一个饼|Still digesting the last promise
画饼也得有 15 金币|Promises cost 15 gold
“明年人人都能当矿长！”|“Next year everyone gets to be mine boss!”
部落祈福|Tribal prayer
合成成功|Researched
需要禁忌基因、200 金币和 1 只空闲老体|Need the Forbidden Gene, 200 gold and a free elder
仪式开始，维持至少 3 人并阻止暴走|Ritual started. Keep 3 alive and prevent frenzy.
自动铜锣打断暴走。|Auto gong stopped a frenzy.
萨满助理画饼，花费 15 金币。|The aide spent 15 gold on a Promise.
造神失败，保留研究，可另选老体重试。|Ascension failed. Research kept. Try another elder.
传送门特派|Special order
传送门挂出了三份新委托。|Three new portal orders arrived.
暴乱！敲铜锣或调派闹事者。|Riot! Ring the gong or assign the rioter.
登上了神座。|took the divine throne.
竟然寿终正寝。狂热 −9|died of old age. −9 Fervor
抢跑献祭。神拒绝签收。|rushed to the altar. The gods refused delivery.
死于暴乱。|died in a riot.
因长期无聊而自杀。|died by suicide after prolonged boredom.
`
// A numbered slot matches one numeric value. Keep the slots in English word order.
const formats=`
第{1}天|Day {1}
第 {1} 天|Day {1}
第 {1} / {2} 天|Day {1} / {2}
第 {1} 世|Life {1}
可用祖灵点 {1}|{1} Ancestry Points
祖灵点 +{1}|+{1} Ancestry Points
{1} 点|{1} pt
{1} 人|{1}
{1} 单|Orders ×{1}
{1} 单 · {2} 人|{1} filled · {2} sent
{1} 金币|{1} gold
{1} 孢子|{1} spores
{1} 秒|{1}s
+{1}/秒|+{1}/s
剩余 {1} 秒|{1}s remaining
研究 {1} / {2}|Research {1} / {2}
可扩建至 {1} 级|Upgrade to Lv. {1}
{1}% 起|{1}%+
余 {1} 秒|{1}s left
无聊 {1}s|Idle {1}s
无聊 {1} / {2} 秒|Bored {1} / {2}s
预警 {1} 秒|Alert {1}s
暴乱 #{1}|Riot #{1}
{1} 秒后袭击|Attack in {1}s
铜锣冷却 {1} 秒|Gong ready in {1}s
{1} 人无聊|Bored ×{1}
造神 {1}%|Ascension {1}%
还需 {1} 秒|{1}s to go
最后 {1} 秒！|Final {1}s!
冷却 {1}s|Ready in {1}s
冷却剂 ×{1}|Coolant ×{1}
{1}/{2} 排{3}|{1}/{2} +{3}
待战 {1}|Ready {1}
老体 {1}|Elders {1}
特派 {1}s|Special {1}s
本局英灵 {1}|Spirits {1}
英灵 {1}|Spirits {1}
英灵 +{1}|Spirits +{1}
荣耀 +{1}|Offering +{1}
暴走献祭 +{1}|Frenzy +{1}
已启用 {1} / {2}|Active {1} / {2}
需腐土坑 Lv.{1}|Hatchery Lv.{1}
{1} 英灵|{1} spirits
疲劳 {1}%|Fatigue {1}%
猝死 {1}%/秒|Risk {1}%/s
在岗 {1} 人|Mining ×{1}
最高猝死率 {1}%/秒|Peak risk {1}%/s
深矿增产 +{1}%|Deep mine +{1}%
加班 {1} 秒|Overtime {1}s
狂热 → {1}%|Fervor → {1}%
{1}% 战死|{1}% fatal
保留 {1} 人|Keep {1}
缺 {1} 人|Need {1}
余 {1} 人|{1} left
调离 {1}|From jobs {1}
送 {1} 人|Send {1}
特派倒计时 {1} 秒|Special in {1}s
未保护 {1}|Unprotected {1}
荣耀献祭 {1} 次|Elders offered {1}
{1} 次|{1}
余寿 {1} 秒|{1}s to live
贡献 {1} 金币|Earned {1} gold
祈福 +{1} 信仰|Pray +{1} Faith
还差 {1} 金币|Need {1} more gold
已调派 {1} 只|Assigned {1}
购入孢子 +{1}|Bought {1} spores
被压成了工牌。劳动 +{1}|was flattened into a badge. +{1} Labor
壮烈下班。战斗 +{1}|died on duty. +{1} Combat
获得无上荣耀。信仰 +{1}|earned eternal glory. +{1} Faith
劳动{1} 战斗{2} 交易{3} 信仰{4}|Labor {1}, Combat {2}, Trade {3}, Faith {4}
`
const catalog=new Map([labels,stories,messages,formats].flatMap(block=>block.trim().split('\n').map(line=>line.split('|'))))
const han=/[\u3400-\u9fff]/
const shortCost={劳:'L',战:'C',交:'T',信:'F',金:'G'}
function phrase(t){
 if(!han.test(t))return t
 if(catalog.has(t))return catalog.get(t)
 if(t.startsWith('◆　')&&t.endsWith('　◆'))return '◆ '+phrase(t.slice(2,-2))+' ◆'
 if(t.endsWith(' ›'))return phrase(t.slice(0,-2))+' ›'
 const values=[]
 const key=t.replace(/\d+(?:\.\d+)?/g,n=>'{'+values.push(n)+'}')
 if(catalog.has(key))return catalog.get(key).replace(/\{(\d+)\}/g,(_,i)=>values[i-1])
 if(/^(?:[劳战交信金]\d+ *)+$/.test(t))return t.replace(/[劳战交信金]/g,c=>shortCost[c])
 // Handle stored log entries before splitting compound captions or resource lists.
 let m=t.match(/^(第\d+天) · (.+)$/)
 if(m)return phrase(m[1])+' · '+phrase(m[2])
 m=t.match(/^([^ ]+ #\d+) (?!·)(.+)$/)
 if(m)return phrase(m[1])+' '+phrase(m[2])
 m=t.match(/^(.+?) (升至 (\d+) 级)$/)
 if(m)return phrase(m[1])+' upgraded to Lv. '+m[3]
 m=t.match(/^(.+?)(出发，冷却剂 \+1|，限时 45 秒。)$/)
 if(m)return phrase(m[1])+(m[2].startsWith('出发')?' departed. +1 coolant':' · 45s remaining')
 m=t.match(/^(.+?) (\[Q\/E\]|\[E\])$/)
 if(m)return phrase(m[1])+' '+m[2]
 m=t.match(/^(.+?)(普通模式暴走献祭保留 3 名成年体。|苦难模式不保留劳力。)$/)
 if(m)return phrase(m[1])+' '+phrase(m[2])
 if(t.startsWith('✓ '))return '✓ '+phrase(t.slice(2))
 const divider=t.indexOf(' · ')
 if(divider>0&&catalog.has(t.slice(divider+3)))return phrase(t.slice(0,divider))+' · '+phrase(t.slice(divider+3))
 for(const [from,to] of [['　',' '],[' · ',' · '],['，',', '],['、',', '],[' ＋ ',' + ']]){
  if(t.includes(from))return t.split(from).map(phrase).join(to)
 }
 for(const [from,to] of [['需 ','Need '],['缺 ','Need '],['还缺 ','Missing '],['先研究','Research '],['已选择 ','Selected '],['解锁了','Unlocked ']]){
  if(t.startsWith(from))return to+phrase(t.slice(from.length))
 }
 m=t.match(/^(.+?)(已启用|已关闭)$/)
 if(m)return phrase(m[1])+' '+phrase(m[2])
 m=t.match(/^(.+?) (Lv\.\d+|#\d+|\d+\/5|[×+−]?\d+)$/)
 if(m&&catalog.has(m[1]))return phrase(m[1])+' '+m[2]
 m=t.match(/^(.+?) (\d+–\d+) 级$/)
 if(m)return phrase(m[1])+' '+m[2]
 m=t.match(/^无上荣耀！ (.+)$/)
 if(m)return 'Glory! '+phrase(m[1])
 return t
}
export function english(value){
 const t=String(value)
 if(!han.test(t))return t
 const core=t.trim()
 return t.replace(core,()=>phrase(core))
}
